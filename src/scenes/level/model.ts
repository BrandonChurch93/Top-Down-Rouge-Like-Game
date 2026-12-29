// The scene's model: from the state of the rules, the events and alpha, the list of things to draw.
// No PixiJS, no browser, no clock of the machine. The list is in the order of drawing:
//   the ground, props, the arena ring and hazards under bodies, gems, coins, pickups, chests,
//   bodies by their y (a foe's spark and the burst of its death with them), the rider, shots, the scene's
//   own marks, damage numbers on top.
//
// The scene's own memory is small and moves only in tick(): marks whose life began at an event (a damage
// number, a flash, a ring), and the tick a hazard was first seen. Their age is arithmetic on the rules'
// tick count, so the same run gives the same lists whatever draw() calls came between.
import { hashUnit } from '../../core/rng';
import { MagnetPull } from './magnet-pull';
import { atan2 } from '../../core/math';
import { CLOCKWISE, ZOOM_NONE, seenSpent, clipCentre, clipWalls, solidGap, solidNormal, enemyById, entryMarksOf, gateClosed, groundsOf, hudOverGround, isHoled, leftOf, makerOf, markFamilyOf, markFrontOf, parseLevelId, stepHz, stepSeconds, sweepTurnOf, thingOf, ticksOf, wayForward, wholeOf } from '../../sim/contract/index';
import { aimable, animScale, inSector, nearest, num, row } from '../../sim/weapons/frame';
import { chargeShieldReady } from '../../sim/weapons/unbroken_charge';
import { falconRelease, huntRise } from '../../sim/weapons/storm_falcons';
import { factsOf } from '../../sim/weapons/recipes';
import type { AnyShape, Barrier, BossFight, Bounds, ChestSource, Enemy, EnemyForm, FightGround, Hazard, HazardMark, HazardShape, Json, Shape, SimEvent, Solid, SolidClass, SolidShape, State, WeaponShape } from '../../sim/contract/index';
import { sharedStatus } from '../../sim/contract/index';
import {
  FIREBALL_LOOK,
  ELITE_FORMS, FLAG, drawnStage, FORMS_WITH_HEALTH, STANDING_SOLIDS, barAtTopShows, solidAnchorY, MOUNT_HALF_LENGTH_L, SPARK_GUARD, SPARK_SMITE, STATUS_FROZEN, STATUS_RALLIED, STATUS_THAWED, MAELSTROM_LOOK, MAELSTROM_SHATTER, MAELSTROM_SHATTER_SHAPE, MAELSTROM_SHATTER_ID_FROM, CHARGE_LOOK, CHARGE_SHIELD_SHAPE, CHARGE_ARMED, CHARGE_BLOCK, isChargeShield, eliteGoing, arenaBandFadesS, arenaWallRisesS, blankItem, bodyLook, coinLook, cutFadeS, damageNumbersWord, gemLook, hazardLook, hitFlashMostPerS, isLined, MARK_LINE_LISTED, hitFlashS, isBigHit,
  pickupLook, pickupSize, propLook, riderHitShakeL, riderRadius, shakeNumbers, veteranFromLevel, warningLook, windShare, LORD_ROLE, MARK_DRAW_ORDER, MARK_EDGES_LISTED, PATCH_FADE_LISTED, SHOW_RUNS_OUT, SHOW_RUNS_OUT_WHEN, deathBurstTicks, SHAPE_KEPT_S, shortShowTicks, BAR_LIFT_POSE_STEPS, BAR_LIFT_EASE_STEPS, RUNE_STONES_LOOK, RUNE_STONES_BOUNCE, RING_STONE_BOUNCE, WAY_TOLD, WAY_NOT_TOLD, ENTRY_MARK_LOOK, WARNING_SOLID, WARNING_NEUTRAL, isNeutralHazard, isPlainNeutral, isSolidHazard, WIND_UP_FORMS, RING_GOING, RING_COMING, eliteComingS, eliteComingFromL, edgeMarkerInsetsL, riderFlashS, FLASHING, FLASHING_WORDS, RIDER_STATE, isGroundShape, isShapeUnderTheKnight, isShapeUnderTheMarks,
  STATUS_MARKS, STATUS_UNDER, RING_REVIVE, RING_REVIVE_FLOOR, RINGS_OF_A_TAKE, RINGS_UNDER_THE_MARKS, RIDER_FORM, SPARKS_LIE, SWING_FORMS, SWING_STATE, FIRST_PICTURE, FURTHER_PICTURE, MAP_WALL, MAP_WALL_IDS, mapWallDepths,
} from './kinds';
import type { BoardBox, CastDisc, DrawItem, ItemKind, RingGate, RingLook, SparksLie } from './kinds';
import { breathImpact, jawCut, rootImpact, setLordMark } from './lord-mark';
import { chargeContact } from './charge-contact';
import { fieldContact } from './field-contact';
import { lungeContact, lungeFront } from './lunge-contact';
import { travelContact } from './travel-contact';
import { flatRootLock } from '../../world/marks/flat-roots';
import { sideBladeAt } from '../../world/effects/greatsword';
import { mealLabel } from '../../world/effects/rings';
import { CINDER_FALL } from '../../world/marks/cinder-card';
import { BELL_LOOK, CATHEDRAL_LOOK, COMET_LOOK, FLAIL_LOOK, HORN_LOOK, HUNT_LOOK, LANCE_LOOK, PYRE_LOOK, RAY_LOOK, SNARES_SPRUNG_OVER_THE_BODIES, hazardLookParts } from './kinds';
import type { AshBody, BlastBody, DeadBody } from './bodies';
import { dreadStandard } from './body-box';
import { lockLance } from '../../world/bodies/big/axis-lancer';
import { bossBodyCues, bossFloorCues } from './boss-cues';
import { cutLooseOf } from '../../world/cut-loose';
import { courtierArchesOf } from '../../world/courtier-arches';
import { MARKSMAN_KEY, marksmanOwn } from '../../sim/boss/marksman';
import { ACID_BACKWASH, ACID_BACKWASH_KEY, acidOwn } from '../../sim/boss/marksman-la3';
import { huntHand, orderedWolf, thaneEntry } from '../../world/wolf-count';
import { BROKEN_HUNT_COUNT } from '../../sim/boss/warlord-la2';
import { bloomCue } from '../../world/backdraft-bloom';
import { BACKDRAFT_BLOOM_KEY } from '../../sim/boss/bombardier-la2';
import { bellside } from '../../world/bellside';
import { burrowWakeOf, sandPlungeOf } from '../../world/burrow-wake';
import { hartSeeds } from '../../world/marks/hart-solid';
import { rallyRise } from '../../world/bodies/rally-rise';
import { riseFromRaise } from '../../world/raise-birth';
import { splitSource } from '../../world/split-source';
import { sandBelow, sandErupt } from '../../world/sand-erupt';
import { digProgress } from '../../sim/enemies/burrower';
import { inSummonGrace } from '../../sim/enemies/summoner';
import { eliteNumber } from '../../sim/enemies/elites/reads';
import { GLAMOUR_POP, glamourCopies } from '../../world/bodies/glamour-copy';
import { budOutcome, nextBud, SPORE_BUD, type BudPuff } from '../../world/spore-buds';
import { GLAMOUR_RULE, glamourMeasures, glamourStage } from '../../sim/enemies/glamour';
import { firstHit, solidsOf, stopsShot } from '../../sim/contract/index';
import { settingNumber } from '../../data/settings';
import { shapeTouchesRider } from '../../sim/rider/geometry';
import { ofSpentGroup, type WordsOwn } from '../../sim/rider/words';
import { caughtChainOf, censerImpactOf, chainSnagOf, spentHaulOf } from '../../world/chain-snag';
import { solarPause } from '../../world/effects/solar-orb';
import { steelTouches } from '../../world/effects/steel-touch';
import { bossLane } from '../../world/effects/boss-flight';
import { ROC_ROLL, rocRoll } from '../../world/wastes-counter';
import { listCommittedLanding, smugglerImpact } from '../../world/committed-landing';
import { GREED_TURN, greedTurn, skidBearing } from '../../world/greed-turn';
import { KEEP_THE_HEAD_KEY } from '../../sim/boss/skylord-la8';
import { skylordOwn } from '../../sim/boss/skylord';
import { FEEDING_REACH } from '../../sim/boss/skylord-la3';
import { BARE_WING_VOLLEY } from '../../sim/boss/skylord-la2';
import { seraphHeadOut } from '../../world/seraph-head';
import { mirrorOwn, SUN_MIRROR_FLANK_KEY } from '../../sim/boss/marksman-la4';
import { ricochetOwn, WALL_SHATTER_RICOCHET_KEY, WALL_SHATTER_RICOCHET } from '../../sim/boss/marksman-la5';
import { BLAST_RECOVER, BLAST_STRIKE, BOSS_FORM, BodyMoments, DEAD_ALOFT, FIGHT_FORMS, PART_FORM, POSE_ALOFT, POSE_UNDER, deadFightLastKeyTicks, drawnHeightL, facingAtFirst, poseWord, riderFlipS, paintedHealthBarHalf, paintedHealthBarRim, paintedHealthBarLift, paintedHealthBarLiftOver, splitterAge } from './bodies';
import { drawnTopOver, figureTopOver, laidBoxOf, laidStrongest, lowUnder, paintedBoxOf, topOver, turnedBoxOf } from './measure';
import type { LaidBox, PaintedBox } from './measure';
import type { WorldPainter } from '../../contracts/world';
import { BROKEN_SHOW_TICKS, BrokenProps } from './broken-props';
import { BARRIER_SINK_TICKS, GoneBarriers, goneTicks, passesRider, sinks } from './gone-barriers';
import { ShotBy } from './shot-by';
import { ShotFlights } from './shot-flights';
import { BoltPaths, flownBefore, namedAfter, stepOf } from './bolt-paths';
import type { BoltPath } from './bolt-paths';
import { GateLeavers } from './gate-leaving';
import { CUT_BEHIND, isGround, isShot, keptLane, laneOf, lineEndOf, printedOf, stampedeFootprint } from './footprint';
import type { BodyCircle } from './footprint';
import { landCodeOf } from './lands';
import { RALLY_LOOK, RALLY_ROUND, isRallyOutline, rallyShapeOf } from './rally-outline';
import { PROP_COPY, PROP_SEAM, lordProps, trailOf } from './lord-props';
import { PropSounds } from './prop-sounds';
import type { PropSignal } from './prop-sounds';
import { BARRIER_FALLING, SkylordBlocks, droppedBlock } from './skylord-blocks';
import { DEAD_FUSE_KIND, DEAD_FUSE_LOOK, DEAD_FUSE_SMOKE, deadFuseLifeTicks, fitSiegeLink, isDeadFuseLook, isDeadFusePop, siegeLink } from './dead-fuse';
import { STRAY_COIN_KIND, STRAY_COIN_LOOK, StrayCoins, isStrayCoinLook } from './stray-coins';
import { CUTOFF_ARROW_KIND, CUTOFF_ARROW_LOOK, CUTOFF_SNAP, CutoffArrows, cutoffArrowSize } from './cutoff-arrow';
import { FLICK_LEG_KIND, FLICK_LEG_LOOK, FlickLegs, flickLegHalfWide } from './flick-leg';
import { hasBar, isStandingStandard } from './standard-bar';
import { standardSkullUnderL } from '../../world/bodies/big/standard';
import { BEAT_STRIKE, GREAT_BURST, HAUL_BOSS, KEG_BLAST, KEG_CHAIN, KEG_KIND, KEG_LOB, KEG_ROLL, KEG_SHADOW_FORM, burstLifeTicks, burstOf, isKegLook, isLobRing, kegStandsFrom, rollOf, standingKegOf } from './kegs';
import { MountLook } from './mount-look';
import { DustClouds } from './dust-cloud';
import { hoofDustBorn } from './hoof-dust';
import { enemyCardNumber } from '../../data/enemy-card-measures';
import { behaviourAttackNumber, fusions, kitCard, kitNumber } from '../../data/index';
import { SHATTER_CARD, SHARD_DUST, stoppedJavelin } from '../../world/marks/shatter-shards';
import { splashTicks, TOAD_STOP } from '../../world/effects/toad-stop';
import { DUST_CLOUD_FANNED, DUST_CLOUD_HANGS, RING_DUST_CLOUD, dustCloudTicks, dustFanTicks } from './kinds';
import { AURA_BAR_GAP_L, AURA_MARK, RING_HOOF_DUST, RING_SHUFFLE_DUST, SHAPE_LIVE, SHAPE_REACH, SHAPE_TELL, stripStandingL, SHUFFLE_STEP_CUE, WING_LOOK, WING_SHAPE, gaitSwingSteps, shuffleDustTicks, wingOpenSteps, isShapeKeptItsLife, isShapeReachUnderTheMarks, BARRIER, BEAT_ESCAPE, BREATH_FROM_THE_MUZZLE, DAMAGE_NUMBERS_WORDS, FACING_MARK, FACING_MARK_ID, FACING_MARK_LOOK, HIT_BY_ENEMY, NUMBER_CLEAR_PX, NUMBER_HALF_FADED, NUMBER_STEPS_MOST, MAP_GATE, MARK_PATCH, NO_BLOW_ANGLE, fieldDriftPerTick, hitNumbered, isMutationLine, solidGivesS, solidOverKnightShare, solidSeenThroughShare } from './kinds';
import { BODY_SLIVER_SHARE, blankGive, columnsAcross, columnsOf, frameOf, frameX, frameY, rampEnds, shownShare, standTop, standsOver, stepGive, strengthsAt, topsOf } from './give-way';
import type { GiveWay } from './give-way';
import { ENTRY_LIVE, ENTRY_TELL, ROLE_CALL, ROLE_CALL_KEYS, SPAWN_MARK, spawnMarkTurn } from './entry-marks';
import { markOutsetL } from './in-mark';
import { hasEntryChevron, hiddenMarker, hiddenReachL, hiddenShareLeast } from './hidden-mark';
import type { GroundRect, HiddenDanger } from './hidden-mark';
import { aimAngle, angleOfWay } from './aim';
import { markUnder } from './mark-under';
import { wallCut, wallShadow } from './wall-clip';
import { BARRIER_FOOT_FORM, BARRIER_PASSING, STONE_FOOT_CLASSES, STONE_FOOT_FORM, WALL_FOOT_FORM } from './wall-foot';
import { crankSpinOf } from './crank-wind';
import { TRAIL_ID, TRAIL_LOOK, foxTrailOf } from './fox-trail';
import { MUSTER_BAND_FORM, MUSTER_BAND_KIND, MUSTER_BAND_LOOK, musterRowOf, musterRowSlot, musterSide, musterWay } from './muster-band';
import { NO_FADES, PatchFades } from './patch-fades';
import { AcolyteBreak } from './acolyte-break';
import { FILE_CARD } from '../../sim/director/file';
import { arenaBandL } from './kinds';
import { isSpentStone, stoneSpentTicks } from './kinds';
import { isTrailStamp } from './kinds';
import { TELL_OVER_ITS_MAKER, isTellUnderItsMaker } from './kinds';
import { reachesBand } from './wall-solids';
import type { WallSolid } from './wall-solids';
import { FIGURE_FORM, FIGURE_ID, figureFacing, figureLook, figureRadius, figureStrength, lordFiguresOf, rowFiguresOf } from './row-figures';
import { OUTRIDER_KIND, OUTRIDER_RIBBON, OUTRIDER_SNAP, forkOf, snapShare, sunDisc } from './outrider';
import { pausedAt } from '../../sim/contract/sent';
import { warlordOwn } from '../../sim/boss/warlord';
import { GUST_ID, GUST_LIVE, GUST_LOOK, GUST_TELL, RoarGust, roarOf } from './roar-gust';
import { SEAM_LOOK, SeamRoots } from './seam-roots';
import type { CutPiece } from './wall-clip';
import { statusRowLook, statusRowStacks } from './status-row';
import { frameInfo, lookFor } from '../../world/index';
import { paintsHeadDrop } from '../../world/floors/raised';
import { dustKept } from '../../sim/boss/skylord-la7';
import { BETWEEN_THE_STILTS_KEY } from '../../sim/boss/warlord-la7';
import { EMPTY_BANK_CLAPPER_KEY } from '../../sim/boss/warlord-la3';
import { PLATFORM_CREW_KEY } from '../../sim/boss/warlord-la5';
import { BREAK_THE_SQUARE_KEY } from '../../sim/boss/warlord-la8';
import { heraldStilts, HERALD_STILTS } from '../../world/herald-stilts';
import { boxInOwn, ICE_SPIKE_BOX_IN_KEY } from '../../sim/boss/bombardier-la5';
import { TRAMPLE_KEY } from '../../sim/boss/bombardier-la7';
import { bombardierOwn } from '../../sim/boss/bombardier';
import { CHAIN_BLAST, CHAIN_BLAST_KEY, chainOwn } from '../../sim/boss/bombardier-la4';
import { FALSE_MOORINGS } from '../../sim/boss/bombardier-la3';
import { coming as marksComing, comingTopL } from '../../world/marks/paint';
import { aimAt, hatchetGrip, lanceGrip, muzzleAt } from '../../world/rider/index';
import { strideTicks } from '../../world/effects/hoof';
import { MOUNT_BAR_ID, MOUNT_BAR_LOOK, mountBar, mountBarAtStart, mountBarWay } from './mount-bar';
import { bodyTopL } from '../../world/bodies/top';
import { thawTimes } from '../../world/bodies/plan';
import { CLEARED_SHOW_TICKS, CUT, EFFECT_CAP, GOING, LIFE_S, RATIO, SHAKE, healthBarLift, healthBarTop } from './standin-style';

type EffectKind = 'trace' | 'spark' | 'burst' | 'ring' | 'number';
/** The kind of the rules' overlay that is the Revive prompt (src/sim/contract/types.ts, ReviveOverlay; exact-rules G1). */
const OVERLAY_REVIVE: NonNullable<State['run']['overlay']>['kind'] = 'revive';
/** A chest's panel, by the contract's own word (types.ts, ChestOverlay.kind): the bar under the mount and the facing mark rest under it (mountBarHidden). */
const OVERLAY_CHEST: NonNullable<State['run']['overlay']>['kind'] = 'chest';
/** An elite's chest, by the contract's own word (types.ts, ChestSource). */
const CHEST_OF_ELITE: ChestSource = 'elite';
const RAM_TELL = 'Ram, Telegraphed Charger';
const RAM_TICKS = ticksOf(enemyCardNumber(RAM_TELL, 'Tell', 'time_s'));
const LANCER_TRAVEL = ticksOf(behaviourAttackNumber(RAM_TELL, 'strike_s'));
const LANCER_TOUGH_TRAVEL = ticksOf(behaviourAttackNumber(RAM_TELL, 'tougher_strike_s'));
const LANCER_BRAKE = ticksOf(behaviourAttackNumber(RAM_TELL, 'recovery_s'));
const WISP_BOLT = 'Single Bolt, Skirmisher';
const WISP_TICKS = ticksOf(behaviourAttackNumber(WISP_BOLT, 'tell_s'));
const CAPTAIN_CLEAVE = 'Heavy Cleave, Ironclad Captain';
const CLEAVE_TICKS = ticksOf(eliteNumber(CAPTAIN_CLEAVE, 'tell_s'));
/**
 * The marks of an event that carry the bit `reduceMotion` while the option is on: the ones a painter moves.
 * The two rings the model lays itself (the going's cue and the coming's) carry it too, where they are laid:
 * so every item of the kinds spark, ring and burst says the player's word (tests/scenes/level/reduce-motion.test.ts).
 */
const STILLED: readonly EffectKind[] = ['ring', 'spark', 'burst'];

/**
 * A mark of the scene's own: it began at an event and lives a count of ticks. PICK
 * (src/contracts/level-scene.ts, tick and draw: the contract gives the scene no clock of its own; the
 * effects' painter's ask of Dec 3, 2026, 2:43 PM MT, on a hit's spark held through the revive prompt and
 * the death moment): a mark ages on the gate's tick count, as a hit's flash does (list, `flashNow`), so it
 * runs out its own length where the world stands under a prompt or after a run's end, and stands still
 * only where the gate does (a picture asked again). `born` is in that count: the event's tick and what the
 * world had stood before it (stoodBefore). While the world runs the count is the rules' own. Its age at a
 * draw is the ticks since its event and the draw's alpha. To undo: `born` the event's tick again, and the
 * age read from the world's tick in tick() and list().
 */
interface Effect {
  /** Highdawn projectile contact, drawn over the elemental spray at the same depth. */
  contactR?: number;
  floorSpray?: boolean;
  overMount?: boolean;
  shufflePose?: 'shuffleFirst' | 'shuffleSecond';
  kind: EffectKind;
  id: number;
  look: string;
  /** The tick of the rules it began on, and how many ticks it lives. */
  born: number;
  life: number;
  x: number;
  y: number;
  x2: number;
  y2: number;
  size: number;
  value: number;
  flags: number;
  /** True when it rides with the rider (a ring round him) and not at a place on the ground. */
  follow: boolean;
  /**
   * A number's body: the enemy's id (-1 for a mark of no body), and what the body was at the hit: its look,
   * its form ('' where the hit had no body) and its radius. How far over it the number starts is reckoned
   * from these at each picture (numberLift), never kept: it reads the painters that are registered, and a
   * painter registered after the hit (a pack that came in later) must give the picture a painter registered
   * before it gives. One step of the rules is one picture, whatever was drawn or loaded on the way to it.
   * A spark: the id of the body it struck (-1 where the state held none), read only for its place in the
   * order while that body lives (list, ofBody); what it says of the body it carries itself (`form`, `overR`).
   */
  owner: number;
  overLook: string;
  overForm: EnemyForm | '';
  /** A number: as above. A spark: the radius of the body it struck, as of the hit's step (0 where the hit had no body). */
  overR: number;
  /** A burst: the form of the body that died. A spark: the form of the body it struck ('' where the hit had no body). Else ''. */
  form: string;
  /** A spark and a burst: the direction of the blow, in radians. The ring of a stone's bounce: the stone's new way where told (wayTold). Else 0. */
  angle: number;
  /** A burst: the mutation line whose circle the rules laid about the fallen body on the tick of its death (lineAbout). Else absent. */
  line?: string;
  deathElement?: string;
  /**
   * The ring of a stone's bounce (kinds.ts, RING_STONE_BOUNCE): whether the rules' event told the stone's new
   * way (then `angle` is that way), and the rules' tick of the bounce. Absent on every other mark.
   */
  wayTold?: boolean;
  since?: number;
  /** A puff of the shuffle dust (kinds.ts, RING_SHUFFLE_DUST): the sign of the body's turn on the step's tick, 1 as the angle grows. Absent on every other mark. */
  way?: 1 | -1;
  /** A kick of the Badger's hoof dust (kinds.ts, RING_HOOF_DUST): the facing the knight's own item says on the stride's tick. Absent on every other mark. */
  faced?: 1 | -1;
  /** A cloud of the Moth's dust that was fanned away (kinds.ts, RING_DUST_CLOUD): the word of its item's `state`. Absent on every other mark. */
  said?: string;
  /**
   * A number whose body is on the field (O1633; the lead's ruling of Dec 5, 2026, 12:21 PM MT: "while its
   * body lives a numbers foot starts at the pills top over the BODYS own place, never the blows"): the body's
   * place of the tick before, as `x`, `y` are its place of this tick (tick, followBodies). Absent: the number
   * stands still at `x`, `y` (its body is gone, or the hit had none).
   */
  px?: number;
  py?: number;
  /** The id its item carries where that is not the mark's own count: a keg's blast and the Great Barrel's burst carry their ring's (kegs.ts). */
  itemId?: number;
  siegeLink?: boolean;
  /**
   * A number: how far from its own place the stack laid it at its birth, in L (stackNumbers; 0, 0 at its own
   * place), fixed for its life: "no number moves after it is born". `fresh`: born (or born again, number())
   * in the tick being taken, not yet laid by the stack. `strength`: the strongest it was laid with at its
   * birth (measure.ts, laidStrongest), what "half faded" is a share of.
   */
  ox: number;
  oy: number;
  fresh: boolean;
  strength: number;
  /**
   * A number: the body whose place it takes at each tick (followBodies). Its own (`owner`) while it stands
   * at its own place; the body of the number it was laid above or beside from the tick the stack laid it
   * there (stackNumbers: a stack moves as one). -1: it stands still.
   */
  anchor: number;
}

/** A number as the stack reads it (stackNumbers): the box it is laid in at this tick, in L on the ground; `gone`, let go in this tick. */
interface StoodNumber { fx: Effect; x0: number; y0: number; x1: number; y1: number; gone: boolean }

/** How near two boxes of the stack may come and not meet, in L (a rounding of the sums, no number of the game). */
const STACK_EPS = 1e-9;
const HOUND_PAIR = 'Crossing Pair, elite Pack Flanker';
const HOUND_CUT_TICKS = ticksOf(enemyCardNumber(HOUND_PAIR, 'Tell', 'time_s'));

/** The centre of the picture, in L. */
export interface Camera {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * One small health bar of a living body in the last picture (SceneModel.listedBars): the body's id; the
 * bar's middle on the ground, in L, as its item says it (the body's shown place, its lift taken off y); and
 * the item's size, the body's radius, in L.
 */
export interface ListedBar { id: number; x: number; y: number; size: number }

/** A box of the window as the page names it (setCovered): its top left, `w` and `h` its size, in pixels of the window. The contract's form (src/contracts/level-scene.ts at the contract builder's head 296899ab, l.160 to l.163, setCovered). */
export interface WindowBox { readonly x: number; readonly y: number; readonly w: number; readonly h: number }

/** The share of a tick a world that stands is drawn at: the end of its last tick, every body at its place. */
export const STANDS_AT = 1;

/**
 * The share between two ticks a picture is drawn at. A WORLD THAT STANDS IS DRAWN AT ALPHA 1 (the lead's
 * ruling of Dec 4, 2026, 12:44 AM MT: "no rule of the sim moves for those four; the drawing lays every body
 * at its place (alpha 1) while the gate is closed"): under a hand, a chest, a prompt, Pause, a freeze and
 * after the run's end the rules keep every body's `prev` a stride behind its `pos`, and the page's loop
 * hands the frame's own share, which moves with every picture that is no whole tick long (MEASURED on the
 * app's loop, Dec 4, 2026: at 120 pictures a second the knight was drawn at two places 0.033 L apart, turn
 * about). The gate is read from the state by the rules' own word (src/sim/contract/state.ts, gateClosed).
 * With the gate open the share is the loop's, as before.
 */
export function shareOf(state: State, alpha: number): number {
  return gateClosed(state) ? STANDS_AT : clamp01(alpha);
}

/** The shake of the last list: what the picture is moved by, in L, and rolled by, in radians, about its centre. */
export interface Shake {
  x: number;
  y: number;
  roll: number;
  /** The most it moves at this picture, in L: 0 when nothing shakes. */
  amplitudeL: number;
}

// Give each stream a separate period so that a lap of one never repeats
// the whole move. Build once at model construction, not in list: hashUnit
// takes a rest array. The tables are never written after construction.
function shakeTable(size: number, stream: number): Float64Array {
  const values = new Float64Array(size);
  for (let i = 0; i < size; i++) values[i] = hashUnit(i, stream);
  return values;
}

function shakeTables(span: number) {
  const size = Math.max(2, span * ticksOf(1));
  return {
    direction: shakeTable(size - 1, SHAKE.streamX),
    radius: shakeTable(size, SHAKE.streamY),
    roll: shakeTable(size + 1, SHAKE.streamRoll),
  };
}

type ShakeTables = ReturnType<typeof shakeTables>;
let sharedShake: ShakeTables | undefined;

function knot(values: Float64Array, i: number): number {
  const k = i % values.length;
  return values[k < 0 ? k + values.length : k]!;
}

// One shorter arc per decay. Smooth both angle and radius, so opposing
// directions never cancel the kick. Slope vanishes at both ends of an arc.
function sampleShake(out: Shake, tick: number, span: number, table: ShakeTables): void {
  const i = Math.floor(tick / span);
  const u = (tick - i * span) / span;
  const t = u * u * (3 - 2 * u);
  const start = knot(table.direction, i);
  const delta = knot(table.direction, i + 1) - start;
  const angle = (start + (delta - Math.round(delta)) * t) * (2 * Math.PI);
  const radius = (1 + lerp(knot(table.radius, i), knot(table.radius, i + 1), t)) / 2;
  out.x = Math.cos(angle) * radius;
  out.y = Math.sin(angle) * radius;

  // Roll takes twice as long and at most half its ceiling.
  const j = Math.floor(tick / (2 * span));
  const v = (tick - j * 2 * span) / (2 * span);
  out.roll = lerp(knot(table.roll, j), knot(table.roll, j + 1), v * v * (3 - 2 * v)) - 0.5;
}

/** Where a living elite stood at the last tick: what the scene keeps of him for his going. */
interface ElitePlace { tick: number; x: number; y: number; radius: number; body: string; form: Enemy['form']; facing: -1 | 1 }

/**
 * An elite going off at a boss's warning: from where he stood, straight the way of the edge that was nearest.
 * `x`, `y` is his place at the tick `at`, `px`, `py` his place at the tick before it: a picture between two
 * ticks lies between the two, as every body lies between its `prev` and its `pos`. `end` is the tick he is
 * forgotten at: the warning's end as the rules hold it, so the tick before it is the last he is drawn at.
 */
/**
 * An elite that comes on through an edge of the view: the way he comes (kinds.ts, RING_COMING); `shown`, the
 * tick the cue's time is counted from, -1 until then; `hid`, whether the scene saw him on screen by the
 * rules with his place not in the field (model.ts, tick: the PICK of the cue's time, IN THE FIELD BY HIS
 * PLACE); `rests`, whether the time rests at the last tick, his place out of the field again, and `at`, the
 * last tick the scene counted him at (tick: THE TIME RESTS).
 */
interface Coming { dx: number; dy: number; shown: number; hid: boolean; rests: boolean; at: number; /** Whether the pictures of the last tick list his cue (tick(), cuedBodies). */ listed: boolean; /** How far past the view's edge the rules laid him, at the tick they laid him, in L; 0 while his cue is not listed (tick(), LAID FARTHER OUT). */ far: number }

interface Going { id: number; born: number; end: number; x: number; y: number; dx: number; dy: number; px: number; py: number; at: number; radius: number; body: string; form: Enemy['form']; facing: -1 | 1; /** Whether the pictures of the last tick list his gold cue (tick(), cuedBodies). */ listed: boolean }

/** The rules' view at a tick, as the model keeps it. */
interface ViewAt { tick: number; x: number; y: number; w: number; h: number; zoom: number }

/**
 * A solid that stands in the picture being listed (kinds.ts, STANDING_SOLIDS): its anchor, and what it keeps
 * to give way by (give-way.ts; the box of its picture is there). `laid`: its item is in the list.
 */
interface Standing { so: Solid; anchor: number; g: GiveWay; laid: boolean }

/**
 * A foe's spark or the burst of its death in the picture being listed (isOfBody), with its place in the
 * bodies' order: `level` as a body's (over), `y` its height on the ground.
 */
interface OfBody { fx: Effect; level: number; y: number }

/** A box on the ground, in L, y down the screen. */
interface Box { x0: number; y0: number; x1: number; y1: number }

/** One wall of a walled map as a picture draws it (SceneModel.wallBodies): a long solid's body, its side's id (kinds.ts, MAP_WALL_IDS). */
interface WallBody { id: number; stands: boolean; shown: boolean; x: number; y: number; hx: number; hy: number; r: number }
function wallBody(id: number): WallBody {
  return { id, stands: false, shown: false, x: 0, y: 0, hx: 0, hy: 0, r: 0 };
}
/** A box of a mark's paint cut, as the scene fills one (kinds.ts, DrawItem.paintCut, `boxes`). */
type PaintBox = { x: number; y: number; x2: number; y2: number; size: number; size2: number; angle: number };
/** A mark's paint cut as the scene fills one with the walls' shadow (kinds.ts, DrawItem.paintCut). */
type ShadowCut = { ring: { x: number; y: number; r: number } | undefined; boxes: PaintBox[]; wedges: CutPiece[] };
/**
 * The walls' shadow of one clipped mark (SceneModel.shadowOf; kit/REQUESTS.md R128): where and at which
 * walls it was worked (`rev`: SceneModel.clipRev), whether no wall reaches the grown mark (`none`), its
 * wedges, the boxes of the walls that reach it (`made`: every box ever made for it, used again), and the
 * three words its items carry: the first listing's, the first's inside a locked ring's fence, the line's.
 */
interface Shadow {
  rev: number; x: number; y: number; reach: number; none: boolean;
  made: PaintBox[]; cut: ShadowCut; fenced: ShadowCut; line: ShadowCut;
}
/** A mark's paint cut as the scene fills one with the walls' boxes and no shadow (kinds.ts, DrawItem.paintCut; OWED O3080). */
type BoxCut = { ring: { x: number; y: number; r: number } | undefined; boxes: PaintBox[] };
/**
 * The boxes of the clip's walls on one mark that carries no shadow (SceneModel.wallsOf; OWED O3080): where
 * and at which walls they were worked (`rev`: SceneModel.clipRev), whether no wall reaches the grown mark
 * (`none`), every box ever made for it (`made`, used again), and the three words its items carry: the first
 * listing's, the first's inside a locked ring's fence, the line's.
 */
interface WallBoxes {
  rev: number; x: number; y: number; reach: number; none: boolean;
  made: PaintBox[]; cut: BoxCut; fenced: BoxCut; line: BoxCut;
}
/** A solid of the clip said as a box of a paint cut (src/contracts/world.ts, WorldItem.paintCut, `boxes`: the contract's capsule, as `hole` says one), written into `box`. */
function boxInto(box: PaintBox, w: Solid['shape']): PaintBox {
  const hx = w.kind === 'capsule' ? w.hx : 0;
  const hy = w.kind === 'capsule' ? w.hy : 0;
  const half = Math.hypot(hx, hy);
  box.x = w.x - hx;
  box.y = w.y - hy;
  box.x2 = w.x + hx;
  box.y2 = w.y + hy;
  box.size = w.r;
  box.size2 = half + w.r;
  box.angle = half > 0 ? Math.atan2(hy, hx) : 0;
  return box;
}

/** A box in hand: where bodyBox and knightBox answer (the model's own, used again at the next call). */
const boxInFrame: Box = { x0: 0, y0: 0, x1: 0, y1: 0 };

/** The box that holds, in the frame of `g` (give-way.ts: the ground turned as the solid's picture is), the box of the ground from (x0, y0) to (x1, y1); into boxInFrame. */
function inFrame(g: GiveWay, x0: number, y0: number, x1: number, y1: number): Box {
  const b = boxInFrame;
  if (g.rot === 0) {
    b.x0 = x0; b.y0 = y0; b.x1 = x1; b.y1 = y1;
    return b;
  }
  b.x0 = Infinity; b.y0 = Infinity; b.x1 = -Infinity; b.y1 = -Infinity;
  for (let i = 0; i < 4; i++) {
    const x = i & 1 ? x1 : x0;
    const y = i & 2 ? y1 : y0;
    const fx = frameX(g, x, y);
    const fy = frameY(g, x, y);
    if (fx < b.x0) b.x0 = fx;
    if (fx > b.x1) b.x1 = fx;
    if (fy < b.y0) b.y0 = fy;
    if (fy > b.y1) b.y1 = fy;
  }
  return b;
}

/**
 * The box of the picture of a body of the radius `r` whose feet stand at (x, y), in the frame of the
 * standing solid `g`. The body's picture is taken as high over its feet as its class is drawn (bodies.ts,
 * drawnHeightL: game-plan/BALANCE-feel.md l.233 to l.242).
 * PICK (those rows give a drawn length a class and no width of a picture): as wide as it is high, about the
 * feet. To undo: the half width here.
 */
function bodyBox(g: GiveWay, x: number, y: number, r: number, height?: number): Box {
  const high = drawnHeightL(r);
  return inFrame(g, x - high / 2, y - (height ?? high), x + high / 2, y);
}

/** Whether the picture of a body of the radius `r` whose feet stand at (x, y) reaches into the box of a standing solid's picture. */
function bodyReaches(g: GiveWay, x: number, y: number, r: number): boolean {
  const b = bodyBox(g, x, y, r);
  return b.x1 > g.x0 && b.x0 < g.x1 && b.y1 > g.y0 && b.y0 < g.y1;
}

/**
 * Whether the picture of a body of the radius `r` whose feet stand at (x, y) counts as hidden by a standing
 * solid: some of it lies behind what stands of the solid, and no more of it than the share `sliver` shows
 * beside the solid or over its top (give-way.ts, shownShare). On return boxInFrame holds the body's box in
 * the frame.
 * BY `sliver` NOTHING, the letter of the lead's ruling of Dec 4, 2026, 2:18 PM MT, point 3 ("a living body
 * gives the solid way only when NO part of its picture shows beside the solid. ... A body half behind a
 * pillar reads as behind a pillar, which is what the pillar is for"): the body's picture, as bodyBox takes
 * it, lies between the two sides of what stands of the solid (give-way.ts, GiveWay.footLeft, footRight) and,
 * in every column it reaches into, under the top of what stands there (standTop).
 * BY A SHARE (his sc167 of Dec 10, 2026, 4:45 AM MT, point 5, row O1264: "a body of which only a sliver shows
 * counts as hidden and the solid gives way"): the same with that share of the body's picture let show.
 * WHERE THE PICTURE SAYS ITS TOPS (the mapper's row O1261; give-way.ts, GiveWay.strips): under the painted top
 * of every strip the body's box reaches into, so a body whose head shows over a round shoulder is not hidden.
 * PICK, for a picture that says none (the scene then knows a picture's box and not its outline): the solid is
 * its ground shape raised by its picture's height (GiveWay.high), so a solid may still give way to a body of
 * which a strip shows past the solid's own outline, at a round shoulder.
 */
function bodyHidden(g: GiveWay, x: number, y: number, r: number, sliver: number, height?: number): boolean {
  const b = bodyBox(g, x, y, r, height);
  const shows = shownShare(g, b.x0, b.y0, b.x1, b.y1);
  return shows < 1 && shows <= sliver;
}

/** Nobody (cuedBodies with the cues off). */
const NO_BODIES: readonly number[] = Object.freeze([]);

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const clamp01 = (t: number): number => (t < 0 ? 0 : t > 1 ? 1 : t);
/** `v` held between `lo` and `hi`; where the two cross, their middle. */
function heldBetween(v: number, lo: number, hi: number): number {
  return lo > hi ? (lo + hi) / 2 : v < lo ? lo : v > hi ? hi : v;
}

/**
 * The rectangle the gold cue of an elite coming on is held in (comingHold): the view of a picture, its top
 * the foot of the top strip. In L of the ground, y down.
 */
export interface ComingField { left: number; right: number; top: number; bottom: number }
/** What comingHold is asked with. */
export interface ComingHoldAsk {
  /** His drawn place in the picture. */
  x: number;
  y: number;
  /** His way is upright (through the top or the bottom edge); else level (through a side edge). */
  upright: boolean;
  /** His radius. */
  radius: number;
  field: ComingField;
  /** One point of the picture's screen in L (0: a list drawn for no screen), for the marks' painter's read. */
  pointL: number;
  /**
   * The HUD's parts that lie over the field, as rectangles of the ground of the picture, `x`, `y` the upper
   * left corner, y down (the contract's hudOverGround, laid in the picture's view): the cue stands clear of
   * them (THE PARTS OVER THE FIELD, below). None or absent: the field alone holds the place.
   */
  over?: readonly ComingPart[];
  /** His way as the cue's item says it, in radians, and how far over his place the top of his health mark is (the item's `size2`): asked with `over`, for the measure of the cue's paint; absent, the way level to the right or down by `upright`, and no health mark. */
  angle?: number;
  size2?: number;
}
/** A part of the HUD over the field, as comingHold is asked with it: the members of the contract's HudRect it reads. */
export interface ComingPart { x: number; y: number; w: number; h: number }

/** The box of the paint of a coming cue (comingPaint), used again at every ask. */
const paintBox: PaintedBox = { x0: 0, y0: 0, x1: 0, y1: 0 };
const paintItem: DrawItem = blankItem();
/**
 * The box of the paint of a coming cue with the second place `x2`, `y2`, into `paintBox`: what the marks'
 * painter's own `coming` lays for such an item, asked of a sink that keeps the reaches and draws nothing
 * (measure.ts, paintedBoxOf). False where he lays nothing.
 * PICK (the painter gives one read of the cue's paint, comingTopL, how far up it stands; the lead's order
 * of Dec 9, 2026, 7:00 AM MT asks the hold clear of rectangles, which wants its whole box, and "no figure
 * copied"): the scene measures what he lays and reads no number of his. Said to the lead at 8:03 AM MT.
 * To undo: a read of the painter's own in its place.
 */
function comingPaint(ask: ComingHoldAsk, x2: number, y2: number): boolean {
  const it = paintItem;
  it.kind = 'ring'; it.look = RING_COMING;
  it.x = ask.x; it.y = ask.y; it.x2 = x2; it.y2 = y2;
  it.size = ask.radius; it.size2 = ask.size2 ?? 0;
  it.angle = ask.angle ?? (ask.upright ? Math.PI / 2 : 0);
  return paintedBoxOf(marksComing, it, ask.pointL, paintBox) !== null;
}
/**
 * THE HOLD OF THE GOLD CUE (kinds.ts, RING_COMING): the second place of the cue of an elite coming on, his
 * drawn place held inside the field. The ONE place the hold is said (the lead's order of Dec 9, 2026, 5:57
 * AM MT, on the marks' painter's mend of his tests, whose helper said these lines a second time: "the hold
 * as ONE exported function of the scene ... the model calling it, nothing drawn otherwise"): the model's
 * list asks it for every cue, and a test that lays a cue as the scene lists it asks it too.
 * The rulings it holds are told where the list asks it (list(), the gold cue: ACROSS HIS WAY, 2:52 AM MT;
 * UNDER THE TOP, 3:31 AM MT; ON THE PLAN'S BORDER, 4:55 AM MT): at each edge the inner of the plan's border
 * (kinds.ts, edgeMarkerInsetsL) and of the hold across his way (his radius; under the top on a level way
 * the marks' painter's comingTopL, his radius at the least). A field narrower than its two holds: the place
 * midway between the two (heldBetween; the field's own middle where the two holds are alike, as across they
 * are; tests/scenes/level/coming-hold.test.ts, row O2331 (b)). `out` is written and given back (the list
 * hands its own, so that a picture makes no object).
 * THE PARTS OVER THE FIELD (the lead's order of Dec 9, 2026, 7:00 AM MT, S1, row O2289, on the marks'
 * painter's measure of a made ride at 1920 by 1080, where the tray of slots hangs 69 px under the strip's
 * foot at the upper left and lay over a cue held there: "the hold of the cues place stands clear of every
 * part of the HUD that lies over the field, by the rectangles the contracts hudOverGround hands ... and the
 * plans 0.30 L under them through the same number hudSafe takes, no figure copied; the result as the apps
 * own marker of a chest, which stands under the tray (clearOfHud, src/ui/edge-marker.ts)"): where the paint
 * of the cue as held would lie over a part (`over`), the place is held again with the foot of that part for
 * the field's top, so it stands under the part as it stands under the strip: by the same inset and the same
 * hold across his way. As clearOfHud: a pass for every part it could meet, the lowest foot of those it lies
 * over; a cue that meets no part is not moved, and nothing moves sideways.
 * PICK (the order says "stands clear", and not what of the cue): its paint, by the box of what the marks'
 * painter lays (comingPaint). To undo: `over` not handed.
 */
export function comingHold(ask: ComingHoldAsk, out: { x: number; y: number } = { x: 0, y: 0 }): { x: number; y: number } {
  const border = edgeMarkerInsetsL();
  const inset = ask.radius;
  const under = Math.max(border.underStrip, ask.upright ? 0 : Math.max(inset, comingTopL(ask.radius, ask.pointL)));
  const sideIn = Math.max(border.sides, ask.upright ? inset : 0);
  const footIn = Math.max(border.sides, ask.upright ? 0 : inset);
  out.x = heldBetween(ask.x, ask.field.left + sideIn, ask.field.right - sideIn);
  out.y = heldBetween(ask.y, ask.field.top + under, ask.field.bottom - footIn);
  const parts = ask.over;
  if (parts === undefined || parts.length === 0) return out;
  // Each pass goes under every part the paint lies over; a part can be met once, so the passes end.
  for (let pass = 0; pass <= parts.length; pass++) {
    if (!comingPaint(ask, out.x, out.y)) break;
    let foot = -Infinity;
    for (const p of parts) {
      if (paintBox.x0 < p.x + p.w && paintBox.x1 > p.x && paintBox.y0 < p.y + p.h && paintBox.y1 > p.y && p.y + p.h > foot) foot = p.y + p.h;
    }
    if (foot === -Infinity) break;
    const y = heldBetween(ask.y, foot + under, ask.field.bottom - footIn);
    // Not lower by it (his place is under the part already, or the field has no room): it stands.
    if (!(y > out.y)) break;
    out.y = y;
  }
  return out;
}

/** 1 for a mark that is laid under every other mark (the look `neutral`), 0 for the others. */
function underMarks(h: Hazard): number {
  return isPlainNeutral(h) ? 1 : 0;
}

/**
 * True while a screen stands that halts the field: the field's own numbers are cut at the step it opens
 * (the lead's ruling of Dec 6, 2026, 2:51 AM MT, and his order of 3:02 AM MT, row 2; the red was a number
 * of a hit listed under the Level Up hand, a chest's reveal, its evolve or fuse choice and its summary on
 * the stored ride of land 1, for what was left of its life: tests/scenes/level/numbers-cut.test.ts).
 * PICK (game-plan/systems/exact-rules.md l.193, I5 names the screens that halt the ride; the plan has no
 * line for a number under one): every screen of the rules (state.run.overlay: the Level Up hand with its
 * Banish prompt, the chest in every stage, the Revive prompt) and Pause (state.run.pause) are such a
 * screen; the window rule's freeze is not (no screen stands over the field there). A number cut does not
 * come back when the field goes on. The lost-controller prompt and the evolution's reveal are the app's
 * own layers and the state carries no word of them: the scene cannot see them (a need, named to the lead).
 * To undo: this function gives false.
 * ONCE THE RIDE HAS ENDED TOO (the lead's ruling of Dec 6, 2026, 7:25 AM MT: "the field's damage numbers are
 * cut once the ride has ended (Defeat and Victory alike), as they are under an overlay"; the red was two
 * figures of the knight's hits listed at the lethal step of the stored ride that dies after its Revive, and
 * for as long as Defeat stood, since the rules take no step after the ending one and the scene is ticked no
 * more: tests/scenes/level/numbers-end.test.ts). Every route of an end is read alike (state.run.end).
 * PICK (game-plan/GAME-PLAN-systems.md l.115 names the knight's fall and no number; kit/addenda/012 rule 4
 * gives the death moment to the app, which counts it beside the state, RunUi.deathMomentLeft): the cut
 * begins at the ending step itself, so no number stands in the death moment either; the scene cannot tell
 * the moment from the results. To undo: the last clause of the line.
 */
export function numbersCut(state: State): boolean {
  return state.run.overlay !== null || state.run.pause !== null || state.run.end !== null;
}

export class SceneModel {
  private rootLock: ReturnType<typeof flatRootLock>;
  private jawLock?: { id: number; owner: number; x: number; y: number; r: number; liveAt: number } | undefined;
  /**
   * The most the field's zoom moves in one tick (kinds.ts, fieldDriftPerTick; kit/addenda/031, rule 8): a change
   * of the rules' zoom no larger than this is a drift and no cut. 0: no such rule, and the cut's detector is
   * the one of before it.
   */
  private readonly driftPerTick: number;

  /** `driftPerTick`: the data's own unless a test hands another (the rule tried before the data names it). */
  constructor(driftPerTick: number = fieldDriftPerTick()) {
    this.driftPerTick = driftPerTick;
  }

  /** The camera of the last list. */
  readonly camera: Camera = { x: 0, y: 0, w: 0, h: 0 };
  /** The shake of the last list: apart from the camera, which stays the rules' view. */
  readonly shake: Shake = { x: 0, y: 0, roll: 0, amplitudeL: 0 };

  private effects: Effect[] = [];
  private nextEffectId = 1;
  /** An enemy's id to the tick its last hit flash began, by the flash's own count (stoodBefore). */
  private readonly flashAt = new Map<number, number>();
  /** The ticks from one flash of a body to its next, at the least (kinds.ts, hitFlashMostPerS). */
  /**
   * The ticks from the start of one flash of a body to the start of its next, by the word of `flashing`
   * (kinds.ts, hitFlashMostPerS): a second's ticks shared among the word's count, a share rounded up, so no
   * second holds more starts than the count. `off` has no count: no flash is shown under it.
   */
  private readonly flashEveryOn = Math.ceil(ticksOf(1) / hitFlashMostPerS(FLASHING.on));
  private readonly flashEveryReduced = Math.ceil(ticksOf(1) / hitFlashMostPerS(FLASHING.reduced));
  /** The longer of the two rests: a stamp older than it holds no flash back under either word. */
  private readonly flashEveryLongest = Math.max(this.flashEveryOn, this.flashEveryReduced);
  private riderFlashUntil = 0;
  /**
   * The world's tick the scene was last ticked with, and the gate's tick at which it was first seen: while
   * the world stands (a prompt, a pause, a run's end) the gate counts on, and the difference is how long the
   * world has stood, in the gate's ticks (stoodFor). `stoodBefore` is the sum of what it stood at the ticks
   * before this one: the flash's own count is the world's tick and all it has stood, so a
   * flash that ended while the world stood does not come back when the world goes on.
   */
  private worldTickSeen = -1;
  private gateAtWorldTick = 0;
  private stoodBefore = 0;
  /** The app's count of its steps since the run's end (setSinceEnd); null: not told. */
  private endSteps: number | null = null;
  /** True while a screen of the app's own stands that halts the field (setFieldHalted); false: none, or not told. */
  private haltedByApp = false;
  /**
   * The rider's moments, for a painter that keeps no memory (the lead's R9): the tick of his last hit (-1:
   * none), the way that hit threw him, the side he faced at the last tick (0: not yet seen) and the tick his
   * facing last changed (-1: it has not).
   */
  private riderHitAt = -1;
  private riderContactId = -1;
  private lashHit?: { owner: number; x: number; y: number; at: number } | undefined;
  private beadHit?: { owner: number; x: number; y: number; at: number } | undefined;
  private readonly singleBoltFlights = new Map<number, Hazard>();
  private readonly toadFlights = new Map<number, Hazard>();
  private boltHit?: { shot: Hazard; at: number; x: number; y: number } | undefined;
  /** The word of the player's `flashing` (setFlashing). */
  private flashing: string = FLASHING.on;
  private riderHitAngle = 0;
  /** The tick at which the safety his last hit began ends (R63); -1 where he was never hit. */
  private riderHitSafeUntil = -1;
  /** The tick of his last rise (the event `revived`); -1 where the scene saw none. */
  private riderRoseAt = -1;
  private riderFaced: 1 | -1 | 0 = 0;
  private riderTurnedAt = -1;
  /** The tick of his turn before that one; -1 while he has turned once or never (kit/REQUESTS.md R22). */
  private riderTurnedBefore = -1;
  /**
   * The tick a whole flip to his facing would have begun for him to stand where he stands now (the rider's
   * painter's ask of Dec 3, 2026, 8:03 AM MT: a third turn inside a second still jumped with `sinceBefore`
   * alone). It may lie before tick 0 and need not be whole; whether he ever turned is `riderTurnedAt`'s to say.
   */
  private riderTurnFrom = 0;
  /**
   * The rider's gait (src/contracts/world.ts, WorldItem.gaitFrom; the lead's R54, sc51 of Dec 9, 2026, 4:37 PM
   * MT; the knight's painter's count of 4:39 PM MT). `riderRode`: whether he rode at the last step of the
   * rules the scene saw (he stands where his item's `speed` is 0); he stands before the first.
   * `riderGaitFrom`: where a whole swing to his gait would have begun, IN THE SCENE'S OWN COUNT (the world's
   * tick and all it has stood, stoodBefore), so that the swing runs on while the world stands and the next
   * change takes it up where it stood by then; it may lie before tick 0 and need not be whole.
   * `riderGaitTold`: false until he first sets off.
   * PICK (Rule 24; the contract says "earlier by the gate's ticks the world has stood since, as `sweepAt`
   * is" and names no clock for `now - gaitFrom` at the next change): the one count for both, so the word a
   * picture carries and the word the next change counts from are the same word. To undo: keep the world's
   * tick here and take off what the world stood in list() alone.
   */
  private riderRode = false;
  private riderGaitFrom = 0;
  private riderGaitTold = false;
  /** A hazard's id to the tick the scene first saw it: where its tell began. */
  private readonly hazardSeen = new Map<number, number>();
  /** The rings of the kegs and of the Great Barrel as the state held them after the last tick (kegs.ts): id to look of its burst, middle and radius. */
  private readonly kegRings = new Map<number, { look: NonNullable<ReturnType<typeof burstOf>>; x: number; y: number; r: number; fromX: number; fromY: number; pawSide?: number }>();
  /** The Great Barrels that stand on their spots in the picture being listed (kegs.ts), by their feet. */
  private readonly barrels: Hazard[] = [];
  /** The solids the ring wall of this picture says (wall-solids.ts), and the ones made so far: used again from picture to picture. */
  private readonly wallSolids: WallSolid[] = [];
  private readonly wallSolidsMade: WallSolid[] = [];
  /** The figures of the rows in this picture (row-figures.ts), the highest first; used again from picture to picture. */
  private readonly rowFigures: { x: number; y: number; r: number; look: string; facing: 1 | -1; form: EnemyForm }[] = [];
  /** The land rules' patches that fade after their live time (patch-fades.ts; the mapper's row O1898): the scene's own copies, moved once a tick. */
  private readonly patchFades = new PatchFades();
  private readonly acolyteBreak = new AcolyteBreak();
  // One Cinder per corpse. Only the scene keeps a consumed impact; never
  // extend its place in the rules' hazard list or the land's pulse cap.
  private readonly cinders = new Map<number, Hazard>();
  private readonly impactSnaps = new Map<number, Hazard>();
  private readonly cinderFade = ticksOf(enemyCardNumber(CINDER_FALL, 'Recovery', 'time_s'));
  /** The rolling kegs (kegs.ts, rollOf), by their hazard: the tick told, how far the front was along the lane then and at the tick before. */
  private readonly kegRolls = new Map<number, { tick: number; flown: number; before: number }>();
  // Reuse the rolling prop's identity on the landing tick. Only the
  // live burst decides whether and where to draw it (censerImpactOf).
  private readonly censerRolled = { tick: -1, id: 0, owner: 0 };
  /** The rolling kegs of the picture being listed, the highest first (the array's objects are used again; how many are in use is the picture's own count). */
  private readonly rollsNow: { id: number; x: number; y: number; half: number; heading: number; flown: number; from: number; until: number }[] = [];
  /**
   * The walls' clip (src/sim/contract/clip.ts; wall-clip.ts): the walls a clipped mark is cut by, as the
   * contract's clipWalls gives them, and each clipped hazard's cut by its id. Both are worked once for a
   * tick of a state's list of solids and kept for its pictures: walls do not move between two ticks.
   */
  /** The solids of a walled map's edge the picture shows (list), kept between its two places in the list. */
  private readonly edge: Solid[] = [];
  private clipWallsNow: readonly Solid[] = [];
  private clipTick = -1;
  private clipSolids: readonly Solid[] | undefined = undefined;
  /** How many times the walls of the clip were read anew (clipsFor): a shadow worked at another count is worked again. */
  private clipRev = 0;
  /** Each clipped mark's shadow by the hazard's id (shadowOf): kept while the mark is listed, its lists used again. */
  private readonly shadows = new Map<number, Shadow>();
  /** Each other mark's boxes of the clip's walls by the hazard's id (wallsOf; OWED O3080): made at the first picture a wall reaches it, kept while it is listed, its lists used again. */
  private readonly firstWalls = new Map<number, WallBoxes>();
  private readonly clips = new Map<number, { x: number; y: number; r: number; dir: number; half: number; cut: CutPiece[] | null }>();
  /**
   * The weapon's shapes the scene saw (kit/REQUESTS.md R24), by the shape's id: where it lay at the last tick
   * it was in the rules' list, how far it moved in that tick, and the tick it was last in the list.
   */
  private readonly shapesSeen = new Map<number, SeenShape>();
  private bowRelease?: { tick: number; angle: number } | undefined;
  /** Centre line touched by a reflected stone on this tick, including a bounce on release. */
  private readonly stoneRails = new Map<number, { x: number; y: number }>();
  private readonly shapeKept = ticksOf(SHAPE_KEPT_S);
  /** The ticks a spent Rune Stone is listed on (kinds.ts, stoneSpentTicks). */
  private readonly stoneSpent = stoneSpentTicks();
  /** The longest whole life of a short show of the rules, in ticks (kinds.ts, shortShowTicks). */
  private readonly shortShow = shortShowTicks();
  /**
   * How many ticks a shape that left the rules' list is listed on: the scene's short time (SHAPE_KEPT_S); a
   * mutation line's circle of one tick, the flash's own life less its own tick (kit/REQUESTS.md R91, the
   * lead's ruling of Dec 4, 2026, 7:51 AM MT, the effects' painter's ask: the circle listed `LIFE_S.burst`).
   * THE LEAD'S RULING OF Dec 7, 2026, 3:12 AM MT: "keptAfter gives a one-tick circle of a line LIFE_S.burst
   * less one again": since the death's burst lives the plan's Steel fade (deathBurst, below) the circle had
   * followed it, and every line's flash (the Storm's strike, the breath, the pulse), which its painter plays
   * over the kept time (keptUntil), showed longer and ran slower. The two lives are apart now: R91's own
   * sentence, "the blight's stain on the floor lasts as long as the splash on the dying body", is no longer
   * so (the stain ends first); the Blight's burst at a death is drawn from the `burst` item and is not cut.
   * Counted on the scene's own clock, as the burst's life is: where the world stands at a gate both run on
   * by the gate's ticks (shapes, "a short show of the rules").
   */
  /**
   * True for a SHORT SHOW of the rules: a weapon's shape that the scene MAY let run out on its own clock
   * where the world stands (the effects' painter's ask of Dec 6, 2026, 1:13 AM MT, on the knight's stroke
   * caught on the step a level is earned and hung behind the cards for the whole hand; the lead's ruling of
   * 1:12 AM MT: "the scene lets a short show of the rules run out on its own clock while the hand is open").
   * WHICH SHOW RUNS, AND WHEN, is the word of kinds.ts (SHOW_RUNS_OUT_WHEN; the lead's order of Dec 7, 2026,
   * 2:23 AM MT: a show that ran out under a hand still struck when the world went on, with no picture):
   * today one on its last tick when the world stops, and every one after a run's end; a show with life left
   * stands with the world and goes on from where it stood. Where it runs, its `t` goes on by the gate's
   * ticks, it ends, it is kept its kept time and is listed no more.
   * A show is one whose END THE RULES HAVE TOLD and whose whole life is short (kinds.ts, shortShowTicks):
   *  - its `until` lies ahead of the world's tick, or it was such a show a tick ago and its `until` stands
   *    (its last tick); or it is a mutation line's circle of one tick (isLineFlash, R91, a reading the scene
   *    holds already);
   *  - never a shot in flight, and never a shape whose `until` is the world's tick with no word before it: a
   *    thing that stands in the world (a ball, a smoke, a waiting shield) is written so on every tick, and it
   *    stands with the world.
   * PICKS: (a) every stand of the world, not the hand's alone, as the scene's own marks run (Effect): a
   * pause and a prompt let it run out too; to undo, ask the gate's kind here. (b) NOT TOLD APART BY ITS
   * TICKS: a show of ONE tick that is no line's circle (a burst, a thread, a beam's flash) is written
   * `from: now, until: now`, as a standing thing's first tick is. The contract's word WeaponShape.show (T51)
   * tells it, and is read first; a weapon that does not fill the word leaves such a show standing for the
   * whole stand still.
   */
  private isShortShow(sh: WeaponShape, it: DrawItem, now: number, wasOne: boolean): boolean {
    if (sh.flight === true) return false;
    // THE RULES' OWN WORD (T51, src/sim/contract/types.ts, WeaponShape.show; src/contracts/world.ts at the
    // item's `shape`: "A show is a shape that says so ... and, where it does not say the word, a shape of no
    // flight whose told life is under the scene's short time"): a shape that says it is a show, whatever its
    // ticks, so a show of one step caught on the step the world stops runs out (PICK (b) above, cured for
    // every weapon that fills the word). A shape that does not say it is read by its ticks, as before.
    if (sh.show === true) return true;
    if (sh.until - sh.from >= this.shortShow) return false;
    return sh.until > now || wasOne || isLineFlash(it);
  }
  /**
   * A SWEEP OF THE WINGS (kinds.ts, WING_LOOK, PICK (a)): the Holy line's event `weaponFired` on a tick on
   * which the rules list a box of the look begun on that tick. Asked after the events and the shapes of a
   * tick are read; a tick the scene is told again while the world stands sweeps once.
   */
  private wingSwept(state: State, now: number): void {
    const wing = this.wing;
    if (wing.fired !== now || wing.tick === now) return;
    let n = 0;
    // His facing as drawn (the rider's item's `facing`) and his way on the ground (aim.ts, aimAngle, as the
    // Charge's block says it), of this tick: the two words of the sweep's boxes (row O2121; fx174 (1)(b)).
    const facing = state.rider.facing;
    const angle = aimAngle(state);
    for (const sh of state.shapes ?? NO_SHAPES) {
      const s = sh.shape;
      if (sh.weapon !== WING_LOOK || s.kind !== WING_SHAPE || sh.from !== now) continue;
      if (n === 0) wing.boxes.length = 0;
      n++;
      // The box whole, where the rules laid it on this tick (mutation.ts, holy: from the knight out, across
      // his way): the light is listed there through its life (row O2121; fx174 (1)(a)).
      const box: WingBox = { id: sh.id, slot: sh.slot, form: sh.form, x: s.x, y: s.y, hx: s.hx, hy: s.hy, wide: s.w, facing, angle };
      wing.boxes.push(box);
      wing.swept.set(sh.id, box);
    }
    if (n === 0) return;
    wing.tick = now;
    wing.born = now + this.stoodBefore;
  }
  /**
   * What the scene's own clock is ahead of the world's tick for the last sweep: the gate's ticks the world
   * has stood since it (kinds.ts, WING_LOOK, PICK (c)). `stood` is what the world has stood by the picture
   * in hand. To undo the pick: return 0.
   */
  private wingOff(stood: number): number {
    return stood - (this.wing.born - this.wing.tick);
  }
  /** True where the wing's light is listed by the row: with Flashing on alone (kinds.ts, WING_LOOK, PICK (d)). */
  private wingLit(): boolean {
    return this.flashing === FLASHING.on;
  }
  /** True for a shape of the rules that is a box of a sweep, where the row lists the light in its place. */
  private isSweptBox(id: number): boolean {
    return this.wingLit() && this.wing.swept.has(id);
  }
  /**
   * A STAMP OF A TRAIL IS COUNTED ONCE, ON THE TICK THE SCENE FIRST SEES IT (row O2797; the lead's ruling
   * scene239 (2) and (3) (c): "counted from 0 at the first stamp of an unbroken run; a stop begins a new run
   * at 0"; it "does not change while its stamp lives"). From the shapes alone (src/sim/weapons/mutation.ts,
   * fire): the first stamp of a run begins where it ends; every later one begins, to the number, where the
   * stamp before it ended. The stamp before it is the newest stamp the scene holds that ends there; this
   * one is its `after` and that one this one's `before`. The rules count a shape's id on and give none
   * twice (src/sim/weapons/frame.ts, writeShapes), so an id kept here names that stamp or none.
   * PICK (the ruling names no case of a later stamp that begins where it ends, nor of one that begins on no
   * stamp's end; the rules lay neither while the knight travels): each begins a run. To undo: the line of the
   * return below, and the test of the two places in the loop.
   */
  private countStamp(id: number, stamp: SeenShape): void {
    const it = stamp.item;
    stamp.nth = 0;
    if (it.x === it.x2 && it.y === it.y2) return;
    for (const [other, seen] of this.shapesSeen) {
      if (other === id || seen.nth === NO_STAMP) continue;
      if (seen.item.x2 !== it.x || seen.item.y2 !== it.y) continue;
      stamp.nth = seen.nth + 1;
      stamp.before = other;
    }
    const before = this.shapesSeen.get(stamp.before);
    if (before !== undefined) before.after = id;
  }
  /**
   * THE TWO WORDS OF A TRAIL'S STAMP, AT EVERY LISTING OF IT (row O2797; kinds.ts, DrawItem.joined, nth; the
   * lead's ruling scene239 (3) (d): `joined` "says what stands at the step of the picture; an end whose
   * neighbour has run out is no longer joined"): its number as counted (countStamp), and an end joined where
   * the neighbour of that end is in the rules' list on the picture's tick. Nothing on an item that is no
   * stamp, nor on a stamp the scene was told no tick of.
   * PICK (the ruling says nothing of a stamp the scene lists a short time after its end, SHAPE_KEPT_S): it
   * keeps its number and says its ends by the same word, and it is no neighbour that stands. To undo: the
   * call in the loop of the kept shapes (shapes).
   */
  private stampWords(it: DrawItem, id: number, now: number): void {
    const stamp = this.shapesSeen.get(id);
    if (stamp === undefined || stamp.nth === NO_STAMP) return;
    const before = this.shapesSeen.get(stamp.before);
    const after = this.shapesSeen.get(stamp.after);
    const near = before !== undefined && before.tick === now;
    const far = after !== undefined && after.tick === now;
    // The first point and its wider successor share a centre, but not a radius.
    // Keep the join for ordering; only the wider cap should supply the paint.
    if (near && before.item.x === before.item.x2 && before.item.y === before.item.y2 && before.item.size < it.size)
      it.trailCap = 'wider';
    if (far && it.x === it.x2 && it.y === it.y2 && it.size < after.item.size)
      it.trailCap = 'covered';
    it.nth = stamp.nth;
    it.joined = near ? (far ? 'both' : 'near') : far ? 'far' : 'none';
  }
  private keptAfter(it: DrawItem): number {
    // The Charge's shield is not kept on (kinds.ts, CHARGE_ARMED): it ends on the first tick the rules list it no more.
    if (isChargeShield(it)) return 0;
    // The Lance's lane is kept as long as the rules told it live, both ends counted (kinds.ts,
    // SHAPES_KEPT_THEIR_LIFE): the words are the item's own, `stateSince` its `from` and `until` its last tick.
    if (isShapeKeptItsLife(it.look, it.shape) && it.state === SHAPE_LIVE && it.stateSince !== undefined && it.until !== undefined) {
      return Math.max(0, it.until - it.stateSince + 1);
    }
    // A spent Rune Stone is kept the time of its own cue (kinds.ts, STONE_SPENT_CUE; row O2866).
    if (isSpentStone(it.look, it.shape)) return this.stoneSpent;
    return isLineFlash(it) ? this.life.burst - 1 : this.shapeKept;
  }
  /**
   * The Unbroken Charge's block (kinds.ts, CHARGE_BLOCK): the tick of the rules' last beat `block` of the
   * fusion, by the marks' own count (stoodBefore), or -1; the rules' own tick of it, its slot and the slot's form.
   */
  private chargeBlock = { born: -1, tick: -1, slot: 0, form: '', angle: 0, from: undefined as DrawItem['from'] };
  /**
   * Impacts without a hit shape: shatters, lightning jumps/returns and blocked hits share a bounded
   * list. Keep the tick by the marks' own count (stoodBefore), the rules' own tick of it, its place, its
   * slot and the slot's form, and the id of its item; the oldest first. One whose life is spent is dropped
   * at the next beat; at the cap of the marks (EFFECT_CAP) the oldest gives way.
   */
  private fusionImpacts: {
    look: string; beat: string; life: number; born: number; tick: number; x: number; y: number;
    slot: number; form: string; id: number; from: DrawItem['from']; returning: boolean;
  }[] = [];
  private impactCount = 0;
  private listFusionImpacts(clock: number, a: number, rx: number, ry: number, belowWarnings: boolean): void {
    for (const s of this.fusionImpacts) {
      const onVictim = s.beat === MAELSTROM_SHATTER || s.look === 'stormward_snares';
      if (onVictim !== belowWarnings) continue;
      const age = clock - s.born;
      if (age < 0 || age >= s.life || !lookFor('shape', s.look, s.form)) continue;
      const it = this.item('shape', s.id, s.x, s.y, 0);
      it.x2 = rx; it.y2 = ry;
      it.look = s.look;
      it.form = s.form;
      it.value = s.slot;
      it.shape = MAELSTROM_SHATTER_SHAPE;
      it.state = s.beat;
      it.from = s.from;
      if (s.returning) it.what = 'return';
      it.stateSince = s.tick;
      it.facing = 1;
      it.t = clamp01((age + a) / s.life);
    }
  }
  /**
   * THE WING SWEEP (kinds.ts, WING_LOOK; the lead's rows of Dec 7, 2026, 5:29 AM MT): the rules' tick of the
   * last event `weaponFired` of the Holy line (`fired`, -1: none), and the last SWEEP: its tick by the
   * marks' own count (`born`, as the Charge's block is counted), the rules' own tick of it (`tick`, -1:
   * none), and the two boxes as the rules laid them on that tick: the rules' id, slot and form of each, its
   * half length and its half width, and the side of his way it lies out to. `swept`: the rules' ids of the
   * boxes of every sweep the scene still keeps as seen (shapesSeen), the last one's and an earlier one's a
   * second sweep overtook: none of them is listed as the rules laid it while the row lists the light.
   */
  private readonly wing = { fired: -1, born: -1, tick: -1, boxes: [] as WingBox[], swept: new Map<number, WingBox>() };
  /** How many steps the wing's light is listed: the steps the knight's wing is open (kinds.ts, wingOpenSteps). */
  private readonly wingLife = wingOpenSteps();
  /** How many ticks a puff of the shuffle dust is listed (kinds.ts, shuffleDustTicks). */
  private readonly dustLife = shuffleDustTicks();
  /** How many ticks a kick of the Badger's hoof dust is listed: one stride of the gallop (kinds.ts, RING_HOOF_DUST; the effects' painter's strideTicks). */
  private readonly hoofLife = strideTicks();
  /** The Moth's dust clouds as the scene saw them on the last tick (dust-cloud.ts), how many ticks one hangs and how many a fanned one is listed (kinds.ts, RING_DUST_CLOUD). */
  private readonly dustClouds = new DustClouds();
  private readonly cloudLife = dustCloudTicks();
  private readonly fanLife = dustFanTicks();
  /** The words of the mount's mutation in the knight's item (mount-look.ts; kit/REQUESTS.md R120). */
  private readonly mountLook = new MountLook();
  /** The moment of the picture being listed, in ticks of the rules and the share between two (list). */
  private listNow = 0;
  private facingMarkAngle = 0;
  private mealBox: LaidBox | undefined;
  /** The breath's items of the picture being listed (kinds.ts, BREATH_FROM_THE_MUZZLE): each takes the muzzle's point once the knight's item stands. */
  private readonly breaths: DrawItem[] = [];
  private readonly sweepLights: DrawItem[] = [];
  /** The direction of the breath being aimed (list): one pair, written anew for each. */
  private readonly breathWay = { x: 1, y: 0 };

  /**
   * The shake (game-plan/BALANCE-feel.md l.177). Its strength is the trauma, a share of the ceiling, at the
   * last tick and at the one before. PICK (the line says "exponential decay `camera_shake_decay_s = 0.22 s`"
   * and not what the length measures): each tick the trauma loses one part in the decay's ticks, so over the
   * decay's length it falls to about 0.36 of itself; under the tolerance of standin-style.ts it has ended.
   * By plain arithmetic and no exponent of the machine, so every machine gives the same picture.
   */
  private readonly shakeBy = shakeNumbers();
  private readonly shakeKeeps = 1 - 1 / ticksOf(this.shakeBy.decayS);
  private readonly shakeSpan = ticksOf(this.shakeBy.decayS);
  // PICK: use the square root of the decay length for a shorter attack, without a second timer.
  // Trauma still sets the immediate ceiling and the culling margin. Only the visible move eases in.
  private readonly kickRise = 1 / Math.sqrt(this.shakeSpan);
  private kickBefore = 0;
  private kickNow = 0;
  private kickTarget = 0;
  private readonly shakeNoise = sharedShake ??= shakeTables(this.shakeSpan);
  /** The player's Screen shake as a share from 0 to 1 (setScreenShake); the setting's start until it is handed. */
  private shakeShare = this.shakeBy.share;
  private traumaNow = 0;
  private traumaBefore = 0;

  /** The last locked ring of a boss seen, and the tick its boss died (-1 while it lives): the band's fade. */
  private ringSeen: { id: number; x: number; y: number; r: number; gates: readonly RingGate[] | undefined } | null = null;
  /**
   * The spot the ring is drawn on (shownRing) at the last tick the scene was ticked with and at the tick
   * before it, so that the ring lies between two ticks as every body does. `fight` -1: none is kept.
   */
  private readonly ringAt = { fight: -1, tick: -1, x: 0, y: 0, px: 0, py: 0 };
  private readonly ringDrawn = { x: 0, y: 0 };
  /** The ground's word of a lord's locked ring, used again at every picture. */
  private readonly lordRing = { x: 0, y: 0, r: 0 };
  /** The depths of a walled map's four walls for the view that stands (kinds.ts, mapWallDepths): one object, filled anew a picture. */
  private readonly wallDepths = { x0: 0, x1: 0, y0: 0, y1: 0 };
  /**
   * The four walls of a walled map as this picture draws them (wallBodiesOf), in the order they are listed
   * (kinds.ts, MAP_WALL_IDS: x0, x1, y0, y1): each a long solid's body (its middle, its half spine, its
   * radius), whether the ground has that bound (`stands`) and whether the picture reaches past it (`shown`:
   * the wall's item is then listed). Filled anew a picture.
   */
  private readonly wallBodies: WallBody[] = [wallBody(MAP_WALL_IDS.x0), wallBody(MAP_WALL_IDS.x1), wallBody(MAP_WALL_IDS.y0), wallBody(MAP_WALL_IDS.y1)];
  /** The same four walls as a mark's line is told of them (kinds.ts, DrawItem.paintCut): each wall's box, filled anew a picture with its body. */
  private readonly wallBoxes: PaintBox[] = this.wallBodies.map(() => ({ x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0 }));
  /**
   * What a line is handed, by WHICH walls cut it (a bit a wall, in the walls' order): one object for each
   * choice of the four, its list the boxes of those walls in that order, made at its first use and used again
   * at every picture (the boxes' numbers are the picture's; the lists never change).
   */
  private readonly lineCuts: ({ boxes: PaintBox[] } | undefined)[] = [];
  /**
   * THE LOCKED RING'S FENCE of this tick or picture (fenceOf): the rules' own face (BossRing x, y, r), filled
   * anew where a ring stands locked. One object and one cut of it, handed on every mark that passes the face
   * (hazard; src/contracts/world.ts, WorldItem.paintCut, `ring`); nothing is made a picture.
   */
  private readonly fence = { x: 0, y: 0, r: 0 };
  private readonly fenceCut: NonNullable<DrawItem['paintCut']> = { ring: this.fence };
  private fenceStands = false;
  /** A line's cut that has the walls' boxes and the fence both, by the walls' cut it stands beside (fencedOf). */
  private readonly fencedCuts = new Map<object, NonNullable<DrawItem['paintCut']>>();
  private ringDiedAt = -1;
  /** Where in the list of the picture being made the marks stand that are listed once more as their line (list; R123). */
  private readonly lined: number[] = [];
  /** Where in the list of the picture being made the marks stand that are listed once more as their edges (list; kinds.ts, DrawItem.edges). */
  private readonly edged: number[] = [];
  /** The casts of this picture's patches, by the cast's number (castsOf), and the patches they are made of. */
  private readonly casts = new Map<number, CastDisc[]>();
  private readonly castMembers: Hazard[] = [];
  /** The boards of the picture being listed, by cast (kinds.ts, DrawItem.board; boardsOf). */
  private readonly boards = new Map<number, BoardBox[]>();
  /**
   * The line's switch as this model reads it (kinds.ts, MARK_LINE_LISTED; addendum 029, rule 9): the game
   * never turns it. A dev page and a test do, to set the two pictures side by side (rule 10: "beside the
   * same without the line").
   */
  markLine: boolean = MARK_LINE_LISTED;
  /**
   * The switch of the edges over the weapons' shapes as this model reads it (kinds.ts, MARK_EDGES_LISTED):
   * the game never turns it. A dev page and a test do, to set the two pictures side by side.
   */
  markEdges: boolean = MARK_EDGES_LISTED;
  /** Whether a harmless patch's tell is listed over its own maker while he stands on it (kinds.ts, TELL_OVER_ITS_MAKER; row O1730): a test takes it off or on by name. */
  tellOverMaker: boolean = TELL_OVER_ITS_MAKER;
  /** The tells of the picture being made that are listed after the bodies and not among the marks (list; kinds.ts, isTellUnderItsMaker). */
  private readonly raised: Hazard[] = [];
  /** Whether a land rule's patch that ran out is listed on through its fade (kinds.ts, PATCH_FADE_LISTED): a test takes it off or on by name. */
  patchFade: boolean = PATCH_FADE_LISTED;
  /**
   * Whether a mark's line is handed the map's walls that cut it (lineCutOf; the lead's ruling of Dec 6, 2026,
   * 12:02 AM MT): the game never turns it. A dev page and a test do, for the picture as it was before the
   * ruling beside the picture now (dev/line-wall.mjs).
   */
  lineWallCut = true;
  /**
   * The share of a body's picture that may show beside a standing solid or over its top and the body still
   * counts as hidden (give-way.ts, BODY_SLIVER_SHARE; row O1264): the game sets it nowhere. A test sets the
   * share it proves with, and a dev page the shares of a sheet.
   */
  bodySliverShare: number = BODY_SLIVER_SHARE;
  /** The rules' view at the last tick shown to the model and at the one before it: a picture lies between the two. */
  private viewNow: ViewAt | null = null;
  private viewBefore: ViewAt | null = null;
  /**
   * Reduce motion (BALANCE-feel.md l.178), the scene's side. The zoom's steps are the rules' own (src/sim/rider,
   * the manager's point 7 of Dec 2, 2026, 9:39 PM MT): the picture is the rules' rectangle on every tick, and
   * the scene draws each step as a cross-fade. The last cut: the tick the rules' zoom stepped (-1 for none)
   * and the rules' rectangle of the tick before it. `zoomStood`: the zoom did not change at the last tick.
   */
  private reduceMotion = false;
  /** The player's Guide arrows (setGuideArrows). */
  private guideArrows = true;
  /** The window in points of the screen and the app's two sizes of a figure (setScreen); 0 and null: no screen told. */
  private screenWidePt = 0;
  /** The pixels of the canvas in a point of the screen (setScreen): what the room between two stacked numbers is said in (kinds.ts, NUMBER_CLEAR_PX). */
  private screenPxPerPt = 1;
  private screenTallPt = 0;
  private figuresPt: { big: number; plain: number } | null = null;
  private cutAt = -1;
  private readonly cutFrom: Camera = { x: 0, y: 0, w: 0, h: 0 };
  private zoomStood = true;
  private readonly cutFades = ticksOf(cutFadeS());
  private readonly wallRises = ticksOf(arenaWallRisesS());
  private readonly bandFades = ticksOf(arenaBandFadesS());

  /** Each living elite's place at the last tick, by his id; and the elites going off (eliteGoing). */
  private readonly elitePlace = new Map<number, ElitePlace>();
  private goings: Going[] = [];
  /** The elites going off that the last list shows, in its order: each has a cue among the scene's marks. */
  private readonly goingBy = eliteGoing();
  private readonly goingLasts = ticksOf(this.goingBy.lastS);
  /** The elites coming on whose cue is not done, by their ids, in the order they began (kinds.ts, RING_COMING). */
  private readonly comings = new Map<number, Coming>();
  private readonly comingLasts = ticksOf(eliteComingS());
  private readonly comingFrom = eliteComingFromL();
  /** What the hold of a coming cue is asked with and what it answers, used again at every cue (comingHold). */
  private readonly holdAsk: ComingHoldAsk = { x: 0, y: 0, upright: false, radius: 0, field: { left: 0, right: 0, top: 0, bottom: 0 }, pointL: 0 };
  private readonly holdAt = { x: 0, y: 0 };
  /** The HUD's parts over the field in the view of a picture, used again at every cue (list(), the gold cue). */
  private readonly holdParts: ComingPart[] = [];
  /** The rectangles holdParts is filled from, made once and written again (a picture makes none of its own). */
  private readonly holdPartPool: ComingPart[] = [];
  /** The elites whose going cue or coming cue the pictures of the last tick list (cuedBodies). */
  private readonly cued: number[] = [];
  private readonly pool: DrawItem[] = [];
  private used = 0;
  // Ground loot and the under-rider sweep share only these slots, never a
  // combat item. Both callers set look; only the sweep adds flight fields.
  private readonly lootPool: DrawItem[] = [];
  private lootUsed = 0;
  private readonly stampLoot = (kind: 'gem' | 'coin', id: number, x: number, y: number): DrawItem => {
    const it = this.lootPool[this.lootUsed++] ??= blankItem();
    it.kind = kind; it.id = id; it.x = x; it.y = y; it.size = this.loose;
    it.state = undefined; it.angle = 0; it.flags = 0;
    this.out.push(it);
    return it;
  };
  /** The parts of the swept fans of a picture (DrawItem.part), used again at the next: `partsUsed` of them are in this one. */
  /**
   * The parts handed on in a picture (frontPart), kept by the keys they carry so that "A key that is not
   * named for a word is absent on it" (src/contracts/world.ts, WorldItem.part) and nothing is made a picture:
   * one list and one count for each set of keys (PART_KEYS).
   */
  private readonly parts: FrontPart[][] = PART_KEYS.map(() => []);
  private readonly partsUsed: number[] = PART_KEYS.map(() => 0);
  private out: DrawItem[] = [];
  private readonly bodies: { enemy: Enemy; x: number; y: number; level: number }[] = [];
  private readonly bodyPool: typeof this.bodies = [];
  /** The sparks and the death bursts of the picture being listed that lie with their bodies (list), in their order; the records are kept from picture to picture. */
  private readonly ofBody: OfBody[] = [];
  private readonly ofBodyPool: OfBody[] = [];
  /**
   * Where a foe's spark and the burst of its death are listed (kinds.ts, SPARKS_LIE): with the body they are
   * of, by the lead's order fx57 (b). The fallback of that row and the list as it was are the two other words.
   */
  sparksLie: SparksLie = SPARKS_LIE.withBody;
  /**
   * A FIGHT'S CHEST IS SHOWN FROM THE FADE OF THE LAST DEATH PICTURE (the lead's sc173 of Dec 10, 2026, 8:47 AM
   * MT, on the giants' painter's finding on the stored ride la1-1-none-seed-0: "the chest of the first giant
   * is drawn in front of his boots from the first step of his death, while he still stands and flinches ...
   * the chest is shown from the fade of the last death picture; the rules own moment of the drop
   * unchanged"). The plan names the drop (game-plan/GAME-PLAN-systems.md l.68, "each drops a chest when
   * killed"; ENEMIES-bosses.md l.223 and l.231, the death's times) and no line names the tick a chest is seen.
   * The chests a painted body of a fight dropped as it died, each with the tick it is first listed
   * (bodies.ts, deadFightLastKeyTicks) and the place of its drop: not listed before, and the ring of its
   * drop begins with it.
   * PICKS, each inside the scene's list:
   *  - WHICH CHESTS: one of a boss or a war chest (ChestSource), where a body of a fight (bodies.ts,
   *    FIGHT_FORMS) that a painter answers for is killed in the same tick. A body no painter answers for
   *    plays no death (the burst is its death): its chest is listed at the drop. An elite's is listed at the
   *    drop as before: the scene is told no time of an elite's death but how long it is listed.
   *  - THE RING goes with the chest (the cue of a chest round nothing, spent before the chest is seen,
   *    says nothing): it is born the tick the chest is first listed, its life as ruled. A chest taken
   *    before it is shown lays none.
   *  - ASKED ONCE, at the drop, of the painters registered then.
   * To undo: `chestAfterDeath` off.
   */
  chestAfterDeath = true;
  private readonly chestsHeld: { id: number; from: number; x: number; y: number }[] = [];
  /** The events of the tick in hand (tick), for a case that must read another event of its tick. */
  private tickEvents: readonly SimEvent[] = [];
  private readonly impacts = new Map<number, Extract<SimEvent, { type: 'enemyHit' }>>();
  private lordImpact: Extract<SimEvent, { type: 'enemyHit' }> | undefined;
  /** The items of the bodies with a health mark in the picture being listed (list, the health marks): by a body's id, his own item as his painter is handed it. */
  private readonly barBodies = new Map<number, DrawItem>();
  /** How far over its place the top of the health mark of each body is in the picture being listed, in L (list, the health marks and the rows of status marks): by a body's id. */
  private readonly markTops = new Map<number, number>();
  /** The parts laid by their bosses in the picture being listed (list, partsUnder): by a part's id, the body that holds it. */
  private readonly heldParts = new Map<number, Enemy>();
  /** Whether a painter of its own answers for the foot of each class of STONE_FOOT_CLASSES, in its order: asked at each picture (list). */
  private readonly stoneFeet: boolean[] = STONE_FOOT_CLASSES.map(() => false);
  /** The solids that stand in the picture being listed (kinds.ts, STANDING_SOLIDS): laid among the bodies, by their anchors. */
  private readonly standing: Standing[] = [];
  /** The records `standing` is filled from, kept from picture to picture: none is made anew. */
  private readonly standPool: Standing[] = [];
  /** The item a standing solid's painter is asked with, to measure its picture (measure.ts, turnedBoxOf): never listed. */
  private readonly probe: DrawItem = blankItem();
  /** The dead and the goings that lie before a standing solid, each as its place in its own list and the solid's place in `standing`: laid right after that solid. */
  /**
   * The dev page's RED CONTROL alone (dev/number-still.mjs; nothing of the game sets it): a damage number as
   * it was before O1633, standing at the blow's place and pushed straight down by the top strip.
   */
  numbersAsBefore = false;

  /**
   * The dev page's RED CONTROL alone (dev/number-stack-still.mjs; nothing of the game sets it): the numbers as
   * they were before the stack, each at its own place whatever stands there.
   */
  numbersUnstacked = false;
  /**
   * The health bar under the mount, for the SHEET'S page alone (mount-bar.ts): `under` lists it before every
   * enemy's body, the way the lead's ruling of Dec 5, 2026, 4:23 PM MT turned down; `over` is the game's.
   * Null, the game: over the bodies. A word of neither throws at the picture.
   */
  mountBarDev: string | null = null;
  /**
   * THE OTHER WAY OF A BAR OVER A BODY, for the dev page's clip alone (dev/bar-clip.mjs; the lead's order of
   * Dec 6, 2026, 3:15 AM MT, point 2: "your pick beside the other way (never lifted, the sword crosses the
   * bar)"): true, the bar holds its rest in every pose and is lifted for no picture. False, the game: lifted
   * where a pose is drawn up into it (list, the health marks). Nothing of the game sets it.
   */
  barHeldDev = false;
  /** Whether the player shows the health bar under the mount (setMountHealthBar); the setting's start until it is handed. */
  private mountBarOn = mountBarAtStart();
  /** How many numbers the stack's cap let go since reset() (stackNumbers; the ruling's (b) and (d)). */
  numbersLetGo = 0;
  /** The numbers born in the tick being taken, in the order of their hits (number; emptied by stackNumbers). */
  private readonly bornNumbers: Effect[] = [];
  /** The numbers the stack reads a newborn against, kept from tick to tick (none is made anew), and how many of them hold this tick. */
  private readonly stoodNumbers: StoodNumber[] = [];
  /** The numbers a newborn met on its way up (stackNumbers: "that stack"). */
  private readonly metNumbers: StoodNumber[] = [];
  /** The group a number born would step beside (stackNumbers): those it met, and those that stand by the same bodies. */
  private readonly groupNumbers: StoodNumber[] = [];
  /** The item a number is measured with by the stack: never listed. */
  private readonly numberProbe: DrawItem = blankItem();
  /** The box of a number about its own place as it is laid, measured by the stack. */
  private readonly stackBox: LaidBox = { x0: 0, y0: 0, x1: 0, y1: 0 };

  /** The boxes of a number and of its body's health mark as they are laid, measured anew at each use (keepUnder). */
  private readonly figureBox: LaidBox = { x0: 0, y0: 0, x1: 0, y1: 0 };
  /** The boxes the app names as covered for a damage figure (setCovered), four numbers a box: left, top, right, foot, in pixels of the window. Empty: none. */
  private coveredFigures: number[] = [];
  /** The boxes the app names as covered for what stands (setCovered, `standing`), four numbers a box as coveredFigures. Empty: none. */
  private coveredStanding: number[] = [];
  /** The box of the ground the edge of a walled map is drawn thin in at the picture in hand (thinUnder): left, top, right, foot, in L. Handed to the items, never copied. */
  private readonly thinBox: number[] = [0, 0, 0, 0];
  private readonly markBox: LaidBox = { x0: 0, y0: 0, x1: 0, y1: 0 };
  /** The box of a body's health mark as laid, for an aura's beginning (auraBegins): used again at every call. */
  private readonly auraBox: LaidBox = { x0: 0, y0: 0, x1: 0, y1: 0 };
  /** The auras of this picture that stand about the body that made them, two numbers each: the hazard's id, its maker's (hazard, auraBegins). */
  private readonly auras: number[] = [];
  private readonly beforeSolid: { dead: boolean; blast?: true; ash?: true; at: number; solid: number }[] = [];
  /** The tick of the last clearing of the field the rules said (the event fieldCleared); -1: none. */
  private fieldClearedAt = -1;
  private readonly markOutset = markOutsetL();
  /** The share a standing solid's part over its foot is seen through at: behind it a mark or a body, and the knight. */
  private readonly seenThrough = solidSeenThroughShare();
  private readonly overKnight = solidOverKnightShare();
  /** The ticks a standing solid takes to give way whole, and to come back (kinds.ts, solidGivesS): never under one. */
  private readonly givesTicks = Math.max(1, ticksOf(solidGivesS()));
  /** What each standing solid of the field keeps to give way by (give-way.ts), by its id; and the tick and the solids they were last decided for. */
  private readonly gives = new Map<number, GiveWay>();
  private givesTick = -1;
  private givesSolids: readonly Solid[] | undefined = undefined;
  /** The danger marks as painted at a tick, for decideGives alone: never a picture's list. */
  private readonly markItems: DrawItem[] = [];
  /**
   * The danger marks whose marker shows at the last tick (hiddenDangers; kit/addenda/041, hidden-mark.ts), the
   * entries to use again, the marks of a tick listed aside for it, the rectangle shown and what is drawn over
   * it on the ground, and the rectangles the app says its interface is drawn over, in shares of the window
   * (setDrawnOver); null: not told.
   */
  private readonly hidden: HiddenDanger[] = [];
  private readonly hiddenSpare: HiddenDanger[] = [];
  /**
   * The small health bars of the living bodies the last picture listed (listedBars), with the entries let go
   * to be used again, and the camera of that picture (pictureCamera): `barsCamOn` false for no picture yet.
   */
  private readonly bars: ListedBar[] = [];
  private readonly barsSpare: ListedBar[] = [];
  private readonly barsCam: Camera = { x: 0, y: 0, w: 0, h: 0 };
  private barsCamOn = false;
  private readonly hiddenItems: DrawItem[] = [];
  private readonly hiddenWin: GroundRect = { x: 0, y: 0, w: 0, h: 0 };
  private readonly hiddenCover: GroundRect[] = [];
  private hiddenCovers = 0;
  private drawnOver: readonly GroundRect[] | null = null;
  /** What is wanted of each column of the solid in hand (decideGives), and a list to work in. */
  private readonly wantLoss: number[] = [];
  private readonly wantOver: number[] = [];
  private readonly wantSpare: number[] = [];
  private readonly across = { from: 0, to: -1 };
  /** The solid in hand in the frame of its picture (give-way.ts, GiveWay.rot), for decideGives alone. */
  private readonly turnedShape: { kind: 'capsule'; x: number; y: number; hx: number; hy: number; r: number } = { kind: 'capsule', x: 0, y: 0, hx: 0, hy: 0, r: 0 };
  /** The items of the bodies that wind up or strike in the picture being listed (their striking parts are laid over the rider). */
  private readonly winders: DrawItem[] = [];
  /** The danger marks of a picture, in the order they are laid. */
  private readonly marks: Hazard[] = [];
  /** The circle of the body that runs a live lane, in the picture being listed (hazard): one kept, none made a picture. */
  private readonly runner: BodyCircle = { x: 0, y: 0, r: 0 };
  /** The moment of every body, for a painter of src/world/ (bodies.ts): its steady facing, its last hit, the dead. */
  private readonly moments = new BodyMoments();
  /** The Camp Looters' running bursts and the stray coins each has dropped (stray-coins.ts; kit/REQUESTS.md R162). */
  private readonly strayCoins = new StrayCoins();
  /** The leg of the Knife Flick the Runner tells now (flick-leg.ts; kit/REQUESTS.md R161). */
  private readonly flickLegs = new FlickLegs();
  /** The Hart's pale arrow of the link that stands (cutoff-arrow.ts; kit/REQUESTS.md R45). */
  private readonly cutoffArrows = new CutoffArrows();
  private readonly props = new PropSounds();
  private readonly brokenProps = new BrokenProps();
  private readonly goneBarriers = new GoneBarriers();
  /** Which barrier is which block of the Skylord, and the fight of the list being made (skylord-blocks.ts). */
  private readonly skylordBlocks = new SkylordBlocks();
  private fightNow: BossFight | null = null;
  private mirrorLock: { enemy: number; broken: number; x: number; y: number } | null = null;
  private readonly shotFlights = new ShotFlights();
  private readonly shardLife = ticksOf(enemyCardNumber(SHATTER_CARD, 'Recovery', 'time_s'));
  private readonly shardStops: { id: number; at: number; x: number; y: number; r: number; javelin?: number }[] = [];
  private readonly threadLife = ticksOf(glamourMeasures().dissolve);
  private readonly threadPops: { id: number; at: number; x: number; y: number; r: number }[] = [];
  private readonly raiseReleases: { id: number; at: number; x: number; y: number; look: string }[] = [];
  private readonly raiseBeat = Math.ceil(ticksOf(behaviourAttackNumber('Raise, Summoner', 'strike_s')) / 3);
  private readonly glamourOutlines = new Map<number, { x: number; y: number; r: number; at: number }>();
  private readonly glamourSteps = new Map<number, number>();
  private keepLane?: { at: number; box: Extract<AnyShape, { kind: 'box' }> } | undefined;
  private readonly budPuffLife = ticksOf(.3);
  private readonly budPuffs: BudPuff[] = [];
  private duchessFall?: { at: number; x: number; y: number; r: number } | undefined;
  private dueBud: ReturnType<typeof nextBud>;
  /** Whose missile each shot is (shot-by.ts; src/contracts/world.ts, WorldItem.by). */
  private readonly shotBy = new ShotBy();
  private readonly sawBody = (id: number): string | undefined => this.moments.bodyOf(id);
  /** The lines of the bolts the rules lay as several pieces, kept from their tell (bolt-paths.ts). */
  private readonly boltPaths = new BoltPaths();
  /** The bodies that left through a gate and are drawn on (gate-leaving.ts; O1082). */
  private readonly gateLeavers = new GateLeavers();
  // The gate fade and fallen sled outlive the role that released the team.
  private unhitchedSled: number | undefined;
  /**
   * The bodies a fight named as its boss in the stronger form (pictureOf; kit/REQUESTS.md R164): each one's
   * id from the first tick the scene saw its fight say so (tick), kept until the model is made anew (reset),
   * since the rules end the fight on the tick of his death (src/sim/boss/index.ts) and his dead body, his
   * blast, his ash and his leaving through the gate are listed after it. The Keep Warchief's banner has its own id.
   */
  private readonly strongerSeen = new Set<number>();
  /** The side a living body is drawn with at the tick in hand (bodies.ts), as an elite's kept place reads it; the tick and the rider's x it is asked with. */
  private sideAt = 0;
  private sideRiderX = 0;
  private readonly sideOf = (e: Enemy): -1 | 1 => {
    const side = this.moments.facingOf(e.id, this.sideAt);
    return side !== 0 ? side : facingAtFirst(e, this.sideRiderX);
  };
  private landId = '';
  private landCode = '';
  /** Whether the run's level is one from which the land's named elites are veterans (veteranBit). */
  private veterans = false;
  /** The shape word of a War Banner's outline on the run's level's land (rally-outline.ts, rallyShapeOf): read once a level, with the land's code. */
  private rallyShape: string = RALLY_ROUND;

  private readonly life = {
    flash: ticksOf(hitFlashS()),
    riderFlash: ticksOf(riderFlashS()),
    trace: ticksOf(LIFE_S.trace),
    spark: ticksOf(LIFE_S.spark),
    burst: ticksOf(LIFE_S.burst),
    ring: ticksOf(LIFE_S.ring),
    number: ticksOf(LIFE_S.number),
  };
  /**
   * The ticks the burst at a death lives: the plan's Steel fade by the data's name (kinds.ts,
   * deathBurstTicks), one life for every form. `life.burst` above is the stand-in's own figure and stays in
   * the chest ring's sum and in the kept time of a line's circle of one tick (keptAfter).
   */
  private readonly deathBurst = deathBurstTicks();
  /** The word of the player's Damage numbers (setDamageNumbers); the setting's start until it is handed. */
  private numbers = damageNumbersWord();
  private readonly loose = pickupSize();
  private readonly pull = new MagnetPull();
  private readonly riderR = riderRadius();
  /** The knight's places at a fight's seam from tick to tick (seam-roots.ts; WorldItem.roots). */
  private readonly seamRoots = new SeamRoots(this.riderR);
  /** The knight's place as this picture draws it (list): a raised barrier's item says his footprint by it (solidItem). */
  private readonly drawnRider = { x: 0, y: 0 };

  /**
   * The signals for the sound since the last taking: the drawn props that came into view and the looping ones
   * that left it (prop-sounds.ts). The caller hands each to the sound; the scene keeps none.
   */
  takeSignals(): PropSignal[] {
    return this.props.take();
  }

  /**
   * The danger marks whose marker shows on the step of the last tick() (kit/addenda/041, rule 4: "On every
   * step on which the mark's hidden share is `hidden_hazard_marker_share` or more AND the nearest paint of
   * the mark lies within `hidden_hazard_marker_reach_L` of the knight's place"), in the order of the rules'
   * list of hazards; none before a first tick and after a reset. For each: the hazard's id, its maker (-1
   * where no body laid it), the middle of its hidden paint on the ground, the share hidden and the gap to
   * the knight. The marker is "always on" (rule 1): the Guide arrows' switch does not reach it. The list and
   * its entries are the model's own and are used again by the next tick: copy what you keep. For the
   * interface, which lays the marker at the HUD-safe edge "on the side where the hidden paint lies" (rule 5).
   */
  hiddenDangers(): readonly HiddenDanger[] {
    return this.hidden;
  }

  /**
   * A DOOR FOR THE APP (floor reader 6's ask of Dec 10, 2026, 3:37 AM MT for the screens' app builder, on the
   * keeper's row O1829: the app's edge marker lay across the Ironclad Captain's small bar; the lead's order:
   * "the edge marker gives way to its own body"). The small health bars of the living bodies the last picture
   * listed, in the order listed: for each item of the kind `health` over a body, the body's id, the item's x
   * and y (the bar's middle, in L) and its size (the body's radius, in L). The place is the PICTURE's, not the
   * tick's: the body between its `prev` and its `pos` by the picture's share of a step, the lift as it stood
   * at that share (list, the health marks). None before a first picture, after reset() and while the Revive
   * prompt hides the bars. The picture before a cut (list, `beforeCut`) changes nothing here. The list and
   * its entries are the model's own and are used again by the next picture: copy what you keep.
   * PICK (Rule 24: a door of the scene's own, as hiddenDangers and cuedBodies; the ask leaves the name to the
   * scene): the bar under the mount (mount-bar.ts), a `health` item that is no body's, is not among them:
   * the app's marker points at a body. To undo: record it in mountBarItem with MOUNT_BAR_ID.
   * NOT in src/contracts/level-scene.ts: that line is the contract's owner's to write.
   */
  listedBars(): readonly ListedBar[] {
    return this.bars;
  }

  /**
   * The camera of the last picture (list, cameraAt): its middle and its size, in L, as State.view says its
   * own, with no shake in it (the shake is the drawing's own: `shake`). Between two ticks it lies between
   * the view of the tick before and State.view, so the app, which lays its marker by State.view, reads here
   * by how much the picture stands off it (floor reader 6's question (b)). Null before a first picture and
   * after reset(). The picture before a cut changes nothing here. The model's own: copy what you keep.
   * PICK (Rule 24: the ask names the question and no door): the whole rectangle and not an offset, so that
   * the app maps a place of listedBars to the window by the picture's own scale. To undo: this door.
   */
  pictureCamera(): Readonly<Camera> | null {
    return this.barsCamOn ? this.barsCam : null;
  }

  private letBarsGo(): void {
    for (const b of this.bars) this.barsSpare.push(b);
    this.bars.length = 0;
  }

  /** One more small health bar of this picture (listedBars). */
  private barListed(id: number, x: number, y: number, size: number): void {
    const b = this.barsSpare.pop() ?? { id: 0, x: 0, y: 0, size: 0 };
    b.id = id;
    b.x = x;
    b.y = y;
    b.size = size;
    this.bars.push(b);
  }

  /**
   * Where the interface is DRAWN over the window (kit/addenda/041, rule 3: "the paint under a drawn piece of
   * the interface (the top strip's pieces, counted piece by piece as they are drawn; the empty depth between
   * them hides nothing)"): the rectangles of its drawn pieces, each in SHARES of the window (x and w of its
   * width from its left side, y and h of its height from its top), or null for not told. The list is read
   * at every tick and never kept in part: the app may write in it between ticks.
   * PICK (the addendum names no door and no unit for the pieces; shares of the window stand at every view
   * of the field, since the interface does not grow with the field's zoom). To undo: this door.
   * Until it is told, the pieces the rules know (State.view.base.hudOver, the contract's hudOverGround) are
   * the only ones counted, and the top strip's own are NOT: a need of the scene, said in its report.
   */
  setDrawnOver(rects: readonly GroundRect[] | null): void {
    this.drawnOver = rects;
  }

  private letHiddenGo(): void {
    for (const h of this.hidden) this.hiddenSpare.push(h);
    this.hidden.length = 0;
  }

  /** One more rectangle of the ground a piece of the interface is drawn over at this tick. */
  private coverAt(x: number, y: number, w: number, h: number): void {
    let c = this.hiddenCover[this.hiddenCovers];
    if (c === undefined) {
      c = { x: 0, y: 0, w: 0, h: 0 };
      this.hiddenCover.push(c);
    }
    c.x = x; c.y = y; c.w = w; c.h = h;
    this.hiddenCovers++;
  }

  /**
   * Which danger marks show their marker at this tick (hiddenDangers). Each ground mark of a strike that
   * hurts, and of no family that has its own chevron, is listed aside as it is painted at the tick (as
   * decideGives lists them: the last picture's list and its items are not touched) and asked of
   * hidden-mark.ts with the rectangle the rules show (State.view: no jolt moves it) and the knight's place.
   */
  private decideHidden(state: State): void {
    this.letHiddenGo();
    const hazards = state.hazards;
    if (hazards.length === 0) return;
    const now = state.clock.tick;
    const least = hiddenShareLeast();
    const reach = hiddenReachL();
    const v = state.view;
    const win = this.hiddenWin;
    let ready = false;
    const listed = this.out;
    const used = this.used;
    const marks = this.hiddenItems;
    marks.length = 0;
    this.out = marks;
    for (const h of hazards) {
      if (h.phase === 'spent' || isNeutralHazard(h) || !isGround(h, now) || hasEntryChevron(h)) continue;
      if (!ready) {
        // The window and what is drawn over it, once a tick and only where a mark asks.
        ready = true;
        this.clipsFor(state, now);
        this.fenceOf(state);
        win.x = v.x - v.w / 2;
        win.y = v.y - v.h / 2;
        win.w = v.w;
        win.h = v.h;
        this.hiddenCovers = 0;
        if (v.base.hudOver !== undefined) for (const p of hudOverGround(state)) this.coverAt(p.x, p.y, p.w, p.h);
        if (this.drawnOver !== null) for (const p of this.drawnOver) this.coverAt(win.x + p.x * v.w, win.y + p.y * v.h, p.w * v.w, p.h * v.h);
        this.hiddenCover.length = this.hiddenCovers;
      }
      const from = marks.length;
      this.hazard(h, now, STANDS_AT, false, state.enemies);
      const it = marks[from];
      if (it === undefined || it.kind !== 'hazard') continue;
      const entry = this.hiddenSpare.pop() ?? { id: 0, maker: -1, x: 0, y: 0, share: 0, gapL: 0 };
      if (!hiddenMarker(it, state.rider.pos.x, state.rider.pos.y, win, this.hiddenCover, entry, least, reach, this.markOutset)) {
        this.hiddenSpare.push(entry);
        continue;
      }
      entry.id = h.id;
      entry.maker = h.owner === 'enemies' && h.ownerId >= 0 ? h.ownerId : -1;
      this.hidden.push(entry);
    }
    this.out = listed;
    this.used = used;
  }

  /**
   * The ids of the elites whose own edge cue the pictures of the last tick() list: those going off, in the
   * order they were taken off (the id each had), then those coming on, in the order they began to come; none
   * before a first tick and after a reset. The list is the model's own and is used again by the next tick:
   * copy what you keep. For the app, which lays no edge marker of its own on a body named here
   * (src/contracts/level-scene.ts, LevelScene.cuedBodies).
   */
  cuedBodies(): readonly number[] {
    return this.guideArrows ? this.cued : NO_BODIES;
  }

  /**
   * The looks and forms of the living bodies of the last tick()'s state (held): for each look, for each form,
   * the count of tick() at which a living body last wore them. One entry for each look and form ever worn
   * in a run: nothing is made at a tick once it stands.
   */
  private readonly worn = new Map<string, Map<string, number>>();
  /** How many times tick() was called since the last reset(): the stamp of `worn`. Nought: never. */
  private tickCount = 0;
  /** Whether the cross-fade of a cut still showed the picture before it at the last tick() (cutFade at the tick's start). */
  private fadeHeld = false;

  /**
   * WHETHER THE SCENE STILL HOLDS A PICTURE OF A BODY OF THIS LOOK AND FORM (src/contracts/level-scene.ts,
   * LevelScene.held; the lead's ruling of Dec 5, 2026, 2:53 PM MT: "the scene answers held(look, form) from
   * its own memory (living, dead, blast, going, gate leaver, burst, ghost)"). Said from the memory as of the
   * last tick(), not from a picture: a body off the view counts. Every memory read here is pruned in tick(),
   * after the tick's events, so what a list holds after a tick() is what a picture of that tick may show:
   *  - a living body of that tick's state (`worn`);
   *  - a dead body (bodies.ts, BodyMoments.dead) and one kept at its own blast (blasts);
   *  - an elite going off (goings) and a body leaving through a gate (gate-leaving.ts);
   *  - a burst of them (the effects);
   *  - the cross-fade of a cut: while it runs the picture before the cut stands as one texture made of the
   *    frames of whatever that picture held (view.ts, fade), so EVERY look and form is held for its ticks.
   * False before a first tick and after reset().
   * PICK (the contract's sentence names no number over a body; model.ts, numberLift: a number in flight reads
   * the painter of the body it was born over at every picture, so that body's lines leaving the register
   * would shift it in flight): a number not yet spent over a body of them holds them too. To undo: drop the
   * `number` half of the effects' line below.
   */
  held(look: string, form: string): boolean {
    if (this.tickCount === 0) return false;
    if (this.fadeHeld) return true;
    const forms = this.worn.get(look);
    if (forms !== undefined && forms.get(form) === this.tickCount) return true;
    for (const d of this.moments.dead) if (d.form === form && bodyLook(d.body).id === look) return true;
    for (const b of this.moments.blasts) if (b.form === form && bodyLook(b.body).id === look) return true;
    for (const g of this.goings) if (g.form === form && bodyLook(g.body).id === look) return true;
    for (const g of this.gateLeavers.leaving) if (g.form === form && bodyLook(g.body).id === look) return true;
    for (const fx of this.effects) {
      if (fx.kind === 'burst' ? fx.look === look && fx.form === form : fx.kind === 'number' && fx.overLook === look && fx.overForm === form) return true;
    }
    return false;
  }

  /** The Rallying Roar's gust from tick to tick (roar-gust.ts). */
  private readonly roarGust = new RoarGust();

  /** Forget everything of a run. */
  reset(): void {
    this.lordImpact = undefined;
    this.rootLock = undefined;
    this.jawLock = undefined;
    this.cued.length = 0;
    this.chestsHeld.length = 0;
    this.letHiddenGo();
    this.letBarsGo();
    this.barsCamOn = false;
    this.roarGust.reset();
    this.seamRoots.reset();
    this.worn.clear();
    this.numbersLetGo = 0;
    this.bornNumbers.length = 0;
    this.tickCount = 0;
    this.fadeHeld = false;
    this.effects = [];
    this.strayCoins.reset();
    this.dustClouds.reset();
    this.flickLegs.reset();
    this.cutoffArrows.reset();
    this.nextEffectId = 1;
    this.flashAt.clear();
    this.moments.reset();
    this.fieldClearedAt = -1;
    this.props.reset();
    this.brokenProps.reset();
    this.goneBarriers.reset();
    this.skylordBlocks.reset();
    this.fightNow = null;
    this.mirrorLock = null;
    this.shotFlights.reset();
    this.shardStops.length = 0;
    this.threadPops.length = 0;
    this.raiseReleases.length = 0;
    this.glamourOutlines.clear();
    this.glamourSteps.clear();
    this.keepLane = undefined;
    this.budPuffs.length = 0;
    this.duchessFall = undefined;
    this.dueBud = undefined;
    this.shotBy.reset();
    this.boltPaths.reset();
    this.gateLeavers.reset();
    this.unhitchedSled = undefined;
    this.strongerSeen.clear();
    this.riderFlashUntil = 0;
    this.worldTickSeen = -1;
    this.gateAtWorldTick = 0;
    this.stoodBefore = 0;
    this.chargeBlock.born = -1;
    this.fusionImpacts.length = 0;
    this.impactCount = 0;
    this.wing.fired = -1;
    this.wing.born = -1;
    this.wing.tick = -1;
    this.wing.boxes.length = 0;
    this.wing.swept.clear();
    this.riderHitAt = -1;
    this.riderContactId = -1;
    this.lashHit = undefined;
    this.beadHit = undefined;
    this.singleBoltFlights.clear();
    this.toadFlights.clear();
    this.boltHit = undefined;
    this.riderHitAngle = 0;
    this.riderHitSafeUntil = -1;
    this.riderRoseAt = -1;
    this.riderFaced = 0;
    this.riderTurnedAt = -1;
    this.riderTurnedBefore = -1;
    this.riderTurnFrom = 0;
    this.riderRode = false;
    this.riderGaitFrom = 0;
    this.riderGaitTold = false;
    this.viewNow = null;
    this.viewBefore = null;
    this.cutAt = -1;
    this.zoomStood = true;
    this.hazardSeen.clear();
    this.kegRings.clear();
    this.kegRolls.clear();
    this.censerRolled.tick = -1;
    this.patchFades.reset();
    this.acolyteBreak.reset();
    this.cinders.clear();
    this.impactSnaps.clear();
    this.clips.clear();
    this.shadows.clear();
    this.firstWalls.clear();
    this.clipTick = -1;
    this.clipSolids = undefined;
    this.shapesSeen.clear();
    this.bowRelease = undefined;
    this.stoneRails.clear();
    this.traumaNow = 0;
    this.traumaBefore = 0;
    this.kickBefore = 0;
    this.kickNow = 0;
    this.kickTarget = 0;
    this.ringSeen = null;
    this.ringAt.fight = -1;
    this.ringAt.tick = -1;
    this.ringDiedAt = -1;
    this.elitePlace.clear();
    this.goings = [];
    this.comings.clear();
    this.gives.clear();
    this.givesTick = -1;
    this.givesSolids = undefined;
  }

  // -------------------------------------------------------------------------------------------------
  // The memory: moved here and nowhere else

  /**
   * Reduce motion on or off: the scene's own side of the player's option (src/contracts/level-scene.ts,
   * setReduceMotion; work/CAMERA.md rule 8 leaves the cut to the drawing). The app sets it from the one value
   * of Settings; off until it is called. Under it each step of the rules' zoom is drawn as a cross-fade, and nothing shakes.
   */
  setReduceMotion(on: boolean): void {
    this.reduceMotion = on;
  }

  /**
   * The player's Guide arrows, on or off (the manager's BUILD-37, point 3 (f), as the lead mailed it on Dec 3,
   * 2026, 10:48 PM MT: the gold cues of an elite going off and coming on "are the plan's elite edge arrows and
   * go with Guide arrows off"; game-plan/GAME-PLAN-exact-rules.md l.236, J30, "The chest and elite arrows
   * disappear"; game-plan/GAME-PLAN-settings.md l.188). On until it is called; off, neither cue is listed and
   * cuedBodies() names nobody. It is the player's word and stands through reset().
   */
  setGuideArrows(on: boolean): void {
    this.guideArrows = on;
  }

  /**
   * The boxes of the window a damage figure is kept under, as the app names them (the screens' app builder's
   * door of Dec 10, 2026, 4:50 AM MT, `setCovered?(boxes: readonly Rect[] | null)`; the lead's sc167 of
   * 4:45 AM MT, point 1, on the mapper's row O893: the boss warning's banner while it shows): each in pixels
   * of the window as resize is told them (setScreen's points times its pixels to a point), from the window's
   * top left. Null, an empty list, or never called: none. A figure that, held under the strip, would lie in
   * such a box is moved down until its top stands at the box's foot, never sideways, at every picture and in
   * the numbers' stack alike (edgeUnder). The list is copied. It is the app's word and stands through
   * reset(); no rule reads it.
   * PICK (the order names the banner's foot and no more): a figure that does not meet the box (beside it,
   * over it or under it) is left. To undo: hold every figure of the view under the lowest foot.
   * `standing` (the same builder's YES of 5:36 AM MT; the mapper's row O2577, settled with the kit's builder
   * at 5:31 AM MT: the kit moves nothing, the scene gives): the boxes under which what STANDS at the edge of
   * a walled map is drawn thin (the run's clock while the HUD shows it), in the same pixels. Null, an empty
   * list or left out: none. The edge's items carry the box on the ground (DrawItem.thinIn; thinUnder).
   * THE CONTRACT'S LINE (the contract builder's mail of 5:58 AM MT, his head 296899ab, src/contracts/
   * level-scene.ts l.160 to l.163): a box is { x, y, w, h }; "The lists are the page's own: the scene copies
   * what it keeps" (the numbers are copied here, no box and no list is kept).
   */
  setCovered(figures: readonly WindowBox[] | null, standing: readonly WindowBox[] | null = null): void {
    const fill = (into: number[], boxes: readonly WindowBox[] | null): void => {
      into.length = 0;
      if (!boxes) return;
      for (const b of boxes) {
        if (!(b.w > 0) || !(b.h > 0)) continue;
        into.push(b.x, b.y, b.x + b.w, b.y + b.h);
      }
    };
    fill(this.coveredFigures, figures);
    fill(this.coveredStanding, standing);
  }

  /**
   * Hands the box of setCovered's `standing` to the items of a walled map's edge that this picture lists
   * (the walls and the gates: kinds.ts, MAP_WALL, MAP_GATE), on the ground of the camera the picture is
   * drawn by (DrawItem.thinIn). With no box, or for no screen, nothing is handed.
   * PICKS (the row names the iron of the upper gate under the clock and no more):
   *  - the edge of a walled map alone: a body, a mark, a prop and a solid of the ground keep their whole
   *    strength under the clock. To undo: the test of the look below.
   *  - where the app names more than one box, the one box about them all. To undo: a list of boxes on the
   *    item, each cut for itself (table.ts, thinInBox).
   */
  private thinUnder(cam: Camera): void {
    const c = this.coveredStanding;
    const pointL = this.pointLOf(cam);
    if (c.length === 0 || !(pointL > 0)) return;
    const pxL = pointL / this.screenPxPerPt;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < c.length; i += 4) {
      x0 = Math.min(x0, c[i]!); y0 = Math.min(y0, c[i + 1]!);
      x1 = Math.max(x1, c[i + 2]!); y1 = Math.max(y1, c[i + 3]!);
    }
    const left = cam.x - (this.screenWidePt / 2) * pointL;
    const top = cam.y - (this.screenTallPt / 2) * pointL;
    const box = this.thinBox;
    box[0] = left + x0 * pxL; box[1] = top + y0 * pxL; box[2] = left + x1 * pxL; box[3] = top + y1 * pxL;
    for (const it of this.out) if (it.kind === 'solid' && (it.look === MAP_WALL || it.look === MAP_GATE)) it.thinIn = box;
  }

  /**
   * The edge a figure is kept under: the strip's edge `strip`, or the foot of a covered box (setCovered) the
   * figure would lie in when it is held under the edge so far. (x, y): the figure's place; `box`: what is
   * laid for it, about its place; (cx, cy): the middle of the view the picture is drawn by; all in L.
   */
  private edgeUnder(strip: number, x: number, y: number, box: LaidBox, cx: number, cy: number, pointL: number): number {
    const c = this.coveredFigures;
    if (c.length === 0 || !(pointL > 0)) return strip;
    const pxL = pointL / this.screenPxPerPt;
    const left = cx - (this.screenWidePt / 2) * pointL;
    const top = cy - (this.screenTallPt / 2) * pointL;
    const tall = box.y1 - box.y0;
    let edge = strip;
    // A box's foot may bring the figure into the next box: asked once a box, till no foot moves it.
    for (let pass = 0; pass < c.length; pass += 4) {
      let moved = false;
      for (let i = 0; i < c.length; i += 4) {
        const foot = top + c[i + 3]! * pxL;
        if (foot <= edge) continue;
        const y0 = Math.max(y + box.y0, edge);
        if (x + box.x0 < left + c[i + 2]! * pxL && x + box.x1 > left + c[i]! * pxL && y0 < foot && y0 + tall > top + c[i + 1]! * pxL) {
          edge = foot;
          moved = true;
        }
      }
      if (!moved) break;
    }
    return edge;
  }

  /**
   * The window the pictures are drawn into, in points of the screen, and the two sizes of a figure in the
   * field as the app handed them (view.ts, resize): what a damage figure is sized by, so that the model can
   * keep the whole of it under the top interface (keepUnder). Never called: a list drawn for no screen, a
   * figure sized as its painter sizes one for no screen. It is the window's word and stands through reset().
   */
  setScreen(widthPt: number, heightPt: number, figuresPt?: { big: number; plain: number }, pxPerPt = 1): void {
    if (!(widthPt > 0) || !(heightPt > 0)) throw new Error(`The scene's window has a size above 0 points, got ${widthPt} by ${heightPt}`);
    if (!(pxPerPt > 0)) throw new Error(`A point of the scene's window is more than 0 pixels, got ${pxPerPt}`);
    this.screenPxPerPt = pxPerPt;
    this.screenWidePt = widthPt;
    this.screenTallPt = heightPt;
    this.figuresPt = figuresPt ? { big: figuresPt.big, plain: figuresPt.plain } : null;
  }

  /** One point of the screen in L at a picture, as the view sums it (view.ts, lay: the larger scale holds); nought for no screen. */
  private pointLOf(cam: Camera): number {
    return this.screenWidePt > 0 ? 1 / Math.max(this.screenWidePt / cam.w, this.screenTallPt / cam.h) : 0;
  }

  /**
   * A damage figure is kept under the top interface's lower edge (the lead's order of Dec 4, 2026, 9:17 PM
   * MT, on the mapper's row O893: "a figure's place is kept under the top interface's lower edge by the
   * hudTop you already read"): where the highest part of the figure as laid would stand over the edge, the
   * item's place is moved down by what it lacks, at every picture of its rise, and never sideways. The edge
   * is the foot of the boss's block: the view of this picture less the strip the rules hold
   * (State.view.base.hudTop times the zoom that stands), without the shake. It is the one the coming cue is
   * held by where a block hangs; in the field the cue reads the row alone (row O592; kinds.ts,
   * stripStandingL) and a figure keeps this edge, the order's own word, the deeper of the two.
   * PICK (game-plan/BALANCE-feel.md l.153 to l.161 give a figure its floors and no place on the screen; the
   * order names the edge and no more), two readings, each the one easiest to undo:
   *  - a blow that landed OVER THE VIEW'S TOP, outside the picture, keeps its figure there: it is not drawn
   *    down into the view, where it would stand over nobody. A blow inside the view, behind the strip or
   *    under it, has its figure kept. To undo: the first line below.
   *  - with no strip (hudTop 0) the edge is the view's own top. To undo: return where the strip is 0.
   */
  private keepUnder(state: State, it: DrawItem, cam: Camera, fx: Effect): void {
    const viewTop = cam.y - cam.h / 2;
    if (it.y < viewTop) return;
    const pointL = this.pointLOf(cam);
    const over = figureTopOver(it, pointL, this.figuresPt);
    const strip = viewTop + state.view.base.hudTop * state.view.zoom;
    const laid = this.coveredFigures.length > 0 ? laidBoxOf(it, pointL, this.figuresPt, this.figureBox) : null;
    const edge = laid ? this.edgeUnder(strip, it.x, it.y, laid, cam.x, cam.y, pointL) : strip;
    // The clear caption sits below the bar. Pushing a killing hit under both can
    // put it across the fallen lord's head. Prefer the nearer free end of that caption.
    if (laid && edge > strip && state.boss?.stage === 'dying' && state.boss.enemyId === fx.owner &&
        fx.anchor === fx.owner && pointL > 0) {
      const px = pointL / this.screenPxPerPt;
      const left = cam.x - this.screenWidePt * pointL / 2;
      const top = cam.y - this.screenTallPt * pointL / 2;
      const boxes = this.coveredFigures;
      for (let i = 0; i < boxes.length; i += 4) {
        if (top + boxes[i + 1]! * px < strip || top + boxes[i + 3]! * px !== edge) continue;
        const before = left + boxes[i]! * px - laid.x1 - NUMBER_CLEAR_PX * px;
        const after = left + boxes[i + 2]! * px - laid.x0 + NUMBER_CLEAR_PX * px;
        for (const x of it.x - before < after - it.x ? [before, after] : [after, before]) {
          if (x + laid.x0 < left || x + laid.x1 > left + this.screenWidePt * pointL) continue;
          const beside = this.edgeUnder(strip, x, it.y, laid, cam.x, cam.y, pointL);
          if (beside >= edge) continue;
          it.x = x;
          it.y = Math.max(it.y, beside + over);
          return;
        }
      }
    }
    // Over a body with a health mark the figure that is pushed down goes BESIDE the mark, never onto it
    // (O1633; the lead's ruling of Dec 5, 2026, 12:21 PM MT: "where the top strip pushes it down it goes
    // beside the pill, never onto it"). Both are read from what is LAID (measure.ts, laidBoxOf): where the
    // figure, held with its top at the edge, would meet the mark of its own body from top to bottom, it is
    // laid beside the mark, its middle half the mark's width and half its own from the mark's, so the two only touch. A mark that lies
    // wholly behind the strip is met by nothing, and a figure the push leaves clear over the mark stays over
    // its body.
    // PICKS (the ruling names no side and no moment):
    //  - judged at each picture by the body's place of that picture: a body that stands is judged alike
    //    through the number's whole life (the mark and the edge stand, and the figure is as tall at every
    //    share of its life as it is laid), so the figure never steps sideways in the middle of its rise; a
    //    body that walks out from under the edge while its number stands moves it once. To undo: judge once,
    //    at the hit.
    //  - prefer the right unless it leaves the view or lands on another label with a clear left side.
    // A number the stack laid by another (Effect.anchor) is not over its own body: its body's mark is not read.
    if (it.y - over < edge && !this.numbersAsBefore && fx.owner >= 0 && fx.anchor === fx.owner) {
      // The mark is the one this picture lists for the number's own body (the numbers are listed last): a
      // body with no mark over it (no elite, its bar at the top, the Revive prompt up, gone) has none to meet.
      let listed: DrawItem | undefined;
      for (const o of this.out) if (o.kind === 'health' && o.id === fx.owner) { listed = o; break; }
      const own = listed ? laidBoxOf(it, pointL, this.figuresPt, this.figureBox) : null;
      const mark = listed ? laidBoxOf(listed, pointL, this.figuresPt, this.markBox) : null;
      if (listed && own && mark && listed.y + mark.y1 > edge && listed.y + mark.y0 < edge + (own.y1 - own.y0)) {
        const by = (own.x1 - own.x0) / 2 + (mark.x1 - mark.x0) / 2;
        let side = listed.x + by + (own.x1 - own.x0) > cam.x + cam.w / 2 ? -1 : 1;
        // This last sideways move happens after stacking. Don't put a regular hit on a
        // neighbouring crit (or bar) when the opposite side of this bar is free.
        const other = listed.x - side * by;
        if (other + own.x0 >= cam.x - cam.w / 2 && other + own.x1 <= cam.x + cam.w / 2 &&
            this.edgeUnder(strip, other, it.y, own, cam.x, cam.y, pointL) <= edge) {
          let blocked = false, alternateBlocked = false;
          const end = edge + own.y1 - own.y0;
          for (const o of this.out) {
            if (o === it || o === listed || (o.kind !== 'number' && o.kind !== 'health')) continue;
            const box = laidBoxOf(o, pointL, this.figuresPt, this.markBox);
            if (!box || o.y + box.y1 <= edge || o.y + box.y0 >= end) continue;
            const left = o.x + box.x0 - own.x1, right = o.x + box.x1 - own.x0;
            if (listed.x + side * by > left && listed.x + side * by < right) blocked = true;
            if (other > left && other < right) { alternateBlocked = true; break; }
          }
          if (blocked && !alternateBlocked) side = -side;
        }
        it.x = listed.x + side * by;
      }
    }
    if (it.y - over < edge) it.y = edge + over;
  }

  /**
   * The word of the player's `flashing` as the one who shows the scene hands it (kinds.ts, FLASHING;
   * game-plan/GAME-PLAN-settings.md l.36, l.96, l.97; the lead's order of Dec 3, 2026, 12:10 PM MT). The
   * app hands `reduced` while Reduce Motion is active and the player's own word is not `off`, so the
   * scene reads this word alone. Null, or never called: the setting's start.
   *  - `on`: a hit body carries the flash, the knight his pulse (FLAG.flash), as before the word.
   *  - `reduced`: the knight carries no flash; for the same ticks he carries FLAG.hitTint, and his painter
   *    lays the pulse at its cap, never the whole figure flat white (the manager's BUILD-31, 2 (b), Dec 3,
   *    2026: "With reduced the pulse is capped ... the cap is the painter's logged pick"). An enemy's
   *    flash flag stays: its painter reads the same word from the sink and lays the gentle tint of
   *    game-plan/GAME-PLAN-settings.md l.97 in the flash's place.
   *  - `off`: no flash flag on any body, and no capped pulse: "with flashing Off no cue is a bright
   *    flash" (game-plan/GAME-PLAN-systems.md l.608); the knight's hurt outline (hitAt, endAt) stays.
   * PICK (l.36 says `reduced` "caps luminance pulses" and l.96 gives the pulse one length; l.97's "steady
   * 0.15 s outline tint" lies inside the hurt's outline, which holds one strength for the whole safety,
   * BUILD-31, 2 (c)): the capped pulse lasts as the pulse does, `flash_hit_pulse_s`, with Reduce Motion or
   * without it, and `reduce_motion_rider_hit_tint_s` times nothing of the list. Agreed with the knight's
   * painter by mail on Dec 3, 2026. To undo: the lines of the list that read this word for the rider.
   * It takes effect from the next picture; nothing is kept that a replay would not give again.
   */
  setFlashing(word: string | null): void {
    if (word === null) { this.flashing = FLASHING.on; return; }
    if (!FLASHING_WORDS.includes(word)) throw new Error(`The flashing is one of ${FLASHING_WORDS.join(', ')}, got "${word}"`);
    this.flashing = word;
  }

  /**
   * The word of the player's Damage numbers (game-plan/GAME-PLAN-settings.md l.38: `off`, `big_hits`,
   * `all`), as the one who shows the scene hands it: which hits get a number from the next tick on (kinds.ts,
   * hitNumbered); a number in flight stays. Null, or never called: the setting's start. A word that is none
   * of the three throws. It is the player's word and stands through reset(). Before this door the scene
   * read the setting's start alone and the player's choice changed nothing on the field (found Dec 5, 2026,
   * 3:10 PM MT). A need of the contract (src/contracts/level-scene.ts has no such line yet) and of the
   * screens' app, which holds the stored setting: until it calls, the start stands, as before.
   */
  setDamageNumbers(word: string | null): void {
    if (word === null) { this.numbers = damageNumbersWord(); return; }
    if (!DAMAGE_NUMBERS_WORDS.includes(word)) throw new Error(`The damage_numbers is one of ${DAMAGE_NUMBERS_WORDS.join(', ')}, got "${word}"`);
    this.numbers = word;
  }

  /**
   * The player's Screen shake (game-plan/GAME-PLAN-settings.md l.35: `screen_shake_pct`, "Linearly scales
   * camera shake caps in `BALANCE-feel.md`; forced to 0 under Reduce Motion"), as the one who shows the scene
   * hands it and as the setting writes it: from nothing to the setting's whole. It scales the move and the
   * roll of every picture from the next one on; under Reduce motion the plan's own share stands whatever is
   * handed (setReduceMotion). Null, or never called: the setting's start. It is the player's and stands
   * through reset(). A value under nothing, over the whole, or no number throws. Before this door the scene
   * read the setting's start alone and the slider changed nothing on the field (found Dec 5, 2026, 3:14 PM
   * MT). A need of the contract (src/contracts/level-scene.ts) and of the screens' app, as setDamageNumbers.
   * PICK (l.35 gives the range "0 to 100" in prose and the data carries the start alone): the whole is the
   * setting's start, which is the range's top. To undo: the top of this check.
   */
  setScreenShake(pct: number | null): void {
    const whole = this.shakeBy.wholePct;
    if (pct === null) { this.shakeShare = this.shakeBy.share; return; }
    if (!(pct >= 0 && pct <= whole)) throw new Error(`The screen_shake_pct is from 0 to ${whole}, got ${pct}`);
    this.shakeShare = (pct / whole) * this.shakeBy.share;
  }

  /**
   * The player's Health bar under mount (game-plan/GAME-PLAN-settings.md l.32, `show_mount_health_bar`), as
   * the one who shows the scene hands it: true lists the bar from the next picture on, false lists none.
   * Null, or never called: the setting's start. It is the player's and stands through reset(). A need of the
   * contract (src/contracts/level-scene.ts) and of the screens' app, as setDamageNumbers.
   */
  setMountHealthBar(on: boolean | null): void {
    this.mountBarOn = on === null ? mountBarAtStart() : on;
  }

  /** Whether the health bar under the mount is shown (setMountHealthBar). */
  mountHealthBar(): boolean {
    return this.mountBarOn;
  }

  /** The word of the Damage numbers in force (setDamageNumbers). */
  damageNumbers(): string {
    return this.numbers;
  }

  /**
   * The steps of the app's loop since the step that ended the run, as the app counts them (view.ts,
   * setSinceEnd, which hands its word on); null where none is told. Read by stoodFor, after an end alone.
   */
  setSinceEnd(steps: number | null): void {
    if (steps !== null && !(steps >= 0 && Number.isFinite(steps))) throw new Error(`setSinceEnd: the steps since the end are a number of zero or more, or null; got ${steps}.`);
    this.endSteps = steps;
  }

  /**
   * A SCREEN OF THE APP'S OWN THAT HALTS THE FIELD STANDS, OR STANDS NO MORE (the lead's order of Dec 8, 2026,
   * 10:09 AM MT, row O1734's sixth screen: "the numbers of the field are cut at the step the lost-controller
   * prompt opens over live play"). The lost-controller prompt is the app's own layer (src/ui/flow.ts,
   * RunUi.controllerLost) and the state carries no word of it, so numbersCut cannot see it: the one who
   * shows the scene tells it here, true at the step the prompt opens and false at the step it closes, as
   * setSinceEnd is told (view.ts hands the word on). What it does is what a screen of the rules does
   * (numbersCut): the field's own numbers are gone AT THE CALL, in a picture asked at once with no tick (the
   * app takes no step of the rules under its prompt), none is listed while it stands, and nothing comes back
   * when the field goes on; every other mark runs its own length. Nothing of the state is read or written.
   * The same word told again changes nothing. It is the app's word and stands through reset(), as its other
   * words do. PICK (no line names a new run begun under the prompt): to undo, reset() puts it down, one line.
   * tests/scenes/level/numbers-halted.test.ts.
   */
  setFieldHalted(on: boolean): void {
    // At the opening. A number of a step taken under it is cut by that step (tick), so none waits for the closing.
    if (on) {
      let kept = 0;
      for (const fx of this.effects) if (fx.kind !== 'number') this.effects[kept++] = fx;
      this.effects.length = kept;
    }
    this.haltedByApp = on;
  }

  /** Whether a screen of the app's own that halts the field is told to stand (setFieldHalted). */
  fieldHalted(): boolean {
    return this.haltedByApp;
  }

  /** After each tick of the rules, with the events of that tick. */
  tick(state: State, events: readonly SimEvent[]): void {
    const now = state.clock.tick;
    // A boss in its stronger form keeps his further picture after his fight is gone (strongerSeen; pictureOf).
    if (state.boss !== null && state.boss.stronger === true && state.boss.role !== LORD_ROLE) this.strongerSeen.add(state.boss.enemyId);
    // True on the first telling of a tick of the rules: a held world tells the same tick again.
    const firstFrame = this.worldTickSeen < 0;
    const worldNew = now !== this.worldTickSeen;
    if (worldNew) {
      this.stoneRails.clear();
      // What the world stood since the scene first saw its last tick: the gate's ticks that went by, less the
      // world's own (the gate counts one for each step, the world one for each step it is not held in).
      if (this.worldTickSeen >= 0) this.stoodBefore += Math.max(0, state.run.gateTick - this.gateAtWorldTick - (now - this.worldTickSeen));
      this.worldTickSeen = now;
      this.gateAtWorldTick = state.run.gateTick;
    }
    // The flash's own count at this tick of the world : an event of this tick is stamped by it. A mark of
    // the scene's own (Effect) is born by the same count.
    const flashTick = now + this.stoodBefore;
    // The break clears the sight on the same step. Keep its contact, not
    // the rider's position; a normal release must never spark the frame.
    if (worldNew) {
      const fight = state.boss, lock = this.mirrorLock;
      if (fight?.own[SUN_MIRROR_FLANK_KEY]) {
        const { sight, broken } = mirrorOwn(fight);
        if (lock && lock.enemy === fight.enemyId && broken > lock.broken) {
          const spark = this.add('spark', '', flashTick, this.life.spark, lock.x, lock.y, 0, 0, this.loose, 0, 0, false);
          const bow = enemyById(state, fight.enemyId)?.pos;
          if (bow) spark.angle = Math.atan2(lock.y - bow.y, lock.x - bow.x);
        }
        this.mirrorLock = sight ? { enemy: fight.enemyId, broken, x: sight.fx, y: sight.fy } : null;
      } else this.mirrorLock = null;
    }
    this.roarGust.tell(state.boss, now);
    this.seamRoots.tell(state.boss, state.rider.pos.x, state.rider.pos.y, now);
    // The rules' view of this tick and of the one before: a picture between two ticks lies between the two.
    const v = state.view;
    const before = this.viewNow;
    this.viewBefore = before && before.tick === now - 1 ? before : null;
    this.viewNow = { tick: now, x: v.x, y: v.y, w: v.w, h: v.h, zoom: v.zoom };
    // A cut: the rules' zoom steps after a tick it stood at (under Reduce motion the rules step it at the
    // first tick of a ring's warning, at the tick the ease back would end, and at a window changed in a
    // fight). The scene draws it as a cross-fade from the rules' rectangle of the tick before (cutFade).
    // PICK (game-plan/GAME-PLAN-settings.md l.101, "Replaces zoom swoop with a 0.20 s opacity cross-fade (or
    // single step cut)", says not what the scene takes for a cut): a change of the rules' zoom after a tick it stood at, under the scene's own
    // Reduce motion; so a zoom that eases makes one cross-fade at its first tick, never one a tick.
    // THE FIELD'S DRIFT IS NO STEP (kit/addenda/031, rule 8; the lead's YES of Dec 5, 2026, 1:01 PM MT): a
    // change no larger than the drift's most in one tick (driftPerTick) is not a step, so the zoom counts as
    // standing through a drift. Without this a drifting field broke the detector twice: every start of a drift
    // laid a cross-fade over a change no eye can see, and a ring's step that came while the field drifted got
    // none at all (the zoom had not stood the tick before). Where the data names no drift this adds 0.
    // PICK (game-plan/BALANCE-feel.md l.178, "replaces zoom swoops with a gentle opacity cross-fade or step cut",
    // names a swoop and no drift of the field): a cut is a step larger than the drift's most in one tick.
    const from = this.viewBefore;
    const stepped = from !== null && Math.abs(v.zoom - from.zoom) > CUT.sameZoom + this.driftPerTick;
    if (this.reduceMotion && stepped && this.zoomStood && from !== null) {
      this.cutAt = now;
      this.cutFrom.x = from.x;
      this.cutFrom.y = from.y;
      this.cutFrom.w = from.w;
      this.cutFrom.h = from.h;
    }
    this.zoomStood = !stepped;
    // The shake: what is left of it after this tick, before the tick's own jolts.
    this.traumaBefore = this.traumaNow;
    this.traumaNow *= this.shakeKeeps;
    if (this.traumaNow < SHAKE.endShare) this.traumaNow = 0;
    this.kickTarget = Math.min(this.traumaNow, this.kickTarget * this.shakeKeeps);
    // The ring of the fight under way, where it locked: remembered for the band's fade after the boss's death.
    const fight = state.boss;
    // The spot the ring is drawn on, of this tick and of the tick before (shownRing).
    const at = this.ringAt;
    if (fight && fight.ring && fight.stage !== 'dead') {
      const spot = shownRing(fight);
      // A tick that follows the one kept: that one is the tick before. The same tick again: the tick before
      // stands. Else (a new fight, a state the scene was not ticked with): nothing to lie between.
      const follows = at.fight === fight.fight && at.tick === now - 1;
      const again = at.fight === fight.fight && at.tick === now;
      if (follows) {
        at.px = at.x;
        at.py = at.y;
      } else if (!again) {
        at.px = spot.x;
        at.py = spot.y;
      }
      at.x = spot.x;
      at.y = spot.y;
      at.fight = fight.fight;
      at.tick = now;
    } else {
      at.fight = -1;
      at.tick = -1;
    }
    // The ring of the fight under way, where it was drawn last while locked: remembered for the band's fade
    // after the boss's death. That is the locked centre once the shown spot has closed on it; a boss that
    // dies before it has (the glide ends with the fight) leaves the band where the ring was last drawn, so
    // that nothing steps at the death. A lord's break and his dying are the fight here too (kinds.ts,
    // drawnStage): the ring is kept at its place through both.
    if (fight && fight.ring && fight.ring.locked && drawnStage(fight.stage) === 'fight') {
      // The gates as they stand at this tick, the scene's own copy: the rules' array is gone with the fight.
      this.ringSeen = { id: fight.fight, x: at.x, y: at.y, r: fight.ring.r, gates: gatesKept(this.ringSeen, fight.fight, fight.ring.gates) };
      this.ringDiedAt = -1;
    }
    this.tickEvents = events;
    // On rider contact the glob is spent after poolsFollow runs. Only the
    // next world step can distinguish a new warning from a rejected deposit.
    const contact = this.boltHit;
    if (worldNew && contact?.at === now - 1 && contact.shot.attack === 'Acid Glob and Puddle' &&
        contact.shot.shape.kind === 'capsule' && !state.boss && contact.shot.own['rises'] === state.stats.rises &&
        !state.hazards.some(h => h.ownerId === contact.shot.ownerId && h.attack === contact.shot.attack &&
          h.mark?.kind === 'patch')) {
      this.add('ring', TOAD_STOP, flashTick, splashTicks, contact.x, contact.y, 0, 0, contact.shot.shape.r, 0, 0, false);
    }
    let meal = 0;
    for (const e of events) {
      if (e.type === 'riderHealed' && e.source === 'food') meal += e.amount;
      else this.onEvent(state, e);
    }
    if (meal > 0) {
      // The pickup names the whole haunch. Show only the health restored,
      // combining simultaneous meals on the same whole-HP scale as the HUD.
      const { hp, pos } = state.rider;
      const shown = (v: number) => Math.max(1, Math.floor(v + 1e-9));
      const value = shown(hp) - shown(hp - meal);
      this.add('ring', 'heal', flashTick, this.life.ring, pos.x, pos.y, 0, 0, this.riderR, value, 0, true);
    }
    if (this.impacts.size) this.impacts.clear();
    this.tickEvents = [];
    // A replay can open between impact and the Bloom cloud, rising ice
    // or the Duchess's sprouts. Her Great Cap also stays at its planted
    // spot while she runs away. Restore only the unexpired picture.
    if (firstFrame && fight?.stage === 'fight' &&
        (fight.own[BACKDRAFT_BLOOM_KEY] || fight.own[ICE_SPIKE_BOX_IN_KEY] || fight.own[TRAMPLE_KEY])) {
      for (const b of bombardierOwn(fight).blasts) {
        if (!b.lit || now < b.liveAt) continue;
        if (!fight.own[BACKDRAFT_BLOOM_KEY] && b.attack !== 'lob' && !(b.attack === 'barrel' && fight.own[TRAMPLE_KEY])) continue;
        const look = b.attack === 'barrel' ? GREAT_BURST : KEG_BLAST;
        const life = burstLifeTicks(look);
        if (now >= b.liveAt + life || this.effects.some(fx => fx.look === look && fx.itemId === b.id)) continue;
        this.add(KEG_KIND, look, b.liveAt, life, b.x, b.y, 0, 0, b.r, 0, 0, false).itemId = b.id;
      }
    }
    // A held step ends the attack at the move reached. Only a fresh jolt may raise
    // its target again; the original trauma still sets the full culling allowance.
    this.kickBefore = this.kickNow;
    if (!worldNew) this.kickTarget = Math.min(this.traumaNow, this.kickBefore * this.shakeKeeps);
    this.kickNow = Math.min(this.kickTarget, lerp(this.kickBefore, this.kickTarget, this.kickRise));
    this.showChests(state);
    // The Badger's hoof dust (kinds.ts, RING_HOOF_DUST; hoof-dust.ts): one kick where the stride fell, for one
    // stride of the gallop. Its place, its size and its facing are the knight's own of this tick and are
    // never moved after. Asked once of a tick of the rules: a tick the scene is told again while the world
    // stands (worldNew) kicks nothing more.
    if (worldNew && hoofDustBorn(state)) {
      const r = state.rider;
      const fx = this.add('ring', RING_HOOF_DUST, flashTick, this.hoofLife, r.pos.x, r.pos.y, 0, 0, this.riderR, 0, 0, false);
      fx.since = now;
      fx.faced = r.facing;
    }
    // The Moth's dust clouds (kinds.ts, RING_DUST_CLOUD; dust-cloud.ts): what the rules keep of them is read
    // once a tick of the rules, and a cloud fanned away on this tick is listed on as a mark of the scene's
    // own, for the length of the fan's cue: its place, its size and the id of its hanging item, the tick, and
    // the way from the Moth to it (kinds.ts, the PICKS (a) and (b) there).
    if (worldNew) {
      const fanned = this.dustClouds.tick(state.boss?.stage === 'fight' ? state.boss : null, now, () => this.nextEffectId++);
      if (fanned !== null) {
        const moth = state.boss === null ? undefined : enemyById(state, state.boss.enemyId);
        const fx = this.add('ring', RING_DUST_CLOUD, flashTick, this.fanLife, fanned.x, fanned.y, 0, 0, fanned.r, 0, 0, false);
        fx.itemId = fanned.item;
        fx.since = now;
        fx.said = DUST_CLOUD_FANNED;
        fx.wayTold = moth !== undefined;
        fx.angle = moth ? atan2(fanned.y - moth.pos.y, fanned.x - moth.pos.x) : 0;
      }
    }
    // THE CAMP LOOTER'S STRAY COINS (stray-coins.ts; kit/REQUESTS.md R162): a burst of the look `coin_stray`
    // on each tick of his Sprint burst the painter names, at his ground point, with his radius and his way,
    // none moved after, for the painter's count of ticks. Asked once of a tick of the rules, as the hoof dust.
    // At the cap of the marks (add) the oldest mark gives way, as for every mark of the scene.
    if (worldNew) {
      for (const e of steelTouches(state.enemies, now, events)) {
        const spark = this.add('spark', '', flashTick, this.life.spark, e.pos.x, e.pos.y, 0, 0, this.loose, 0, 0, false);
        spark.angle = blowAngle(state, e.pos.x, e.pos.y);
        spark.owner = e.id;
        spark.form = e.form;
        spark.overR = e.radius;
      }
      this.strayCoins.tick(state.enemies, now, (e, way) => {
        const fx = this.add(STRAY_COIN_KIND, STRAY_COIN_LOOK, flashTick, this.strayCoins.lifeTicks(), e.pos.x, e.pos.y, 0, 0, e.radius, 0, 0, false);
        fx.angle = way;
      });
    }
    // THE LEG OF THE RUNNER'S KNIVES (flick-leg.ts; kit/REQUESTS.md R161): kept from the leg's first tick, with
    // the hand at the body's place on that tick, to the tick before the release. Read on every telling: it
    // is the rules' own clock, and a tick told again while the world stands changes nothing.
    this.flickLegs.tick(state.boss, now, state.boss === null ? null : enemyById(state, state.boss.enemyId)?.pos ?? null);
    // THE HART'S PALE ARROW (cutoff-arrow.ts; kit/REQUESTS.md R45): begun by the Hart's own word (onEvent,
    // bossBeat), it ends here with its fight, with the Hart's body or with a wall told anew.
    this.cutoffArrows.tick(state.boss, now, state.boss !== null && enemyById(state, state.boss.enemyId) !== undefined);
    // The rings of the kegs and of the Great Barrel as they stand after this tick (kegs.ts): what a strike
    // said of one that is gone by then is drawn from. One that left is forgotten after the events above.
    if (this.rootLock && (now >= this.rootLock.until || state.boss?.role !== LORD_ROLE)) this.rootLock = undefined;
    if (this.jawLock && (state.boss?.stage !== 'fight' || state.boss.enemyId !== this.jawLock.owner ||
        enemyById(state, this.jawLock.owner)?.act?.card !== 'D4')) this.jawLock = undefined;
    // First-tick hits can consume the disk before list(). Restore just
    // the confirmed impact frame, never a cancelled tell or a birth spot.
    if (worldNew) for (const [id, h] of this.impactSnaps) {
      const impact = h.card === 'B3' ? breathImpact(h) : h.card === 'W3' ? rootImpact(h) : h.liveAt;
      if (now === impact && !hazardPresent(state.hazards, id) &&
          events.some(e => e.type === 'riderHit' && e.from === h.ownerId && e.attack === h.attack)) {
        h.phase = 'live';
      } else this.impactSnaps.delete(id);
    }
    for (const [owner, h] of this.cinders) {
      if (now >= h.endAt + this.cinderFade || state.run.end || events.some(e => e.type === 'fieldCleared' ||
          e.type === 'ringLocked' || e.type === 'ringFell' || e.type === 'bossKilled' || e.type === 'revived')) {
        this.cinders.delete(owner);
      } else if (now >= h.endAt) {
        // Only an observed impact can cool. This copy is never a sim hazard.
        if (h.phase !== 'live') this.cinders.delete(owner);
        else if (!h.effect) this.cinders.set(owner, { ...h, effect: 'none', raw: 0 });
      } else if (!seenSpent(h) && !hazardPresent(state.hazards, h.id)) {
        // Cleanup removes even a first-tick hit before list(). A cancelled
        // tell has no matching Graze and must never flash at the deadline.
        if (now >= h.liveAt && events.some(e => e.type === 'riderHit' && e.from === owner && e.attack === h.attack)) {
          this.cinders.set(owner, { ...h, phase: 'live', seen: 'spent' });
        } else this.cinders.delete(owner);
      }
    }
    let lobRelease: { id: number; owner: Enemy } | undefined;
    for (const [id] of this.kegRings) if (!hazardPresent(state.hazards, id)) this.kegRings.delete(id);
    while (this.shardStops.length && this.shardStops[0]!.at + this.shardLife <= now) this.shardStops.shift();
    while (this.threadPops.length && this.threadPops[0]!.at + this.threadLife <= now) this.threadPops.shift();
    while (this.raiseReleases.length && this.raiseReleases[0]!.at + this.raiseBeat <= now) this.raiseReleases.shift();
    for (const [id, at] of this.glamourSteps) if (at < now - 1) this.glamourSteps.delete(id);
    if (worldNew) {
      const puff = budOutcome(state.boss, now, this.dueBud);
      if (puff) this.budPuffs.push(puff);
      this.dueBud = nextBud(state.boss, now);
    }
    while (this.budPuffs.length && (state.boss?.stage !== 'fight' || state.boss.enemyId !== this.budPuffs[0]!.owner ||
        this.budPuffs[0]!.at + this.budPuffLife <= now)) this.budPuffs.shift();
    // The rider's arrows end at the crest too. Read their clipped step,
    // not the lifted bow sprite or the line predicted at release.
    if (worldNew && state.field.barriers?.some(b => b.what === 'ridge')) {
      for (const sh of state.shapes) {
        if (isArrowStep(sh) && sh.until === now && sh.shape.kind === 'capsule') this.ridgeImpact(state, now, sh.shape);
      }
    }
    // Single Bolt has only one flight per shooter. Keep its original mouth
    // until riderHit has read it, even when the shooter has moved on.
    if (worldNew) this.singleBoltFlights.clear();
    if (worldNew) this.toadFlights.clear();
    for (const h of state.hazards) {
      if (state.meta.level.land === 1 && h.own['event'] === 'stampede' && h.mark?.shape.kind === 'box')
        this.keepLane = { at: h.liveAt, box: h.mark.shape };
      if (h.phase === 'live' && h.own['by'] === 'enemy_la3_venom_toad' && h.own['rays'] === 1)
        this.toadFlights.set(h.ownerId, h);
      if (h.phase === 'live' && h.attack === 'Single Bolt' &&
          (h.own['by'] === 'enemy_la7_will_o_wisp' || h.own['by'] === 'enemy_la8_choir_cantor'))
        this.singleBoltFlights.set(h.ownerId, h);
      if (worldNew && h.phase === 'live' && h.own['hand'] === 'skirmisher.shot' &&
          h.own['stopped'] === true && h.shape.kind === 'capsule') {
        this.ridgeImpact(state, now, h.shape);
      }
      // LA5: the last live sweep ends at the actual wall-clipped stop. A
      // cancelled tell or a land-rule rest placeholder never lands a shard.
      if (worldNew && h.card === SHATTER_CARD && h.phase === 'live' && h.endAt === now + 1 && h.shape.kind === 'capsule') {
        const { x1, y1, r } = h.shape;
        this.shardStops.push({ id: this.nextEffectId++, at: h.endAt, x: x1, y: y1, r });
      } else if (worldNew && h.shape.kind === 'capsule' && stoppedJavelin(h)) {
        // A wall spends the shot on the next tick, before its nominal endAt.
        const { x0, y0, x1, y1, r } = h.shape;
        const javelin = Math.atan2(y1 - (h.mouth?.y ?? y0), x1 - (h.mouth?.x ?? x0));
        this.shardStops.push({ id: this.nextEffectId++, at: now + 1, x: x1, y: y1, r, javelin });
      }
      // A mounted hit can hide the Lurker and consume its entire fissure.
      // Keep the clipped strip for the confirmed breakout tick only.
      if (this.landCode === 'LA3' && h.card === 'Erupt, Burrower' && h.phase === 'tell' &&
          h.liveAt === now + 1 && h.mark?.kind === 'fissure') this.impactSnaps.set(h.id, { ...h });
      if (h.shape.kind !== 'circle') continue;
      if (worldNew && h.attack === GLAMOUR_RULE && h.phase === 'tell') {
        const point = this.glamourOutlines.get(h.ownerId);
        const { x, y, r } = h.shape;
        if (point) { point.x = x; point.y = y; point.at = now; }
        else {
          const carrier = enemyById(state, h.ownerId);
          if (carrier?.form === 'regular' && (carrier.body === 'enemy_la7_will_o_wisp' ||
              carrier.body === 'enemy_la7_glamour_changeling'))
            this.glamourOutlines.set(h.ownerId, { x, y, r, at: now });
        }
      }
      if (h.card === 'Fairy-ring Raise, LA7 Ring-Weaver' && h.phase === 'tell' &&
          h.liveAt === now + 1 && !h.mark && (h.raw ?? 0) > 0) this.impactSnaps.set(h.id, { ...h });
      if (h.card === 'B3' && h.attack === 'Mire Breath' && h.phase === 'tell' &&
          breathImpact(h) === now + 1) this.impactSnaps.set(h.id, { ...h });
      if (h.card === CINDER_FALL && h.effect === undefined && h.phase !== 'spent') {
        if (this.cinders.get(h.ownerId)?.phase !== h.phase) this.cinders.set(h.ownerId, { ...h });
      }
      if (h.card === 'W3' && h.phase !== 'spent' && state.boss?.role === LORD_ROLE &&
        h.ownerId === state.boss.enemyId && h.attack === 'Root Snare') {
        if (this.rootLock?.id !== h.id) this.rootLock = flatRootLock(h);
        if (h.phase === 'tell' && rootImpact(h) === now + 1) this.impactSnaps.set(h.id, { ...h });
      }
      if (h.card === 'D4' && h.phase !== 'spent' && h.shape.kind === 'circle' &&
          state.boss?.role === LORD_ROLE && h.ownerId === state.boss.enemyId) {
        const { x, y, r } = h.shape;
        this.jawLock = { id: h.id, owner: h.ownerId, x, y, r, liveAt: h.liveAt };
      }
      const look = burstOf(h);
      if (look === null) continue;
      const kept = this.kegRings.get(h.id);
      if (kept) { kept.look = look; kept.x = h.shape.x; kept.y = h.shape.y; kept.r = h.shape.r; }
      else {
        // Where the body that laid it stands on the tick it is first seen: a lobbed keg flies from there (kegs.ts).
        const owner = enemyById(state, h.ownerId);
        if ((owner?.body === 'enemy_la1_powder_badger' || owner?.body === 'enemy_la5_icebound_mortarman') && isLobRing(h)) {
          lobRelease = { id: h.id, owner };
        }
        this.kegRings.set(h.id, { look, x: h.shape.x, y: h.shape.y, r: h.shape.r, fromX: owner ? owner.pos.x : h.shape.x, fromY: owner ? owner.pos.y : h.shape.y });
      }
    }
    // A successful step, death or exit silently retires the outline.
    // Break its threads at the last copy point, not at the moving
    // shooter or the Changeling's real brood.
    if (worldNew) for (const [id, point] of this.glamourOutlines) {
      if (point.at === now) continue;
      this.glamourOutlines.delete(id);
      if (point.at === now - 1) this.threadPops.push({ ...point, id: this.nextEffectId++, at: now });
    }
    // The rolling kegs (kegs.ts, rollOf): how far each front is along its lane at this tick and was at the
    // tick before, so that a picture between two ticks lies between the two. One not told the tick before
    // (a state shown by hand) has no way behind it: its front stands. One that left is forgotten.
    for (const h of state.hazards) {
      const roll = rollOf(h);
      if (roll === null) continue;
      const kept = this.kegRolls.get(h.id);
      if (!kept) this.kegRolls.set(h.id, { tick: now, flown: roll.flown, before: roll.flown });
      else if (kept.tick !== now) {
        kept.before = kept.tick === now - 1 ? kept.flown : roll.flown;
        kept.flown = roll.flown;
        kept.tick = now;
      } else kept.flown = roll.flown;
      if (!roll.hauled && roll.rolls && enemyById(state, h.ownerId)?.body === HAUL_BOSS) {
        const last = this.censerRolled;
        last.tick = now; last.id = h.id; last.owner = h.ownerId;
      }
    }
    for (const [id, kept] of this.kegRolls) if (kept.tick !== now) this.kegRolls.delete(id);
    // The land rules' patches as they stand after this tick: one that ran out begins its fade (patch-fades.ts).
    this.patchFades.see(state, events);
    this.acolyteBreak.tick(state, this.deathBurst);
    this.followBodies(state);
    this.stackNumbers(state, flashTick);
    // A body that perished at its own live blast (Departure.blast, T48; O1608): kept for its card's strike
    // and recovery (bodies.ts, BlastBody), before the look below forgets the body. The record stays in the
    // state for two ticks; the keeper takes it once.
    for (const d of state.departed) {
      const blast = d.blast;
      if (blast) this.moments.blasted(d.enemyId, d.tick, d.pos.x, d.pos.y, blast.strikeUntil, blast.recoverUntil);
      // A Sapper felled by another keg has no credited kill event. Keep
      // the first fall cut under the neutral spark until its delayed pop.
      if (!blast && !d.credit && d.tick === now && d.body === 'enemy_la1_siege_sapper') {
        const pop = state.hazards.find(h => h.ownerId === d.enemyId && h.phase === 'tell' && siegeLink(h));
        const at = pop?.own['at'];
        if (typeof at === 'number' && at > now) {
          const link = this.moments.killed(d.enemyId, now, d.pos.x, d.pos.y, undefined, state.rider.pos.x);
          if (link) link.until = at;
        }
      }
      const split = splitSource(state, d);
      if (split) this.moments.split(split);
    }
    // THE CROWD CLEARED AT A BOSS'S WARNING (the lead's row of Dec 6, 2026, 2:14 PM MT; game-plan/
    // ENEMIES-bosses.md l.67: "every ordinary enemy on the screen dies at once ... each crumples and fades to
    // grey ash in 0.4 s"): on the tick the rules say the clearing (the event fieldCleared), every body the
    // state's records say left on that tick with no credit is kept for the ash's time (bodies.ts, AshBody),
    // before the look below forgets it. Not an elite (the clearing takes none: one that left on that tick
    // withdrew), not a body of another owner (a boss's helper, a part), not one that perished at its own
    // blast (it is kept for its card, above).
    // PICK (the record says no way of leaving: src/sim/contract/types.ts, Departure, holds no word that
    // tells a body cleared ON the screen, which leaves its gems and turns to ash, from one cleared OFF it,
    // which leaves nothing, nor from a far removal on the same tick; a NEED of the contract, in the report):
    // the scene asks the rules' own question of the clearing again (src/sim/boss/index.ts, onScreen: the
    // body's place nearer the view's middle than half the view and its radius, on each axis), with the
    // state's view as it stands after the step and the radius the body had at the last tick the scene saw
    // it alive. The rider's module moves the view before the boss's module clears (MODULE_NAMES), so the
    // two read one view. To undo: read the record's own word once it has one.
    if (this.fieldClearedAt === now) {
      const v = state.view;
      for (const d of state.departed) {
        if (d.tick !== now || d.credit || d.owner !== 'enemies' || d.blast !== undefined || ELITE_FORMS.includes(d.form)) continue;
        const r = this.moments.radiusOf(d.enemyId);
        if (r === undefined) continue;
        if (!(Math.abs(d.pos.x - v.x) < v.w / 2 + r && Math.abs(d.pos.y - v.y) < v.h / 2 + r)) continue;
        this.moments.cleared(d.enemyId, d.tick, d.pos.x, d.pos.y);
      }
    }
    // A boss's part that left with its killed boss (T51; bodies.ts, partsFell): kept as a dead body by the
    // frame's record of its leaving, on the step of the kill, before the look below forgets the part.
    this.moments.partsFell(state.departed);
    // Whose missile each shot is (shot-by.ts): before the bodies' memory forgets the ones that went in this tick.
    this.shotBy.tick(state, this.sawBody);
    this.moments.tick(state, this.fieldClearedAt === now);
    // The rider's turn: the tick his facing is another than at the tick before.
    const faces = state.rider.facing;
    if (this.riderFaced !== 0 && faces !== this.riderFaced) {
      // The flip in ticks (facing_flip_s, game-plan/BALANCE-feel.md l.520; the rider's own reader of it,
      // bodies.ts riderFlipS), and how much of the flip before this one had run: all of it where he never
      // turned. This turn takes up where that one stood. At no ticks (the manager's BUILD-38 of Dec 3, 2026)
      // nothing had to run: the turn begins at its own tick, every time.
      const flip = riderFlipS() * stepHz();
      const ran = this.riderTurnedAt < 0 ? flip : Math.min(flip, now - this.riderTurnFrom);
      this.riderTurnFrom = now - (flip - ran);
      this.riderTurnedBefore = this.riderTurnedAt;
      this.riderTurnedAt = now;
    }
    this.riderFaced = faces;
    // The rider's gait, on a step of the rules alone (a held world tells the same tick again): where he
    // stands and rode the step before, or rides and stood, a swing to the new gait begins; `ran` is how much
    // of the swing before it had run (all of it where none was told before), and this one takes up where
    // that one stood, as a turn does (above). Where the rig names no swing it begins at its own tick.
    if (worldNew) {
      const rides = Math.hypot(state.rider.vel.x, state.rider.vel.y) !== 0;
      if (rides !== this.riderRode) {
        const swing = gaitSwingSteps();
        const ran = this.riderGaitTold ? Math.min(swing, flashTick - this.riderGaitFrom) : swing;
        this.riderGaitFrom = flashTick - (swing - ran);
        this.riderGaitTold = true;
        this.riderRode = rides;
      }
    }
    this.props.tick(state);
    this.brokenProps.tick(state);
    this.goneBarriers.tick(state, events);
    this.skylordBlocks.tick(state, (id) => this.barrierKept(state, id));
    this.shotFlights.tick(state);
    this.boltPaths.tick(state);
    this.sideAt = now;
    this.sideRiderX = state.rider.pos.x;
    // The release can turn him this tick. Keep that painted side even
    // when the next throw faces elsewhere before this one lands.
    if (lobRelease) this.kegRings.get(lobRelease.id)!.pawSide = this.sideOf(lobRelease.owner);
    // The bodies that left through a gate (gate-leaving.ts): after the tick's events and the bodies' moments.
    this.gateLeavers.tick(state, this.sideOf);
    if (state.boss?.own['runner.la5']) {
      const pose = cutLooseOf(state, state.boss.enemyId);
      if (pose && pose.phase !== 'raise') this.unhitchedSled = state.boss.enemyId;
    }
    if (this.ringSeen && this.ringDiedAt >= 0 && now - this.ringDiedAt >= this.bandFades) {
      this.ringSeen = null;
      this.ringDiedAt = -1;
    }

    // The elites going off: one is done at the end of the warning's length, and each of the others goes his
    // step of this tick toward the edge of the view as it stands now. Then each living elite's place
    // at this tick, kept for the tick he is taken off at (the event says his id and not where he stood).
    let going = 0;
    for (const g of this.goings) if (now < g.end) this.goings[going++] = g;
    this.goings.length = going;
    for (const g of this.goings) this.stepGoing(g, state, now);
    // The elites coming on (kinds.ts, RING_COMING): one with none of his box in the field (the view less
    // the top strip) has his way set anew at every tick; once some of it is in the field the way is kept,
    // and the cue is done when his arrival's grace is spent, or when the rules hold him no more.
    // THE FIELD, NOT THE VIEW (the lead's ruling of Dec 9, 2026, 5:46 AM MT, row O2244, on the scene's
    // trace of 35 cues over four stored rides, where four named the right edge for one who came over the
    // top and the 35th named it for one who never showed under the strip: "The cue reads outside by the
    // rectangle its time is counted by already, the view less the strip; while none of his box is in it
    // the way is set anew each step from the four distances to its edges, the top being the strips foot;
    // once he is in it the way is kept and the time runs, as now"). Before it the way was kept from the
    // rules' own tick on screen, which the rules count by the view's own top.
    // PICK (the ruling names the rectangle and not what a cue does that the rules let go behind the
    // strip): one the rules have had on screen and who has never been in the field keeps his cue, at time
    // 0, with the way set anew, for as long as the rules hold him and he is listed (cuedBodies, below);
    // it is done when the rules hold him no more, or have him come on again. To undo: `comingWay` asked
    // only while the rules have him not on screen (`e.onScreenTick < 0`), the way kept from their tick.
    for (const e of state.enemies) {
      if (state.meta.level.land === 7 && e.form === 'regular' && glamourStage(e) === 'step')
        this.glamourSteps.set(e.id, now);
      // On a fresh scene the final step is missing from the history. Plant
      // the first Shell Snap or lantern warning at the stop, not mid-step.
      else if (firstFrame && e.form === 'regular' && e.act?.state === 'tell' && e.act.since === now &&
          ((e.body === 'enemy_la7_glamour_changeling' && e.act.card === 'Shell Snap, Splitter') ||
           (e.body === 'enemy_la7_will_o_wisp' && e.act.card === 'Single Bolt, Skirmisher')) &&
          glamourStage(e) === 'over') this.glamourSteps.set(e.id, now - 1);
      if (e.gone || !ELITE_FORMS.includes(e.form)) continue;
      const c = this.comings.get(e.id);
      // The strip is the one that stands on the screen now (row O592; kinds.ts, stripStandingL).
      const top = v.y - v.h / 2 + stripStandingL(state) * v.zoom;
      const inField = Math.abs(e.pos.x - v.x) - v.w / 2 - e.radius < 0 && e.pos.y + e.radius > top && e.pos.y - e.radius < v.y + v.h / 2;
      if (e.onScreenTick < 0) {
        // Not yet on screen for the rules: a coming begun, or going on. Some of his box in the field
        // already (the rules say so at their next tick): the way he has is kept.
        if (c && inField) { c.shown = -1; c.hid = false; c.rests = false; } else this.comingWay(state, e);
        // LAID FARTHER OUT (the enemies' builder's line of Dec 10, 2026, 3:34 PM MT, on a run of the real
        // rules over his movers: the first elite of that ride is born behind a prop, the director bears
        // him outward (src/sim/director/index.ts, freeOutward; game-plan/ENEMIES-behaviours.md l.29) to
        // 2.73 L past the right edge, STATED by him, and no cue was listed at his arrival, since the cue is
        // listed from the spawn margin and his radius (cuedBodies, below)). game-plan/ENEMIES-elites.md
        // l.18 owes the arrow to each elite that enters and to each that re-enters.
        // PICK (the plan names no distance; said to the lead and to the enemies' builder at 3:35 PM MT,
        // the lead's word of 3:38 PM MT: "the cue is owed from the arrival"): at the tick the rules lay
        // him, his cue is listed from where they laid him, however far. Laid: born at this tick (the
        // rules' Enemy.spawnTick), or set at a new place (src/sim/enemies/index.ts, the far-behind
        // recovery: his place is neither the one of the tick before nor where the rules say he was). One
        // who walks out so far by himself, or whom a model first meets there, is not laid: he is the
        // app's to point at, as before. To undo: `far` left 0 here.
        const kept = this.elitePlace.get(e.id);
        const set = kept !== undefined && kept.tick === now - 1 && (kept.x !== e.prev.x || kept.y !== e.prev.y) && (kept.x !== e.pos.x || kept.y !== e.pos.y);
        if (e.spawnTick === now || set) {
          const laid = this.comings.get(e.id);
          if (laid) laid.far = Math.max(0, Math.abs(e.pos.x - v.x) - v.w / 2, Math.abs(e.pos.y - v.y) - v.h / 2);
        }
        continue;
      }
      if (!c) continue;
      // PICK (game-plan/ENEMIES-bosses.md l.71, "through the screen edge ... with an edge cue", and
      // ENEMIES-elites.md l.18, the arrival "over `arrival_grace_s`", name no rectangle; MEASURED by the
      // marks' painter on Dec 3, 2026, 2:13 PM MT: an elite from above had his cue gone while his body was
      // still behind the top HUD strip, since the rules count his first tick on screen from the view's own
      // top; weighed by the lead's order of 2:35 PM MT): the cue's time is counted from the first tick the
      // rules have him on screen AND he is in the field (THE FIELD, above), not from the rules' own tick.
      // A cue from above so outlasts his arrival's grace by the ticks he spends behind the strip. To undo:
      // `shown` is the rules' tick at once.
      // IN THE FIELD BY HIS PLACE (the lead's YES of Dec 9, 2026, 7:56 AM MT, on the scene's read of
      // elite 1513 of the computer's ride of LA1.1, seed 20261214, whose time began with 0.03 L of the
      // foot of his box under the strip's foot and was spent 24 steps on with his place still behind the
      // strip: "the time counted from the first step his PLACE is in the field, the way still read by his
      // box ... the marker is the plans while his centre lies outside; and a cue that ends on one who is
      // still behind the strip ... tells the player nothing"; game-plan/BALANCE-feel.md l.405, "an elite
      // whose centre lies outside the safe rectangle"). Until this line the time ran from the first tick
      // some of his box was in the field. So through every edge the time begins where his place crosses
      // it, his radius later than the rules' tick; the way is kept from the tick some of his box is in
      // the field, as before. Where his place is in the field at the rules' own tick, that tick stands.
      // To undo: `placeIn` is `inField`.
      // THE TIME RESTS (the lead's ruling of Dec 9, 2026, 8:56 AM MT, H1, on the scene's read of five
      // rides, where 7 of 43 cues were done with his place outside the field, every one of them one who
      // came in and went out again: "The cues time rests on the steps his place is out of the field and
      // runs on when it is in again. It agrees with my earlier yes that one who is never in the field
      // keeps his cue at time 0"). At a tick his place is out of the field the tick the time is counted
      // from goes on with the clock, so the time counted stands; the pictures of such a tick show the
      // whole ticks counted and no share between two ticks (list(), `rests`). The cue is done when the
      // ticks counted are his grace, and so never on a tick his place is outside.
      // PICK (the ruling speaks of the time alone): the way he has is kept while the time rests, with
      // none of his box in the field too, as it was kept from the tick the time began. To undo: the way
      // set anew there, by a setter that leaves the time (comingWay begins the time anew).
      const placeIn = Math.abs(e.pos.x - v.x) < v.w / 2 && e.pos.y > top && e.pos.y < v.y + v.h / 2;
      if (c.shown < 0) {
        if (placeIn) c.shown = c.hid ? now : e.onScreenTick;
        else { if (!inField) this.comingWay(state, e); c.hid = true; }
      } else if (!placeIn) {
        c.shown += now - c.at;
      }
      c.rests = c.shown >= 0 && !placeIn;
      c.at = now;
      // Resting, the time shown is the whole ticks counted: one more than the clock is past `shown`.
      if (c.shown >= 0 && now + (c.rests ? 1 : 0) >= c.shown + this.comingLasts) this.comings.delete(e.id);
    }
    // Whose coming cue the pictures of this tick list (cuedBodies): said here, at the tick, since the app lays
    // its own edge markers before the scene's picture of the same frame, and one body shows one edge cue (the
    // manager's BUILD-37, point 3, as the lead mailed it on Dec 3, 2026, 10:48 PM MT). The picture lists the
    // cue of these and of no other (list()), so the two cannot differ.
    // Listed from as far outside the view as the rules bring him back (the spawn margin and his radius,
    // src/sim/director/index.ts), where his body is not listed yet: farther off he is the app's to point at.
    // PICK (game-plan/ENEMIES-bosses.md l.71 and exact-rules l.236 say from where neither sign shows): by his
    // place at the tick and the rules' view at the tick, without the shake and without the share between two
    // ticks, which the picture's own test read before. To undo: the test back into list().
    this.cued.length = 0;
    // And whose going cue (the lead's YES of Dec 4, 2026, 12:30 AM MT, on the scene's ask (e): "the coming's
    // rule mirrored for a going (the scene names goings in cuedBodies, the app lays no square while it
    // does)"): the app keeps a square of its own for an elite that withdrew while the warning stands
    // (src/ui/edge-marker.ts, withdrawCues, by the id he had), and one body shows one edge cue. He is named
    // while his way is not done and he is no farther outside the rules' view than a body is culled at
    // (list(), `seen`); named no more, the app's square stands again.
    // PICK (the same lines of the plan as for the coming, and the same reading): by his place at the tick and
    // the rules' view at the tick, without the shake and without the share between two ticks; the picture's
    // own test of his body (list(), the elites going off) reads all three, so on the tick his way ends a
    // picture may show his body with no cue, or for a shake's reach the other way about. To undo: the cue
    // listed by the body's own test, in list().
    for (const g of this.goings) {
      const past = g.dx !== 0 ? g.dx * (g.x - v.x) - v.w / 2 : g.dy * (g.y - v.y) - v.h / 2;
      const out = g.radius * RATIO.cull;
      g.listed = past < 2 * g.radius - GOING.slackL && Math.abs(g.x - v.x) <= v.w / 2 + out && Math.abs(g.y - v.y) <= v.h / 2 + out;
      if (g.listed) this.cued.push(g.id);
    }
    for (const [id, c] of this.comings) {
      const e = enemyById(state, id);
      if (!e || e.gone) { this.comings.delete(id); continue; }
      // SLACK ON THE LINE (the lead's ruling of Dec 9, 2026, 10:31 AM MT, on the marks' painter's count of 23
      // rides and the scene's read of the same ride: elite 645 of judged/la1-1-none-seed-20261202-phone-upright
      // stood 1.977 to 2.089 L outside the right edge with his time resting (H1), on this line, and his one
      // cue was listed in 12 pieces, two of them one step long: "A cue that shows for one step or a few and
      // goes again reads as a flicker at the edge, and that is a fault"). A cue not listed is listed first
      // inside the line, as before; a cue once listed stays listed until his place is the slack beyond it.
      // So one who stands on the line has one cue, and the app's own marker waits as long (cuedBodies).
      // PICK (the ruling: "the form is your pick"; said to the lead at 10:41 AM MT before it was built): the
      // slack is his radius. To undo: `slack` 0.
      // Or from where the rules laid him, if that is farther (tick(), LAID FARTHER OUT): kept while his
      // cue is listed, so one left behind beyond it and the slack is the app's again, from the margin.
      const slack = c.listed ? e.radius : 0;
      const out = Math.max(this.comingFrom + e.radius * RATIO.cull, c.far) + slack;
      c.listed = Math.abs(e.pos.x - v.x) <= v.w / 2 + out && Math.abs(e.pos.y - v.y) <= v.h / 2 + out;
      if (c.listed) this.cued.push(id);
      else c.far = 0;
    }
    for (const e of state.enemies) {
      if (e.gone || !ELITE_FORMS.includes(e.form)) continue;
      let place = this.elitePlace.get(e.id);
      if (!place) {
        place = { tick: now, x: 0, y: 0, radius: 0, body: e.body, form: e.form, facing: 1 };
        this.elitePlace.set(e.id, place);
      }
      place.tick = now;
      place.x = e.pos.x;
      place.y = e.pos.y;
      place.radius = e.radius;
      place.body = e.body;
      place.form = e.form;
      // The side the body is drawn with at this tick (bodies.ts: the way its owner tells, else the way it
      // moves, by the dead zone and the hold), so that a going elite that leaves upward or downward keeps
      // the side it was last seen with.
      const side = this.moments.facingOf(e.id, now);
      place.facing = side !== 0 ? side : facingAtFirst(e, state.rider.pos.x);
    }
    for (const [id, place] of this.elitePlace) if (place.tick !== now) this.elitePlace.delete(id);

    // Marks whose life is spent, flashes that ended.
    let kept = 0;
    const markTick = flashTick + this.stoodFor(state);
    // The field's own numbers are cut at the step a screen opens that halts the field (numbersCut): those
    // of the steps before and those of the opening step's own hits. Every other mark runs its length.
    // A screen of the app's own, which the state does not carry, is told by its door (setFieldHalted).
    const cut = numbersCut(state) || this.haltedByApp;
    // A kill can follow impact on this same step. Without the boss painter
    // a split Rotcap bulb or molten barrel becomes a generic keg over the reward.
    const land = state.meta.level.land;
    const barrelExit = (land === 2 || land === 4 || land === 6) &&
      events.some(e => e.type === 'ringFell' || e.type === 'bossKilled');
    for (const fx of this.effects) {
      if (barrelExit && fx.kind === KEG_KIND && (fx.look === GREAT_BURST || (land === 2 && fx.look === KEG_BLAST))) continue;
      if (markTick - fx.born < fx.life && !(cut && fx.kind === 'number')) this.effects[kept++] = fx;
    }
    this.effects.length = kept;
    for (const [id, at] of this.flashAt) if (flashTick - at >= this.flashEveryLongest) this.flashAt.delete(id);

    // What the living bodies of this tick wear, and whether a cut's cross-fade still runs (held).
    this.tickCount++;
    for (const e of state.enemies) {
      if (e.gone) continue;
      if (dreadStandard(e, state.boss)) this.strongerSeen.add(e.id);
      const look = bodyLook(e.body).id;
      if (e.form === PART_FORM && state.boss?.stronger && look === 'enemy_la6_twin_forge_wardens') {
        this.strongerSeen.add(e.id);
      }
      let forms = this.worn.get(look);
      if (forms === undefined) {
        forms = new Map<string, number>();
        this.worn.set(look, forms);
      }
      forms.set(e.form, this.tickCount);
    }
    this.fadeHeld = this.cutFade(state, 0) > 0;

    // The weapon's shapes (R24): each kept as it lay at this tick, with its move since the tick before; one
    // that left the list is kept on for the scene's short time and then forgotten.
    let releaseGrip: ReturnType<typeof hatchetGrip>;
    let fanGrip: ReturnType<typeof hatchetGrip> | null;
    for (const sh of state.shapes ?? NO_SHAPES) {
      let seen = this.shapesSeen.get(sh.id);
      const follows = seen !== undefined && seen.tick === now - 1;
      const again = seen !== undefined && seen.tick === now;
      const first = seen === undefined;
      if (!seen) {
        seen = { tick: now, dx: 0, dy: 0, sense: 1, firstAngle: undefined, item: blankItem(), until: sh.until, show: false, runs: false, base: 0, left: -1, nth: NO_STAMP, before: NO_STAMP, after: NO_STAMP };
        // Quiver fixes its circles at launch; the Bell fixes them at landing. Keep overlap through the fade.
        const circle = sh.shape;
        if (circle.kind === 'circle' && ((sh.weapon === FIREBALL_LOOK && sh.form === 'base') || sh.weapon === BELL_LOOK)) {
          seen.clusteredImpact = state.shapes.some(other => other.id !== sh.id && other.weapon === sh.weapon && other.phase === sh.phase &&
            other.slot === sh.slot && other.from === sh.from && other.until === sh.until && other.shape.kind === 'circle' &&
            Math.hypot(other.shape.x - circle.x, other.shape.y - circle.y) < other.shape.r + circle.r);
        }
        // Keep the bird's ordinal across the slot change. The dive leaves
        // the rules' list on the very tick its perch becomes available.
        if ((sh.weapon === 'storm_falcons' || sh.weapon === 'the_wild_hunt') && sh.shape.kind === 'circle' && !sh.what) {
          const ids = state.build.own['shapeIds'];
          if (ids && typeof ids === 'object' && !Array.isArray(ids)) {
            const key = Object.keys(ids).find(k => ids[k] === sh.id);
            const bird = key?.match(/\|dive(\d+)@/);
            if (bird) seen.perch = 'perch ' + bird[1] + ' of ';
          }
        }
        this.shapesSeen.set(sh.id, seen);
      }
      const it = seen.item;
      const release = follows && it.state === SHAPE_TELL && sh.flight && seen.perch
        ? falconRelease(state, sh) : undefined;
      const px = release?.x ?? it.x;
      const py = release?.y ?? it.y;
      const previousArc = it.arc;
      const heading = it.angle;
      shapeInto(it, sh);
      if (sh.thread) seen.thread = sh.thread;
      if (first && sh.weapon === RUNE_STONES_LOOK && sh.flight) {
        // Follow this particular fan member through its last step, even if
        // the hit removes it from both the flight list and the weapon slot.
        const ids = state.build.own['shapeIds'];
        const stones = state.build.weapons[sh.slot]?.own['stones'];
        if (ids && typeof ids === 'object' && !Array.isArray(ids) && Array.isArray(stones)) {
          seen.stone = (stones as { n: number; x: number; y: number }[]).find(
            s => ids[`rune_stones|stone${s.n}`] === sh.id);
        }
      }
      // One head changes hands behind the saddle at glove height. With
      // two heads one is always in front; wait until they trade sides.
      if (sh.weapon === FLAIL_LOOK && sh.shape.kind === 'circle' && state.meta.start.loadout.starter === FLAIL_LOOK) {
        const dy = sh.shape.y - state.rider.pos.y;
        const transfer = sh.form === 'evolved'
          ? follows && (py < state.rider.prev.y) !== (dy < 0)
          : dy < -.85;
        if ((!follows && !again) || transfer || !seen.flailHand)
          seen.flailHand = state.rider.facing;
      }
      if (first && sh.weapon === 'mutation_storm' && sh.shape.kind === 'capsule') {
        // Only the first arc leaves the mane. A jump may start at a foe right under it.
        const ids = state.build.own['shapeIds'];
        if (ids && typeof ids === 'object' && !Array.isArray(ids))
          seen.crestArc = ids[`mutation_storm|arc@${sh.from}`] === sh.id;
      }
      // A released Fireball keeps its origin even when Collect transfers
      // the flying shot to Comet's slot and the rider turns away.
      if (sh.weapon === FIREBALL_LOOK && sh.phase === SHAPE_TELL && !seen.fireballLaunch
        && now >= sh.from + ticksOf(num('w_fireball_windup_s'))) {
        seen.fireballLaunch = { ...state.rider.pos };
      }
      // A Comet lob leaves the turning head after wind-up.
      if (sh.weapon === COMET_LOOK && sh.phase === SHAPE_TELL && !seen.cometLaunch
        && now >= sh.from + ticksOf(num('w_fireball_windup_s'))) {
        const head = state.shapes.find(s => s.weapon === COMET_LOOK && s.slot === sh.slot
          && s.shape.kind === 'circle' && s.shape.r < num('f_comet_blast_radius_L'));
        if (head?.shape.kind === 'circle') {
          seen.cometLaunch = { id: head.id, tick: now, x: head.shape.x, y: head.shape.y };
        }
      }
      if (sh.snared) {
        // Only a real root can hold the iron. Boss slows and lethal hits leave the ordinary short fade.
        const caught = sh.snared.flatMap(id => {
          const until = catchUntil(state, id);
          return until === undefined ? [] : [{ id, until }];
        });
        if (caught.length) seen.caught = caught;
      }
      // A stamp of a trail is counted once, on the tick the scene first sees it (row O2797).
      if (first && isTrailStamp(it.look, it.shape)) this.countStamp(sh.id, seen);
      {
        // A short show of the rules (shapes): its end is told and its whole life is short. WHETHER IT RUNS
        // OUT on the scene's clock where the world stands is the word of kinds.ts (SHOW_RUNS_OUT_WHEN; the
        // lead's order of Dec 7, 2026, 2:23 AM MT): with life left in the world it stands with the world;
        // on its last tick, or after a run's end, it runs. Its clock begins at what the world has stood by
        // the step it begins to run; a shape whose end the rules move begins anew at each move. Asked at
        // every step the scene is told of, a held one too: a run may end on a step the world does not move in.
        const show = this.isShortShow(sh, it, now, seen.show && seen.until === sh.until);
        const runs = show && showRunsOut(sh.until <= now, state.run.end !== null);
        if (!runs || !seen.runs || seen.until !== sh.until) seen.base = this.stoodBefore + this.stoodFor(state);
        seen.show = show;
        seen.runs = runs;
        seen.until = sh.until;
      }
      seen.left = -1;
      // THE SENSE IS SAID ONCE, ON THE FIRST TICK THE SCENE SEES THE SHAPE, AND KEPT (row O3669; the effects'
      // painter's find of Dec 13, 2026, 7:45:58 AM MT): the rules keep a side cut's facing from its wind-up
      // (src/sim/weapons/greatsword.ts, `faced`), so its middle stands while his aim turns; read anew on each
      // tick the sense turned to its mirror inside the cut. To undo: say it on every tick, as before.
      if (first) {
        // A turn between cuts can put the return stroke on the outgoing
        // sector. Only the live cut inherits its wind-up's sweep direction.
        const previous = sh.weapon === 'greatsword' && sh.phase === SHAPE_TELL
          ? undefined : matchingSector(sh, this.shapesSeen, now);
        seen.sense = previous?.sense ?? sweepSense(sh, aimAngle(state));
        // A tell and its live cut are separate shapes. Keep the seated knight
        // facing the same way across both, but let a new tell choose again.
        if (sh.weapon === 'greatsword' && sh.shape.kind === 'sector' && roundAngle(sh) === undefined) {
          const held = previous?.swordFacing;
          const { x } = wayForward(state);
          seen.swordFacing = held ?? (x === 0 ? state.rider.facing : x < 0 ? -1 : 1);
        }
      }
      // A WHOLE ROUND KEEPS THE ANGLE OF ITS FIRST TICK (row O3674; the lead's scene248 of Dec 13, 2026,
      // 7:56 AM MT; src/contracts/world.ts, WorldItem.firstAngle): the rules turn a whole round with his
      // facing on every step (src/sim/weapons/greatsword.ts), so a painter that sweeps once round from `angle`
      // would begin anew at each turn. `angle` stays the rules' own. To undo: this line and the word's lines.
      if (first) seen.firstAngle = roundAngle(sh);
      const arrow = isArrowStep(sh);
      if (arrow) {
        // The capsule already describes this step, including the short last step into a wall.
        seen.dx = it.x2 - it.x;
        seen.dy = it.y2 - it.y;
        it.angle = seen.dx || seen.dy ? Math.atan2(seen.dy, seen.dx) : heading;
        // Capture the lead lane on the simulation tick, even when no frame is drawn.
        // The Hunt can turn or lose its lead shaft before the release pose settles.
        if (sh.from === now && this.bowRelease?.tick !== now) {
          this.bowRelease = { tick: now, angle: it.angle };
        }
      }
      // A frame may skip the throw. Capture the drawing archer's glove before
      // a cursor reversal or the next draw moves the fan's release point.
      const fan = sh.weapon === VOLLEY_LOOK && sh.flight && sh.shape.kind === 'capsule';
      const bowStarter = state.meta.start.loadout.starter === 'longbow';
      if ((arrow || (bowStarter && fan)) && sh.from === now && !releaseGrip) {
        const pose = blankItem();
        pose.starterId = 'longbow';
        pose.mountId = state.meta.start.loadout.mount;
        pose.bowShot = mountedBowShot(state, 0, this.bowRelease);
        this.riderMotion(pose, state);
        releaseGrip = hatchetGrip(pose, now);
      }
      if (fan && sh.from === now) {
        // A live thrust owns the seated glove, even if the bow tracks a foe on the other side.
        // Snapshot once before the next tick, independently of any arrows loosed this tick.
        if (fanGrip === undefined) {
          fanGrip = bowStarter && releaseGrip ? releaseGrip : null;
          const thrust = state.shapes.find(s => (s.weapon === LANCE_LOOK || s.weapon === CHARGE_LOOK) &&
            s.phase === SHAPE_LIVE && s.from <= now && now <= s.until && s.shape.kind === 'capsule');
          if (thrust?.shape.kind === 'capsule') {
            const pose = blankItem(), lane = thrust.shape;
            pose.mountId = state.meta.start.loadout.mount;
            pose.lanceAngle = Math.atan2(lane.y1 - lane.y0, lane.x1 - lane.x0);
            this.riderMotion(pose, state);
            const key = frameInfo('rider/knight');
            fanGrip = (key && lanceGrip(pose, { now }, key)) || hatchetGrip(pose, now) || fanGrip;
          }
          if (fanGrip) {
            // Both mounted gloves release at prev, while the capsule starts at pos.
            const { prev, pos } = state.rider;
            fanGrip = { x: fanGrip.x + prev.x - pos.x, y: fanGrip.y + prev.y - pos.y };
          }
        }
        if (fanGrip) it.hatchetGrip = fanGrip;
      }
      if (arrow) {
        if (sh.from === now && !seen.bow) {
          const grip = releaseGrip;
          if (grip) {
            const { x: x0, y: y0 } = state.rider.pos;
            const step = Math.hypot(seen.dx, seen.dy);
            const ux = Math.cos(it.angle), uy = Math.sin(it.angle);
            // Keep the normal lift slope at close cover. Compressing the full
            // glove offset into a short lane can start the point inside the solid.
            let span = BOW_LIFT_L;
            let coverAt: number | undefined;
            if (state.field.barriers?.length) {
              const cover = state.field.barriers.filter(b => b.stopsShots);
              const stop = firstHit(cover, x0, y0, x0 + ux * span, y0 + uy * span, it.size);
              if (stop) coverAt = span * stop.t;
            }
            for (const foe of aimable(state)) {
              const dx = foe.pos.x - x0, dy = foe.pos.y - y0;
              const along = dx * ux + dy * uy, across = dx * uy - dy * ux;
              const radius = foe.hurtRadius + it.size;
              if (along < -radius || Math.abs(across) > radius) continue;
              span = Math.min(span, along - Math.sqrt(radius * radius - across * across));
            }
            // A lethal point-blank hit has already removed the target from
            // aimable. Lower only the shaft that struck, not its volley mates.
            if (events.some(e => e.type === 'enemyHit' && e.weapon === sh.weapon &&
              e.arrowWay !== undefined && Math.cos(e.arrowWay - it.angle) > 1 - 1e-10)) span = step;
            seen.bow = { ...grip, span: Math.max(step, span), x0, y0, coverAt };
          }
        }
        // An approaching foe can meet even a straight Longbow shaft before
        // the predicted contact. Follow the released shaft, not the current bow form.
        if (seen.bow && sh.from !== now && events.some(e =>
          e.type === 'enemyHit' && e.weapon === sh.weapon && e.arrowWay !== undefined &&
          Math.cos(e.arrowWay - it.angle) > 1 - 1e-10)) {
          seen.bow.span = Math.min(seen.bow.span, Math.hypot(it.x2 - seen.bow.x0, it.y2 - seen.bow.y0));
        }
        // A ridge can rise after release. Finish the glove lift at the actual
        // stop of this shaft, not the lane that was clear when it left.
        if (sh.what === 'cover' && seen.bow) {
          seen.bow.coverAt = Math.hypot(it.x2 - seen.bow.x0, it.y2 - seen.bow.y0);
        }
      } else if (follows) {
        seen.dx = it.x - px;
        seen.dy = it.y - py;
        // Keep the rising bird visible through release and impact.
        if ((sh.weapon === 'the_wild_hunt' || sh.weapon === 'storm_falcons') &&
            sh.shape.kind === 'circle' && sh.phase === SHAPE_LIVE &&
            sh.what === undefined && (seen.dx !== 0 || seen.dy !== 0)) {
          it.falconApproach = Math.atan2(seen.dy, seen.dx);
          // The strike and its lightning open together at the last tracked
          // point. Keep the incoming bearing, not a sliding hit circle.
          if (!sh.flight && seen.perch) seen.dx = seen.dy = 0;
        }
        // sinceTurn resets at the tip. The first return segment aims at this
        // tick's rider, so undo just that segment to recover the exact corner.
        if (sh.weapon === 'rime_glaive' && !seen.glaiveTurn && sh.sinceTurn !== undefined && sh.sinceTurn < previousArc) {
          const dx = it.x - state.rider.pos.x, dy = it.y - state.rider.pos.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 0) seen.glaiveTurn = {
            tick: now, x: it.x + dx * sh.sinceTurn / distance, y: it.y + dy * sh.sinceTurn / distance,
          };
        }
      } else if (!again) {
        // A NEWBORN STONE COMES FROM THE KNIGHT'S PLACE (row O2876; the effects' painter's ask of Dec 13, 2026,
        // 4:45 AM MT; the weapons' builder's word of 4:42 AM MT: on the tick the wind-up ends the stone is made
        // at the knight's place and flies its first step in that same tick): its move since the tick before is
        // its way from the knight's place, so its pictures of that tick run from him to it (newbornFromKnight).
        // Every other shape seen for the first time stands, as before.
        const born = (sh.weapon === 'rime_glaive' && sh.flight && sh.from === now) ||
          newbornFromKnight(sh, it, state.rider.pos, now) ||
          (sh.from === now && this.stoneRails.has(sh.id));
        seen.dx = born ? it.x - state.rider.pos.x : 0;
        seen.dy = born ? it.y - state.rider.pos.y : 0;
        // Each dive, including a refresh, starts a new mark ID. Its first
        // frame still travels with the marked feet, not a step ahead.
        if (sh.weapon === HUNT_LOOK && sh.what === 'mark') {
          const ids = state.build.own['shapeIds'];
          const marks = state.build.weapons[sh.slot]?.own['marks'];
          if (ids && typeof ids === 'object' && !Array.isArray(ids) && Array.isArray(marks)) {
            for (const m of marks) {
              if (!Array.isArray(m) || typeof m[0] !== 'number' || ids[`${HUNT_LOOK}|mark${m[0]}_${m[1]}`] !== sh.id) continue;
              const prey = enemyById(state, m[0]);
              if (prey) { seen.dx = it.x - prey.prev.x; seen.dy = it.y - prey.prev.y; }
              break;
            }
          }
        }
        // Collect gives the orbit a new shape id and a longer chain. Continue
        // from the old head on this side, not Morning Star's opposite twin.
        if (sh.weapon === COMET_LOOK && sh.phase === SHAPE_LIVE && it.size < num('f_comet_blast_radius_L')) {
          const { pos, prev } = state.rider;
          for (const old of this.shapesSeen.values()) {
            if (old.tick !== now - 1 || old.item.look !== FLAIL_LOOK) continue;
            if ((old.item.x - prev.x) * (it.x - pos.x) + (old.item.y - prev.y) * (it.y - pos.y) <= 0) continue;
            seen.dx = it.x - old.item.x;
            seen.dy = it.y - old.item.y;
            break;
          }
        }
        // Morning Star adds a head mid-pass. Mirror the continuing head's
        // previous position so both chains extend together as the rider moves.
        if (sh.weapon === FLAIL_LOOK && sh.form === 'evolved') {
          const twin = state.shapes.find(s => s.weapon === FLAIL_LOOK && s.slot === sh.slot && s.id !== sh.id);
          const old = twin && this.shapesSeen.get(twin.id);
          if (old && (old.tick === now - 1 || old.tick === now)) {
            const x = old.item.x - (old.tick === now ? old.dx : 0);
            const y = old.item.y - (old.tick === now ? old.dy : 0);
            seen.dx = it.x + x - 2 * state.rider.prev.x;
            seen.dy = it.y + y - 2 * state.rider.prev.y;
          }
        }
        if (sh.weapon === 'rime_glaive') seen.glaiveBearing = Math.atan2(it.y - state.rider.pos.y, it.x - state.rider.pos.x);
      }
      seen.tick = now;
    }
    this.wingSwept(state, now);
    // Both terminal beats remove a shot. Give each missing twin just one
    // destination: the moving hand or the precise point of terrain contact.
    for (const e of events) {
      if (e.type !== 'weaponFired' || e.weapon !== 'rime_glaive' || (e.beat !== 'catch' && e.beat !== 'end')) continue;
      let closest: SeenShape | undefined, distance = Infinity;
      for (const seen of this.shapesSeen.values()) {
        if (seen.tick !== now - 1 || seen.glaiveBearing === undefined || seen.item.state !== SHAPE_LIVE) continue;
        const d = Math.hypot(seen.item.x - e.pos.x, seen.item.y - e.pos.y);
        if (d < distance) { closest = seen; distance = d; }
      }
      if (!closest) continue;
      if (e.beat === 'catch') closest.item.state = 'catch';
      else {
        // The last stretch ends at the barrier without a live shape. Use
        // its approach, not the bearing back to the moving saddle.
        this.ridgeImpact(state, now, { kind: 'capsule', x0: closest.item.x, y0: closest.item.y,
          x1: e.pos.x, y1: e.pos.y, r: closest.item.size }, 'rim');
        closest.item.state = 'blocked';
        closest.item.x = e.pos.x;
        closest.item.y = e.pos.y;
        closest.item.angle = closest.glaiveBearing!;
      }
    }
    for (const [id, seen] of this.shapesSeen) {
      if (seen.stone && seen.tick < now) {
        // Freeze the grit at contact. Later returns belong to the foe alone.
        seen.item.x = seen.stone.x;
        seen.item.y = seen.stone.y;
        delete seen.stone;
      }
      // The cone landed in one tick. Once aim turns away, don't stretch its
      // fading plume through the saddle or reconnect it on the next turn.
      if (seen.tick < now && seen.item.look === BREATH_FROM_THE_MUZZLE[0] &&
          Math.cos(aimAngle(state) - seen.item.angle) < 0) seen.breathReleased = true;
      if (seen.thread && seen.tick < now) {
        // Remember the final contact even after the departure record expires.
        placeThread(state, seen.thread, seen.item, 1, this.reduceMotion);
      }
      if (seen.caught && seen.tick < now) {
        // A new snap can refresh an existing root without clearing the flag between ticks.
        // Its jaws take over immediately; the old iron must not inherit the longer timer.
        if (seen.caught.some(body => catchUntil(state, body.id) === body.until)) continue;
        this.shapesSeen.delete(id);
        continue;
      }
      if (seen.tick > now || now - seen.tick > this.keptAfter(seen.item)) { this.shapesSeen.delete(id); this.wing.swept.delete(id); }
      // What the world had stood when the shape left the rules' list: its kept time is counted from there.
      else if (seen.tick < now && seen.left < 0) seen.left = this.stoodBefore;
    }

    // Where each hazard's tell began: the tick it was first seen. One that left is forgotten.
    const hazards = state.hazards;
    for (const [id] of this.hazardSeen) if (!hazardPresent(hazards, id)) this.hazardSeen.delete(id);
    for (const h of hazards) if (!this.hazardSeen.has(h.id)) this.hazardSeen.set(h.id, now);
    // A hazard that turns live shakes nothing of its own, a boss's of any class too (the lead's ruling of Dec
    // 6, 2026, 9:55 PM MT: game-plan/SOUND.md l.259, row M012, ties the amounts to a HIT, and a strike that
    // hits nobody must not move the mark the rider is reading while it is live). The hit shakes: onEvent.
    // What each standing solid gives way to at this tick (give-way.ts): by ticks, so that every picture
    // rate and a replay draw the same.
    this.decideGives(state, false);
    // The danger marks whose marker shows on this step (kit/addenda/041): by ticks too, for the same reason.
    this.decideHidden(state);
  }

  /**
   * A jolt of so many L. PICK (game-plan/BALANCE-feel.md l.177: "trauma clamped at `1.0` so stacked weapon
   * procs never blur danger marks" gives the ceiling and not how two jolts meet): the larger of the shake in
   * flight and the new jolt stands, and they are not summed, so a crowd hit on every tick shakes as one light
   * hit does and never climbs to the ceiling.
   */
  private jolt(amountL: number): void {
    const trauma = Math.min(this.shakeBy.traumaMax, amountL / this.shakeBy.maxL);
    if (trauma > this.traumaNow) this.traumaNow = trauma;
    if (trauma > this.kickTarget) this.kickTarget = trauma;
  }

  private ridgeImpact(state: State, now: number, shot: Extract<Shape, { kind: 'capsule' }>, point: 'rim' | 'tip' = 'tip'): void {
    const { x0, y0, x1, y1, r } = shot;
    const crest = state.field.barriers?.find(b => b.what === 'ridge' && solidGap(b.shape, x1, y1, r) <= 1e-7);
    if (!crest) return;
    const normal = point === 'rim' ? solidNormal(crest.shape, x1, y1) : null;
    const dust = this.add('ring', RING_SHUFFLE_DUST, now + this.stoodBefore, this.dustLife,
      x1 - (normal?.x ?? 0) * r, y1 - (normal?.y ?? 0) * r, 0, 0, crest.shape.r, 0, 0, false);
    dust.since = now;
    dust.angle = atan2(x1 - x0, y0 - y1);
    dust.way = 1;
  }

  private onEvent(state: State, e: SimEvent): void {
    const r = state.rider.pos;
    switch (e.type) {
      case 'hazardEnded': {
        // A miss ends at the last clipped tip. The real pool, if granted,
        // already owns its spatter; a field clear sends no landing event.
        if (e.hit || e.id === undefined || e.body !== 'enemy_la3_venom_toad') break;
        const shot = this.toadFlights.get(e.id);
        if (!shot || shot.attack !== e.attack || shot.shape.kind !== 'capsule' ||
            state.hazards.some(h => h.ownerId === e.id && h.attack === e.attack && h.mark?.kind === 'patch')) break;
        const { x1, y1, r } = shot.shape;
        this.add('ring', TOAD_STOP, e.tick + this.stoodBefore, splashTicks, x1, y1, 0, 0, r, 0, 0, false);
        break;
      }
      case 'enemySpawned':
        if (e.form === 'regular') this.moments.spawned(e.id, e.tick, e.body, e.pos.x, e.pos.y);
        // Raise S1 peaks at the actual birth, not on a cancelled tell or a wave arrival.
        if ((e.body === 'enemy_la2_briar_thrall' || e.body === 'enemy_la8_marble_acolyte') && enemyById(state, e.id)?.ai['summon']) {
          const look = e.body === 'enemy_la8_marble_acolyte' ? 'prelateRelease' : 'hexerRelease';
          this.raiseReleases.push({ look, id: this.nextEffectId++, at: e.tick, x: e.pos.x, y: e.pos.y });
        }
        break;
      case 'eliteWithdrawn':
        this.startGoing(state, e.id, e.tick);
        break;
      case 'enemyBeat':
        if (e.beat === 'staffBroken' && e.pos) {
          // Freeze the visible bell height at the break; dust must not follow the departing rider.
          const lift = chimeLift(e.pos.x, e.pos.y, state.rider.pos.x, state.rider.pos.y);
          this.add('burst', 'chime.shatter', e.tick + this.stoodBefore, this.deathBurst, e.pos.x, e.pos.y, 0, 0, this.loose, lift, 0, false);
        }
        // The end of an escape through a gate (gate-leaving.ts; O1082): he is drawn on from where he stood.
        if (e.beat === BEAT_ESCAPE) this.gateLeavers.start(e.id, e.tick, this.goingBy.speedLs);
        break;
      case 'bossEscaped':
        // A fight's own body got away through his ring's gate (gate-leaving.ts; game-plan/ENEMIES-bosses.md
        // l.543, "it rides through the gate and is gone"): the event names no body, the scene kept his place.
        this.gateLeavers.startBoss(state.clock.tick, e.pos, this.goingBy.speedLs);
        break;
      case 'attackBeat': {
        // A popped outline has no damaging hazard. Keep only its last ground point.
        if (e.attack === GLAMOUR_RULE && e.beat === BEAT_STRIKE) {
          // A real pop supplies its own exact swept point. Never draw both.
          this.glamourOutlines.delete(e.id);
          const carrier = enemyById(state, e.id);
          if (carrier?.form === 'regular') this.threadPops.push({
            id: this.nextEffectId++, at: e.tick, x: e.pos.x, y: e.pos.y, r: carrier.radius,
          });
          break;
        }
        // The burst of the Great Barrel and the blast of a keg (kegs.ts; the lead's row of Dec 5, 2026,
        // 4:11 PM MT): at the strike of its ring, as the rules say it, with the ring's id, middle and radius.
        // A keg the barrel sets off says its own strike on the barrel's tick and is laid here as every keg is.
        if (e.beat !== BEAT_STRIKE || e.hazard < 0) break;
        // THE DEAD FUSE'S POP (dead-fuse.ts; kit/REQUESTS.md R195): on the tick the rules say its beat, two
        // bursts with the hazard's id, its middle and its radius, for the pop's life; `stateSince` the tick
        // it went off, on the scene's clock. The first lies on the ground, the second over the bodies (list).
        const pop = state.hazards.find((h) => h.id === e.hazard);
        if (pop !== undefined && isDeadFusePop(pop) && pop.shape.kind === 'circle') {
          const born = e.tick + this.stoodBefore;
          for (const look of DEAD_FUSE_LOOKS_LISTED) {
            const fx = this.add(DEAD_FUSE_KIND, look, born, deadFuseLifeTicks(), pop.shape.x, pop.shape.y, 0, 0, pop.shape.r, 0, 0, false);
            fx.itemId = e.hazard;
            // A delayed chain can outlive its carrier. Keep the material from the pop beat.
            if (look === DEAD_FUSE_LOOK && e.body === 'enemy_la5_shatter_wisp') fx.form = e.body;
            fx.siegeLink = siegeLink(pop);
            fx.since = born;
          }
          break;
        }
        // The ring as the state holds it; one spent by its first hit is gone from the state on the tick its
        // strike is said (MEASURED on LA1.7, 86 of 601 strikes of a 20-minute ride): then as it stood last.
        let look: ReturnType<typeof burstOf> = null;
        let x = 0;
        let y = 0;
        let r = 0;
        for (const h of state.hazards) {
          if (h.id !== e.hazard) continue;
          look = burstOf(h);
          if (h.shape.kind === 'circle') { x = h.shape.x; y = h.shape.y; r = h.shape.r; } else look = null;
          break;
        }
        if (look === null) {
          const kept = this.kegRings.get(e.hazard);
          if (kept) { look = kept.look; x = kept.x; y = kept.y; r = kept.r; }
        }
        if (look === null) break;
        const fx = this.add(KEG_KIND, look, e.tick + this.stoodBefore, burstLifeTicks(look), x, y, 0, 0, r, 0, 0, false);
        fx.itemId = e.hazard;
        break;
      }
      case 'enemyHit': {
        // Only the last contact on this foe can account for its death.
        if (e.arrowWay !== undefined) this.impacts.set(e.id, e);
        else this.impacts.delete(e.id);
        // The flash lasts its own length from the hit that began it; a later hit never holds it, and begins
        // the body's next flash only when the rest of the word of `flashing` has passed (kinds.ts,
        // hitFlashMostPerS; the manager's BUILD-55: three starts a second on, one reduced). Under `off` the
        // stamp is kept by the lesser count and no flash is listed (list).
        // A hit a guard halved shows a shield spark and no flash of the body (game-plan/ENEMIES-behaviours.md
        // l.163: "Show a shield spark rather than a body hit-flinch on a blocked front hit").
        const guarded = e.guarded === true;
        // A TICK OF A STATUS IS NO BLOW (src/sim/contract/events.ts, the event enemyHit, `kind`: "A reader
        // that gives a cue for a blow gives none where the key stands"; the manager's BUILD-55, point 5, and
        // BUILD-57, point 3; the lead's ruling of Dec 6, 2026, 10:03 PM MT, on a Bleed's tick that flashed a
        // lord and held back the flash of the sword's blow): it begins no flash and takes no start of the cap,
        // it does not throw the body, and it lists no trace, no spark and no jolt; THE NUMBER STAYS, it is the
        // damage. To undo: `false` here.
        const tickOfStatus = e.kind === 'status';
        const blow = !guarded && !tickOfStatus;
        if (blow) this.moments.hit(e.id, e.tick);
        const flashEvery = this.flashing === FLASHING.on ? this.flashEveryOn : this.flashEveryReduced;
        if (blow && (!this.flashAt.has(e.id) || e.tick + this.stoodBefore - this.flashAt.get(e.id)! >= flashEvery)) this.flashAt.set(e.id, e.tick + this.stoodBefore);
        // A hit no weapon of the rider dealt (kinds.ts, HIT_BY_ENEMY; kit/REQUESTS.md R109): no trace from the
        // knight, who dealt nothing, no jolt of a weapon's hit, and it is credited to no slot, whatever
        // `weapon` holds; the flash above and the spark stay.
        const byEnemy = e.source === HIT_BY_ENEMY;
        const carried = byEnemy ? -1 : state.build.weapons.findIndex((w) => w.item === e.weapon);
        // A cast can outlive its slot. Route the hit through
        // the new owner, but let the cast's original form decide Big Hits.
        const owner = e.weapon === RAY_LOOK ? CATHEDRAL_LOOK
          : e.weapon === FIREBALL_LOOK ? COMET_LOOK
          : e.weapon === LANCE_LOOK || e.weapon === 'iron_bulwark' ? CHARGE_LOOK
          : e.weapon === BELL_LOOK || e.weapon === 'iron_snares' ? 'stormward_snares'
          : e.weapon === PYRE_LOOK || e.weapon === HORN_LOOK ? MAELSTROM_LOOK
          : carried < 0 && e.weapon && fusions[HUNT_LOOK]?.parents.includes(e.weapon) ? HUNT_LOOK : undefined;
        const parent = carried < 0 && !byEnemy && !tickOfStatus && owner
          ? state.shapes.find(s => s.weapon === e.weapon && s.phase === SHAPE_LIVE &&
            state.build.weapons[s.slot]?.item === owner)
          : undefined;
        const slot = parent?.slot ?? carried;
        if (!byEnemy && !tickOfStatus && e.weapon !== 'keg') this.add('trace', String(slot < 0 ? 0 : slot), e.tick + this.stoodBefore, this.life.trace, r.x, r.y, e.pos.x, e.pos.y, 0, 0, 0, false);
        // The spark carries the direction of the blow (kit/REQUESTS.md R15; blowAngle below). A foe's blow
        // comes from the place its event names (src/sim/contract/events.ts, enemyHit, `from`; kit/REQUESTS.md
        // R113): the way from that place to the struck place. Where it names none, or names the struck place
        // itself, there is no side to tell: the one way of kinds.ts, NO_BLOW_ANGLE, never the way from the
        // knight, who dealt nothing.
        if (!tickOfStatus) {
          const spark = this.add('spark', guarded ? SPARK_GUARD : e.smite === true ? SPARK_SMITE : '', e.tick + this.stoodBefore, this.life.spark, e.pos.x, e.pos.y, 0, 0, this.loose, 0, 0, false);
          const cameFrom = byEnemy && e.from !== undefined && (e.from.x !== e.pos.x || e.from.y !== e.pos.y) ? e.from : null;
          spark.angle = e.arrowWay ?? (cameFrom ? Math.atan2(e.pos.y - cameFrom.y, e.pos.x - cameFrom.x) : byEnemy ? NO_BLOW_ANGLE : blowAngle(state, e.pos.x, e.pos.y));
          // The spark names the body it struck: its form in `form` and its radius in `size2`, as of this step,
          // stamped here and never read from the body again (the lead's ruling of Dec 5, 2026, 2:58 AM MT: "the
          // struck body's FORM and its RADIUS ... as of the event's step, stamped when the item is made, not the
          // body's id (a spark can outlive its body by a step)"; on a giant the painter lays the glint at the
          // body's mid height and not a ring about its feet). Its place and its size stay the hit's place and a
          // loose thing's size. A hit on a body the state no longer holds: no form, no radius, as it was.
          const struck = enemyById(state, e.id);
          // A killing shot can remove the body before enemyHit is delivered.
          // Retain the last live footprint, not a line to the now-moving rider.
          if (e.arrowWay !== undefined || cameFrom) {
            const victim = struck?.body ?? this.moments.bodyOf(e.id);
            if (victim === 'enemy_la8_choir_cantor' || victim === 'enemy_la8_marble_acolyte')
              spark.contactR = struck?.radius ?? this.moments.radiusOf(e.id);
          }
          if (struck) {
            spark.owner = e.id;
            spark.form = struck.form;
            spark.overR = struck.radius;
            // The wolf runs across a close thrust's spark before it fades. Keep
            // that spark over the muzzle, not the later radial shield wave.
            if (e.weapon === CHARGE_LOOK && e.arrowWay !== undefined &&
                state.meta.start.loadout.mount === 'mount_war_wolf' &&
                Math.hypot(e.pos.x - r.x, e.pos.y - r.y) <= MOUNT_HALF_LENGTH_L + struck.radius) {
              spark.overMount = true;
            }
          }
        }
        // PICK (game-plan/BALANCE-feel.md l.177, "Light weapon hits apply `0.03 to 0.05 L`", says not which hit
        // takes which end; the event names no weight of a weapon): a plain hit the low end, a crit the high end.
        if (!byEnemy && !tickOfStatus) this.jolt(e.crit ? this.shakeBy.lightMaxL : this.shakeBy.lightMinL);
        const big = this.bigHit(state, e.id, e.castForm ?? parent?.form ?? state.build.weapons[slot]?.form ?? null, e.crit, e.smite === true);
        if (hitNumbered(this.numbers, big, byEnemy)) this.number(state, e.id, e.tick + this.stoodBefore, e.pos.x, e.pos.y, Math.max(1, Math.round(e.amount)), e.crit, big);
        break;
      }
      // THE RING'S END (the lead's ruling of Dec 5, 2026, 5:23 PM MT; kit/addenda/012-sizes-and-lengths.md, rule
      // 10, "The ring breaks into the gems"): the fade of the ring and of its wall begins at every end of a
      // ring, read from the rules' event ringFell (src/sim/contract/events.ts, V9: the boss's death, an
      // escape, a fight a revive or a gate resets), so a Runner that gets away leaves a ring that breaks as a
      // dead boss's does. bossKilled is read beside it and says the same tick wherever both are sent: it
      // holds the fade for a stream of events that names the death and no ringFell (src/sim/boss/index.ts,
      // TELLS_NEW_EVENTS off; a test's hand). A ring that never locked has nothing to fade (ringSeen).
      case 'ringFell':
      case 'bossKilled':
        if (this.ringSeen && this.ringSeen.id === e.fight && this.ringDiedAt < 0) this.ringDiedAt = e.tick;
        break;
      // The field's clearing at a boss's warning (src/sim/boss/index.ts, clearField; a lord's the same,
      // src/sim/boss/lords/frame.ts): the tick is kept, and the bodies it took are read from the state's
      // records of that tick (tick, below).
      case 'fieldCleared':
        this.fieldClearedAt = e.tick;
        break;
      case 'lordKilled': {
        // Victory locks on the blow, but the lord's Steel spray waits
        // for the ring to break after the death animation.
        this.lordImpact = state.boss ? this.impacts.get(state.boss.enemyId) : undefined;
        break;
      }
      case 'enemyKilled': {
        const body = enemyById(state, e.id);
        // A painter that answers for the body plays its death: the dead body is kept for it (bodies.ts). With
        // none the burst is the death, as the stand-in has it.
        // PICK (game-plan/ENEMIES-behaviours.md l.629, the death a body's painter plays, names no burst of the
        // scene's beside it; the bodies painter's pick of Dec 3, 2026, 2:20 AM MT): the scene's own burst, the
        // stand-in, is not laid over a painted death. A burst a painter of src/world/ answers for is no
        // stand-in: it is listed at every death, beside a painted body too (the effects painter's reading of
        // 2:38 AM), so the two painters settle between them what is seen.
        // One step is one picture: which painters answer is asked at each picture (list: the dead body, and
        // burstShown for the burst), never here at the death. A painter registered after the death (a pack
        // that came in later) gives the picture one registered before it gives. So the dead body and the
        // burst are both kept at every death, and the list lays what the painters of the picture call for.
        // The armed core or bursting shell is this helper's death picture.
        // A normal fall would put the walking Skitterer back over the ring.
        const husk = e.form === 'helper' && state.boss?.own[CHAIN_BLAST_KEY] &&
          chainOwn(state.boss).husks.some(k => k.id === e.id);
        const fallen = husk ? null : this.moments.killed(e.id, e.tick, e.pos.x, e.pos.y, body, r.x);
        // The next tick slackens the survivor, not the pieces already in flight.
        if (fallen && state.boss) {
          const fork = forkOf(state.boss, e.tick, 0);
          if (fork?.riders.includes(e.id)) {
            fallen.ribbonTautAtBreak = fork.taut;
            // The second kill can arrive after the opposite link has
            // already parted. The role drops dead guards on its next step.
            const role = warlordOwn(state.boss);
            if (role.paused?.some(p => p.id === e.id && e.tick < p.until)) fallen.ribbonStateAtBreak = 'paused';
            else if (role.noGlow?.includes(e.id)) fallen.ribbonStateAtBreak = 'brokenFlank';
          }
        }
        // A lethal blow can remove the Judicator before the scene sees his
        // first strike pose. Only a released Cross, never a cancelled tell.
        if (fallen?.didCard === 'Judgement Halberd-Cross, Judicator of the Gate' &&
            fallen.diedIn === 'tell' && fallen.didUntil === e.tick &&
            this.tickEvents.some(b => b.type === 'attackBeat' && b.id === e.id && b.tick === e.tick &&
              b.attack === 'Judgement Halberd-Cross' && b.beat === 'strike')) {
          fallen.diedIn = 'strike';
          fallen.didSince = e.tick;
          fallen.didUntil = undefined;
        }
        // The burst's item names the body that died, as the body's own item does: its id of the data in
        // `look`, its form in `form` (kit/REQUESTS.md R16), and the direction of the blow in `angle` (R15).
        const fx = this.add('burst', bodyLook(e.body).id, e.tick + this.stoodBefore, this.deathBurst, e.pos.x, e.pos.y, 0, 0, body ? body.radius : this.loose, 0, 0, false);
        if (fx.look === 'enemy_la7_spore_duchess') {
          this.duchessFall = { at: e.tick + deadFightLastKeyTicks(), x: e.pos.x, y: e.pos.y,
            r: fallen?.radius ?? body?.radius ?? this.loose };
        }
        fx.form = e.form;
        // The victim may already be gone, or its final Burn tick paid at expiry.
        if (e.burning) fx.deathElement = 'fire';
        else if (e.credit && e.weapon === MAELSTROM_LOOK) {
          // The fusion has no single element. Only its live band names this
          // kill, not a pending Pyre, the previous fading band or the tell.
          const band = state.shapes.find(s => s.weapon === MAELSTROM_LOOK && s.phase === SHAPE_LIVE && s.shape.kind === 'ring');
          if (band?.what === 'ice') fx.deathElement = 'frost';
          else if (band?.what === 'fire') fx.deathElement = 'fire';
        }
        else if (e.credit && e.weapon) {
          // Keep the killing element independent of any Blightborn spread on this corpse.
          // Cathedral's two parents are both Holy. Mixed fusions have no single weapon row.
          const weapon = e.weapon === CATHEDRAL_LOOK ? RAY_LOOK : e.weapon;
          const element = isMutationLine(weapon) ? weapon.slice('mutation_'.length) : factsOf(weapon)?.element.toLowerCase();
          if (element) fx.deathElement = element;
        }
        // Keep the lethal strike's direction, even for an off-axis beam or a
        // bird diving from behind. No repeated search through a crowd's hits.
        const delayed = this.lordImpact?.id === e.id ? this.lordImpact : undefined;
        if (delayed) this.lordImpact = undefined;
        const impact = delayed ?? this.impacts.get(e.id);
        fx.angle = impact && (delayed || impact.tick === e.tick) && impact.weapon === e.weapon && impact.arrowWay !== undefined
          ? impact.arrowWay : blowAngle(state, e.pos.x, e.pos.y);
        // The frost ring otherwise covers the entire narrow, folding body.
        // Keep the spray behind it and the contact glint above it.
        if (fallen && impact?.arrowWay !== undefined && impact.tick === e.tick &&
            (fx.look === 'enemy_la8_choir_cantor' || fx.look === 'enemy_la8_marble_acolyte'))
          fx.floorSpray = true;
        // The line whose strike this death is (the manager's BUILD-47, point 4: "the strike at a death is the
        // dying body's own look, drawn with the body and outside the capped ground layer"): said on the
        // burst, which is laid outside that layer at every death; the line's ground shape stays in it.
        const line = lineAbout(state, e.tick, e.id, e.pos.x, e.pos.y);
        if (line !== undefined) fx.line = line;
        break;
      }
      case 'riderHit': {
        if (e.pos && (e.attack === 'Single Bolt' || e.attack === 'Acid Glob and Puddle')) {
          // Match the missile, not a later Graze from its separate pool.
          const shot = (e.attack === 'Single Bolt' ? this.singleBoltFlights : this.toadFlights).get(e.from);
          if (shot && (e.attack === 'Single Bolt' || (shot.attack === e.attack && e.class === 'Hit')))
            this.boltHit = { shot, at: e.tick, x: e.pos.x, y: e.pos.y };
        }
        // A landed lash is spent before list(). Keep only the actual impact,
        // never the forecast or the rider's subsequent position.
        if (e.attack === 'Chain-Collar Lash' && e.pos)
          this.lashHit = { owner: e.from, at: e.tick, x: e.pos.x, y: e.pos.y };
        if (e.pos && state.boss?.enemyId === e.from && state.boss.own[MARKSMAN_KEY] &&
            e.attack === kitCard('M2').name && enemyById(state, e.from)?.body === 'enemy_la6_ruin_arbalester') {
          this.beadHit = { owner: e.from, at: e.tick, x: e.pos.x, y: e.pos.y };
        }
        this.riderFlashUntil = e.tick + this.stoodBefore + this.life.riderFlash;
        // The way the hit throws him (game-plan/BALANCE-feel.md l.252, "away from the attacker";
        // kit/REQUESTS.md R9, "or from the hit's place"; the mapper's row O1881): away from the place the hit
        // came from, where the event names one (src/sim/contract/events.ts, riderHit, `pos`, row O199: a
        // body's place for its touch; for a mark or a shot hitPlace of src/sim/contract/hits.ts) that is
        // another place than his; else, as before the event held a place, away from the body that struck,
        // where the event names one that stands on the field at another place than his.
        // PICK (src/sim/contract/hits.ts, hitPlace: "A body that stands on the place itself has no side of
        // it: the reader then reads the hit as it did with no place"; no line says what a hit with no place
        // and no body is): such a hit is taken as met head on, and throws him against his riding. To undo:
        // the last arm of riderHitAngle below.
        const by = e.from >= 0 ? enemyById(state, e.from) : undefined;
        const named = e.pos !== undefined && (e.pos.x !== r.x || e.pos.y !== r.y) ? e.pos : undefined;
        const at = named ?? by?.pos;
        const ax = at ? r.x - at.x : 0;
        const ay = at ? r.y - at.y : 0;
        this.riderHitAt = e.tick;
        this.riderContactId = e.attack === 'contact' ? e.from : -1;
        // The end of the safety this hit began (kit/REQUESTS.md R63; kit/addenda/012-sizes-and-lengths.md
        // rule 7: the hurt's outline lasts "to the end of the safety which that hit starts"): the rules write
        // it on the rider at the landing (src/sim/rider/index.ts, `rider.safetyUntil = tick + ...`, by
        // safety_after_hit_s or lord_hit_grace_s) and send the event in that tick, so it is read here, once,
        // and kept: a safety another rule lays later (a revive's, an overlay's) does not move it.
        // PICK (kit/addenda/012-sizes-and-lengths.md rule 7; src/sim/contract/events.ts, riderHit, holds no
        // such tick): the scene reads the state's timer at the tick it is told of the hit and does not work
        // the two settings out again. A need of the contract, if this is ever wrong by a tick: the tick on
        // the event. To undo: one line.
        this.riderHitSafeUntil = state.rider.safetyUntil;
        // Against the way he rides, of any angle (aim.ts): along the field's width it is the number it was.
        const way = wayForward(state);
        this.riderHitAngle = ax !== 0 || ay !== 0 ? Math.atan2(ay, ax) : angleOfWay({ x: -way.x, y: -way.y });
        // By the hit's class, whoever deals it (kinds.ts, riderHitShakeL; game-plan/SOUND.md l.259).
        this.jolt(riderHitShakeL(this.shakeBy, e.class));
        // No ring on the floor at his hit (kit/addenda/012-sizes-and-lengths.md rule 7: the hurt is "drawn
        // on the knight's own picture and never as a ring on the floor"; the lead's order of Dec 3, 2026,
        // 10:25 AM MT): his item carries the hit (hitAt, angle, endAt) and the flash.
        break;
      }
      case 'riderHealed':
        this.ring('heal', e.tick + this.stoodBefore, r.x, r.y, this.riderR, true);
        break;
      case 'revived':
        this.riderRoseAt = e.tick;
        // PICK (game-plan/GAME-PLAN-settings.md l.96 gives the pulse of a hit its seconds and says nothing of
        // a rise that comes inside them; MEASURED by the knight's painter on Dec 3, 2026, 2:19 PM MT: the
        // pulse of the hit that felled him ran out its ticks on the first ticks of the rise): the pulse of a
        // hit ends at a rise. The tick of the hit stays on his item (riderHitAt): it is still his last hit.
        // To undo: drop the line.
        this.riderFlashUntil = 0;
        // Its paint on the floor first: an item of its own, listed with the ground's things (RING_REVIVE_FLOOR).
        this.ring(RING_REVIVE_FLOOR, e.tick + this.stoodBefore, r.x, r.y, this.riderR, true);
        this.ring(RING_REVIVE, e.tick + this.stoodBefore, r.x, r.y, this.riderR, true);
        break;
      case 'levelEarned':
        this.ring('level', e.tick + this.stoodBefore, r.x, r.y, this.riderR, true);
        break;
      case 'pickupCollected':
        if (this.reduceMotion && state.run.phase === 'settling') break;
        this.ring(e.kind === 'gem' ? 'gem' : 'pickup', e.tick + this.stoodBefore, e.pos.x, e.pos.y, this.loose, false,
          this.life.ring, e.kind === 'phial' || e.kind === 'horn' || e.kind === 'keg' || e.kind === 'food' ? e.kind : '');
        break;
      case 'chestDropped':
        // The chest's ring alone lives longer: a burst's life and a ring's life, so that it stands a whole
        // ring's life clear of the burst of the death that dropped it (the lead's ruling of Dec 4, 2026,
        // 2:15 AM MT, on the effects' painter's ask: "yes to a longer life for the chest's ring alone; the
        // number is yours, 39 if you see no harm").
        // PICK (no plan line gives this cue a length): the sum of the scene's two own lengths (standin-style.ts,
        // LIFE_S.burst and LIFE_S.ring), which is the 39 ticks asked at the rules' 60 steps a second; a sum of
        // two names moves with them and types no number. To undo: drop the last argument.
        // A chest a painted body of a fight dropped as it died waits for the last picture of that death
        // (chestAfterDeath): its ring is born with it (showChests).
        if (this.chestWaits(e)) this.chestsHeld.push({ id: e.id, from: e.tick + deadFightLastKeyTicks(), x: e.pos.x, y: e.pos.y });
        else this.chestRing(e.tick, e.pos.x, e.pos.y);
        break;
      case 'bossBeat': {
        if (e.crushedBud) {
          this.budPuffs.push({ owner: e.id, at: e.tick, state: 'crushed', ...e.crushedBud });
          break;
        }
        // The Hart's snap on the last beat of a linked tell (cutoff-arrow.ts; kit/REQUESTS.md R45): the
        // arrow's first tick, said by the fight's own body.
        if (e.moment === CUTOFF_SNAP) {
          if (state.boss !== null && e.id === state.boss.enemyId) this.cutoffArrows.heard(state.boss, state.clock.tick);
          break;
        }
        // The Ogre's shuffle step (kinds.ts, RING_SHUFFLE_DUST: the effects' painter's row of Dec 7, 2026,
        // 7:10 AM MT): one puff where the step fell, for the life of the step's cue. Its place, its size and
        // its bearing are the state's own of this tick and are never moved after; its sign is reckoned from
        // the places of this tick and of the tick before (the PICK (a) there).
        if (e.moment !== SHUFFLE_STEP_CUE) break;
        const body = enemyById(state, e.id);
        if (!body) break;
        const r = state.rider;
        const bearing = atan2(r.pos.y - body.pos.y, r.pos.x - body.pos.x);
        const before = atan2(r.prev.y - body.prev.y, r.prev.x - body.prev.x);
        const prior = this.lastShuffle(body.id);
        const fx = this.add('ring', RING_SHUFFLE_DUST, e.tick + this.stoodBefore, this.dustLife, body.pos.x, body.pos.y, 0, 0, body.radius, 0, 0, false);
        fx.since = e.tick;
        fx.owner = body.id;
        fx.angle = bearing;
        fx.way = halfTurn(bearing - before) < 0 ? -1 : 1;
        fx.shufflePose = prior?.way === fx.way && prior.shufflePose === 'shuffleFirst' ? 'shuffleSecond' : 'shuffleFirst';
        break;
      }
      case 'weaponFired': {
        // The shield's flash of the Unbroken Charge (kinds.ts, CHARGE_BLOCK): from the tick of the fusion's
        // beat `block`. No other beat and no other weapon's block is read.
        // A Rune Stone's bounce (kinds.ts, RING_STONE_BOUNCE: the effects' painter's ask of Dec 6, 2026, 2:47
        // AM MT): one ring at the event's place for a spark's life.
        // ITS WAY (T55; the lead's yes of Dec 6, 2026, 5:41 PM MT; src/contracts/world.ts, the sentence at
        // the look `stoneBounce`): `angle` the event's own `way` and `size2` told where the rules tell one
        // (src/sim/contract/events.ts, weaponFired.way: the stone's NEW way); where they tell none, `angle` 0
        // and not told: the scene makes no way up, and does not guess which stone it was.
        // ITS TICK (the same sentence, "`stateSince` the bounce's tick"; the effects' painter's line of 5:48
        // PM MT): the event's own tick, the rules' count.
        // PICK (the sentence names "the bounce's tick" and no count; the ring AGES on the gate's count, Effect.born,
        // which is the rules' own while the world runs): `stateSince` is the rules' tick of the event, as every
        // other `stateSince` of a thing of the rules is, and `t` goes on telling the ring's age. To undo: `born`.
        if (e.weapon === RUNE_STONES_LOOK && e.beat === RUNE_STONES_BOUNCE) {
          const rail = stoneRailContact(state, e);
          if (rail && (rail.born === e.tick || this.shapesSeen.get(rail.id)?.tick === e.tick - 1)) {
            this.stoneRails.set(rail.id, rail);
          }
          const at = rail ?? e.pos;
          const fx = this.add('ring', RING_STONE_BOUNCE, e.tick + this.stoodBefore, this.life.spark, at.x, at.y, 0, 0, this.loose, 0, 0, false);
          fx.since = e.tick;
          fx.wayTold = e.way !== undefined;
          if (e.way !== undefined) fx.angle = e.way;
          else fx.said = 'return';
          break;
        }
        // Only the contact is new; never repeat a complete sky strike or shield wave here.
        // A snap is reported at the iron, triggered from the victim.
        // Paint in the opposite direction so the first jump continues it.
        const catchAt = e.weapon === 'stormward_snares' && e.beat === 'snap' ? e.from : undefined;
        if (catchAt || (e.weapon === MAELSTROM_LOOK && e.beat === MAELSTROM_SHATTER) ||
            ((e.weapon === 'stormward_snares' || e.weapon === BELL_LOOK) && e.beat === 'jump') ||
            (e.weapon === 'iron_bulwark' && e.beat === 'block')) {
          const born = e.tick + this.stoodBefore;
          const life = e.beat === MAELSTROM_SHATTER ? this.life.burst : this.life.spark;
          const impacts = this.fusionImpacts;
          while (impacts.length && (impacts[0]!.born + impacts[0]!.life <= born || impacts.length >= EFFECT_CAP)) impacts.shift();
          const end = catchAt ?? e.pos;
          impacts.push({ look: e.weapon, beat: e.beat, life, born, tick: e.tick, x: end.x, y: end.y,
            slot: e.slot, form: e.form, id: MAELSTROM_SHATTER_ID_FROM - this.impactCount,
            from: catchAt ? e.pos : e.from, returning: e.returning === true });
          this.impactCount = (this.impactCount + 1) % EFFECT_CAP;
          break;
        }
        // The Holy line fired: the shapes of the same tick distinguish a sweep from a Radiant Glory flash.
        if (e.weapon === WING_LOOK) { this.wing.fired = e.tick; break; }
        if (e.weapon !== CHARGE_LOOK || e.beat !== CHARGE_BLOCK) break;
        const b = this.chargeBlock;
        // Lock the flash to the incoming hit, even if he turns during its fade.
        b.from = e.from && (e.from.x !== e.pos.x || e.from.y !== e.pos.y) ? e.from : undefined;
        if (b.from) b.angle = Math.atan2(b.from.y - e.pos.y, b.from.x - e.pos.x);
        b.born = e.tick + this.stoodBefore;
        b.tick = e.tick;
        b.slot = e.slot;
        b.form = e.form;
        break;
      }
      default:
        break;
    }
  }

  /** Whether a hit is a big hit, by the one rule of kinds.ts (isBigHit): what the state says of the weapon and of the body. */
  /**
   * An elite taken off at a boss's warning starts his going: from where he stood at the tick before, the way
   * of the edge of the rules' view that is nearest as the view stands at this tick. The way is kept; how far
   * he has to go is counted again at each tick (stepGoing). One the scene never saw (taken off at the tick he
   * came) has no going.
   */
  private startGoing(state: State, id: number, tick: number): void {
    const place = this.elitePlace.get(id);
    if (!place) return;
    this.elitePlace.delete(id);
    const v = state.view;
    const left = place.x - (v.x - v.w / 2);
    const right = v.x + v.w / 2 - place.x;
    const up = place.y - (v.y - v.h / 2);
    const down = v.y + v.h / 2 - place.y;
    // The least of the four; of two equal the first in this order stands: left, right, up, down; but for left
    // and right equal, below.
    let least = left;
    let dx = -1;
    let dy = 0;
    // Straight above or below the view's middle he goes to the side the rider faces, as the app's cue stands
    // on that side (src/ui/edge-marker.ts, leavingOf): the body and its cue leave by one border.
    if (right < least || (right === least && state.rider.facing > 0)) { least = right; dx = 1; dy = 0; }
    if (up < least) { least = up; dx = 0; dy = -1; }
    if (down < least) { dx = 0; dy = 1; }
    // The tick his going is done at: the end of the warning as the rules hold it (BossFight.warningUntil),
    // whichever tick of the warning he is taken off at; where the state shows no warning under way, the
    // warning's length after he was taken (kinds.ts, eliteGoing, lastS).
    const fight = state.boss;
    const end = fight !== null && fight.stage === 'warning' && fight.warningUntil > tick ? fight.warningUntil : tick + this.goingLasts;
    this.goings.push({
      id, born: tick, end, x: place.x, y: place.y, px: place.x, py: place.y, at: tick, dx, dy, radius: place.radius, body: place.body, form: place.form,
      facing: dx < 0 ? -1 : dx > 0 ? 1 : place.facing,
      listed: false,
    });
  }

  /**
   * The way an elite comes on while none of his box is in the field (the rules' view less the top strip;
   * tick(), THE FIELD): into the field, at a right angle to the edge of it nearest his place at this tick.
   * It is set anew at every such tick, so that the way kept is that of his last tick outside, whatever
   * the view did while he waited.
   * PICK (game-plan/ENEMIES-elites.md l.18, "enters from an unblocked camera edge ... with a gold edge
   * arrow", and game-plan/ENEMIES-bosses.md l.71, "through the screen edge nearest where it left", name the
   * edge and no heading): the mirror of the going's rule (startGoing): the least of the four distances, of
   * two equal the first of left, right, up, down; the way is the opposite of the going's. To undo: his own
   * motion in its place.
   */
  private comingWay(state: State, e: Enemy): void {
    const v = state.view;
    const left = e.pos.x - (v.x - v.w / 2);
    const right = v.x + v.w / 2 - e.pos.x;
    // The top is the strip's foot (the lead's ruling of Dec 9, 2026, 5:46 AM MT: tick(), THE FIELD), of
    // the strip that stands on the screen now (row O592; kinds.ts, stripStandingL).
    const up = e.pos.y - (v.y - v.h / 2 + stripStandingL(state) * v.zoom);
    const down = v.y + v.h / 2 - e.pos.y;
    let least = left;
    let dx = 1;
    let dy = 0;
    if (right < least) { least = right; dx = -1; dy = 0; }
    if (up < least) { least = up; dx = 0; dy = 1; }
    if (down < least) { dx = 0; dy = -1; }
    const c = this.comings.get(e.id);
    if (c) { c.dx = dx; c.dy = dy; c.shown = -1; c.hid = false; c.rests = false; } else this.comings.set(e.id, { dx, dy, shown: -1, hid: false, rests: false, at: 0, listed: false, far: 0 });
  }

  /**
   * One tick of an elite's going. He stands for the halt; after it he goes his kept way, and the way left is
   * counted to the edge of the rules' view as it stands at this tick, not as it stood when he was taken off:
   * through the warning the camera eases out for the ring and goes with the rider, so an edge kept from the
   * first tick can lie inside the picture at the end (the manager's bound of Dec 2, 2026, 11:38 PM MT: no
   * going ends in sight). At the last tick he is drawn, the tick before the warning ends, he does
   * all that is left of his way, whatever the camera did.
   * PICK (game-plan/ENEMIES-elites.md l.19, "off the nearest edge", says not how far off): his middle ends a
   * body's width past the edge, so the whole of him is out with half a body to spare.
   * PICK (ENEMIES-elites.md l.19 gives no speed): where the Run class would not bring him off by the end of
   * the warning, he goes as fast as brings him off at that end, counted again at each tick, and never slower
   * than Run. The count takes the edge to go on away from him as it went in this tick (the zoom's ease, a
   * rider who rides after him), so that he keeps ahead of it at an even pace and is not left to do the whole
   * of it at the end; what the count still misses he does in his last tick.
   */
  private stepGoing(g: Going, state: State, now: number): void {
    const v = state.view;
    const by = this.goingBy;
    const dt = stepSeconds();
    // The seconds he has gone by a tick: none in the halt.
    const gone = (tick: number): number => Math.max(0, (tick - g.born) * dt - by.haltS);
    const last = g.end - 1;
    const fromX = g.x;
    const fromY = g.y;
    const goes = gone(now) - gone(g.at);
    // The edge he goes to, along his way, as the view stands at this tick and as it stood at the tick before;
    // how fast it went away from him between the two, in L a second (0 where it came nearer or stood).
    const edge = g.dx !== 0 ? g.dx * v.x + v.w / 2 : g.dy * v.y + v.h / 2;
    const b = this.viewBefore;
    const edgeBefore = b === null ? edge : g.dx !== 0 ? g.dx * b.x + b.w / 2 : g.dy * b.y + b.h / 2;
    const away = Math.max(0, (edge - edgeBefore) / dt);
    // How far his middle is from a body's width past that edge.
    const left = edge - (g.dx !== 0 ? g.dx * g.x : g.dy * g.y) + 2 * g.radius;
    if (left > 0) {
      let step = 0;
      if (now >= last) step = left;
      else if (goes > 0) step = Math.min(left, Math.max(by.speedLs, left / (gone(last) - gone(g.at)) + away) * goes);
      g.x += g.dx * step;
      g.y += g.dy * step;
    }
    // Shown at the tick before too: between the two. Else (ticks the scene was not shown) where he is.
    const next = g.at === now - 1;
    g.px = next ? fromX : g.x;
    g.py = next ? fromY : g.y;
    g.at = now;
  }

  private bigHit(state: State, enemyId: number, weaponForm: string | null, crit: boolean, smite: boolean): boolean {
    const body = enemyById(state, enemyId);
    return isBigHit({
      crit,
      smite,
      weaponForm,
      bodyForm: body ? body.form : null,
      fightsBody: state.boss !== null && state.boss.enemyId === enemyId,
    });
  }

  /**
   * A hit's number. One body wears one figure at a time. PICK (game-plan/BALANCE-feel.md l.153 to l.161 gives
   * the floors of the screen and says nothing of several numbers on one body; game-plan/GAME-PLAN-settings.md
   * l.38 says which hits get a number and not where they stand): a hit on a body whose figure still shows is
   * added to that figure, which starts its rise over again at the new hit's place; a big hit among them
   * keeps the figure a big hit's (gold and the larger size: research/round7/compose/look/hud/RULES.md rule 44). So the figure over a body is the damage of the blows since it last stood bare. Over a
   * body with a health bar the figure starts clear of the bar's top; over a painted body with none, clear of
   * the body's drawn top.
   */
  private number(state: State, enemyId: number, tick: number, x: number, y: number, amount: number, crit: boolean, big: boolean): void {
    const body = enemyById(state, enemyId);
    // Over a painted body the health mark lies clear of the body as drawn, measured from its feet
    // (bodies.ts, paintedHealthBarLift), and the figure starts clear of that.
    const look = body ? bodyLook(body.body).id : '';
    const form: EnemyForm | '' = body ? body.form : '';
    const radius = body ? body.radius : 0;
    for (const fx of this.effects) {
      if (fx.kind !== 'number' || fx.owner !== enemyId || tick - fx.born >= fx.life) continue;
      fx.value += amount;
      fx.born = tick;
      fx.x = x;
      fx.y = y;
      fx.overLook = look;
      fx.overForm = form;
      fx.overR = radius;
      if (crit) fx.flags |= FLAG.crit;
      if (big) fx.flags |= FLAG.big;
      fx.anchor = enemyId;
      // Born again at this hit: the stack lays it anew, as a number of this tick (stackNumbers).
      if (!fx.fresh) { fx.fresh = true; this.bornNumbers.push(fx); }
      return;
    }
    const fx = this.add('number', '', tick, this.life.number, x, y, 0, 0, this.loose, amount, (crit ? FLAG.crit : 0) | (big ? FLAG.big : 0), false);
    fx.fresh = true;
    this.bornNumbers.push(fx);
    fx.owner = enemyId;
    fx.anchor = enemyId;
    fx.overLook = look;
    fx.overForm = form;
    fx.overR = radius;
  }

  /**
   * Where the state hides the health bar under the mount: in the death moment (the run ended by death, and no
   * health left), while the Revive prompt is up and while a chest's panel stands (mount-bar.ts, the PICKS on
   * the panels: a level-up hand hides nothing). ONE rule for the bar and for the quiet mark of his facing
   * (kit/addenda/036, rule 8: "shown where the bar under his mount is shown and hidden where that bar is
   * hidden, by the scene's rule for that bar and by no rule of its own").
   * A CHEST'S PANEL (the lead's ruling of Dec 6, 2026, 1:00 PM MT, point 1: "the bar and the facing mark rest
   * under the panel of the chest alone, the level-up hand as it stands"; on the upright phone they showed
   * through the dim right under the reward card).
   * PICK (the ruling says "the panel of the chest" and names no stage of it; no plan line): at every stage of
   * the chest's overlay (types.ts, ChestOverlay.stage: reveal, choice, summary), from the open to Collect, so
   * that they go once and come once a chest. To undo: a test of the stage beside the kind's.
   */
  private mountBarHidden(state: State): boolean {
    if (!(state.rider.hp > 0) || riderWord(state) === RIDER_STATE.down) return true;
    const overlay = state.run.overlay;
    return overlay !== null && (overlay.kind === OVERLAY_REVIVE || overlay.kind === OVERLAY_CHEST);
  }

  /**
   * The health bar under the mount (mount-bar.ts): one `health` item of the look MOUNT_BAR_LOOK under the
   * knight's shown place, with the share of his health left. None where the player shows none, where the
   * pack held has no health mark, in the death moment (the run ended by death, and no health left), while
   * the Revive prompt is up and while a chest's panel stands (mountBarHidden; mount-bar.ts, the PICKS on the
   * panels: a level-up hand hides nothing).
   */
  private mountBarItem(state: State, rx: number, ry: number): void {
    if (!this.mountBarOn) return;
    if (this.mountBarHidden(state)) return;
    const rider = state.rider;
    const bar = mountBar();
    if (!bar) return;
    const it = this.item('health', MOUNT_BAR_ID, rx, ry + bar.below, bar.radius);
    it.look = MOUNT_BAR_LOOK;
    it.value = rider.maxHp > 0 ? clamp01(rider.hp / rider.maxHp) : 0;
  }

  /**
   * Every number of a body that is on the field takes the body's place of this tick and of the tick before
   * (Effect.px; O1633): its item then stands at the body's shown place at every picture, so the height it
   * starts at (numberLift, measured from the body's own place) is over the health mark wherever the body has
   * walked or been thrown. A number whose body is gone stays where the body was last seen. A number the
   * stack laid above or beside another takes the place of THAT number's body (Effect.anchor), so the two
   * keep the room they were born with wherever the two bodies go.
   */
  private followBodies(state: State): void {
    if (this.numbersAsBefore) return;
    for (const fx of this.effects) {
      if (fx.kind !== 'number' || fx.owner < 0) continue;
      const body = fx.anchor >= 0 ? enemyById(state, fx.anchor) : undefined;
      if (body && !body.gone) {
        fx.px = body.prev.x;
        fx.py = body.prev.y;
        fx.x = body.pos.x;
        fx.y = body.pos.y;
      } else {
        fx.px = undefined;
        fx.py = undefined;
      }
    }
  }

  /**
   * The box a number is laid in about its own place at `markNow` of the marks' count, into this.stackBox, by
   * the painter registered or by the stand-in (measure.ts, laidBoxOf: no sum of a painter is copied); null
   * where nothing is laid. `at`: that share of its life in place of the count's.
   */
  private numberBox(fx: Effect, markNow: number, pointL: number, at = clamp01((markNow - fx.born) / fx.life)): LaidBox | null {
    const it = this.numberProbe;
    it.kind = 'number';
    it.id = fx.id;
    it.size = fx.size;
    it.value = fx.value;
    it.flags = fx.flags;
    it.look = fx.look;
    it.size2 = numberLift(fx.overLook, fx.overForm, fx.overR);
    it.t = at;
    return laidBoxOf(it, pointL, this.figuresPt, this.stackBox);
  }

  /**
   * THE NUMBERS' STACK (kinds.ts, NUMBER_CLEAR_PX, with the lead's ruling of Dec 5, 2026, 2:55 PM MT in
   * full): every number born in this tick is laid once, in the order of the hits, against the numbers that
   * stand and are not yet half faded, and against those of this tick laid before it. Everything is read from
   * what is LAID at this tick (numberBox), in L of the rules' view of this tick, the strip's push with it
   * (keepUnder: a number whose top would stand over the strip's edge is held under it).
   *  (a) Where its box meets none, it stands at its own place. Where it meets one or more, it is laid above
   *      the one of them whose top is lowest, its foot the ruling's pixels over that top, and never sideways:
   *      a step clears one number and never leaps a stack.
   *  (b) At most NUMBER_STEPS_MOST such steps. Where it still meets a number after them, the oldest of the
   *      numbers it met on its way lets go at once (it is no longer listed), and the new one begins again at
   *      its own place: so it takes the lowest place that is free.
   *  (c) What it is laid by is kept (Effect.ox, oy) and never changes, and it rises as its painter says. A
   *      number at its own place follows its body as before (O1633). A number laid above or beside another
   *      follows the body THAT one follows from then on (Effect.anchor), by the room it was born with: a
   *      stack moves as one and its numbers never slide into each other where their bodies part (MEASURED
   *      before this line stood: on the sheet's own tick 7 pairs of 27 numbers met in the cure's cell, each
   *      a number that had walked off with its body into the one it was laid clear of). No number is summed
   *      with another body's.
   *  (d) Where the numbers of that stack and the new one are not all big hits or all plain, the one let go is
   *      the oldest PLAIN one; the new one itself where it is the only plain one (it is never listed).
   *  (e) Where a step up would bring its top over the strip's edge at any moment of its rise, it is laid
   *      beside instead: at the height it has, its box the ruling's pixels from the outermost box it met.
   *  THE ROW BESIDE FOLLOWS THE RULE OF THE STACK (the lead's ruling of Dec 12, 2026, 8:04 PM MT, on the
   *  keeper's row O2146, the sideways phone, whose middle has no room under the strip for a stack's steps:
   *  "at most NUMBER_STEPS_MOST steps ..., and the oldest is let go when one more is born, as in the other
   *  three windows. If steps up and steps beside can mix in one group, the count is of the group"): where
   *  the next step would be a step beside and the group it would join is already a whole stack (more than
   *  NUMBER_STEPS_MOST), the cap of (b) falls at once, with (d): the oldest of the group lets go and the
   *  new one begins again at its own place. MEASURED before this line stood: a fourth number stood beside
   *  three, since the steps of its own walk alone were counted.
   * PICKS (the ruling names none of these; each is the reading easiest to undo):
   *  - "half faded" is read from what is laid: the strongest part of the number at this tick is laid at
   *    NUMBER_HALF_FADED of the strongest at its birth, or under. To undo: the line of `strength`.
   *  - a number of one body that is born again at a new hit (number(): one body wears one figure, the
   *    standing PICK) is laid anew as a number of that tick, and is the youngest from then. The ruling's "none
   *    is summed with another" is read of two bodies; whether the hits on ONE body stay one figure is asked of
   *    the lead. To undo: `fresh` is not set in number()'s loop.
   *  - "no number moves after it is born" beside "a number's foot is over the BODY'S own place" (O1633):
   *    the two rulings part where two bodies part. Read here: the number at its own place keeps O1633, the
   *    one laid by the stack keeps its room to that number and leaves its own body. Where it stepped by two
   *    stacks it follows the last. Two numbers each at its own place may still walk into each other with
   *    their bodies: nothing moves them (c). To undo: the lines of `anchor` in stackNumbers.
   *  - (d) is read at the cap alone: under the cap a big hit and a plain one stand in one stack. To undo:
   *    let the plain one go where `mixed` is first known.
   *  - (e) is judged once, at the birth, by the view of that tick and the whole of the rise that is left (read
   *    from what is laid at the birth and at the last tick of its life, and carried to the life's end in
   *    proportion); a step beside counts as a step; to the right, to the left where the right would leave
   *    the view. To undo: `side`.
   *  - the group that is counted is the numbers the new one MET on its way and every number that stands by
   *    a body one of those stands by (Effect.anchor: "a stack moves as one"), so a number beside a stack of
   *    three it met two of is the fourth of that group. Counted where it would step beside, in every window
   *    (the row is one thing; the ruling's own words name the sideways phone, where it showed). A walk of
   *    steps up alone is counted by its steps as before, so no stack of the three windows of Phase 1 moves.
   *    To undo: the lines of `of` in stackNumbers.
   *  - the room is kept in L as it was at the birth: a zoom that moves within a number's life moves the room
   *    with it. To undo: keep ox, oy in points and turn them to L at each picture.
   *  - the step beside its own body's health mark (keepUnder, O1633) is judged at each picture and is not
   *    read here: a number that stands beside its mark is met where it would stand over its body.
   * The dev page's two red controls (numbersUnstacked, numbersAsBefore) lay every number at its own place.
   */
  private stackNumbers(state: State, markNow: number): void {
    const born = this.bornNumbers;
    if (born.length === 0) return;
    for (const fx of born) { fx.fresh = false; fx.ox = 0; fx.oy = 0; }
    if (this.numbersUnstacked || this.numbersAsBefore) { born.length = 0; return; }
    const v = state.view;
    const pointL = this.screenWidePt > 0 ? 1 / Math.max(this.screenWidePt / v.w, this.screenTallPt / v.h) : 0;
    const clear = (NUMBER_CLEAR_PX / this.screenPxPerPt) * pointL;
    const viewTop = v.y - v.h / 2;
    const edge = viewTop + v.base.hudTop * v.zoom;
    const right = v.x + v.w / 2;
    const stood = this.stoodNumbers;
    let count = 0;
    const stand = (fx: Effect, x: number, y: number, box: LaidBox): void => {
      let s = stood[count];
      if (!s) { s = { fx, x0: 0, y0: 0, x1: 0, y1: 0, gone: false }; stood.push(s); }
      count++;
      s.fx = fx; s.gone = false;
      s.x0 = x + box.x0; s.y0 = y + box.y0; s.x1 = x + box.x1; s.y1 = y + box.y1;
    };
    // Held under the strip as a picture holds it (keepUnder): a place over the view's top is left.
    const held = (x: number, y: number, box: LaidBox): number => {
      if (y < viewTop) return y;
      const under = this.edgeUnder(edge, x, y, box, v.x, v.y, pointL);
      return y + box.y0 < under ? under - box.y0 : y;
    };
    for (const fx of this.effects) {
      if (fx.kind !== 'number' || markNow - fx.born >= fx.life || born.includes(fx)) continue;
      const box = this.numberBox(fx, markNow, pointL);
      if (!box || laidStrongest() <= fx.strength * NUMBER_HALF_FADED) continue;
      stand(fx, fx.x + fx.ox, held(fx.x + fx.ox, fx.y + fx.oy, box), box);
    }
    const met = this.metNumbers;
    // A sweep can fill more than a whole stack across the knight.
    // Open a lane for the mount before stacking, not on every frame of the rise:
    // the offset then follows the struck body without flipping sides as it moves.
    const phone = state.meta.capRow.name === 'phone';
    const crowded = count + born.length > (phone ? 1 : 2) * (NUMBER_STEPS_MOST + 1);
    // In a full ring of melee attackers, leave their inward swing visible too.
    const laneRadius = phone ? MOUNT_HALF_LENGTH_L : 2 * MOUNT_HALF_LENGTH_L;
    const rider = state.rider.pos;
    const gap = crowded ? Math.max(clear, NUMBER_CLEAR_PX * pointL) : 0;
    const sideSpace = Math.max(clear, gap);
    for (const fx of born) {
      // Let go already (the cap of the marks, add()): nothing to lay.
      if (!this.effects.includes(fx)) continue;
      const at = clamp01((markNow - fx.born) / fx.life);
      // How far its top still rises: read at the birth and at the last tick of its life, carried to the life's end.
      const last = (fx.life - 1) / fx.life;
      const late = last > at ? this.numberBox(fx, markNow, pointL, last) : null;
      const lateTop = late ? late.y0 : 0;
      const box = this.numberBox(fx, markNow, pointL);
      if (!box) continue;
      fx.strength = laidStrongest();
      const rises = late ? ((box.y0 - lateTop) * (1 - at)) / (last - at) : 0;
      const big = (fx.flags & FLAG.big) !== 0;
      let steps = 0;
      let side = 0;
      let kept = true;
      met.length = 0;
      // Its own place, to begin again from at the cap.
      const ownX = fx.x;
      const ownY = fx.y;
      const ownPx = fx.px;
      const ownPy = fx.py;
      if (crowded && ownY + box.y1 > rider.y - laneRadius &&
          ownY + box.y0 - rises < rider.y + this.riderR) {
        const dx = ownX - rider.x;
        const lane = laneRadius + (box.x1 - box.x0) / 2 + clear;
        // Taper the shift so neighbouring labels don't all land on the same edge.
        const shift = Math.max(0, lane - Math.abs(dx) / 3);
        fx.ox = dx < 0 ? -shift : shift;
      }
      const ownOffset = fx.ox;
      for (;;) {
        const x = fx.x + fx.ox;
        const y = held(x, fx.y + fx.oy, box);
        const x0 = x + box.x0;
        const y0 = y + box.y0;
        const x1 = x + box.x1;
        const y1 = y + box.y1;
        // The numbers it meets at this place: the LOWEST top among them (the one a step up clears first: a
        // step never leaps a whole stack), and their outermost sides.
        let any = false;
        let top = 0;
        let outRight = 0;
        let outLeft = 0;
        let under: StoodNumber | null = null;
        for (let i = 0; i < count; i++) {
          const s = stood[i]!;
          if (s.gone || !(x0 < s.x1 + gap - STACK_EPS && s.x0 < x1 + gap - STACK_EPS && y0 < s.y1 - STACK_EPS && s.y0 < y1 - STACK_EPS)) continue;
          if (!met.includes(s)) met.push(s);
          if (!any || s.y0 > top) { top = s.y0; under = s; }
          if (!any || s.x1 > outRight) outRight = s.x1;
          if (!any || s.x0 < outLeft) outLeft = s.x0;
          any = true;
        }
        if (!any) break;
        const up = top - clear - y1;
        const climbs = y0 + up - rises >= edge;
        // The cap of the steps (b). And the cap of the group, where the next step is a step beside (the
        // row): the numbers it met on its way and every number that stands by a body one of them stands by.
        let of = met;
        if (steps < NUMBER_STEPS_MOST && !climbs) {
          const group = this.groupNumbers;
          group.length = 0;
          for (const s of met) group.push(s);
          for (let i = 0; i < count; i++) {
            const s = stood[i]!;
            if (s.gone || s.fx.anchor < 0 || met.includes(s)) continue;
            for (const m of met) if (m.fx.anchor === s.fx.anchor) { group.push(s); break; }
          }
          if (group.length > NUMBER_STEPS_MOST) of = group;
        }
        if (steps >= NUMBER_STEPS_MOST || of !== met) {
          // The cap: one of that stack lets go at once. The oldest; a plain one where big and plain contest.
          let mixed = false;
          for (const s of of) if (((s.fx.flags & FLAG.big) !== 0) !== big) mixed = true;
          let out: StoodNumber | null = null;
          for (const s of of) {
            if (mixed && (s.fx.flags & FLAG.big) !== 0) continue;
            if (!out || s.fx.born < out.fx.born || (s.fx.born === out.fx.born && s.fx.id < out.fx.id)) out = s;
          }
          this.numbersLetGo++;
          if (!out) {
            // The new one is the only plain one among big hits: it is the one let go.
            this.effects.splice(this.effects.indexOf(fx), 1);
            kept = false;
            break;
          }
          out.gone = true;
          this.effects.splice(this.effects.indexOf(out.fx), 1);
          fx.ox = ownOffset;
          fx.oy = 0;
          fx.x = ownX;
          fx.y = ownY;
          fx.px = ownPx;
          fx.py = ownPy;
          fx.anchor = fx.owner;
          steps = 0;
          side = 0;
          met.length = 0;
          continue;
        }
        if (climbs) {
          fx.oy = y + up - fx.y;
        } else {
          // The side is taken once for a number: a second step beside goes on the same way, never back.
          if (side === 0) side = outRight + sideSpace + (x1 - x0) > right ? -1 : 1;
          fx.ox += side > 0 ? outRight + sideSpace - x0 : outLeft - sideSpace - x1;
        }
        // From here it stands by the number it stepped clear of: at that one's place, by the room it has.
        if (under && under.fx !== fx) {
          const to = under.fx;
          fx.ox += fx.x - to.x;
          fx.oy += fx.y - to.y;
          fx.x = to.x;
          fx.y = to.y;
          fx.px = to.px;
          fx.py = to.py;
          fx.anchor = to.anchor;
        }
        steps++;
      }
      if (kept) stand(fx, fx.x + fx.ox, held(fx.x + fx.ox, fx.y + fx.oy, box), box);
    }
    born.length = 0;
  }

  /** The ring of a chest that drops, born at the tick `tick` of the rules. */
  private chestRing(tick: number, x: number, y: number): void {
    this.ring('chest', tick + this.stoodBefore, x, y, this.loose * RATIO.chest, false, this.life.burst + this.life.ring);
  }

  /** Whether the chest of this drop waits for the last picture of a death (chestAfterDeath): a painted body of a fight is killed in its tick. */
  private chestWaits(e: Extract<SimEvent, { type: 'chestDropped' }>): boolean {
    if (!this.chestAfterDeath || e.source === CHEST_OF_ELITE) return false;
    for (const k of this.tickEvents) {
      if (k.type === 'enemyKilled' && k.tick === e.tick && FIGHT_FORMS.includes(k.form) && lookFor('enemy', bodyLook(k.body).id, k.form)) return true;
    }
    return false;
  }

  /**
   * The chests that waited and are due at this tick (chestAfterDeath): each is let go, and the ring of its
   * drop is born now. One taken or gone meanwhile is let go with no ring.
   */
  private showChests(state: State): void {
    const held = this.chestsHeld;
    if (held.length === 0) return;
    const tick = state.clock.tick;
    let kept = 0;
    for (const h of held) {
      let lies = false;
      for (const c of state.field.chests) if (c.id === h.id && !c.opened) lies = true;
      if (!lies) continue;
      if (tick < h.from) held[kept++] = h;
      else this.chestRing(tick, h.x, h.y);
    }
    held.length = kept;
  }

  /** Whether a chest is not yet shown at the moment `at` of the rules' ticks (chestAfterDeath). */
  private chestHidden(id: number, at: number): boolean {
    for (const h of this.chestsHeld) if (h.id === id) return at < h.from;
    return false;
  }

  /** A ring of the scene's own. `life`: its ticks, the ring's one life where none is said (the chest's alone says one). */
  private ring(look: RingLook, tick: number, x: number, y: number, size: number, follow: boolean, life: number = this.life.ring, form = ''): void {
    this.add('ring', look, tick, life, x, y, 0, 0, size, 0, 0, follow).form = form;
  }

  private lastShuffle(owner: number): Effect | undefined {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i]!;
      if (fx.owner === owner && fx.shufflePose) return fx;
    }
    return undefined;
  }

  private add(
    kind: EffectKind, look: string, born: number, life: number, x: number, y: number, x2: number, y2: number,
    size: number, value: number, flags: number, follow: boolean,
  ): Effect {
    // At the cap the oldest gives way: the list is in the order the marks were made.
    if (this.effects.length >= EFFECT_CAP) this.effects.shift();
    const fx: Effect = { kind, id: this.nextEffectId++, look, born, life, x, y, x2, y2, size, value, flags, follow, owner: -1, anchor: -1, overLook: '', overForm: '', overR: 0, form: '', angle: 0, ox: 0, oy: 0, fresh: false, strength: 0 };
    this.effects.push(fx);
    return fx;
  }

  /**
   * HOW FAR OVER ITS REST A BODY'S HEALTH MARK STANDS IN THE PICTURE AT THE MOMENT `p`, in L (the lead's
   * ruling of Dec 6, 2026, 4:21 AM MT; kinds.ts, BAR_LIFT_POSE_STEPS and BAR_LIFT_EASE_STEPS): 0 while he is
   * drawn clear under it, and for a pose that reaches it for fewer steps than the ruling's count; for a pose
   * of the count or more, what stands the mark its gap over him as drawn, eased in from the pose's first
   * step and out to its last.
   * NOTHING IS KEPT from picture to picture: how long the pose stands is asked of his painter, with his own
   * item, at the whole steps before and after this picture's moment (measure.ts, drawnTopOver: the painter
   * draws by the item and the moment, src/world/bodies/clip.ts, Moment), within the state of his card that
   * the item tells (Enemy.act: its first tick and its end; a body with no act, or moving, is asked freely).
   * So one state listed twice gives one place, and no step of the rules is moved.
   *  - `rest`: the mark's lift at its rest; `edge`: the top he must be drawn over to reach it.
   *  - THE LEVEL: the most the mark must rise within the count of steps on either side, each step's need
   *    falling off over the ease's steps toward the far end of that reach, so that a taller key coming into
   *    reach raises the mark by an eighth a step at the most.
   *  - THE EASE: an eighth more a step from the pose's first step, an eighth less a step to its last.
   *  - A HELD BODY (the rules' Enemy.stunUntil past the tick: a stun, a Freeze) stands in one picture for
   *    the whole hold: the hold is its pose, from the first tick the scene saw it held (bodies.ts,
   *    heldSinceOf; this tick where the scene was not ticked with the state) to the rules' own end of it,
   *    and the pose of his card that the hold stopped is asked beside it with the hold's bit off his item;
   *    the mark stands at the higher of the two.
   * PICKS (the ruling names the counts and no more): (1) "a pose" is the steps he is drawn up to the mark's
   * rest in, one after another, within one state of his card: what the scene can ask his painter of truly;
   * (2) the ease lies INSIDE the pose, so the mark is at its rest on the step before he rises and on the
   * step after he comes down, and no bar moves in the first steps of the strike that follows a raised tell;
   * the mark lies on his weapon for part of the pose's first and last steps (the ruling: "the tip over the
   * bar for six frames is no fault"); (3) a pose longer than the reach is asked for the count of steps on
   * either side and no farther, so a body is asked at most twice the count and one a picture, and only while
   * it is drawn up to the mark. To undo (2): ease on the scene's own memory of the pose's end.
   */
  /**
   * WHERE AN AURA'S LINE BEGINS, CLEAR OF THE SMALL BAR OF THE BODY IT STANDS ABOUT (the lead's rulings of
   * Dec 6, 2026, 9:58 AM MT: "the Rally's aura rim begins clear of the boss's bar by a named gap; the bar
   * stays", and of 10:23 AM MT on the sheet of both ways: "the scene writes the radius the line must stand
   * CLEAR OF (the bar's far corner plus the gap) and the painter lays his line wholly outside it, adding his
   * own width"; src/contracts/world.ts, WorldItem.size2 on a circle whose mark is `aura`): on every listing
   * of an aura of this picture, the farthest corner of its maker's health mark from the aura's middle, and
   * the scene's gap (kinds.ts, AURA_BAR_GAP_L). The mark is the one this picture lists for that body, where
   * it lies in this picture (its lift over a raised pose with it), its box read off what its painter lays
   * (measure.ts, laidBoxOf): no size of a painter is copied and nothing is kept from picture to picture, so
   * one state listed twice says one radius. No bar listed for him (no elite, his bar at the top, the Revive
   * prompt up, out of the view): nothing told, 0, and the painter begins where it began before the word.
   * PICK (the word says "Never more than `size`" and no ruling says what is told where the bar does not lie
   * within the aura's whole reach, a body that walked off a planted aura): nothing is told there, 0: the
   * aura's whole rim crosses that bar whatever the line does, and a rim told to begin at its whole size
   * would not grow at all. To undo: `Math.min(o.size, clear)`.
   */
  private auraBegins(pointL: number): void {
    const auras = this.auras;
    // Bound: the auras of this picture, two numbers each (the hazard, its maker).
    for (let i = 0; i + 1 < auras.length; i += 2) {
      const id = auras[i]!;
      const maker = auras[i + 1]!;
      let bar: DrawItem | undefined;
      for (const o of this.out) if (o.kind === 'health' && o.id === maker) { bar = o; break; }
      const box = bar ? laidBoxOf(bar, pointL, this.figuresPt, this.auraBox) : null;
      if (!bar || !box) continue;
      for (const o of this.out) {
        if (o.id !== id || o.mark === undefined || markFamilyOf(o.mark) !== AURA_MARK || (o.kind !== 'warning' && o.kind !== 'hazard')) continue;
        const dx = Math.max(Math.abs(bar.x + box.x0 - o.x), Math.abs(bar.x + box.x1 - o.x));
        const dy = Math.max(Math.abs(bar.y + box.y0 - o.y), Math.abs(bar.y + box.y1 - o.y));
        const clear = Math.hypot(dx, dy) + AURA_BAR_GAP_L;
        o.size2 = clear <= o.size ? clear : 0;
      }
    }
  }

  private barRise(painter: WorldPainter, own: DrawItem, e: Enemy, now: number, p: number, pixelL: number, rest: number, edge: number): number {
    const need = (m: number): number => {
      const top = drawnTopOver(painter, own, m, pixelL);
      return top > edge ? Math.max(0, paintedHealthBarLiftOver(top, e.radius) - rest) : 0;
    };
    // THE POSE IS ASKED WITH THE HIT OFF HIS ITEM (the lead's yes of Dec 6, 2026, 6:30 AM MT, on the fault
    // found on the four stored rides: the Captain's raised tell stands a hair over the mark's edge, a hit's
    // recoil draws him under it for some steps, and the pose that was foreseen with the last hit on his item
    // ended unforeseen at the next: the mark fell 10 to 16 px in one step in 22 of 35 raised tells). A hit
    // cannot be foreseen and nothing is kept from picture to picture, so a recoil neither ends nor begins a
    // pose: the mark stands where the pose of his card stands, and he is drawn a little under it while he
    // recoils. His item is handed back as it was.
    const hitAt = own.hitAt;
    own.hitAt = undefined;
    try {
      const here = need(p);
      if (e.stunUntil <= now) return here > 0 ? barPoseRise(need, here, p, e.act) : 0;
      // Held: the hold as a pose of its own, and the pose it stopped, asked with the hold's bit off.
      const since = this.moments.heldSinceOf(e.id) ?? now;
      const hold = e.stunUntil - since >= BAR_LIFT_POSE_STEPS ? here * clamp01(Math.min((p - since + 1) / BAR_LIFT_EASE_STEPS, (e.stunUntil - p) / BAR_LIFT_EASE_STEPS)) : 0;
      const flags = own.flags;
      own.flags &= ~FLAG.stunned;
      let pose = 0;
      try {
        const free = need(p);
        if (free > 0) pose = barPoseRise(need, free, p, e.act);
      } finally {
        own.flags = flags;
      }
      return Math.max(hold, pose);
    } finally {
      own.hitAt = hitAt;
    }
  }

  // -------------------------------------------------------------------------------------------------
  // The list: changes nothing a later picture depends on

  /**
   * How long the world has stood at its tick, in the gate's ticks: 0 while it runs, and for a state the scene
   * was not ticked with (it is looked at as it stands).
   */
  private stoodFor(state: State): number {
    const byGate = this.worldTickSeen === state.clock.tick ? Math.max(0, state.run.gateTick - this.gateAtWorldTick) : 0;
    // AFTER A RUN'S END ON THE PAGE THE GATE STANDS (the lead's ruling of Dec 6, 2026, 6:08 PM MT, on the knight's
    // painter's finding: every enemy hit in the last ticks before the knight's death stayed a flat white shape
    // through the death moment; "the flash of a body runs out after the end as it does before it (by the clock
    // that runs on after the end, as the fall does)"): the app takes no step of the rules after the one that
    // ends the run (src/app/core.ts), so the gate's count told nothing of the time since, and a flash, a
    // spark, a burst, a ring and a number of the last ticks stood as they were. The app's own count of its
    // steps since the end (setSinceEnd) is that clock.
    // PICK (the ruling names the flash; every mark of the scene's own ages on this one count, Effect): all of
    // them run out by it, not the flash alone, so no spark or number hangs under Defeat either. Where the gate
    // counts on as well (a tool or a replay that steps the rules past the end) the two say one time: the
    // greater is taken, never their sum. To undo: return `byGate`.
    return state.run.end !== null && this.endSteps !== null ? Math.max(byGate, this.endSteps) : byGate;
  }

  /** The code of the land of the level last listed ("LA1"); empty before the first list. */
  landInHand(): string {
    return this.landCode;
  }

  /** The name of the level last listed, as the rules write it ("LA1.3"); empty before the first list. */
  levelInHand(): string {
    return this.landId;
  }

  /** The code of the land the run's level lies in ("LA2" for the level "LA2.7"): read once a level, by its id. */
  private landOf(state: State): string {
    const id = state.meta.start.level;
    if (id !== this.landId) {
      const ref = parseLevelId(id);
      this.landCode = landCodeOf(ref.land);
      this.veterans = ref.level >= veteranFromLevel();
      this.rallyShape = rallyShapeOf(this.landCode);
      this.landId = id;
    }
    return this.landCode;
  }

  /**
   * The spot a fight's ring is drawn on in this picture (shownRing), between two ticks as every body is where
   * the scene was ticked with this tick, else the spot as it stands. The place given is the model's own, used
   * again at the next call.
   */
  private ringDrawnAt(fight: BossFight, now: number, a: number): { x: number; y: number } {
    const at = this.ringAt;
    const out = this.ringDrawn;
    if (at.fight === fight.fight && at.tick === now) {
      out.x = lerp(at.px, at.x, a);
      out.y = lerp(at.py, at.y, a);
    } else {
      const spot = shownRing(fight);
      out.x = spot.x;
      out.y = spot.y;
    }
    return out;
  }

  /**
   * The bit of a veteran for a body of a form (kit/REQUESTS.md R46). PICK (game-plan/ENEMIES-elites.md l.24
   * gives the veteran trim to the named elites; ENEMIES-animation.md l.32 says "Elite" in a table of
   * classes): the rule's own line is taken, a named elite on a level of its land from veteranFromLevel on.
   */
  private veteranBit(state: State, form: string): number {
    this.landOf(state);
    return this.veterans && form === 'namedElite' ? FLAG.veteran : 0;
  }

  /** Whether the scene still lists the barrier `id`: it stands in the field, or it went and its show runs (gone-barriers.ts). */
  private barrierKept(state: State, id: number): boolean {
    const barriers = state.field.barriers;
    if (barriers !== undefined) for (const b of barriers) if (b.id === id) return true;
    for (const b of this.goneBarriers.gone) if (b.id === id) return true;
    return false;
  }

  /** Takes a solid into the standing ones of the picture being listed: its record, with what it keeps to give way by. */
  private stand(so: Solid): void {
    const n = this.standing.length;
    let st = this.standPool[n];
    if (!st) {
      st = { so, anchor: 0, g: this.giveOf(so), laid: false };
      this.standPool.push(st);
    }
    st.so = so;
    st.anchor = solidAnchorY(so.shape);
    st.g = this.giveOf(so);
    st.laid = false;
    this.standing.push(st);
  }

  /** What a standing solid keeps to give way by, made where it has none yet. */
  private giveOf(so: Solid): GiveWay {
    let g = this.gives.get(so.id);
    if (!g) {
      g = blankGive(so.id);
      this.gives.set(so.id, g);
    }
    return g;
  }

  /** Whether a solid of the field stands, so that it is laid among the bodies and gives way (list has the same lines). */
  private stands(so: Solid, bounds: Bounds | undefined): boolean {
    if (bounds !== undefined && so.class === MAP_WALL) return false;
    if (so.class === MAP_WALL || so.class === MAP_GATE) return false;
    return clearedAtOf(so) === undefined && STANDING_SOLIDS.includes(so.class);
  }

  /** The walls a clipped mark is cut by, once for a tick's solids (clipOf). */
  private clipsFor(state: State, now: number): void {
    if (now !== this.clipTick || state.field.solids !== this.clipSolids) {
      this.clipTick = now;
      this.clipSolids = state.field.solids;
      this.clipWallsNow = clipWalls(state);
      this.clips.clear();
      // A shadow no mark asked for since the walls were last read is of a mark that is gone.
      for (const [id, kept] of this.shadows) if (kept.rev !== this.clipRev) this.shadows.delete(id);
      for (const [id, kept] of this.firstWalls) if (kept.rev !== this.clipRev) this.firstWalls.delete(id);
      this.clipRev++;
    }
  }

  /**
   * What each standing solid of the field gives way to AT A TICK (the lead's rulings of Dec 4, 2026: 12:17 PM
   * MT, BUILD-57, point 9; 2:18 PM MT, points 1 to 5; give-way.ts). Called after each tick of the rules
   * (tick), and by list for a state the scene was not ticked with (`asItStands`: every solid stands at what
   * is wanted of it at once, no fade). Everything is read as the tick has it (a body's `pos`, the knight's,
   * the marks as painted at the tick), never between two ticks, so a picture rate changes nothing of it.
   * Of each solid is read:
   *  - its picture's box: what its painter lays for it, measured (measure.ts, turnedBoxOf), so no size of a
   *    picture is known to the scene; a picture that is turned (a wall's) is measured along its own sides,
   *    and everything below is asked in that frame (give-way.ts, GiveWay.rot); where no painter answers, or it lays no picture, the box of its foot, which is
   *    all the stand-in draws: such a solid never gives way (ruling (1): the foot is never thinned);
   *  - its columns (give-way.ts, columnsOf: one for a round solid, many along a long one) and at each the
   *    top of its foot (footTop). What follows is asked of each column's part OVER THE FOOT alone;
   *  - (a) "NO PART OF A DANGER MARK IS HIDDEN BY A PROP": a danger mark of this tick (an item of the kind
   *    `hazard`) that reaches under that part as painted. A Briar Snag gets the same cover treatment;
   *  - (b) "A LIVING BODY IS NEVER HIDDEN WHOLE BY A PROP", by its letter (ruling (3)): a living body that
   *    is laid under the solid (higher up than its anchor, neither winding up nor aloft: such a body is laid
   *    over every solid) of whose picture no part shows beside the solid's, or no more than a sliver
   *    (bodyHidden; bodySliverShare, row O1264): the columns its picture lies behind;
   *  - (c) "THE KNIGHT IS NEVER HIDDEN BY A PROP, AND HE NEVER READS AS STANDING ON ONE HE IS BEHIND": the
   *    knight higher up than its anchor with his picture reaching into the box: the columns his picture lies
   *    behind go OVER him (GiveWay.overNow), the others stay.
   * Then the ramp at the ends of each stretch (ruling (2)), and one step of the fade (ruling (4)).
   * PICKS (the rulings give the outcomes; "the how is yours"):
   *  - (a) is read on the column's box and not on the picture's own outline, which the scene cannot know;
   *  - (c) the knight's picture is taken as wide as his mount is long (MOUNT_HALF_LENGTH_L either way, the
   *    size his own item says) and as his body's round up and down (riderR);
   *  - the fade is as long for the going over the knight as for the giving way.
   * To undo any: its own lines below.
   */
  private decideGives(state: State, asItStands: boolean): void {
    const now = state.clock.tick;
    const solids = state.field.solids ?? NO_SOLIDS;
    const bounds = state.field.bounds;
    this.givesTick = now;
    this.givesSolids = state.field.solids;
    // The raised solids are walked after the level's (the lead's ruling of Dec 5, 2026, 8:29 AM MT): each
    // live barrier stands, and gives way by the same lines.
    const barriers: readonly Solid[] = state.field.barriers ?? NO_SOLIDS;
    let any = barriers.length > 0;
    if (!any) for (const so of solids) if (this.stands(so, bounds)) { any = true; break; }
    if (!any) {
      this.gives.clear();
      return;
    }
    // The danger marks of this tick as painted, listed aside: the list of the last picture and its items
    // are not touched (the pool is taken from where that picture left it, and given back).
    const listed = this.out;
    const used = this.used;
    const marks = this.markItems;
    marks.length = 0;
    this.out = marks;
    this.clipsFor(state, now);
    this.fenceOf(state);
    for (const h of state.hazards) if (h.phase !== 'spent' && isGround(h, now)) {
      const it = this.hazard(h, now, STANDS_AT, false, state.enemies);
      // A Briar Snag slows on its painted disk. Use the circle (including
      // its wall cut) only in this cover probe; the real cue stays neutral.
      if (it.kind === 'warning' && it.look === 'neutral' && h.effect === 'slow' &&
          h.own['rule'] === 'Briar Snags' && h.shape.kind === 'circle' && it.mark === 'patch') {
        it.kind = 'hazard';
        it.look = hazardLook('circle', h.class);
      }
    }
    // The hoof track still burns behind tall scenery after the rider has
    // turned away. Use only live capsules, never the fading paint.
    for (const sh of state.shapes ?? NO_SHAPES) {
      if (sh.phase === SHAPE_LIVE && isTrailStamp(sh.weapon, sh.shape.kind))
        shapeInto(this.item('shape', sh.id, 0, 0, 0), sh);
    }
    this.out = listed;
    this.used = used;

    const rider = state.rider;
    const rx = rider.pos.x;
    const ry = rider.pos.y;
    const probe = this.probe;
    const wantLoss = this.wantLoss;
    const wantOver = this.wantOver;
    const across = this.across;
    const loss = 1 - this.seenThrough;
    const lossStep = loss / this.givesTicks;
    const overStep = 1 / this.givesTicks;
    for (let row = 0; row < 2; row++) for (const so of row === 0 ? solids : barriers) {
      if (row === 0 && !this.stands(so, bounds)) continue;
      const g = this.giveOf(so);
      const sh = so.shape;
      const hx = sh.kind === 'capsule' ? Math.abs(sh.hx) : 0;
      const hy = sh.kind === 'capsule' ? Math.abs(sh.hy) : 0;
      frameOf(g, sh.x, sh.y, 0);
      g.x0 = sh.x - hx - sh.r; g.x1 = sh.x + hx + sh.r; g.y0 = sh.y - hy - sh.r; g.y1 = sh.y + hy + sh.r;
      g.painted = false;
      g.pictures = 0;
      g.flat = 0;
      let tops: readonly number[] | null = null;
      let mirror = false;
      const painter = lookFor('solid', so.class, '');
      if (painter) {
        probe.kind = 'solid'; probe.id = so.id; probe.x = sh.x; probe.y = sh.y; probe.size = sh.r; probe.look = so.class;
        probe.x2 = sh.kind === 'capsule' ? sh.hx : 0;
        probe.y2 = sh.kind === 'capsule' ? sh.hy : 0;
        // PICK (src/contracts/world.ts gives a painter no word for how many of its pictures stand; the lead's
        // word of Dec 5, 2026, 7:45 PM MT: "the pike rows box as the box of ALL its standing pictures"): of a
        // RAISED solid WITH a spine, a row, every picture stands (the floors' painter lays it as one picture a
        // clump and nothing flat under them while it stands: src/world/floors/raised.ts, row); of every other
        // solid the last picture alone (measure.ts, turnedBoxOf). To undo: the painter's own word, read here.
        const allStand = so.class === BARRIER && sh.kind === 'capsule';
        const box = turnedBoxOf(painter, probe, allStand);
        if (box) {
          frameOf(g, sh.x, sh.y, box.rot);
          g.x0 = box.x0; g.y0 = box.y0; g.x1 = box.x1; g.y1 = box.y1; g.painted = true; g.pictures = box.pictures;
          g.flat = allStand ? 0 : box.pictures - 1;
          tops = box.top;
          mirror = box.mirror;
        }
      }
      // The solid's ground shape in the frame of its picture: a wall's spine is turned back as its picture is turned.
      let local: SolidShape = sh;
      if (sh.kind === 'capsule' && g.rot !== 0) {
        const t = this.turnedShape;
        t.x = sh.x; t.y = sh.y; t.r = sh.r;
        t.hx = sh.hx * g.cos + sh.hy * g.sin;
        t.hy = -sh.hx * g.sin + sh.hy * g.cos;
        local = t;
      }
      const fresh = columnsOf(g, local) || asItStands;
      // The painted tops of the one picture that stands, where its frame says them (row O1261).
      topsOf(g, tops, mirror);
      const n = g.n;
      for (let c = 0; c < n; c++) { wantLoss[c] = 0; wantOver[c] = 0; }
      if (g.painted) {
        const anchor = solidAnchorY(sh);
        // (a) A danger mark under a column's part over the foot.
        for (const it of marks) {
          const trail = it.kind === 'shape' && isTrailStamp(it.look, it.shape);
          if (!trail && it.kind !== 'hazard') continue;
          const outset = trail ? 0 : this.markOutset;
          if (!markUnder(it, g, g.x0, g.y0, g.x1, g.y1, outset)) continue;
          for (let c = 0; c < n; c++) {
            if (wantLoss[c] !== 0 || !standsOver(g, c)) continue;
            // What stands in the column over its foot, between the solid's two sides.
            const x0 = Math.max(g.left + c * g.width, g.footLeft);
            const x1 = Math.min(g.left + (c + 1) * g.width, g.footRight);
            if (markUnder(it, g, x0, standTop(g, c), x1, g.line[c]!, outset)) wantLoss[c] = loss;
          }
        }
        // (b) A living body of which nothing shows beside the solid, or no more than a sliver: the columns its picture lies behind.
        // NOT THE FALLEN BLOCK (the lead's ruling of Dec 5, 2026, 9:03 AM MT, (3): "it does NOT thin over a
        // body behind it (it stands lower than a rider and must be seen whole in a crowd), while the pike row
        // DOES give way"). It still gives way to a danger mark under it (a) and to the knight (c), which the
        // ruling does not name (BUILD-57, point 9: the mark is never hidden, the knight is never gone).
        // PICK (src/sim/contract/types.ts, Barrier, says no word of WHAT a barrier is, and the contract
        // gives a painter no word for it): a RAISED solid with NO spine is the block, as the floors' painter
        // tells it. To undo: this line. The lasting word is asked of the contract's builder (a word the
        // look's painter says, as `dimInMark` is said).
        // THE PAINTER'S OWN WORD (T49: src/contracts/world.ts, WorldPainter.wholeOverFoes, read off the
        // answer of lookFor as `dimInMark` is): a picture whose painter says it is thinned for no foe. The
        // reading of the raised round solid above stays beside it until the block's painter says the word
        // (no painter of the world says it yet): then the second half of this line goes.
        const wholeInCrowd = painter?.wholeOverFoes === true || (row === 1 && sh.kind !== 'capsule');
        if (!wholeInCrowd) for (const e of state.enemies) {
          if (e.gone || over(e, now) !== 0) continue;
          const y = e.pos.y;
          if (y >= anchor) continue;
          // The running hound is long and low. Counting the empty space
          // above its tallest stride as visible can hide it behind masonry.
          const stride = e.body === 'enemy_la1_gargoyle_hound' && e.form === 'regular'
            ? frameInfo('body-la1-gargoyle-hound/move-3') : null;
          if (!bodyHidden(g, e.pos.x, y, e.radius, this.bodySliverShare, stride?.hL)) continue;
          columnsAcross(g, boxInFrame.x0, boxInFrame.x1, across);
          for (let c = across.from; c <= across.to; c++) if (standsOver(g, c)) wantLoss[c] = loss;
        }
        // The border guide hands off to the ground chest as its centre enters
        // the view. Keep the lid visible behind tall scenery, not the solid foot.
        for (const chest of state.field.chests) {
          const { x, y } = chest.pos;
          if (chest.opened || y >= anchor || this.chestHidden(chest.id, now)) continue;
          const b = inFrame(g, x - this.loose, y - this.loose, x + this.loose, y);
          if (b.y1 <= g.y0 || b.y0 >= g.y1 || b.x1 <= g.footLeft || b.x0 >= g.footRight) continue;
          columnsAcross(g, Math.max(b.x0, g.footLeft), Math.min(b.x1, g.footRight), across);
          for (let c = across.from; c <= across.to; c++) {
            if (standsOver(g, c) && b.y1 > standTop(g, c) && b.y0 < g.line[c]!) wantLoss[c] = loss;
          }
        }
        // (c) The knight behind it: the columns his picture lies behind.
        if (ry < anchor) {
          const b = inFrame(g, rx - MOUNT_HALF_LENGTH_L, ry - this.riderR, rx + MOUNT_HALF_LENGTH_L, ry + this.riderR);
          if (b.y0 < g.y1 && b.x1 > g.footLeft && b.x0 < g.footRight) {
            columnsAcross(g, Math.max(b.x0, g.footLeft), Math.min(b.x1, g.footRight), across);
            // A column whose top he lies under and over whose foot he reaches: what stands there would lie on him.
            for (let c = across.from; c <= across.to; c++) if (standsOver(g, c) && b.y1 > standTop(g, c) && b.y0 < g.line[c]!) wantOver[c] = 1;
          }
        }
        rampEnds(wantLoss, n, this.wantSpare);
        rampEnds(wantOver, n, this.wantSpare);
      }
      stepGive(g, now, wantLoss, wantOver, lossStep, overStep, fresh);
    }
    // A solid that left the field's window, or was cleared, keeps nothing.
    for (const [id, g] of this.gives) if (g.tick !== now) this.gives.delete(id);
  }

  /**
   * The standing solids of the picture in their order (by their anchors, then their ids), each with its
   * strengths at this picture (give-way.ts, strengthsAt).
   */
  private decideStanding(a: number): void {
    const standing = this.standing;
    if (standing.length === 0) return;
    for (const st of standing) strengthsAt(st.g, a, this.overKnight);
    standing.sort((p, q) => p.anchor - q.anchor || p.so.id - q.so.id);
  }

  /**
   * The standing solid a body whose feet are at (x, y), of the radius `r`, lies BEFORE: as low as the solid's
   * anchor or lower, and its picture reaching into the solid's (bodyReaches); of several the lowest. Its place in
   * `standing`, or -1: none.
   * `aloft`: the body died aloft (bodies.ts, DeadBody.air): it was over every solid, so the solid is the
   * lowest its picture reaches into, wherever its feet were.
   */
  private solidBehind(x: number, y: number, r: number, aloft = false): number {
    const standing = this.standing;
    for (let k = standing.length - 1; k >= 0; k--) {
      const st = standing[k]!;
      if ((aloft || st.anchor <= y) && bodyReaches(st.g, x, y, r)) return k;
    }
    return -1;
  }

  /**
   * The keg in the air over each told ring of the Keg Lob (kegs.ts), listed where its painter answers: from
   * where his body stood when the ring was first seen to the ring's middle. `form`: none for the keg's own
   * item, KEG_SHADOW_FORM for its shadow; the two say the same but the form.
   */
  private kegLobs(state: State, now: number, a: number, form: string): void {
    if (lookFor(KEG_KIND, KEG_LOB, '') === null) return;
    for (const h of state.hazards) {
      if (h.phase !== 'tell' || h.shape.kind !== 'circle' || !isLobRing(h)) continue;
      const began = h.tellAt ?? this.hazardSeen.get(h.id) ?? now;
      const kept = this.kegRings.get(h.id);
      const it = this.item(KEG_KIND, h.id, h.shape.x, h.shape.y, h.shape.r);
      it.look = KEG_LOB;
      it.form = form;
      it.x2 = kept ? kept.fromX : h.shape.x;
      it.y2 = kept ? kept.fromY : h.shape.y;
      it.value = kept?.pawSide ?? 0;
      it.t = h.liveAt > began ? clamp01((now + a - began) / (h.liveAt - began)) : 0;
      it.stateSince = began;
      it.until = h.liveAt;
      if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
    }
  }

  /**
   * The Outriders of the Khan's fork (outrider.ts): for each id the fork's bag names, a ribbon where its body
   * lives (OUTRIDER_RIBBON: its ground point between two ticks, its radius, the standard's foot, how taut) or
   * a snap where it fell and the scene still lists its body (OUTRIDER_SNAP: where it fell, its radius, the
   * foot, the share of the body's listing spent). Each only where a painter of its look answers. Not listed
   * where the whole of it lies off the picture, nor where the standard has no foot (held up, and no Khan).
   */
  private outriders(state: State, fight: BossFight, now: number, a: number, seen: (x: number, y: number, size: number) => boolean): void {
    const ribbons = lookFor(OUTRIDER_KIND, OUTRIDER_RIBBON, '') !== null;
    const snaps = lookFor(OUTRIDER_KIND, OUTRIDER_SNAP, '') !== null;
    if (!ribbons && !snaps) return;
    const fork = forkOf(fight, now, a);
    if (fork === null) return;
    let fx = fork.x;
    let fy = fork.y;
    if (!fork.planted) {
      const khan = enemyById(state, fight.enemyId);
      if (!khan || khan.gone) return;
      fx = lerp(khan.prev.x, khan.pos.x, a);
      fy = lerp(khan.prev.y, khan.pos.y, a);
    }
    for (const id of fork.riders) {
      if (typeof id !== 'number') continue;
      const e = enemyById(state, id);
      let ribbonTautAtBreak: number | undefined;
      let ribbonStateAtBreak: DeadBody['ribbonStateAtBreak'];
      let x: number;
      let y: number;
      let size: number;
      let t: number;
      let look: string;
      if (e && !e.gone) {
        if (!ribbons) continue;
        x = lerp(e.prev.x, e.pos.x, a);
        y = lerp(e.prev.y, e.pos.y, a);
        size = e.radius;
        t = fork.taut;
        look = OUTRIDER_RIBBON;
      } else {
        if (!snaps) continue;
        let d: DeadBody | undefined;
        for (const dead of this.moments.dead) if (dead.id === id) d = dead;
        if (!d || now + a >= d.until) continue;
        x = d.x;
        y = d.y;
        size = d.radius;
        t = snapShare(d.at, d.until, now, a);
        ribbonTautAtBreak = d.ribbonTautAtBreak;
        ribbonStateAtBreak = d.ribbonStateAtBreak;
        look = OUTRIDER_SNAP;
      }
      if (!seen((x + fx) / 2, (y + fy) / 2, Math.hypot(fx - x, fy - y) / 2 + size)) continue;
      const it = this.item(OUTRIDER_KIND, id, x, y, size);
      it.ribbonTautAtBreak = ribbonTautAtBreak;
      if (ribbonStateAtBreak) it.state = ribbonStateAtBreak;
      else if (e && !e.gone && pausedAt(e, now)) it.state = 'paused';
      else if (e && !e.gone && warlordOwn(fight).noGlow?.includes(id)) it.state = 'brokenFlank';
      it.look = look;
      it.x2 = fx;
      it.y2 = fy;
      it.t = t;
      if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
    }
  }

  /**
   * The chain of each haul (kegs.ts, THE CHAIN): one item of the look KEG_CHAIN under the haul's hazard's
   * number, at the censer's ground point of this picture (the same sum as the censer's own item, below in
   * list), its second place his ground point: the body the hazard names where the state holds him, shown
   * between two ticks as his item is, else the lane's end toward him. Only where a painter of the look
   * answers. Not listed where the whole of it lies off the picture.
   */
  private haulChains(state: State, now: number, a: number, seen: (x: number, y: number, size: number) => boolean): void {
    if (lookFor(KEG_KIND, KEG_CHAIN, '') === null) return;
    for (const h of state.hazards) {
      const roll = rollOf(h);
      if (roll === null || !roll.hauled) continue;
      const kept = this.kegRolls.get(h.id);
      const flown = kept && kept.tick === now ? kept.before + (roll.flown - kept.before) * a : roll.flown;
      const x = roll.x0 + roll.ux * flown;
      const y = roll.y0 + roll.uy * flown;
      const half = roll.half;
      let x2 = roll.x0 + roll.ux * roll.length;
      let y2 = roll.y0 + roll.uy * roll.length;
      const maker = makerOf(h);
      const he = maker === null ? undefined : enemyById(state, maker);
      const root = chainSnagOf(state.boss, now);
      if (root) {
        x2 = root.x2;
        y2 = root.y2;
      } else if (he) {
        x2 = lerp(he.prev.x, he.pos.x, a);
        y2 = lerp(he.prev.y, he.pos.y, a);
      }
      if (!seen((x + x2) / 2, (y + y2) / 2, Math.hypot(x2 - x, y2 - y) / 2 + half)) continue;
      const it = this.item(KEG_KIND, h.id, x, y, half);
      it.look = KEG_CHAIN;
      if (root) {
        it.flown = flown;
        it.angle = roll.heading;
      }
      // Only the stationary floor run can catch the barding. The wrist,
      // live return and snapped remnant use the ordinary dark links.
      if (roll.lies && root && h.mark && now < h.liveAt)
        it.snagWindow = clamp01((now + a - h.mark.from) / Math.max(1, h.liveAt - h.mark.from));
      it.x2 = x2;
      it.y2 = y2;
      if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
    }
  }

  /** A solid of the field as an item: its place, its foot, its class, and a wall's half spine. */
  private solidItem(so: Solid, bounds: Bounds | undefined, barriers?: readonly Barrier[]): DrawItem {
    const sh = so.shape;
    const it = this.item('solid', so.id, sh.x, sh.y, sh.r);
    it.look = so.class;
    if (sh.kind === 'capsule') {
      it.x2 = sh.hx;
      it.y2 = sh.hy;
    }
    // A raised barrier's ticks (the lead's ruling of Dec 5, 2026, 8:29 AM MT, (2): "so that the painter can
    // lay the rise and sink the row over its last 9 ticks while it still blocks"): `until` the rules' own
    // (Barrier.until), `since` the tick it was raised: the rules' own (T49, Barrier.from) where the field
    // writes it, else the tick the scene saw it come (gone-barriers.ts, raisedAt: a PICK).
    if (so.class === BARRIER) {
      // A row that sinks after an early end (list; gone-barriers.ts, sinks): the tick it went, the word of
      // how and the share of the sinking that is spent, and none of a standing one's ticks.
      // What it is, where its maker said so (T49: Barrier.what; src/contracts/world.ts, WorldItem.what):
      // standing, its foot and, kept, sinking.
      it.what = (so as Barrier).what;
      if (it.what === 'disk' && this.landCode === 'LA3' && this.fenceStands) it.paintCut = this.fenceCut;
      if (it.what === 'block') it.dropLand = this.landCode;
      if (it.what === 'ridge' && this.reduceMotion) it.flags |= FLAG.reduceMotion;
      if ((it.what === 'ridge' || it.what === 'cluster' || it.what === 'stone' || it.what === 'drum'
        || it.what === 'bramble' || it.what === 'mirror' || it.what === 'stake' || it.what === 'disk')
        && lookFor('solid', BARRIER, it.what)) it.form = it.what;
      if (it.form === 'mirror' && this.fightNow && this.fightNow.own[SUN_MIRROR_FLANK_KEY] !== undefined) {
        const { mirrors, sight } = mirrorOwn(this.fightNow);
        it.value = sight && mirrors[sight.mirror]?.solid === so.id ? 1 : 0;
      }
      if (it.what === 'block' && lookFor('solid', BARRIER, 'hot-slab') !== lookFor('solid', BARRIER, '')) it.form = 'hot-slab';
      // The Mortarman can move after impact; the light is locked when the spikes rise.
      if (it.form === 'cluster' && this.fightNow && this.fightNow.own[ICE_SPIKE_BOX_IN_KEY] !== undefined) {
        it.value = boxInOwn(this.fightNow).spikes.some(s => s.solid === so.id && s.lit) ? 1 : 0;
      }
      const gone = this.goneBarriers.goneOf(so.id);
      if (gone !== undefined && gone.solid === so) {
        it.brokenAt = gone.at;
        it.state = gone.state;
        if (gone.pikeUntil !== undefined) it.until = gone.pikeUntil;
        if (gone.pikeOpening) it.hole = riderHole(gone.pikeOpening.x, gone.pikeOpening.y, this.riderR);
        it.t = clamp01((this.listNow - gone.at) / BARRIER_SINK_TICKS);
        return it;
      }
      it.since = (so as Barrier).from ?? this.goneBarriers.raisedAt(so.id);
      it.until = (so as Barrier).until;
      // A block of the Skylord: the first tick a lane ended at it (skylord-blocks.ts; the floors' ask).
      const words = this.skylordBlocks.wordsOf(this.fightNow, so.id);
      if (words !== null) it.lanedAt = words.lanedAt;
      // The rider's segment (wall-foot.ts, BARRIER_PASSING; game-plan/ENEMIES-lords.md l.87; the floors'
      // builder's words of Dec 5, 2026, 9:05 AM MT): while the rules say the knight passes it, the word and
      // his footprint as a hole, a square about his drawn place, in the hole's own habit; after it, the
      // tick he left and the hole as it last stood (gone-barriers.ts, passedOf), until the barrier ends.
      if (passesRider(so as Barrier)) {
        it.state = BARRIER_PASSING;
        if (it.what === 'cluster' && barriers) {
          let count = 0;
          for (const b of barriers) {
            if (b.what !== 'cluster' || b.shape.r !== sh.r || !passesRider(b)) continue;
            // A short nudge between throws offsets the art without separating the
            // cores. Share the fade while each footprint covers the other's centre.
            const dx = b.shape.x - sh.x, dy = b.shape.y - sh.y;
            if (dx * dx + dy * dy <= sh.r * sh.r) count++;
          }
          if (count > 1) it.passingClusters = count;
        }
        it.hole = riderHole(this.drawnRider.x, this.drawnRider.y, this.riderR);
      } else {
        const passed = this.goneBarriers.passedOf(so.id);
        if (passed !== undefined && passed.leftAt !== undefined) {
          it.stateSince = passed.leftAt;
          it.hole = riderHole(passed.x, passed.y, this.riderR);
        }
      }
    }
    // A gate stands in a wall's line: it carries the legal ground as the wall does (kit/REQUESTS.md R106,
    // the floors' painter's ask), so its painter knows which wall it stands in.
    if (so.class === MAP_GATE) it.bounds = bounds;
    return it;
  }

  /**
   * The walls of a walled map (kinds.ts, MAP_WALL): one item a bound the picture reaches past, a Long
   * solid's (a middle, a half spine, a radius), its inner side on the bound's line and all of it outside.
   * `hw` and `hh`: half the picture's width and height about (cx, cy), a shake's reach counted.
   *  - Each as deep as a window can show past its face and one stretch more (kinds.ts, mapWallDepths).
   *  - Along a way that is closed at both ends, a wall across x (a bound of y) runs past each corner by the
   *    deeper of its own depth and the depth of the wall it meets there, so that the corner past both faces
   *    is its straight part's and its round end lies past all a window shows; a wall across y (a bound of
   *    x) runs from corner to corner, and its round ends lie in what the other covers.
   *  - Along a way that is open (the Bridge along x: Bounds, null), the wall runs the picture's stretch and
   *    its own depth past each edge of it: its ends are never in the picture.
   * `form`: the items' form; the walls themselves say none, their feet the foot's (wall-foot.ts, R116).
   */
  private mapWalls(b: Bounds, view: State['view'], cx: number, cy: number, hw: number, hh: number, form: string): void {
    this.wallBodiesOf(b, view, cx, cy, hw, hh);
    // The walls along y (a bound of x), then those along x over their ends.
    for (const w of this.wallBodies) if (w.shown) this.mapWall(w.id, b, form, w.x, w.y, w.hx, w.hy, w.r);
  }

  /**
   * The bodies of a walled map's walls for a picture (mapWalls says what each is; `wallBodies`), and each as
   * a box of a mark's line (`wallBoxes`; src/contracts/world.ts, WorldItem.paintCut, `boxes`: a capsule has
   * "`x`, `y` and `x2`, `y2` its spine's two ends, `size` = `r`, `size2` = half the spine and `r` ... and
   * `angle` the spine's way"; the ends in `hole`'s order, the middle less the half spine first).
   */
  private wallBodiesOf(b: Bounds, view: State['view'], cx: number, cy: number, hw: number, hh: number): void {
    const d = mapWallDepths(b, view, this.wallDepths);
    const left = cx - hw;
    const right = cx + hw;
    const top = cy - hh;
    const bottom = cy + hh;
    const [wx0, wx1, wy0, wy1] = this.wallBodies as [WallBody, WallBody, WallBody, WallBody];
    const y0 = b.y0 ?? top - d.x0;
    const y1 = b.y1 ?? bottom + d.x1;
    wx0.stands = b.x0 !== null;
    wx0.shown = b.x0 !== null && left < b.x0;
    if (b.x0 !== null) { wx0.x = b.x0 - d.x0 / 2; wx0.y = (y0 + y1) / 2; wx0.hx = 0; wx0.hy = (y1 - y0) / 2; wx0.r = d.x0 / 2; }
    wx1.stands = b.x1 !== null;
    wx1.shown = b.x1 !== null && right > b.x1;
    if (b.x1 !== null) { wx1.x = b.x1 + d.x1 / 2; wx1.y = (y0 + y1) / 2; wx1.hx = 0; wx1.hy = (y1 - y0) / 2; wx1.r = d.x1 / 2; }
    wy0.stands = b.y0 !== null;
    wy0.shown = b.y0 !== null && top < b.y0;
    if (b.y0 !== null) {
      const x0 = (b.x0 ?? left) - Math.max(d.x0, d.y0);
      const x1 = (b.x1 ?? right) + Math.max(d.x1, d.y0);
      wy0.x = (x0 + x1) / 2; wy0.y = b.y0 - d.y0 / 2; wy0.hx = (x1 - x0) / 2; wy0.hy = 0; wy0.r = d.y0 / 2;
    }
    wy1.stands = b.y1 !== null;
    wy1.shown = b.y1 !== null && bottom > b.y1;
    if (b.y1 !== null) {
      const x0 = (b.x0 ?? left) - Math.max(d.x0, d.y1);
      const x1 = (b.x1 ?? right) + Math.max(d.x1, d.y1);
      wy1.x = (x0 + x1) / 2; wy1.y = b.y1 + d.y1 / 2; wy1.hx = (x1 - x0) / 2; wy1.hy = 0; wy1.r = d.y1 / 2;
    }
    for (let i = 0; i < this.wallBodies.length; i++) {
      const w = this.wallBodies[i]!;
      const box = this.wallBoxes[i]!;
      if (!w.stands) continue;
      const half = Math.hypot(w.hx, w.hy);
      box.x = w.x - w.hx;
      box.y = w.y - w.hy;
      box.x2 = w.x + w.hx;
      box.y2 = w.y + w.hy;
      box.size = w.r;
      box.size2 = half + w.r;
      box.angle = half > 0 ? Math.atan2(w.hy, w.hx) : 0;
    }
  }

  /**
   * A mark's item listed ONCE MORE as its line (kinds.ts, DrawItem.line; R123): the one at `i` of the list
   * being made, with every field of the first and the word `line`, and the map's walls that cut a line
   * where the ground is walled (`walled`; lineCutOf). The listing as the mark's edges (DrawItem.edges) is
   * the same item with one word more, set by the caller.
   */
  private lineOf(i: number, walled: boolean): DrawItem {
    const first = this.out[i]!;
    const it = this.item('hazard', first.id, first.x, first.y, first.size);
    Object.assign(it, first);
    it.line = true;
    // Only the ground pass carries the attack itself, never either rim pass.
    it.spillLand = it.swingLand = it.contactLand = it.crestLand = undefined;
    it.quakeStar = undefined;
    it.glacierEdge = undefined;
    // The shortened bite's rims need the same growing box as its fill.
    // rush() rejects line items, so neither rim repeats the teeth.
    if (!(it.rushLand && it.card === 'G2' && it.liveBox)) {
      it.rushLand = it.pounceAngle = it.liveCapsule = undefined;
      if (!it.lordMark) it.liveBox = undefined;
    }
    // The walls of a walled map that cut the line (lineCutOf): on this listing alone.
    // The locked ring's fence stands on it as on the first (hazard), beside the boxes where both cut.
    if (walled && this.lineWallCut) {
      const walls = this.lineCutOf(first);
      if (walls !== undefined) {
        const mine = first.paintCut;
        it.paintCut = mine === undefined ? walls : mine.wedges !== undefined ? this.shadowLine(first, walls) : mine.boxes !== undefined ? this.boxedLine(first, walls) : this.fencedOf(walls);
      }
    }
    return it;
  }

  /**
   * WHAT CUTS A MARK'S LINE AT A MAP'S WALL (kinds.ts, DrawItem.paintCut; the lead's ruling of Dec 6, 2026,
   * 12:02 AM MT: "the pale line is cut at a maps wall as the paint is"; its word of 12:04 AM MT: "the boxes
   * go on the LINES item alone"). `first` is the mark's first listing as it stands; the walls are the
   * picture's (wallBodiesOf, called by mapWalls before the lines are listed). Undefined where no wall of the
   * map reaches the grown mark.
   * Which walls: chosen by THE CIRCLE ABOUT THE GROWN MARK, as the contract's word says it
   * (src/contracts/world.ts, WorldItem.paintCut: "the circle about the item's `x`, `y` whose radius is the
   * grown mark's farthest reach from there. What cuts the paint is never left out; what lies clear of that
   * circle is never listed"): a round mark's, a ring's and a sector's `size` and the plan's outset of the
   * paint (game-plan/BALANCE-feel.md l.189); a lane's with round ends its length, its `size` and the outset;
   * a lane's with square ends (its `x`, `y` lies on its middle line, half its spine from its middle) the way
   * to its farther corners and the outset. Every wall the ground has whose body that circle reaches or
   * touches, shown in the picture or not.
   * NOT SAID here: the boxes of the clip's walls as the rules hold them, which stand on both listings of
   * every mark they reach: with the walls' shadow on a round mark, a ring and a sector with the clip
   * (shadowOf, R128), alone on every other (wallsOf, OWED O3080). The ring wall's face is said on both
   * listings (hazard, fenceOf).
   */
  private lineCutOf(first: DrawItem): DrawItem['paintCut'] {
    const reach = this.grownReach(first, hazardLookParts(first.look).shape === 'capsule');
    let which = 0;
    for (let i = 0; i < this.wallBodies.length; i++) {
      const w = this.wallBodies[i]!;
      if (!w.stands) continue;
      // How far the mark's place is from the wall's body: from its spine, less its radius.
      const len2 = w.hx * w.hx + w.hy * w.hy;
      const along = len2 > 0 ? Math.max(-1, Math.min(1, ((first.x - w.x) * w.hx + (first.y - w.y) * w.hy) / len2)) : 0;
      const gap = Math.hypot(first.x - (w.x + w.hx * along), first.y - (w.y + w.hy * along)) - w.r;
      if (gap <= reach) which |= 1 << i;
    }
    if (which === 0) return undefined;
    let cut = this.lineCuts[which];
    if (!cut) {
      cut = { boxes: this.wallBoxes.filter((_, i) => (which & (1 << i)) !== 0) };
      this.lineCuts[which] = cut;
    }
    return cut;
  }

  /**
   * THE CIRCLE ABOUT THE GROWN MARK (src/contracts/world.ts, WorldItem.paintCut: "the circle about the item's
   * `x`, `y` whose radius is the grown mark's farthest reach from there"): its radius, for a mark as it is
   * listed. A round mark's, a ring's and a sector's `size` and the plan's outset of the paint
   * (game-plan/BALANCE-feel.md l.189); a lane's with round ends (`lane`, listed at its first end) its length,
   * its `size` and the outset; a lane's with square ends (listed on its middle line, half its spine from
   * its middle) the way to its farther corners and the outset.
   */
  private grownReach(it: DrawItem, lane: boolean): number {
    if (!lane) return it.size + this.markOutset;
    const long = Math.hypot(it.x2 - it.x, it.y2 - it.y);
    return (it.size2 > 0 ? Math.hypot(long / 2 + it.size2, it.size) : long + it.size) + this.markOutset;
  }

  /**
   * THE LOCKED RING'S FENCE, read off the state before its marks are listed (the lead's order of Dec 6, 2026,
   * 9:58 AM MT: "the part of a mark outside a locked ring's fence is not drawn"; src/contracts/world.ts,
   * WorldItem.paintCut, `ring`: "the ring wall's inner FACE as the rules hold it (..., BossRing: its centre
   * `x`, `y` and its radius `r`), while a ring wall stands locked"). The rules' ring as it stands on this
   * tick, never the spot the ring is drawn at (ringDrawnAt): what hurts ends at the rules' face.
   */
  private fenceOf(state: State): void {
    const ring = state.boss?.ring;
    this.fenceStands = false;
    if (!ring || !ring.locked) return;
    this.fenceStands = true;
    this.fence.x = ring.x;
    this.fence.y = ring.y;
    this.fence.r = ring.r;
  }

  /** The cut of a line that a map's walls and the locked ring's fence both cut: the walls' boxes and the fence, one object for each walls' cut. */
  private fencedOf(walls: NonNullable<DrawItem['paintCut']>): NonNullable<DrawItem['paintCut']> {
    let cut = this.fencedCuts.get(walls);
    if (cut === undefined) {
      cut = { ring: this.fence, boxes: walls.boxes };
      this.fencedCuts.set(walls, cut);
    }
    return cut;
  }

  private mapWall(id: number, b: Bounds, form: string, x: number, y: number, hx: number, hy: number, r: number): void {
    const it = this.item('solid', id, x, y, r);
    it.look = MAP_WALL;
    it.form = form;
    it.x2 = hx;
    it.y2 = hy;
    // The legal ground itself, for the wall's painter (kinds.ts, DrawItem.bounds; kit/REQUESTS.md R80): the
    // state's own object, read at the picture and not kept.
    it.bounds = b;
  }

  /**
   * The picture of a body inside its Bestiary entry (src/contracts/world.ts, WorldItem.picture; OWED O722):
   * undefined = the first.
   *  - A body that carries the word of its tougher form (src/sim/contract/types.ts, Enemy.tougher: "true on
   *    a body that came in its tougher form ... Absent = plain ... Read bare by the enemies' rules, the
   *    scene and the bodies' pictures: `enemy.tougher === true`"): the further picture. `tougher` is that
   *    word, read by the caller: off the state's own body while it lives, and off the scene's record of a
   *    body that is on the state's list no more (bodies.ts, DeadBody, BlastBody, AshBody; gate-leaving.ts,
   *    GateLeaver), which keeps the word it lived with.
   *    THE LEAD'S ORDER of Dec 7, 2026, 9:40 AM MT (made the first row at 2:56 PM MT). Before it the scene
   *    said the further picture of every regular on a level of its land from `tier2_from_level` on, by the
   *    level's number; but the tougher forms "arrive by the clock, one learned role at a time beside plain
   *    ones" (SpawnRequest.tougher), so a plain body of such a level wore the tougher picture.
   *    PICK (the contract: "The enemies' rule says which bodies take it (a body of the waves, of an event,
   *    of a file, the gold runner, the flock, a tougher Splitter's child; no elite, giant, boss, helper or
   *    part)"): the word is read bare and NO FORM IS ASKED here, so the scene keeps no second list of who
   *    may be tougher; a body of an event and a child that carry the word say the further picture as a
   *    regular does. A painter that has no further picture of a body draws its first (src/contracts/
   *    world.ts). To undo: `tougher && form === 'regular'` in the first line below.
   *  - A lord's body (the fight's own, the fight's role the lord's): the fight's phase from the second on
   *    (BossFight.phase; absent = the first). No boss takes the word, so the two never meet.
   *  - A boss that is no lord, in its stronger form (kit/REQUESTS.md R164; src/sim/contract/types.ts,
   *    BossFight.stronger: "The scene reads it for the body's further picture"; game-plan/ENEMIES-bosses.md
   *    l.202): the further picture on the boss and the Keep Warchief's standard, while the fight says so and after the
   *    fight is gone from the state (strongerSeen: the rules end the fight on the tick of his death), so
   *    that he dies, bursts, lies in ash and leaves through his gate in the picture he lived with.
   *    PICK: a lord reads his phase alone and never this word. To undo: drop the role's test in tick and
   *    ask the word before the lord's branch below.
   *    PICK: the id is kept until the model is made anew (reset), not until his last item is gone; a
   *    body's id is of one run (State.nextId). To undo: take the id out where his last record ends.
   */
  private pictureOf(tougher: boolean, id: number, fight: BossFight | null): number | undefined {
    if (tougher) return FURTHER_PICTURE;
    if (fight && fight.enemyId === id && fight.role === LORD_ROLE) {
      const phase = fight.phase;
      return phase !== undefined && phase > FIRST_PICTURE ? phase : undefined;
    }
    if (this.strongerSeen.has(id)) return FURTHER_PICTURE;
    if (fight && fight.enemyId === id && fight.stronger === true) return FURTHER_PICTURE;
    return undefined;
  }

  private item(kind: ItemKind, id: number, x: number, y: number, size: number): DrawItem {
    let it = this.pool[this.used];
    if (!it) {
      it = blankItem();
      this.pool.push(it);
    }
    this.used++;
    it.kind = kind; it.id = id; it.x = x; it.y = y; it.size = size;
    it.cinderTop = undefined;
    it.gustLand = undefined;
    it.lingeringSector = undefined;
    it.reaveLand = undefined;
    it.lordMark = undefined;
    it.huntEntry = undefined;
    it.huntStride = undefined;
    it.hartHinge = undefined;
    it.wolfCount = undefined;
    it.huntHand = undefined;
    it.huntReach = undefined;
    it.huntAim = undefined;
    it.sandPlunge = undefined;
    it.platformCrew = undefined;
    it.platformLines = undefined;
    it.ettinSide = undefined;
    it.emptyBanner = undefined;
    it.cutLoose = undefined;
    it.groove = undefined;
    it.thornTie = undefined;
    it.thornSnap = undefined;
    it.plantedStilts = undefined;
    it.pillarImpact = undefined;
    it.rackVent = undefined;
    it.armourBreak = undefined;
    it.khanDisc = undefined;
    it.ribbonTautAtBreak = undefined;
    it.forgeRim = undefined;
    it.arbiterAngles = undefined;
    it.arbiterRelease = undefined;
    it.lureNocked = undefined;
    it.courtierFan = undefined;
    it.arbiterWall = undefined;
    it.horizonBarrage = undefined;
    it.sandGlasses = undefined;
    it.crossedCaps = undefined;
    it.firstLightSpent = undefined;
    it.terraceBearing = undefined;
    it.firstLightPreview = undefined;
    it.antlerFork = undefined;
    it.backdraftBloom = undefined;
    it.wiltOwed = undefined;
    it.hostPosts = undefined;
    it.astrolabe = undefined;
    it.smashLand = undefined;
    it.dropLand = undefined;
    it.passingClusters = undefined;
    it.spillLand = undefined;
    it.swingLand = undefined;
    it.contactLand = undefined;
    it.crestLand = undefined;
    it.quakeStar = undefined;
    it.glacierEdge = undefined;
    it.glamour = undefined;
    it.rallyRise = undefined;
    it.litStandard = undefined;
    it.rushFront = undefined;
    it.lastMoveSpeed = it.lastMoveHeldTicks = undefined;
    it.fieldRecruit = undefined;
    it.splitterAge = undefined;
    it.splitSource = undefined;
    it.lateBrood = undefined;
    it.lateFoot = undefined;
    it.raiseRise = undefined;
    it.digProgress = undefined;
    it.chimeBroken = undefined;
    it.chimeRecall = undefined;
    it.lobThrown = undefined;
    it.breathFlank = undefined;
    it.orbIndex = undefined;
    it.hexCrossL = undefined;
    it.starTurn = undefined;
    it.hungChain = undefined;
    it.hungDisk = undefined;
    it.censerOut = undefined;
    it.snagWindow = undefined;
    it.snagRoot = undefined;
    it.drumOut = undefined;
    it.stonePlanted = undefined;
    it.rocGust = undefined;
    it.rocReach = undefined;
    it.seraphHeadOut = undefined;
    it.basinArm = undefined;
    it.liveBox = undefined;
    it.liveCapsule = undefined;
    it.rushLand = undefined;
    it.pounceAngle = undefined;
    it.undertowPiece = undefined;
    it.faultSide = undefined;
    it.mountId = undefined;
    it.starterId = undefined;
    it.swordSweep = undefined;
    it.swordFacing = undefined;
    it.swordAim = undefined;
    it.bowShot = undefined;
    it.bowLaunch = undefined;
    it.falconApproach = undefined;
    it.snareCatches = undefined;
    it.lanceAngle = undefined;
    it.hornBlast = undefined;
    it.lanceRider = undefined;
    it.sweepRider = undefined;
    it.stormRider = undefined;
    it.glaivePose = undefined;
    it.mirrorLaunch = undefined;
    it.flailRider = undefined;
    it.flailOrbit = undefined;
    it.flailFacing = undefined;
    it.flailNear = undefined;
    it.hatchetGrip = undefined;
    it.rearReveal = undefined;
    it.x2 = 0; it.y2 = 0; it.size2 = 0; it.angle = 0; it.arc = 0; it.facing = 1; it.look = ''; it.form = ''; it.t = 0; it.value = 0; it.flags = 0;
    it.speed = undefined; it.moveAngle = undefined; it.firstAngle = undefined; it.since = undefined; it.sinceBefore = undefined; it.gaitFrom = undefined; it.hitAt = undefined; it.flinchAt = undefined; it.sweepAt = undefined; it.sweepFacing = undefined; it.sweepAngle = undefined; it.deadAt = undefined; it.clearedAt = undefined; it.brokenAt = undefined; it.lanedAt = undefined; it.what = undefined; it.liveAt = undefined; it.lordRing = undefined; it.bounds = undefined; it.hole = undefined; it.picture = undefined; it.state = undefined; it.stateSince = undefined; it.until = undefined; it.card = undefined; it.diedIn = undefined; it.shape = undefined; it.endAt = undefined; it.keptUntil = undefined; it.mark = undefined; it.turnFrom = undefined; it.cut = undefined;
    it.wind = 0; it.windX = 0; it.windY = 0; it.windPart = false; it.gives = undefined; it.givePart = undefined; it.thinIn = undefined; it.thins = undefined; it.ash = undefined; it.pale = undefined;
    it.graftReturn = undefined;
    it.line = undefined; it.noCap = undefined; it.event = undefined; it.edges = undefined; it.paintCut = undefined; it.part = undefined; it.stand = undefined; it.maker = undefined; it.cast = undefined; it.board = undefined; it.gates = undefined; it.solids = undefined; it.seen = undefined; it.from = undefined; it.flown = undefined; it.boltPath = undefined; it.boltTold = undefined; it.boltOver = undefined; it.boltGround = undefined; it.entryForm = undefined; it.strikeBeat = undefined; it.heldSince = undefined; it.heldUntil = undefined; it.heldTicks = undefined; it.path = undefined; it.roots = undefined; it.by = undefined; it.lineEnd = undefined;
    it.muzzle = undefined;
    it.spit = undefined;
    it.hydraFan = undefined;
    it.hydraAcid = undefined;
    it.bellLip = undefined;
    it.hydraPursuit = undefined;
    it.lashReturn = undefined;
    it.run = undefined;
    it.pose = undefined; it.poseSince = undefined; it.spin = undefined; it.joined = undefined; it.nth = undefined;
    it.trailCap = undefined;
    // The player's word on motion on every mark on the ground (GAME-PLAN-settings.md l.103, "Danger mark
    // interior motion": a painter steps its travelling part by it; the marks' painter's lane chevrons, the
    // lead's row of Dec 5, 2026, 4:11 PM MT, MARKS 27), as on the rider's item and on every spark and ring.
    if (this.reduceMotion && (kind === 'hazard' || kind === 'warning' || kind === 'shot')) it.flags = FLAG.reduceMotion;
    this.out.push(it);
    return it;
  }

  /**
   * The camera at a picture: the rules' view (State.view), with no offset of the scene's own. Between two
   * ticks it lies between the view of the tick before and the view of this one, as every body lies between
   * its `prev` and its `pos`. Where the model was not shown both ticks (a first picture, a state shown by
   * hand) it is the state's view as it stands.
   */
  private cameraAt(state: State, a: number, cam: Camera): void {
    const now = state.clock.tick;
    const view = state.view;
    const to = this.viewNow;
    const from = this.viewBefore;
    const between = to !== null && from !== null && to.tick === now && to.x === view.x && to.y === view.y && to.w === view.w && to.h === view.h;
    cam.x = between ? lerp(from.x, view.x, a) : view.x;
    cam.y = between ? lerp(from.y, view.y, a) : view.y;
    cam.w = between ? lerp(from.w, view.w, a) : view.w;
    cam.h = between ? lerp(from.h, view.h, a) : view.h;
    // The tick of a cut: the rules' rectangle as it stands, and nothing between it and the one before.
    if (this.cutAt === now) {
      cam.x = view.x;
      cam.y = view.y;
      cam.w = view.w;
      cam.h = view.h;
    }
  }

  /** The tick of the last cut, -1 for none. */
  get cutTick(): number {
    return this.cutAt;
  }

  /**
   * How much of the picture before a cut still shows, from 1 at the cut to 0 when the cross-fade has run
   * (game-plan/GAME-PLAN-settings.md l.101: "a 0.20 s opacity cross-fade (or single step cut)"; the
   * lead's pick of Dec 2, 2026, 9:45 PM MT: the cross-fade, at both steps). By the tick and the picture's
   * `alpha`, never a clock. 0 where no cut is in flight.
   */
  cutFade(state: State, alpha: number): number {
    if (this.cutAt < 0 || this.cutFades <= 0) return 0;
    const t = (state.clock.tick + shareOf(state, alpha) - this.cutAt) / this.cutFades;
    return t < 0 || t >= 1 ? 0 : 1 - t;
  }

  /** The bodies the field's clearing took and that the scene still keeps (bodies.ts, AshBody), the oldest first: for a test and a dev page. */
  ashes(): readonly AshBody[] {
    return this.moments.ashes;
  }

  /**
   * The things to draw, in order. `alpha`, from 0 to 1, places every body between its `prev` and its `pos`;
   * where the world stands (shareOf) every body is at its `pos`, whatever `alpha` says.
   * The list and its items are the model's own and are used again by the next call: copy what you keep.
   * `beforeCut`: the picture before the last cut, for the cross-fade: everything at the end of the tick
   * before this one (`alpha` 0), in the rectangle that tick showed. It is a pure reading of the state and of
   * the model's memory, so the fade is the same whatever pictures were drawn before it.
   */
  list(state: State, alpha: number, beforeCut = false): readonly DrawItem[] {
    const a = beforeCut ? 0 : shareOf(state, alpha);
    const now = state.clock.tick;
    // A hit's flash is a length of time (game-plan/GAME-PLAN-settings.md l.96, l.97), and the world's tick
    // stands under a prompt, a pause and after a run's end (src/sim/loop/sim.ts: the gate counts on).
    // PICK (those lines give the flash's seconds and say nothing of a world that stands; MEASURED by the
    // knight's painter on Dec 3, 2026, 1:37 PM MT: the rider's item kept the bit `flash` of the hit that
    // felled him on every picture of the fall): a flash ends by the gate's ticks as well, so no body is
    // held white for as long as the world stands. While the world runs the two counts are one. To undo:
    // `flashNow` is `now` again, and the stamps of the hits their events' own ticks.
    const flashNow = now + this.stoodBefore + this.stoodFor(state);
    this.used = 0;
    this.partsUsed.fill(0);
    this.out.length = 0;
    this.auras.length = 0;
    this.barBodies.clear();
    this.markTops.clear();
    // The bars and the camera the doors hand (listedBars, pictureCamera) are this picture's; the picture before a cut leaves them.
    if (!beforeCut) this.letBarsGo();
    this.fightNow = state.boss;
    this.breaths.length = 0;
    this.sweepLights.length = 0;
    this.listNow = now + a;

    const rider = state.rider;
    const rx = lerp(rider.prev.x, rider.pos.x, a);
    const ry = lerp(rider.prev.y, rider.pos.y, a);
    this.drawnRider.x = rx;
    this.drawnRider.y = ry;
    const cam = this.camera;
    if (beforeCut) {
      cam.x = this.cutFrom.x;
      cam.y = this.cutFrom.y;
      cam.w = this.cutFrom.w;
      cam.h = this.cutFrom.h;
    } else {
      this.cameraAt(state, a, cam);
      this.barsCam.x = cam.x;
      this.barsCam.y = cam.y;
      this.barsCam.w = cam.w;
      this.barsCam.h = cam.h;
      this.barsCamOn = true;
    }
    // The shake: the scene's own, laid over the rules' view and never into it. Reduce motion takes its own
    // share of the slider, the plan's 0 (game-plan/BALANCE-feel.md l.178, "sets `screen_shake_pct = 0`"; the
    // data's reduce_motion_screen_shake_pct). PICK (l.177 gives the roll its ceiling
    // and the jolts no roll of their own): the roll takes the same share of its ceiling as the move does. The
    // way it points is a noise of the tick, between two ticks as every body is.
    const shake = this.shake;
    const share = this.reduceMotion ? this.shakeBy.reduceShare : this.shakeShare;
    const trauma = lerp(this.traumaBefore, this.traumaNow, a) * share;
    // The amounts are in L. Under 1.00 (the field's zoom, kit/addenda/031, rule 8; the lead's YES of Dec 5,
    // 2026, 1:01 PM MT) they are multiplied by the zoom, so that the shake keeps its share of the window in a
    // closer view; at 1.00 and over (a ring) by 1, so that a ring shakes as before the rule and under the plan's
    // ceiling in L (game-plan/BALANCE-feel.md l.177). The roll is an angle and is left.
    // PICK (game-plan/BALANCE-feel.md l.177 gives the ceiling in L and no word of a zoom under 1.00): times the
    // smaller of 1 and the zoom.
    shake.amplitudeL = trauma * this.shakeBy.maxL * Math.min(ZOOM_NONE, state.view.zoom);
    if (trauma === 0) {
      shake.x = shake.y = shake.roll = 0;
    } else {
      sampleShake(shake, now - 1, this.shakeSpan, this.shakeNoise);
      const x = shake.x, y = shake.y, roll = shake.roll;
      sampleShake(shake, now, this.shakeSpan, this.shakeNoise);
      const motion = lerp(this.kickBefore, this.kickNow, a) * share;
      const moveL = motion * this.shakeBy.maxL * Math.min(ZOOM_NONE, state.view.zoom);
      shake.x = moveL * lerp(x, shake.x, a);
      shake.y = moveL * lerp(y, shake.y, a);
      shake.roll = motion * this.shakeBy.maxRad * lerp(roll, shake.roll, a);
    }
    const halfW = cam.w / 2;
    const halfH = cam.h / 2;
    // What a shake can bring into the picture past the view's edge: its move, and its roll about the centre
    // (an angle this small sweeps no more than itself times the way to a corner, which is under halfW + halfH).
    const reach = shake.amplitudeL + trauma * this.shakeBy.maxRad * (halfW + halfH);
    const seen = (x: number, y: number, size: number): boolean =>
      Math.abs(x - cam.x) <= halfW + reach + size * RATIO.cull && Math.abs(y - cam.y) <= halfH + reach + size * RATIO.cull;

    const ground = this.item('ground', 0, cam.x, cam.y, 0);
    // The land the level lies in, by its code of the data: the ground's row draws that land's floor, and a
    // painter of src/world/ can be named for one land alone.
    ground.look = this.landOf(state);
    ground.x2 = cam.w + 2 * reach;
    ground.y2 = cam.h + 2 * reach;
    // The legal ground of a walled map, for the floor's painter, as a wall's item carries it (kinds.ts,
    // DrawItem.bounds; kit/REQUESTS.md R106): the state's own object, read at the picture and not kept.
    ground.bounds = state.field.bounds;
    // A lord's locked ring (kinds.ts, DrawItem.lordRing): the floor's painter keeps its rim's own things out of it.
    const lords = state.boss;
    if (lords?.ring?.locked && lords.stage !== 'dead' && (lords.role === LORD_ROLE || lords.own['marksman.la8'] !== undefined)) {
      const spot = this.ringDrawnAt(lords, now, a);
      const ring = this.lordRing;
      ring.x = spot.x;
      ring.y = spot.y;
      ring.r = lords.ring.r;
      ground.lordRing = ring;
      if (lords.role === LORD_ROLE) {
        ground.picture = lords.phase;
        if (lords.stage === 'break') {
          const act = enemyById(state, lords.enemyId)?.act;
          ground.state = 'break';
          ground.stateSince = act?.since;
          ground.until = act?.until;
        }
        if (this.reduceMotion) ground.flags |= FLAG.reduceMotion;
      }
    }

    // The feet of a walled map's walls (wall-foot.ts; kit/REQUESTS.md R116; the lead's order of Dec 4, 2026,
    // 8:22 PM MT): each wall the picture reaches listed once more, the same item with the foot's form, "AFTER
    // the ground and BEFORE the danger marks". Its painter lays the wall's cast shade and the small things at
    // its foot (src/world/floors/walls.ts), which a mark at the foot lies over; the wall above stays where it
    // is, over the marks (below, R99).
    // PICK (the row names the two ends and no place among the floor's own things between them): right after
    // the ground, as the floor's paint: under a solid that lies flat, a prop, a boss's ring, a lord's props
    // and every splash. To undo: move this one line down.
    if (state.field.bounds !== undefined) this.mapWalls(state.field.bounds, state.view, cam.x, cam.y, halfW + reach, halfH + reach, WALL_FOOT_FORM);
    // The feet of the standing stones (wall-foot.ts, STONE_FOOT_FORM; the lead's order of Dec 7, 2026, 3:47
    // PM MT: "each standing solid of the classes small, medium, long that the picture reaches is listed once
    // more with the form foot, after the ground and before the danger marks, where a painter of its own
    // answers for (solid, class, foot); its cleared share handed as on the standing item"): the same habit,
    // class by class. With no painter of a class's foot the list holds no foot of that class, and the picture
    // is as it was. The stone above stays where it is: among the bodies by its ground anchor, or, cleared,
    // flat among the solids below.
    // PICK (the order names the two ends and no place among the feet): after the feet of the map's walls and
    // before the feet of the raised barriers, in the order of the field's list. To undo: move this block.
    // PICK ("its cleared share handed as on the standing item"; a stone a lord's ring cleared stands no more
    // and is listed flat for its show, with `clearedAt` and `t`, below): the foot is listed as long as the
    // stone's own item is, standing or leaving, and through the show it says the same `clearedAt` and the
    // same `t`, so that its painter can let the foot go with the stone. To undo: `cleared !== undefined`
    // skips the stone here.
    const stones = state.field.solids;
    if (stones !== undefined && stones.length > 0) {
      let feet = 0;
      for (let k = 0; k < STONE_FOOT_CLASSES.length; k++) {
        const cls = STONE_FOOT_CLASSES[k]!;
        const footPainter = lookFor('solid', cls, STONE_FOOT_FORM);
        this.stoneFeet[k] = footPainter !== null && footPainter !== lookFor('solid', cls, '');
        if (this.stoneFeet[k]) feet++;
      }
      if (feet > 0) {
        for (const so of stones) {
          const k = (STONE_FOOT_CLASSES as readonly string[]).indexOf(so.class);
          if (k < 0 || !this.stoneFeet[k]) continue;
          const sh = so.shape;
          const cleared = clearedAtOf(so);
          if (cleared !== undefined && now + a - cleared >= CLEARED_SHOW_TICKS) continue;
          const half = sh.kind === 'capsule' ? Math.hypot(sh.hx, sh.hy) : 0;
          if (!seen(sh.x, sh.y, half + sh.r)) continue;
          const it = this.solidItem(so, undefined);
          it.form = STONE_FOOT_FORM;
          if (cleared !== undefined) {
            it.clearedAt = cleared;
            it.t = clamp01((now + a - cleared) / CLEARED_SHOW_TICKS);
          }
        }
      }
    }
    // The feet of the raised barriers (wall-foot.ts, BARRIER_FOOT_FORM; the lead's mail of Dec 5, 2026, 9:03
    // AM MT, (4): the band under a pike row "lies flat under every body"): the same habit, each live barrier
    // the picture reaches listed once more with the foot's form, here, where a painter of its own answers for
    // the foot. With none the list holds no foot, and the picture is as it was.
    // The arena substitutes for a missing head painter, never for the guard or clock hand.
    const seraph = state.boss?.own[KEEP_THE_HEAD_KEY] !== undefined && !paintsHeadDrop(this.landCode);
    const fieldBarriers = state.field.barriers;
    if (fieldBarriers !== undefined && fieldBarriers.length > 0) {
      const footPainter = lookFor('solid', BARRIER, BARRIER_FOOT_FORM);
      if (footPainter !== null && footPainter !== lookFor('solid', BARRIER, '')) {
        for (const b of fieldBarriers) {
          if (seraph && b.what === 'block') continue;
          const sh = b.shape;
          const half = sh.kind === 'capsule' ? Math.hypot(sh.hx, sh.hy) : 0;
          if (seen(sh.x, sh.y, half + sh.r)) this.solidItem(b, undefined).form = BARRIER_FOOT_FORM;
        }
      }
    }

    // THE BLOCK DROP'S SHADOW (the lead's row of Dec 5, 2026, 4:11 PM MT, the floors' sheet 37: "one item more
    // for the drop, look barrier, form foot, state falling, listed from the tells first tick with the tick the
    // tell began (the shadow grows on the ground under every body through the tell; the falling item over the
    // bodies lays the block alone)"): among the feet, where the block will lie and as wide and as long, from
    // the first tick the drop's mark is in the state to the tick before the block lands. `stateSince` the tick
    // the tell began (Hazard.tellAt, H6; else the first tick the scene saw the mark, as a mark's own tell is
    // counted below), `until` the tick it lands, `t` the share of that whole stretch that is spent, between
    // two ticks too. Listed only where a painter of the foot's own answers, as a barrier's foot is.
    // PICK (the row gives "the tick the tell began" and names no field; DrawItem has `stateSince`, "the tick
    // the state began", and the falling block's item carries its fall's first tick there): `stateSince`. And
    // `until` and `t` beside it, as the falling block's item carries them, so that a painter needs no clock
    // of its own. To undo: these lines.
    // The Moth's ball breaks at contact. Only the floor burst belongs
    // under the live ring; no second falling load over the rider.
    const falling = droppedBlock(state);
    const drop = this.landCode === 'LA7' && falling?.hazard.phase === 'live' ? null : falling;
    // Every S2 hits at liveAt. Descend over the last third of its tell,
    // then stay grounded until the obstacle or cloud takes over at endAt.
    const load = drop?.block;
    const dropBegan = drop ? drop.hazard.tellAt ?? this.hazardSeen.get(drop.block.id) ?? now : now;
    const release = load ? load.from - (load.from - dropBegan) / 3 : Infinity;
    const released = load && now + a >= release ? load : undefined;
    if (drop !== null && now + a < drop.block.lands) {
      const shadowPainter = lookFor('solid', BARRIER, BARRIER_FOOT_FORM);
      const d = drop.block;
      if (shadowPainter !== null && shadowPainter !== lookFor('solid', BARRIER, '') && seen(d.x, d.y, Math.hypot(d.hx, d.hy) + d.r)) {
        const it = this.item('solid', d.id, d.x, d.y, d.r);
        it.look = BARRIER;
        it.form = BARRIER_FOOT_FORM;
        it.dropLand = this.landCode;
        it.x2 = d.hx;
        it.y2 = d.hy;
        it.state = BARRIER_FALLING;
        it.stateSince = dropBegan;
        it.until = d.from;
        const span = d.from - dropBegan;
        it.t = span > 0 ? clamp01((now + a - dropBegan) / span) : 1;
      }
    }

    // THE QUIET MARK OF HIS FACING (kinds.ts, FACING_MARK; the lead's order of Dec 5, 2026, 10:01 PM MT, (c),
    // ruled at 10:08 PM MT): one item at his shown place, its angle the way his forward weapons go (aim.ts),
    // listed here: over the floor and the feet that lie flat on it, before the first danger mark, every other
    // warning and everything that stands or lies loose. Only where a painter of that very look answers.
    // PICK (the ruling says "under the first danger mark and every body" and names no place among the floor's
    // own things; no plan line): right after the feet and before the solids that lie flat, the props and a
    // boss's ring, so that nothing with a height is under it; a ground look (the Censer's smoke) lies over it.
    // To undo: move these lines.
    // WHERE IT IS SHOWN (kit/addenda/036, rule 8): where the state shows the bar under his mount, by that
    // bar's own rule (mountBarHidden). PICK (rule 8: "hidden where that bar is hidden, by the scene's rule
    // for that bar", and in the same rule "No setting for the player is added"; it does not say whether the
    // player's Health bar under mount, turned off, takes the mark too, nor a pack that holds no health mark):
    // those two do NOT take it. They say whether there is a bar at all, not where; and rule 7 has the mark
    // "always" point where the forward weapons strike. To undo: `this.mountBarOn &&` before the rule's call.
    this.facingMarkAngle = 0;
    this.mealBox = undefined;
    if (FACING_MARK && !this.mountBarHidden(state)) {
      const facingPainter = lookFor('warning', FACING_MARK_LOOK, '');
      if (facingPainter !== null && facingPainter !== lookFor('warning', '', '')) {
        const it = this.item('warning', FACING_MARK_ID, rx, ry, this.riderR);
        it.look = FACING_MARK_LOOK;
        it.angle = aimAngle(state);
        if (state.field.bounds?.x0 === null && state.field.bounds.x1 === null) it.bounds = state.field.bounds;
        this.facingMarkAngle = it.angle;
        it.flags = 0;
      }
    }

    // The solid props near the view (the window the field keeps: src/sim/contract/README.md, "The solids").
    // They do not move: no place between two ticks.
    // A solid that stands (kinds.ts, STANDING_SOLIDS) is not listed here: it is kept for the bodies' order
    // below and laid among them by its ground anchor (R93, the lead's ruling of Dec 4, 2026, 8:47 AM MT;
    // kit/02-SUBJECT.md l.82, "everything that stands is sorted by its ground anchor"). Until R93 every solid
    // lay here, flat under every mark and every body, by a PICK that stood "until the painted props come
    // with their own height"; they have come (the floors' sheet O343).
    // A solid a lord's ring cleared (kit/addenda/009-a-lords-ring.md, rules 2 and 3) leaves in a short show:
    // listed here, on the ground beneath every danger mark and every body, for the show's length from the
    // tick it was cleared, with `t` the share spent; then no more. The list is read and not solidsOf(state):
    // the reader of what blocks leaves a cleared solid out (the lead's mail of Dec 3, 2026, 3:08 AM MT, line 3).
    //
    // The edge of a walled map (kinds.ts, MAP_WALL, MAP_GATE) is not listed here: it has a height, and lies
    // over everything that is painted on the floor (below, after the ring of the knight's safety;
    // kit/REQUESTS.md R99). On a map with a legal ground the field's own wall (a solid of the class `wall`)
    // is the same wall as the rules hold it, not as it is drawn: it is not listed a second time.
    const bounds = state.field.bounds;
    const edge = this.edge;
    edge.length = 0;
    // What the standing solids give way to: decided at the tick (tick, decideGives). A state the scene was
    // not ticked with is decided here, as it stands.
    if (this.givesTick !== now || this.givesSolids !== state.field.solids) this.decideGives(state, true);
    const standing = this.standing;
    standing.length = 0;
    for (const so of state.field.solids ?? NO_SOLIDS) {
      const sh = so.shape;
      if (bounds !== undefined && so.class === MAP_WALL) continue;
      const half = sh.kind === 'capsule' ? Math.hypot(sh.hx, sh.hy) : 0;
      const cleared = clearedAtOf(so);
      if (cleared !== undefined && now + a - cleared >= CLEARED_SHOW_TICKS) continue;
      if (!seen(sh.x, sh.y, half + sh.r)) continue;
      if (so.class === MAP_WALL || so.class === MAP_GATE) {
        edge.push(so);
        continue;
      }
      if (cleared === undefined && STANDING_SOLIDS.includes(so.class)) {
        this.stand(so);
        continue;
      }
      const it = this.solidItem(so, bounds);
      if (cleared !== undefined) {
        it.clearedAt = cleared;
        it.t = clamp01((now + a - cleared) / CLEARED_SHOW_TICKS);
      }
    }

    // The RAISED solids (kinds.ts, BARRIER; Contract 3, S1; the lead's order of Dec 5, 2026, 3:56 AM MT): each
    // live barrier of the field, which stands in a list of its own beside the level's solids. A barrier in
    // the list is live (the field takes it off at its `until`). It stands: laid among the bodies by its
    // ground anchor, as every solid that stands is.
    // It GIVES WAY as they do (the lead's ruling of Dec 5, 2026, 8:29 AM MT, which changed this rev's pick,
    // "a barrier gives way to nothing": "walk barriers in decideGives, the foot whole, the part over it
    // thinned in the columns a body lies behind"), and its item carries its ticks (solidItem).
    const barriers = state.field.barriers;
    if (barriers !== undefined) {
      for (const b of barriers) {
        if (seraph && b.what === 'block') continue;
        const sh = b.shape;
        const half = sh.kind === 'capsule' ? Math.hypot(sh.hx, sh.hy) : 0;
        if (seen(sh.x, sh.y, half + sh.r)) this.stand(b);
      }
    }
    // A ROW THAT WAS ENDED BEFORE ITS TIME sinks where it stood (the lead's ruling of Dec 5, 2026, 9:29 AM MT,
    // (4); gone-barriers.ts, sinks; src/world/floors/raised.ts: "the SINKING ... after an early end, from the
    // tick it went (the scene's kept item, `brokenAt`, `state` shattered)"): clumps that sink are upright
    // things, so its kept item stands among the bodies by its ground anchor as it did while it blocked, for
    // the ticks of the sinking, for a painter alone (the stand-in has no end of a barrier). It gives way to
    // nothing: the rules hold it no more and decideGives walks it not. No foot is kept for it.
    // PICK (the ruling names the sinking and not the place in the order): where it stood. To undo: `sinks`
    // gives false, and it lies flat with the others below.
    for (const b of this.goneBarriers.gone) {
      if (seraph && b.what === 'block') continue;
      if (!sinks(b) || now + a >= b.at + BARRIER_SINK_TICKS || !seen(b.x, b.y, Math.hypot(b.hx, b.hy) + b.r)) continue;
      if (lookFor('solid', BARRIER, '')) this.stand(b.solid);
    }

    // The raised solids that are gone (gone-barriers.ts; the floors' painter's ask of Dec 5, 2026, 5:00 AM
    // MT): each where it stood, as a solid of the look `barrier` with the tick it went (`brokenAt`), the
    // share of its show that is spent (`t`) and the word of how it went (`state`, BARRIER_END), for a
    // painter alone: the stand-in has no end of a barrier, its barrier is gone at the tick it went.
    // PICK (the ask names no layer; a block that burst is rubble on the floor, game-plan/boss-cards/
    // LA1-borderland-keep.md l.124 "a shattered block's pieces do no harm", and blocks no body): flat,
    // where a cleared solid lies, under every mark and every body, and not among the bodies by an anchor.
    // To undo: stand it (this.stand) in place of the item.
    for (const b of this.goneBarriers.gone) {
      if (seraph && b.what === 'block') continue;
      if (sinks(b) || now + a >= b.at + goneTicks(b) || !seen(b.x, b.y, Math.hypot(b.hx, b.hy) + b.r)) continue;
      const ridge = b.what === 'ridge' && lookFor('solid', BARRIER, 'ridge');
      if (!ridge && !lookFor('solid', BARRIER, '')) continue;
      const it = this.item('solid', b.id, b.x, b.y, b.r);
      if (ridge) {
        it.form = 'ridge';
        if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
      }
      it.look = BARRIER;
      it.x2 = b.hx;
      it.y2 = b.hy;
      it.brokenAt = b.at;
      it.t = clamp01((now + a - b.at) / goneTicks(b));
      it.state = b.state;
      it.what = b.what;
      if (b.what === 'block') it.dropLand = this.landCode;
      // A block of the Skylord: the bag's own word of its end stands over the scene's reading of the two
      // ticks (and under the rules' own word of the end, where the tick's events told one: gone-barriers.ts,
      // `told`), and the first tick a lane ended at it is carried on (skylord-blocks.ts).
      const words = this.skylordBlocks.wordsOf(state.boss, b.id);
      if (words !== null) {
        it.lanedAt = words.lanedAt;
        if (words.ended !== undefined && !b.told) it.state = words.ended;
      }
    }

    // The props that broke (R17): each where it stood, for a painter alone, under the ones that stand. The
    // stand-in has no break of its own: its prop is gone at the tick it broke, as it was.
    for (const b of this.brokenProps.broken) {
      if (now + a >= b.at + BROKEN_SHOW_TICKS || !seen(b.x, b.y, b.radius)) continue;
      const look = propLook(b.kind);
      if (!lookFor('prop', look, '')) continue;
      const it = this.item('prop', b.id, b.x, b.y, b.radius);
      it.look = look;
      it.brokenAt = b.at;
      it.t = clamp01((now + a - b.at) / BROKEN_SHOW_TICKS);
    }
    for (const p of state.field.props) {
      if (!seen(p.pos.x, p.pos.y, p.radius)) continue;
      this.item('prop', p.id, p.pos.x, p.pos.y, p.radius).look = propLook(p.kind);
    }

    // A boss's ring, faint and locked alike on the shown spot (shownRing; kit/addenda/007-a-ring-and-the-solids.md
    // rule 6; Decision 137, kit/PROGRESS.md l.478), between two ticks as every body is. In the warning:
    // faint, where the ring would lock, gliding there where that spot jumps at a prop. Locked: the wall rises
    // from the tick the warning ended (PICK, game-plan/ENEMIES-bosses.md l.83, "rises in 0.5 s at the end of
    // the warning": the rise begins at the lock, when the ring has its place, and not before it). The boss
    // dead: the band alone, fading, at the place the scene last drew the ring locked.
    //
    // THE WALL AS A KIND OF ITS OWN (kinds.ts, `arenaWall`; the floors' painter's ask of Dec 5, 2026, 4:39 AM
    // and 5:00 AM MT; the lead's ruling of 6:15 AM MT): under every body, only while the ring is locked or
    // the fight is dead, never in the warning, carrying what `arena` carries then. Both carry the ring's
    // gates (DrawItem.gates). The stand-in lays nothing for it.
    // WHERE IT IS LISTED (kit/REQUESTS.md R193, l.209, the lead's ruling of Dec 6, 2026, 4:14 AM MT; his yes
    // of Dec 9, 2026, 7:35 PM MT, sc56): the STANDING wall of a locked ring after the map's walls and gates
    // (below), so over the danger marks, the ground looks, a revive's floor paint and the safety's ring, as
    // the map's wall is (R99); its lying WRECK right after the `arena` item, under them.
    // PICK (R193 names the standing pieces and the wreck, no form): the form `dead` whole is the wreck. To
    // undo: keep the dead ring's item as `ringStands` too.
    const fight = state.boss;
    let ringStands: DrawItem | undefined;
    if (this.ringSeen && this.ringDiedAt >= 0) {
      const it = this.item('arena', this.ringSeen.id, this.ringSeen.x, this.ringSeen.y, this.ringSeen.r);
      it.form = 'dead';
      it.t = this.bandFades > 0 ? clamp01((now + a - this.ringDiedAt) / this.bandFades) : 1;
      it.gates = this.ringSeen.gates;
      this.wallOf(it, state);
    } else if (fight && fight.ring && fight.stage !== 'dead') {
      const spot = this.ringDrawnAt(fight, now, a);
      const it = this.item('arena', fight.fight, spot.x, spot.y, fight.ring.r);
      // A lord's break and his dying draw as the fight draws (kinds.ts, drawnStage).
      it.form = drawnStage(fight.stage);
      it.gates = fight.ring.gates;
      if (fight.ring.locked) {
        it.flags |= FLAG.set;
        it.t = this.wallRises > 0 ? clamp01((now + a - fight.warningUntil) / this.wallRises) : 1;
        ringStands = it;
      }
    }

    // The props a lord's card stands in the ring (lord-props.ts): on the ground, under every mark of danger.
    if (fight) this.lordProps(state, fight, a);

    // Hazards under the bodies: every tell, and every strike that is no shot.
    // In the order of `mark_draw_order` (kit/REQUESTS.md R28; game-plan/GAME-PLAN-settings.md l.166): the mark
    // that lands last is laid first, the one that lands soonest last, on top; a mark that is live has landed.
    // Two that land on one tick keep the order the rules made them in (the sort is a stable one).
    if (MARK_DRAW_ORDER !== 'soonest_on_top') throw new Error(`The scene has no rule for mark_draw_order "${MARK_DRAW_ORDER}"`);
    const copies = glamourCopies(state, a);
    const marks = this.marks;
    marks.length = 0;
    for (const h of this.impactSnaps.values()) if (h.phase === 'live') marks.push(h);
    for (const h of state.hazards) {
      // The zero-radius site reservation is not another Cinder warning.
      if (h.card === CINDER_FALL && h.effect === 'none' && h.own['rest'] === true) continue;
      // Both Undertow arcs share one hit. A waiting tip visited before the
      // hit can survive until the next lord step, but cannot hurt again.
      if (h.card === 'B4' && h.phase === 'tell' && h.own['piece'] !== undefined &&
          ofSpentGroup((state.rider.own['words'] as WordsOwn | undefined) ?? {}, h)) continue;
      if (h.phase !== 'spent' && isGround(h, now) && copies?.get(h.ownerId)?.hazard !== h.id) marks.push(h);
    }
    // A land rule's patch that ran out, listed on through its card's harmless fade (patch-fades.ts; the
    // mapper's row O1898): the scene's own copy of its hazard as it last stood, among the marks of this
    // tick, so in the place of the list it had while it lived (a mark that hurts nobody: under the others).
    // Only at the tick the scene was last ticked with: a state shown by hand has no fade behind it.
    const fades = this.patchFade ? this.patchFades.fading(now) : NO_FADES;
    for (const k of fades) marks.push(k.h);
    // A mark with an effect that is no solid (kinds.ts, WARNING_NEUTRAL: the Captain's bone-gold aura among
    // them) is laid before every other: game-plan/ENEMIES-elites.md l.43, "under all danger marks".
    // PICK (that line speaks of the Captain's aura alone, and a hazard does not name its footprint's family
    // on this base: kit/REQUESTS.md R71 is not on main; the marks' painter's word of Dec 3, 2026, 1:08 PM
    // MT): every mark of the look `neutral` lies under the others, since none of them hurts (types.ts, H4
    // and H5) and a danger mark must read over it; among themselves, and the others among themselves, the
    // order above stands. To undo, or to narrow it to the aura when a hazard names it: underMarks below.
    // Last Door and Marble Sentence share liveAt across both pairs.
    // Waiting tiles must not cover the raised edges of a live slab.
    const livePair = (h: Hazard) => Number(h.phase === 'live' &&
      (h.card === 'D7' || (h.card === 'R4' && h.strikeBeat === 1 && h.shape.kind === 'box')));
    marks.sort((p, q) => underMarks(q) - underMarks(p) || q.liveAt - p.liveAt ||
      livePair(p) - livePair(q));
    // The walls a clipped mark is cut by, once for this tick's solids (clipOf).
    this.clipsFor(state, now);
    // The Fox's dust trail (fox-trail.ts; card LA1 l.175: "a faint dust trail (neutral, not the danger
    // colour)"): the first thing listed over the floor.
    // PICK (the lead's yes of Dec 6, 2026, 2:14 PM MT to "laid under every danger mark"; the card names no
    // place among the floor's own things): under a line's splash, the Level Up ring and the knight's own
    // shapes of the ground too, as dust of the floor itself: nothing that tells a player a thing is ever
    // veiled by it. To undo: move this one line.
    if (fight) this.foxTrail(state, fight, a);
    if (this.landCode === 'LA8') this.acolyteBreak.list(state, a, this.deathBurst, (id, x, y, r, t) => {
      if (!seen(x, y, r * 2)) return;
      const it = this.item('warning', id, x, y, r);
      it.card = FILE_CARD;
      it.look = WARNING_NEUTRAL;
      it.form = 'release';
      it.shape = 'capsule';
      it.x2 = x; it.y2 = y; it.t = t;
      if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
    });
    if (fight?.stage === 'fight') {
      const wake = burrowWakeOf(state, a);
      if (wake) Object.assign(this.item('warning', TRAIL_ID, wake.x, wake.y, .32), wake);
    }
    // Burrowers travel in ordinary waves too. Keep the soil wake beneath
    // the hazard and replace it with the exposed body on the targetable tick.
    for (const e of state.enemies) if (sandBelow(e)) {
      const p = sandErupt(e, a);
      if (seen(p.x, p.y, p.size)) Object.assign(this.item('warning', e.id, p.x, p.y, p.size), p);
    }
    // The fight's neutral grounds (fightGrounds; src/sim/contract/types.ts, FightGround: "ground that is
    // shown and is no hazard"): with the trail, the first things listed over the floor.
    // PICK (the contract and the card name no place among the floor's own things): where the Fox's dust
    // lies, under every danger mark, as ground of the floor itself. To undo: move this one line.
    if (fight) this.fightGrounds(state, fight, a, now);
    for (const h of this.cinders.values()) {
      if (h.shape.kind !== 'circle' || !seen(h.shape.x, h.shape.y, h.shape.r)) continue;
      if (h.effect === 'none') {
        this.hazard(h, now, a, false, state.enemies).keptUntil = h.endAt + this.cinderFade;
      } else if (seenSpent(h) && now >= h.liveAt && now < h.endAt) this.hazard(h, now, a, false, state.enemies);
    }
    for (const seed of hartSeeds(fight, now)) {
      if (seen(seed.x, seed.y, seed.size)) Object.assign(this.item('warning', seed.id, seed.x, seed.y, seed.size), seed, { paintCut: this.fenceStands ? this.fenceCut : undefined });
    }
    // The last frames of the bite are harmless. Keep the lock, not a
    // spent danger disk or a new mouth following the rider.
    const jaw = this.jawLock;
    if (jaw && fight?.stage === 'fight' && now >= jaw.liveAt + jawCut && seen(jaw.x, jaw.y, jaw.r)) {
      const lord = enemyById(state, jaw.owner), act = lord?.act;
      if (lord && !lord.gone && lord.hp > 0 && act?.card === 'D4' && act.state === 'strike' &&
          act.since === jaw.liveAt && now < act.until) {
        const grit = this.item('burst', jaw.id, jaw.x, jaw.y, jaw.r);
        grit.look = 'pharaoh.jawGrit';
        grit.t = clamp01((now + a - act.since - jawCut) / (act.until - act.since - jawCut));
        grit.paintCut = this.fenceStands ? this.fenceCut : undefined;
        if (this.reduceMotion) grit.flags |= FLAG.reduceMotion;
      }
    }
    // Spent W3 is no longer a hazard. Only the same living strike can
    // leave the flattened roots, below all warnings and moving bodies.
    const roots = this.rootLock;
    if (roots && now >= roots.stateSince && now < roots.until && fight?.stage === 'fight' &&
      fight.role === LORD_ROLE && seen(roots.x, roots.y, roots.size)) {
      const lord = enemyById(state, fight.enemyId);
      if (lord && !lord.gone && lord.hp > 0 && lord.act?.card === 'W3' &&
        lord.act.state === 'strike' && lord.act.until === roots.until) {
        const it = this.item(roots.kind, roots.id, roots.x, roots.y, roots.size);
        it.look = roots.look;
        it.stateSince = roots.stateSince;
        it.until = roots.until;
        if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
      }
    }
    // A landed cap can overlap two pending Heavy rings and the previous
    // trample bud. Set the spores below all three, not over the saddle.
    const sporeFloor = fight?.stage === 'fight' && !!fight.own[TRAMPLE_KEY];
    if (sporeFloor) {
      for (const fx of this.effects) if (isSporeBlast(fx)) this.effect(fx, flashNow, a, rx, ry);
    }
    if (fight?.stage === 'fight') {
      bossFloorCues(state, fight, this.reduceMotion, seen, (kind, id, x, y, size) => this.item(kind, id, x, y, size));
    }
    // The Outriders' pennants, their gold ribbons to the Khan's standard, and a ribbon's snap (outrider.ts;
    // the keeper's row O3222; card LA4 l.157, l.160: harmless).
    // PICK (the knight's painter's words: "over the ground, UNDER every danger mark and under the bodies"; no
    // place is named among the floor's own things): right over the fight's neutral grounds, so the sand's
    // trail lies under the ribbon and every mark over it. To undo: move this one line.
    const forkStart = this.out.length;
    if (fight) this.outriders(state, fight, now, a, seen);
    const forkEnd = this.out.length;
    // A line's splash at a death (kit/REQUESTS.md R108; the lead's mail of Dec 4, 2026, 11:16 AM MT: the
    // Rot's splash at a rotted body's death "is listed UNDER the living bodies and OVER the floor"): the
    // death's burst that says a mutation line (isSplash), here on the floor.
    // PICK (the row names no place among the floor's own things; game-plan/BALANCE-weapons.md l.1211 wants
    // "a ground danger mark" under the knight's ground effects to read): under every danger mark, so that
    // no mark is ever veiled by a splash, which is a painter's own paint and outside the capped ground
    // layer (the manager's BUILD-47, point 4 (b)). The stain that stays is not this item: it is the line's
    // own shape, kept by `keptUntil` among the ground shapes. To undo: move this one line.
    for (const fx of this.effects) if (isSplash(fx)) this.effect(fx, flashNow, a, rx, ry);
    // The Level Up ring (kinds.ts, RINGS_UNDER_THE_MARKS; the lead's ruling of Dec 6, 2026, 1:12 AM MT: "the
    // ring is an item on the ground under every body and above the floor; a danger mark is never covered by
    // it (it lies under every hazard's fill, as the War Banner's rally does)"): here, over the floor and
    // what lies flat on it, before the first mark's fill. Its kind, look, place, size and time are as they
    // were; it follows the knight still.
    // PICK (the ruling names no order with a line's splash, the one other thing listed here): over the
    // splash, a ring about the knight over a stain of a death. To undo: move this one line above the splash's.
    for (const fx of this.effects) if (isRingUnderMarks(fx)) this.effect(fx, flashNow, a, rx, ry);
    // Frostpeak's broken rune follows the linked ally, not the old cast
    // radius. Like the wind-up, it belongs below every damaging mark.
    if (this.landCode === 'LA5' && lookFor('warning', RALLY_LOOK, 'live')) {
      for (const ally of state.enemies) {
        if (ally.gone || ally.rallyUntil === undefined || ally.rallyUntil <= now) continue;
        const by = ally.ai['rallyBy'];
        const bearer = typeof by === 'number' ? enemyById(state, by) : undefined;
        if (!bearer || bearer.gone || bearer.body !== 'enemy_la5_runecarver') continue;
        const x = lerp(ally.prev.x, ally.pos.x, a), y = lerp(ally.prev.y, ally.pos.y, a);
        const radius = ally.radius + .16;
        if (!seen(x, y, radius)) continue;
        const rune = this.item('warning', ally.id, x, y, radius);
        rune.look = RALLY_LOOK;
        rune.form = 'live';
        rune.shape = RALLY_ROUND;
        rune.card = bearer.body;
        rune.until = ally.rallyUntil;
      }
    }
    // The Ogre's shuffle dust (kinds.ts, RING_SHUFFLE_DUST; the lead's rulings of Dec 7, 2026, 5:57 and 6:47
    // AM MT: "under the marks and under the bodies"): here, where the step fell, over the floor and before
    // the first mark's fill. PICK (d) there: over the Level Up ring, under the knight's weapons' shapes.
    for (const fx of this.effects) if (isShuffleDust(fx)) this.effect(fx, flashNow, a, rx, ry);
    // The Badger's hoof dust (kinds.ts, RING_HOOF_DUST; the lead's row of Dec 7, 2026, 12:39 PM MT: "listed
    // under the danger marks and the bodies, over the floor, as shuffleDust"): here, with it. PICK (the row
    // names no order between the two dusts, and no fight of the plan holds both): after the Ogre's, each in
    // the order it was born. To undo: move this one line.
    for (const fx of this.effects) if (isHoofDust(fx)) this.effect(fx, flashNow, a, rx, ry);
    // The heap exhales on the last fall key, under the chest and rider.
    // This is the only spore cue that outlives the fight (LA7, Death 4).
    const heap = this.duchessFall;
    if (heap && now >= heap.at && now < heap.at + ticksOf(1) && seen(heap.x, heap.y, heap.r)) {
      const puff = this.item('prop', -1, heap.x, heap.y, heap.r);
      puff.look = SPORE_BUD;
      puff.state = 'fallen';
      puff.t = clamp01((now - heap.at + a) / ticksOf(1));
      if (this.reduceMotion) puff.flags = FLAG.reduceMotion;
    }
    for (const b of this.budPuffs) {
      if (state.boss?.stage !== 'fight' || state.boss.enemyId !== b.owner || !seen(b.x, b.y, b.r)) continue;
      const puff = this.item('prop', -1, b.x, b.y, b.r);
      puff.look = SPORE_BUD;
      puff.state = b.state;
      puff.t = clamp01((now - b.at + a) / this.budPuffLife);
      if (this.reduceMotion) puff.flags = FLAG.reduceMotion;
    }
    // The spent warnings stay spent. Keep the release under the new feet and every Archer mark.
    for (const pop of this.raiseReleases) {
      const r = behaviourAttackNumber('Raise, Summoner', 'circleRadius_L');
      if (!seen(pop.x, pop.y, r) || !lookFor('ring', pop.look, '')) continue;
      const ring = this.item('ring', pop.id, pop.x, pop.y, r);
      ring.look = pop.look;
      // LA7 borrows the bare broken ring for grace, not the Weald roots.
      if (pop.look === 'hexerRelease') ring.state = 'hexerRaise';
      ring.t = this.reduceMotion ? 0 : clamp01((now - pop.at + a) / this.raiseBeat);
    }
    for (const pop of this.threadPops) {
      if (!seen(pop.x, pop.y, 2 * pop.r) || !lookFor('ring', GLAMOUR_POP, '')) continue;
      // The threadlets stay below the warnings and out of their printed footprints.
      if (state.hazards.some(h => h.phase !== 'spent' && h.effect === undefined &&
          shapeTouchesRider(h.mark?.shape ?? h.shape, pop, pop, 2 * pop.r))) continue;
      const threads = this.item('ring', pop.id, pop.x, pop.y, pop.r);
      threads.look = GLAMOUR_POP;
      threads.t = clamp01((now - pop.at + a) / this.threadLife);
      if (this.reduceMotion) threads.flags = FLAG.reduceMotion;
    }
    for (const stop of this.shardStops) {
      if (now < stop.at || !seen(stop.x, stop.y, 2 * stop.r)) continue;
      const dust = this.item('ring', stop.id, stop.x, stop.y, stop.r);
      dust.look = SHARD_DUST;
      if (stop.javelin !== undefined) {
        dust.state = 'javelin';
        dust.angle = stop.javelin;
      }
      dust.t = clamp01((now - stop.at + a) / this.shardLife);
      if (this.reduceMotion) dust.flags = FLAG.reduceMotion;
    }
    // The Moth's dust clouds (kinds.ts, RING_DUST_CLOUD; game-plan/boss-cards/LA7-gloaming-glade.md l.140, "the
    // cloud ... never hides a mark"): the clouds that hang, then a cloud fanned away, here, over the floor and
    // before the first mark's fill. Listed only where a painter is named for the look by a line of its own (as
    // fightGrounds asks: no stand-in look).
    // By the PICK (e) of kinds.ts at RING_DUST_CLOUD (no line orders the cloud with the splash, the Level Up ring and the two dusts; kinds.ts, (e)
    // there): after them, under the knight's weapons' shapes. To undo: move these lines.
    // A final kill retains the dead fight through the clear. Neither the
    // search cloud nor an unfinished fan is shelter once the Moth is gone.
    if (fight?.stage === 'fight' && this.landCode === 'LA7' && dustKept(fight) && dustCloudPainted()) {
      // Dust Ball breaks at impact, before the harmless hanging cloud exists.
      // Keep its fragments underneath the entire Landing ring, even on a miss.
      if (lookFor('ring', 'dustBall', '') !== lookFor('ring', '', '')) {
        for (const h of state.hazards) {
          if (h.owner !== 'boss' || h.card !== 'S2' || h.phase !== 'live' || h.shape.kind !== 'circle' ||
              now < h.liveAt || now >= h.endAt) continue;
          const burst = this.item('ring', h.id, h.shape.x, h.shape.y, h.shape.r);
          burst.look = 'dustBall';
          burst.t = clamp01((now + a - h.liveAt) / (h.endAt - h.liveAt));
          if (this.reduceMotion) burst.flags = FLAG.reduceMotion;
        }
      }
      this.dustCloudsHang(fight, now, a);
      for (const fx of this.effects) if (isDustCloud(fx)) this.effect(fx, flashNow, a, rx, ry);
    }
    // The knight's weapons' shapes that lie on the ground under the marks (kinds.ts, SHAPES_UNDER_THE_MARKS: the
    // Pyre Nova's ring; the effects' painter's ask of Dec 6, 2026, 2:18 AM MT): after the floor and what lies
    // flat on it, before the first mark's fill, so under every hazard's fill, every body and the knight.
    // PICK (the ask names no order with the Level Up ring and a line's splash, the other things listed here):
    // over both, the knight's own fire over a ring about him and over a stain. To undo: move this one call.
    this.shapes(state, now, a, rx, ry, SHAPE_LAYER.underMarks);
    // And the reach of a weapon whose shape is listed once more there (kinds.ts, SHAPES_REACH_UNDER_THE_MARKS:
    // the Greatsword's sector), its first listing left where it is.
    this.shapes(state, now, a, rx, ry, SHAPE_LAYER.underMarks, true);
    // Each mark of rule 6 is listed once more as its line, after the bodies (below; R123, addendum 029): where
    // its items stand in the list is kept.
    // And every mark that hurts once more as its edges, after the last of the weapons' shapes (below;
    // kinds.ts, DrawItem.edges, MARK_EDGES_LISTED).
    const lined = this.lined;
    lined.length = 0;
    const edged = this.edged;
    edged.length = 0;
    this.castsOf(marks);
    this.boardsOf(marks);
    this.fenceOf(state);
    const raised = this.raised;
    raised.length = 0;
    for (const h of marks) {
      // The disk's own wash would dye these two harmless broken arcs red.
      if (this.landCode === 'LA7' && h.attack === 'Fairy-ring Raise' && h.mark?.kind === 'spot') continue;
      // A harmless patch's tell its own maker stands on (kinds.ts, TELL_OVER_ITS_MAKER; row O1730): not
      // here, under him, but once after the bodies (below, before the lines).
      if (this.tellOverMaker && isTellUnderItsMaker(h, state.enemies)) {
        raised.push(h);
        continue;
      }
      const from = this.out.length;
      const it = this.hazard(stampedeFootprint(h, state), now, a, false, state.enemies);
      if (fight && h.owner === 'boss') it.backdraftBloom = bloomCue(fight, h);
      if (h.card === 'M4' && fight?.own['marksman.la5'] && h.ownerId === fight.enemyId) {
        // nth stays fixed even if a bolt has already hit. The accepted
        // gap can change sides or move one slot closer before lock.
        const wall = marksmanOwn(fight);
        const shot = wall.shots.find(s => s.id === h.id && s.attack === 'wall');
        const beyond = kitNumber('M4', 'Tell', 'rider_slot') + wall.gap.over;
        if (shot?.nth === beyond - 1) it.glacierEdge = wall.gap.side;
        if (shot?.nth === beyond) it.glacierEdge = -wall.gap.side;
      }
      // B3's delayed chunks outlast the stomp. Only accepted rings get ice.
      if (fight?.own['breaker.la5'] && h.ownerId === fight.enemyId && h.owner === 'boss' &&
          h.attack === 'Two-Head Quarrel' && h.shape.kind === 'circle') it.card = h.attack;
      if (h.owner === 'boss' && h.ownerId === fight?.enemyId && h.attack === FEEDING_REACH &&
          h.shape.kind === 'sector' && h.phase === 'live') it.card = FEEDING_REACH;
      if (ringStands && fight?.own['breaker.la8'] && h.owner === 'boss' && h.ownerId === fight.enemyId &&
          h.card === 'B3' && h.phase === 'tell' && h.shape.kind === 'sector') {
        // Each diagonal sector owns the next compass gap. Its 40° opening
        // first fits the card's full 2.1 L escape width at 3.07 L.
        const sector = h.shape, axis = sector.dir + Math.PI / 4;
        const solids = solidsOf(state);
        for (const r of [3.1, 3.85, 4.6, 5.35]) {
          const x = sector.x + r * Math.cos(axis), y = sector.y + r * Math.sin(axis);
          if (r > sector.rOuter || Math.hypot(x - ringStands.x, y - ringStands.y) + this.riderR > ringStands.size ||
              solids.some(s => solidGap(s.shape, x, y) <= this.riderR)) continue;
          it.quakeStar = { x, y };
          break;
        }
      }
      if (h.owner === 'enemies' && !it.seen) {
        if (h.phase === 'live' && (h.card === 'Erupt, Burrower' || h.card === 'Raking Pair, elite Swarmer' ||
            (this.landCode === 'LA2' && h.card === 'Double Break, elite Burrower') ||
            h.card === 'Braced Shove, elite Heavy Shieldbearer' ||
            h.card === 'Ram, Telegraphed Charger')) it.contactLand = this.landCode;
        if (((it.contactLand === 'LA3' && h.card === 'Erupt, Burrower') ||
            (it.contactLand === 'LA6' && h.card === RAM_TELL)) && enemyById(state, h.ownerId)?.tougher)
          it.picture = FURTHER_PICTURE;
        const front = fieldContact(h);
        if (front?.kind === 'box') it.liveBox = front;
        else if (front) it.liveCapsule = front;
      }
      if (fight?.role === 'boss' && h.owner === 'boss' && h.ownerId === fight.enemyId &&
          h.phase === 'tell' && it.mark === 'stampede' && !h.mark?.preview &&
          (((this.landCode === 'LA1' || this.landCode === 'LA3' || this.landCode === 'LA4' || this.landCode === 'LA6' || this.landCode === 'LA7') &&
            h.card === 'S1' && h.attack === 'Swoop') ||
           ((this.landCode === 'LA4' || this.landCode === 'LA6' || this.landCode === 'LA7') && h.card === 'S4' && h.attack === 'Cross Swoop'))) {
        it.rushLand = this.landCode;
      }
      if (fight?.role === 'boss' && h.owner === 'boss' && h.ownerId === fight.enemyId &&
          h.phase === 'tell' && it.mark === 'lane' && !h.mark?.preview &&
          ((this.landCode === 'LA1' && h.card === 'B1' && h.attack === 'Breaker Charge') ||
           (this.landCode === 'LA5' && h.card === 'B4' && h.attack === 'Twin Charge') ||
           (this.landCode === 'LA5' && h.card === 'R3' && h.attack === 'Wheel and Gore'))) {
        it.rushLand = this.landCode;
      }
      if (fight && h.owner === 'boss' && h.ownerId === fight.enemyId && h.phase === 'live' && !it.seen) {
        const shape = wholeOf(h.shape).kind;
        if (fight.role === 'boss') {
          if (shape === 'box') {
            it.liveBox = chargeContact(fight, h) ?? travelContact(fight, h);
            if (it.liveBox) it.rushLand = this.landCode;
          }
          if (h.card === 'B2' && h.attack === 'Overhead Smash' && shape === 'circle') it.smashLand = this.landCode;
          if (h.card === 'R4' && h.attack === 'Cart Fishtail' && shape === 'sector' && this.landCode !== 'LA1') {
            it.swingLand = this.landCode;
          }
          if (h.card === 'B3' && h.attack === 'Quake Stomp' && (shape === 'ring' || shape === 'sector')) {
            it.crestLand = this.landCode;
          }
        } else if (fight.role === 'giant') {
          const front = lungeFront(fight, h);
          if (front?.kind === 'box') {
            it.liveBox = front;
            if ((h.card === 'G2' && h.attack === 'Pounce Chain') ||
                ((this.landCode === 'LA3' || this.landCode === 'LA8') && h.attack === 'Giant Cut-in')) {
              it.rushLand = this.landCode;
            }
          }
          else if (front) {
            it.liveCapsule = front;
            const bite = lungeContact(fight, h);
            if (bite) {
              it.pounceAngle = bite.angle;
              it.rushLand = this.landCode;
            }
          }
          if ((h.card === 'Giant Hook, inherited giant Swarmer move' && h.attack === 'Giant Hook' && shape === 'sector') ||
              (h.card === 'Giant Shield Shove, inherited giant Heavy Shieldbearer move' && h.attack === 'Giant Shield Shove' && shape === 'sector') ||
              (h.card === 'G3' && h.attack === 'Wall Breaker' && shape === 'circle')) {
            it.contactLand = this.landCode;
            if ((this.landCode === 'LA1' || this.landCode === 'LA8') && h.attack === 'Giant Hook') {
              it.facing = this.moments.facingOf(fight.enemyId, now) || it.facing;
            }
          }
          if ((h.card === 'G1' && h.attack === 'Warcry Rally' && shape === 'ring') ||
              (h.card === 'G4' && h.attack === 'Bulwark Slam' && shape === 'sector')) {
            it.crestLand = this.landCode;
          }
        }
      }
      if (fight?.role === LORD_ROLE && h.owner === 'boss' && h.ownerId === fight.enemyId) {
        setLordMark(it, h, now + a, h.card === 'B3' || h.card === 'W3' ? this.hazardSeen.get(h.id) : undefined);
        if (h.card === 'D4' && h.phase === 'tell') {
          const act = enemyById(state, h.ownerId)?.act;
          if (act?.card === 'D4' && act.state === 'tell' && act.until > act.since)
            it.t = clamp01((now + a - act.since) / (act.until - act.since));
        }
      }
      // A patch in its fade: the first tick it is listed no more (kinds.ts, DrawItem.keptUntil).
      for (const k of fades) if (k.h === h) {
        it.keptUntil = k.until;
        if (k.breach !== undefined) {
          it.state = 'bileBreak';
          it.angle = k.breach;
        }
      }
      if (this.markLine && isLined(h)) for (let i = from; i < this.out.length; i++) if (this.out[i]!.kind === 'hazard') lined.push(i);
      if (this.markEdges) for (let i = from; i < this.out.length; i++) if (this.out[i]!.kind === 'hazard') edged.push(i);
    }
    // Keep the ritual's open arcs above the fill but below bodies and
    // danger edges. At S1 the promised spots expire; only actual births
    // carry a broken ring, following their feet until touch and Hook unlock.
    if (this.landCode === 'LA7') {
      for (const h of marks) if (h.attack === 'Fairy-ring Raise' && h.mark?.kind === 'spot')
        this.hazard(h, now, a, false, state.enemies);
      for (const e of state.enemies) {
        if (e.body !== 'enemy_la7_redcap_cutthroat' || e.gone || e.hp <= 0 || !inSummonGrace(state, e)) continue;
        const x = lerp(e.prev.x, e.pos.x, a), y = lerp(e.prev.y, e.pos.y, a);
        const r = behaviourAttackNumber('Fairy-ring Raise, LA7 Ring-Weaver', 'circleRadius_L');
        if (!seen(x, y, r) || !lookFor('ring', 'hexerRelease', '')) continue;
        const ring = this.item('ring', e.id, x, y, r);
        ring.look = 'hexerRelease';
        ring.t = 0;
      }
    }
    if (fight) this.wallMarks(state, fight, now, a);
    if (fight) this.gust(state, fight, now, a);
    // The Muster Line's row where it hurts (muster-band.ts; the lead's rulings of Dec 6, 2026, 3:14 and
    // 3:19 PM MT): over every mark's fill, the gust's too, and under every body.
    if (fight) this.musterBands(state, now, a);

    // The mouth sits inside the striped thorn patch. Keep the silver
    // flowers above its fill, below bodies, flying bolts and danger rims.
    const arches = fight?.stage === 'fight' ? courtierArchesOf(state, fight) : null;
    if (arches && lookFor('warning', arches.look, '')) {
      const it = this.item('warning', 0, arches.x, arches.y, arches.size);
      Object.assign(it, arches);
    }

    // THE SHADOW OF EACH KEG IN THE AIR (kegs.ts, KEG_SHADOW_FORM; the lead's ruling of Dec 7, 2026, 4:20 PM
    // MT: "the keg's shadow an item of its own, laid under the bodies with the ring, and the keg in the air
    // over them"; the effects' painter's yes of 4:24 PM MT: "over the danger marks, under every body"): the
    // keg's item listed once more with the form of the shadow, saying what the keg's item says.
    // PICK (the two words name the marks below it and the bodies over it, and no place among the things of
    // the ground): right over the last of the marks, the gust's and the Muster Line's row too, and under the
    // knight's weapons' shapes on the ground. To undo: move this one call.
    this.kegLobs(state, now, a, KEG_SHADOW_FORM);

    // THE CHAIN OF SNAG THE CHAIN (kegs.ts, THE CHAIN; the keeper's row O2857): from the censer of a haul to
    // his hand, on the ground. PICK (the effects' painter's words name the lane's mark below it and the
    // bodies over it): right over the kegs' shadows, by their own reason. To undo: move this one call.
    this.haulChains(state, now, a, seen);
    const returning = spentHaulOf(state, now, a);
    const remnant = returning ?? caughtChainOf(state, now + a);
    if (remnant && lookFor(KEG_KIND, KEG_CHAIN, '')) {
      const { id, x, y, x2, y2, half } = remnant;
      const chain = this.item(KEG_KIND, id, x, y, half);
      chain.look = KEG_CHAIN;
      if (returning) {
        chain.flown = returning.flown;
        chain.angle = returning.heading;
      }
      chain.x2 = x2;
      chain.y2 = y2;
      if (this.reduceMotion) chain.flags |= FLAG.reduceMotion;
    }

    // The knight's weapons' shapes that lie on the ground (kit/REQUESTS.md R60; the lead's ruling of Dec 3,
    // 2026, 9:02 AM MT: "those two looks before the bodies"; kinds.ts, GROUND_SHAPE_LOOKS): under every body,
    // so that a body standing on a trail is not tinted by it.
    // PICK (the ruling says under the bodies and names no place among the ground's own things;
    // game-plan/BALANCE-weapons.md l.1211: ground effects "never draw above this opacity anywhere, so a
    // ground danger mark under them reads"): over the danger marks, as that line has them, and under the
    // gems, the gold, the pickups and the chests, which nothing of the knight's should veil. To undo: move
    // this one call.
    const groundStart = this.used;
    this.shapes(state, now, a, rx, ry, SHAPE_LAYER.ground);
    const groundEnd = this.used;

    // A revive's paint on the floor (kinds.ts, RING_REVIVE_FLOOR; the lead's order of Dec 3, 2026, 1:52 PM
    // MT: "They are floor paint: laid under every body"): under every body and the knight, over the ground
    // shapes and outside their one capped layer (view.ts, isGroundLook: a `shape` alone is of it).
    for (const fx of this.effects) if (isFloorPaint(fx)) this.effect(fx, flashNow, a, rx, ry);
    // THE DEAD FUSE'S FLASH AND GRIT (dead-fuse.ts; the lead's ruling of Dec 6, 2026, 5:39 AM MT: "the flash and
    // the grit under the bodies' feet"): on the ground, the last thing before the bodies.
    // PICK (the ruling names no place among the things of the ground): over the marks' fills, the ground
    // shapes and the floor's paint, so the warm flash is not reddened by a mark it lies in
    // (game-plan/ENEMIES-behaviours.md l.305, "Never leave red danger fill on this branch"). To undo: move
    // this one line.
    for (const fx of this.effects) if (isDeadFuseShown(fx, DEAD_FUSE_LOOK)) this.effect(fx, flashNow, a, rx, ry);

    // The ring of the knight's safety, one item more of his kind (kinds.ts, RIDER_FORM; kit/REQUESTS.md R85;
    // the lead's ruling of Dec 4, 2026, 3:45 AM MT: "listed among the floor paint where RING_REVIVE_FLOOR
    // is"): for as long as his own item says `risen` (riderWord, the one judge of both) and at no other time.
    // Listed here; what it carries of his is written where his own item is made, below.
    // PICK (the ruling names the place among the floor paint and no order inside it; game-plan/SCREENS-run.md
    // l.1130 names the aura and no layer): right over a revive's floor paint, the ring that stays over the
    // burst that goes. To undo: move this one line above the floor paint's.
    const safetyRing = riderWord(state) === RIDER_STATE.risen ? this.item('rider', 0, rx, ry, this.riderR) : null;

    // The edge of a walled map (kit/REQUESTS.md R99; the lead's ruling of Dec 4, 2026, 10:30 AM MT: "R99 as
    // picked", the map's walls and gates listed after the floor's paint, under every body): over every mark,
    // every ground shape, a revive's floor paint and the safety's ring, which lie on the floor at the wall's
    // foot and never on the wall; under the loose things and every body. They do not move.
    //  - The walls first, laid from the legal ground the state holds (mapWalls), and a wall that lies among
    //    the solids of a state with none.
    //  - Then a gate, which stands in a wall's line: its opening over the wall. A gate the rules cleared
    //    carries the tick, as every cleared solid does.
    // PICK (the ruling names no place among the things over the floor): under the gems, the gold, the
    // pickups and the chests, which lie on the legal ground and are never to be hidden by its edge. To undo:
    // move this block.
    if (bounds !== undefined) this.mapWalls(bounds, state.view, cam.x, cam.y, halfW + reach, halfH + reach, '');
    for (let pass = 0; pass < EDGE_PASSES.length; pass++) {
      for (const so of edge) {
        if (so.class !== EDGE_PASSES[pass]) continue;
        const it = this.solidItem(so, bounds);
        const cleared = clearedAtOf(so);
        if (cleared !== undefined) {
          it.clearedAt = cleared;
          it.t = clamp01((now + a - cleared) / CLEARED_SHOW_TICKS);
        }
      }
    }
    // The standing wall of a locked ring (R193, above). PICK (R193 names no place among the things over the
    // floor): after the map's walls and gates, under the gems, the gold, the pickups and the chests, as the
    // map's edge is. To undo: move this one call.
    if (ringStands) this.wallOf(ringStands, state);

    // The Camp Looter's stray coins (stray-coins.ts; the lead's word of Dec 5, 2026, 3:36 PM MT: "the scene
    // lists the coin_stray item BEFORE the gems (after the hazards under bodies), so that it lies under gems,
    // coins, pickups, chests and bodies"): the last thing before the gems.
    for (const fx of this.effects) if (isStrayCoinShown(fx)) this.effect(fx, flashNow, a, rx, ry);

    if (fight) listCommittedLanding(state, (id, x, y, size) => this.item('prop', id, x, y, size));
    const settling = state.run.phase === 'settling';
    const stillLoot = settling && this.reduceMotion;
    this.lootUsed = 0;
    this.pull.begin();
    // Don't index flight IDs for an empty or entirely culled layer.
    const gemIds = state.field.own.flyGems;
    const movingGems = settling || (Array.isArray(gemIds) && gemIds.length > 0);
    let allFlying: boolean | undefined;
    if (!stillLoot) for (const g of state.field.gems) {
      if (!seen(g.pos.x, g.pos.y, this.loose)) continue;
      if (movingGems) {
        allFlying ??= this.pull.trackGems(state.field, settling);
        if (this.pull.liftGem(g, allFlying)) continue;
      }
      this.stampLoot('gem', g.id, g.pos.x, g.pos.y).look = gemLook(g.tier);
    }
    const skid = fight && skidBearing(state);
    if (typeof skid === 'number') {
      const it = this.item('prop', -1, state.rider.pos.x, state.rider.pos.y, this.loose);
      it.look = GREED_TURN;
      it.state = 'shied';
      it.angle = skid;
      it.t = 1;
      it.value = settingNumber('tithe_rider.greed_coins');
    }
    if (fight) for (const cue of greedTurn(state)) {
      const it = this.item('prop', -1, cue.x, cue.y, this.loose);
      it.look = GREED_TURN;
      it.t = cue.left;
      it.value = cue.swept;
      if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
    }
    const coinIds = state.field.own.flyCoins;
    const movingCoins = settling || (Array.isArray(coinIds) && coinIds.length > 0);
    let trackedCoins = false;
    if (!stillLoot) for (const c of state.field.coins) {
      if (!seen(c.pos.x, c.pos.y, this.loose)) continue;
      if (movingCoins) {
        if (!settling && !trackedCoins) {
          this.pull.track(coinIds);
          trackedCoins = true;
        }
        if (this.pull.liftCoin(c, settling)) continue;
      }
      this.stampLoot('coin', c.id, c.pos.x, c.pos.y).look = coinLook(c.gold);
    }
    for (const p of state.field.pickups) {
      if (!seen(p.pos.x, p.pos.y, this.loose)) continue;
      this.item('pickup', p.id, p.pos.x, p.pos.y, this.loose).look = pickupLook(p.kind);
    }
    for (const c of state.field.chests) {
      if (c.opened || !seen(c.pos.x, c.pos.y, this.loose)) continue;
      // One a dying body of a fight dropped is listed from the last picture of that death (chestAfterDeath).
      if (this.chestHidden(c.id, now + a)) continue;
      const it = this.item('chest', c.id, c.pos.x, c.pos.y, this.loose);
      it.form = c.source;
      if (c.touched) it.flags |= FLAG.set;
    }

    // The elites going off, under the living bodies: each stands for the halt, then goes straight to his edge,
    // between his place of the tick before and his place of this one.
    // One whose way is done in this picture (his middle a body's width past the edge, and past what a shake
    // can bring in) is not listed.
    //
    // What each standing solid of this picture gives way to (BUILD-57, point 9; decideStanding), before the
    // first thing is laid that keeps a side of one.
    if (this.mountBarDev !== null && mountBarWay(this.mountBarDev) === 'under') this.mountBarItem(state, rx, ry);
    this.decideStanding(a);
    const beforeSolid = this.beforeSolid;
    beforeSolid.length = 0;
    const layGoing = (g: Going): void => {
      const x = lerp(g.px, g.x, a);
      const y = lerp(g.py, g.y, a);
      const it = this.item('enemy', g.id, x, y, g.radius);
      it.look = bodyLook(g.body).id;
      it.form = g.form;
      it.facing = g.facing;
      it.angle = Math.atan2(g.dy, g.dx);
      // PICK (O2633 names the living body): one going off says the way he goes on the steps he goes, and
      // none while he stands for the halt. To undo: drop this line.
      if (g.x !== g.px || g.y !== g.py) it.moveAngle = it.angle;
      it.flags = FLAG.leaving | this.veteranBit(state, g.form);
      // An elite takes no word of the tougher form (Enemy.tougher: "no elite"), and the record of his going keeps none.
      it.picture = this.pictureOf(false, g.id, fight);
    };
    for (let k = 0; k < this.goings.length; k++) {
      const g = this.goings[k]!;
      const x = lerp(g.px, g.x, a);
      const y = lerp(g.py, g.y, a);
      const past = g.dx !== 0 ? g.dx * (x - cam.x) - halfW : g.dy * (y - cam.y) - halfH;
      if (past >= 2 * g.radius + reach - GOING.slackL) continue;
      if (!seen(x, y, g.radius)) continue;
      // One that goes off before a standing solid keeps that side of it (see the dead, below).
      const solid = this.solidBehind(x, y, g.radius);
      if (solid >= 0) beforeSolid.push({ dead: false, at: k, solid });
      else layGoing(g);
    }

    // The bodies that left through a gate (gate-leaving.ts; O1082): each from where he stood straight out,
    // between his place of the tick before and his place of this one, with the flag of a body going off,
    // the way he goes, the speed he goes at and `t`, the share of his way that is spent; the scene thins
    // him by that share itself (DrawItem.thins; table.ts, layItem), so a painter draws him whole. No mark
    // of health and no status mark is listed for him, as for none that goes off.
    // PICK (the order, "thinning under the gate", names no layer; R99 lays the map's gates under every
    // body): where the elites going off lie, over the gate's picture and under every living body, so that
    // he does not change his side of the gate on the tick of the beat. To undo: move this block before the
    // edge's second pass.
    for (const g of this.gateLeavers.leaving) {
      const x = lerp(g.px, g.x, a);
      const y = lerp(g.py, g.y, a);
      if (!seen(x, y, g.radius)) continue;
      const it = this.item('enemy', g.id, x, y, g.radius);
      it.look = bodyLook(g.body).id;
      it.form = g.form;
      it.facing = g.facing;
      it.angle = Math.atan2(g.dy, g.dx);
      it.speed = g.speed;
      // PICK (O2633 names the living body): one that left through a gate says the way out, as he said it
      // the step before the beat. To undo: drop this line.
      if (g.speed > 0) it.moveAngle = it.angle;
      it.since = g.since >= 0 ? g.since : undefined;
      // A fight's own body keeps the pose he left in (the Runner's `gate`) and the tick his act began.
      if (g.state !== undefined) {
        it.state = g.state;
        it.stateSince = g.stateSince;
      }
      it.flags = FLAG.leaving | (g.gold ? FLAG.carriesGold : 0) | this.veteranBit(state, g.form);
      if (this.reduceMotion && (g.body === 'enemy_la6_ashen_tithe_rider' || g.body === 'enemy_la8_treasury_chariot' ||
          g.body === 'enemy_la7_hob_horse_thief'))
        it.flags |= FLAG.reduceMotion;
      it.picture = this.pictureOf(g.tougher, g.id, fight);
      if (g.id === this.unhitchedSled) it.cutLoose = { phase: 'pole', t: 0 };
      it.t = g.far > 0 ? clamp01(lerp(g.goneBefore, g.gone, a) / g.far) : 1;
      it.thins = it.t;
    }

    // The bodies that died: each at the place it died, for a painter alone (bodies.ts).
    // PICK (game-plan/ENEMIES-behaviours.md l.629, a death settles or goes down, and no line orders the dead
    // among the living): the dead are laid under every living body, in the order they died.
    // But one: "A BODY DOES NOT CHANGE ITS SIDE OF A SOLID WHEN IT DIES" (BUILD-57, point 9 (e)). A body that
    // died before a standing solid (as low as its anchor or lower, and touching its picture) is laid right
    // after that solid, so over it, and under every living body that is laid after the solid. One that died
    // behind a solid lies under it here, as every living body higher up than its anchor does.
    const layDead = (d: DeadBody): void => {
      const look = bodyLook(d.body).id;
      const it = this.item('enemy', d.id, d.x, d.y, d.radius);
      it.look = look;
      if (this.reduceMotion && /^enemy_la[2-8]_/.test(look)) it.flags |= FLAG.reduceMotion;
      it.form = d.form;
      it.fieldRecruit = d.fieldRecruit;
      it.splitterAge = d.splitterAge;
      it.lastMoveSpeed = d.lastMoveSpeed;
      it.lastMoveHeldTicks = d.lastMoveHeldTicks;
      it.splitSource = d.splitSource;
      if (d.lateFoot) {
        it.lateBrood = true;
        it.lateFoot = d.lateFoot;
      }
      it.facing = d.facing;
      it.speed = 0;
      it.since = d.since;
      it.hitAt = d.hitAt;
      if (showsBossFlinch(it)) it.flinchAt = d.flinchAt;
      it.deadAt = d.at;
      if (d.id === this.unhitchedSled) it.cutLoose = { phase: 'pole', t: 0 };
      it.flags |= this.veteranBit(state, d.form);
      // A body that died inside a Freeze (kit/REQUESTS.md R105; bodies.ts, DeadBody.frozen): its dead item
      // keeps the bit of the hold, so its painter plays the death in ice. On a dead item the bit says the
      // Freeze alone, never a plain stun: a living item's bit says either (Enemy.stunUntil).
      if (d.frozen) it.flags |= FLAG.stunned;
      // A body that died aloft says so (bodies.ts, DEAD_ALOFT: the lead's row of Dec 5, 2026, 6:00 PM MT):
      // its painter lets it fall from its flight, and one with no word died on the ground.
      if (d.air) it.state = DEAD_ALOFT;
      // The last living opening survives removal. Dead state is reserved for 'aloft'.
      if (d.open) it.flags |= FLAG.open;
      // What a body of a fight did as it died (bodies.ts, DeadBody.diedIn: the lead's ct46 and ct47 of Dec 10,
      // 2026; src/contracts/world.ts at the contract builder's 55453da8, l.416 to l.428): the word of state
      // its living item said at its last living tick, in `diedIn`, and with it that item's two ticks and
      // its card, so that its painter goes on from the picture the body showed at the blow. `state`
      // stays 'aloft' or none (above) and `spin` is not laid: a count that runs is not kept.
      // To undo: this block.
      if (d.diedIn !== undefined) {
        it.diedIn = d.diedIn;
        it.stateSince = d.didSince;
        it.until = d.didUntil;
        it.card = d.didCard;
      }
      // Every dead body keeps the `angle` its living item last said (bodies.ts, DeadBody.didAim: the lead's
      // ct48 of Dec 10, 2026, 2:57 AM MT), so that a body turned to its heading falls the way it flew and a
      // fight's body keeps the aim it had at the blow. To undo: this line.
      it.angle = d.didAim;
      // forgePose faces the locked lane even after the rider crosses Hammer's back.
      if (look === 'enemy_la6_twin_forge_wardens' && d.form === 'part' && d.didCard === 'Bo2' && d.diedIn === 'strike')
        it.facing = Math.cos(d.didAim) < 0 ? -1 : 1;
      // And the way it moved on its last step alive (bodies.ts, DeadBody.didWay: the lead's sc192 of Dec 10,
      // 2026, 7:20 PM MT), none where it stood, so that a body that leaned by its way holds that lean through
      // the freeze of its death. `speed` stays 0: the body moves no more. To undo: this line.
      it.moveAngle = d.didWay;
      // A part that died with its boss says how it stood (T51; bodies.ts, partsFell).
      it.stand = d.stand;
      it.picture = this.pictureOf(d.tougher, d.id, fight);
      const flashed = this.flashAt.get(d.id);
      if (flashed !== undefined && flashNow - flashed < this.life.flash && this.flashing !== FLASHING.off) it.flags |= FLAG.flash;
    };
    const deadBodies = this.moments.dead;
    for (let k = 0; k < deadBodies.length; k++) {
      const d = deadBodies[k]!;
      if (now + a >= d.until || !seen(d.x, d.y, d.radius)) continue;
      if (!lookFor('enemy', bodyLook(d.body).id, d.form)) continue;
      const solid = this.solidBehind(d.x, d.y, d.radius, d.air);
      if (solid >= 0) beforeSolid.push({ dead: true, at: k, solid });
      else layDead(d);
    }
    // The bodies that perished at their own live blast (bodies.ts, BlastBody; Departure.blast; O1608): each
    // at the place it left, as itself, in its card's strike and then in its recovery, with the words, the
    // ticks, the card and the aim a living body's item says (EnemyAct), and no `deadAt`: it did not die of a
    // blow, and its painter plays the two states and no death.
    // PICKS (the ruling, "the scene keeps an item at `pos`", names no place in the order and no stand-in):
    //  - laid with the dead, after them, under every living body, and on the dead's side of a standing
    //    solid: the bodies its blast struck are over it. To undo: lay it among the living by its y.
    //  - only where a painter answers for the body, as the dead: the stand-in's body is gone at its blast,
    //    as before. To undo: drop the lookFor.
    const layBlast = (b: BlastBody): void => {
      const it = this.item('enemy', b.id, b.x, b.y, b.radius);
      it.look = bodyLook(b.body).id;
      it.form = b.form;
      it.facing = b.facing;
      it.speed = 0;
      it.since = b.since;
      it.hitAt = b.hitAt;
      const strikes = now < b.strikeUntil;
      it.state = strikes ? BLAST_STRIKE : BLAST_RECOVER;
      it.stateSince = strikes ? b.at : b.strikeUntil;
      it.until = strikes ? b.strikeUntil : b.recoverUntil;
      it.card = b.card;
      it.angle = b.aim;
      it.flags |= this.veteranBit(state, b.form);
      if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
      it.picture = this.pictureOf(b.tougher, b.id, fight);
    };
    const blastBodies = this.moments.blasts;
    for (let k = 0; k < blastBodies.length; k++) {
      const b = blastBodies[k]!;
      if (now + a >= b.recoverUntil || !seen(b.x, b.y, b.radius)) continue;
      if (!lookFor('enemy', bodyLook(b.body).id, b.form)) continue;
      const solid = this.solidBehind(b.x, b.y, b.radius, b.air);
      if (solid >= 0) beforeSolid.push({ dead: false, blast: true, at: k, solid });
      else layBlast(b);
    }
    // The bodies the field's clearing took at a boss's warning (bodies.ts, AshBody; ENEMIES-bosses.md l.67):
    // each at the place it left, as itself and as it stood (no `deadAt`: "They do not use their element
    // deaths"), with the share of the ash's time run (DrawItem.ash): the scene crumples, thins and greys
    // what is laid for it (table.ts, ashBy).
    // PICKS (the row, "the scene keeps the picture of each cleared body 0.4 s, crumpling and fading to
    // grey", names no place in the order and no body without a painter):
    //  - laid with the dead, after them and after the blasts, under every living body, and on the dead's
    //    side of a standing solid: the boss that enters walks over the ash. To undo: lay it by its y;
    //  - a stand-in's body too (the dead of a stand-in are a burst; a cleared body has none): the crowd
    //    of a dev page crumples as a painted one does. To undo: the lookFor of the dead, here.
    //  - no mark of health and no status mark is listed for it: it is in no list of the state.
    const layAsh = (b: AshBody): void => {
      const it = this.item('enemy', b.id, b.x, b.y, b.radius);
      it.splitterAge = b.splitterAge;
      if (b.lateFoot) it.lateBrood = true;
      it.look = bodyLook(b.body).id;
      it.form = b.form;
      it.facing = b.facing;
      it.speed = 0;
      it.since = b.since;
      it.hitAt = b.hitAt;
      it.ash = clamp01((now + a - b.at) / (b.until - b.at));
      it.flags |= this.veteranBit(state, b.form);
      it.picture = this.pictureOf(b.tougher, b.id, fight);
    };
    const ashBodies = this.moments.ashes;
    for (let k = 0; k < ashBodies.length; k++) {
      const b = ashBodies[k]!;
      if (now + a >= b.until || !seen(b.x, b.y, b.radius)) continue;
      const solid = this.solidBehind(b.x, b.y, b.radius, b.air);
      if (solid >= 0) beforeSolid.push({ dead: false, ash: true, at: k, solid });
      else layAsh(b);
    }
    // Lays the standing solid at the place `k` of their order, and after it the dead and the goings before it.
    const layStanding = (k: number): void => {
      const st = standing[k]!;
      st.laid = true;
      const it = this.solidItem(st.so, bounds, barriers);
      // Where it gives way, or a part of it is laid after the knight: its item says so, and this one is the
      // solid in its own place (kinds.ts, DrawItem.gives, givePart).
      if (st.g.gives || st.g.covers) {
        it.gives = st.g;
        it.givePart = 'under';
      }
      for (const b of beforeSolid) {
        if (b.solid !== k) continue;
        if (b.dead) layDead(deadBodies[b.at]!);
        else if (b.blast === true) layBlast(blastBodies[b.at]!);
        else if (b.ash === true) layAsh(ashBodies[b.at]!);
        else layGoing(this.goings[b.at]!);
      }
    };

    // Bodies by their y, the farther first; two at one y in id order. A regular or an elite that winds up
    // or strikes is laid after all that do not, over the pack it stands in.
    // PICK, game-plan/ENEMIES-behaviours.md l.81 ("No ground mark for a regular ... The wind-up is the
    // warning"): the plan orders no body over another; a wind-up hidden behind the body in front of it warns
    // nobody, so the warning is laid on top for as long as it lasts. One key of the sort; easy to undo.
    const bodies = this.bodies;
    bodies.length = 0;
    const winders = this.winders;
    winders.length = 0;
    // A BOSS'S PART INSIDE ITS BOSS'S OWN BODY CIRCLE IS LAID RIGHT BEFORE ITS BOSS (the lead's ruling of Dec 5,
    // 2026, 6:19 PM MT: "a boss's part that stands inside its boss's own body circle is laid right BEFORE its
    // boss, so the boss is drawn over it; outside that circle the order is as it is today"; the fault: the
    // rules stand the Warlord's standard on his own place, src/sim/boss/warlord.ts, plantAt, and two bodies
    // of one height were laid by their ids, the part, made later, over him). Such a part takes its boss's
    // height in the order and the place right before him: one key of the sort, so the order stays whole (a
    // solid, a keg and every other body lie on one side of the pair).
    // PICKS (the ruling says "inside its boss's own body circle" and no more; each is one condition of
    // partsUnder, easy to undo):
    //  - the boss of a part is the body its owner names (Enemy.parent, contract 3A3) and, where it names
    //    none (src/sim/boss/role.ts, addPart, writes none today), the fight's body (BossFight.enemyId);
    //  - inside: the part's own place, in the picture being listed, lies nearer the boss's than his body
    //    radius (Enemy.radius, the circle the rules collide; the hurt circle is not read);
    //  - only where the two lie at one level of the order (over): a boss aloft over a part on the ground, or
    //    a part that winds up, is laid as before.
    const heldParts = this.heldParts;
    heldParts.clear();
    // The Courtier's unseen leap is flagged at lock, but she is still
    // standing in the near arch throughout the tell. Plain leaps stay visible.
    const archer = fight?.stage === 'fight' && fight.own[MARKSMAN_KEY] ? marksmanOwn(fight) : null;
    const inTransit = archer?.unseen && archer.phase === 'strike' && archer.attack === 'fallback';
    let snappedLanding = false;
    for (const e of state.enemies) {
      if (e.gone || sandBelow(e) || (inTransit && e.id === fight?.enemyId)) continue;
      // Project once for this picture. Sorting a dense pack otherwise
      // re-reads the action and interpolates height on every comparison.
      let projected = this.bodyPool[bodies.length];
      if (!projected) {
        projected = { enemy: e, x: 0, y: 0, level: 0 };
        this.bodyPool.push(projected);
      }
      projected.enemy = e;
      projected.x = lerp(e.prev.x, e.pos.x, a);
      projected.y = lerp(e.prev.y, e.pos.y, a);
      projected.level = over(e, now);
      bodies.push(projected);
      if (e.act?.state === 'tell' && e.act.since === now &&
          (e.body === 'enemy_la7_giant_gloam_hound' || this.glamourSteps.get(e.id) === now - 1)) snappedLanding = true;
      if (e.form !== PART_FORM || e.owner !== 'boss') continue;
      const holder = e.parent ?? (fight ? fight.enemyId : undefined);
      const boss = holder === undefined || holder === e.id ? undefined : enemyById(state, holder);
      if (!boss || boss.gone || over(boss, now) !== over(e, now)) continue;
      const dx = lerp(e.prev.x, e.pos.x, a) - lerp(boss.prev.x, boss.pos.x, a);
      const dy = lerp(e.prev.y, e.pos.y, a) - lerp(boss.prev.y, boss.pos.y, a);
      if (dx * dx + dy * dy < boss.radius * boss.radius) heldParts.set(e.id, boss);
    }
    // The solids that stand (R93), among the bodies by their ground anchors (kinds.ts, solidAnchorY): each is
    // laid right before the first body that stands as low as its anchor or lower, so every body higher up
    // lies under it and every other over it; two solids by their anchors, then by their ids.
    // PICKS (kit/02-SUBJECT.md l.82 orders what stands by its anchor and says no more):
    //  - at one height with a body the solid lies under it: a tie hides nothing of a body;
    //  - a solid lies under every body that winds up or strikes, wherever the body stands: such a body is laid
    //    over the pack so that its warning is seen (the PICK above), and a warning behind a pillar warns nobody;
    //  - the dead and the elites going off stay where they lay, under every living body and so under every
    //    standing solid, and the knight, the health marks and all that is laid after them stay over it: R93
    //    names the bodies' order, and each of those has an order of its own that it does not name.
    //
    // BUILD-57, point 9 (c): a solid the knight is behind is not laid here; it is laid right after him.
    let stood = 0;
    // THE GREAT BARREL ON ITS SPOT (kegs.ts; the lead's row of Dec 5, 2026, 4:11 PM MT: "from the tick the
    // Badger lets the barrel go until the strike ONE item of the kind burst, look great_barrel (t the share
    // of the tell spent), IN THE BODIES DEPTH ORDER BY ITS FOOT"): the told ring of each, from the tick its
    // wind-up ends, laid as a standing solid is by its anchor, its foot the ring's middle; after the solids
    // of the same place in the order. Only where a painter of the look answers.
    // The kegs the Powder Ring sets on the ground stand the same way, each on its ring's middle (kegs.ts).
    const barrels = this.barrels;
    barrels.length = 0;
    for (const h of state.hazards) {
      if (h.phase !== 'tell' || h.shape.kind !== 'circle') continue;
      const look = standingKegOf(h);
      if (look === null || lookFor(KEG_KIND, look, '') === null) continue;
      if (now < kegStandsFrom(look, h.tellAt ?? this.hazardSeen.get(h.id) ?? now)) continue;
      if (seen(h.shape.x, h.shape.y, h.shape.r)) barrels.push(h);
    }
    if (barrels.length > 1) barrels.sort((p, q) => (p.shape as { y: number }).y - (q.shape as { y: number }).y || p.id - q.id);
    // THE ROLLING KEG (kegs.ts, rollOf): at its front point on the lane, between the front of the tick before
    // and this tick's, on the ground among the bodies by that point. Only where a painter of the look answers.
    // And the censer hauled back (kegs.ts, THE CENSER HAULED BACK): the same item; told, it lies at the lane's far end.
    const bowl = chainSnagOf(state.boss, now);
    let snagWindow: number | undefined;
    const rolls = this.rollsNow;
    let rollsCount = 0;
    const putRoll = (id: number, x: number, y: number, half: number, heading: number, flown: number, from: number, until: number): void => {
      let at = rolls[rollsCount];
      if (!at) {
        at = { id: 0, x: 0, y: 0, half: 0, heading: 0, flown: 0, from: 0, until: 0 };
        rolls.push(at);
      }
      at.id = id; at.x = x; at.y = y; at.half = half; at.heading = heading; at.flown = flown; at.from = from; at.until = until;
      rollsCount++;
      // The highest first: the few of a picture, put in their place as they come.
      for (let k = rollsCount - 1; k > 0 && (rolls[k - 1]!.y > rolls[k]!.y || (rolls[k - 1]!.y === rolls[k]!.y && rolls[k - 1]!.id > rolls[k]!.id)); k--) {
        const up = rolls[k - 1]!;
        rolls[k - 1] = rolls[k]!;
        rolls[k] = up;
      }
    };
    if (lookFor(KEG_KIND, KEG_ROLL, '') !== null) {
      if (returning && seen(returning.x, returning.y, returning.half)) {
        const { id, x, y, half, heading, flown, from, until } = returning;
        putRoll(id, x, y, half, heading, flown, from, until);
      }
      for (const h of state.hazards) {
        const roll = rollOf(h);
        if (roll === null) continue;
        // Hammer sets the billet down at the locked lane root before
        // swinging. The hazard owner is Cannon, not the launch point.
        const ingot = h.phase === 'tell' && state.boss?.own['bombardier.la6'] &&
          bombardierOwn(state.boss).roll.id === h.id;
        if (!(roll.rolls || roll.lies || ingot)) continue;
        if (roll.lies && bowl && h.ownerId === state.boss?.enemyId && h.mark && now < h.liveAt) {
          const from = h.mark.from;
          snagWindow = clamp01((now + a - from) / Math.max(1, h.liveAt - from));
        }
        const kept = this.kegRolls.get(h.id);
        const flown = kept && kept.tick === now ? kept.before + (roll.flown - kept.before) * a : roll.flown;
        const x = roll.x0 + roll.ux * flown;
        const y = roll.y0 + roll.uy * flown;
        if (!seen(x, y, roll.half)) continue;
        putRoll(h.id, x, y, roll.half, roll.heading, flown, h.liveAt, h.endAt);
      }
      // The live fuse is authoritative, including a first picture on the
      // impact tick. Keep the old roll's identity only when we saw it.
      const last = this.censerRolled;
      const impact = censerImpactOf(state.boss, now);
      if (impact && state.boss && enemyById(state, state.boss.enemyId)?.gone === false && seen(impact.x, impact.y, impact.half)) {
        const id = last.tick === now - 1 && last.owner === state.boss.enemyId ? last.id : impact.id;
        putRoll(id, impact.x, impact.y, impact.half, impact.heading, 0, now, now);
      }
    }
    // THE FIGURES OF A ROW (row-figures.ts; Hazard.figures; the lead's ruling of Dec 6, 2026, 3:19 PM MT:
    // "the guards of the land from bodies the pack holds, each in its own walk, washed pale and see-through,
    // no rim, no bar"): each a body's item of its look, among the bodies by its foot as a keg on its spot
    // is; after the kegs of the same place in the order. Only where a painter answers the regular look.
    const figures = this.rowFigures;
    let figuresCount = 0;
    let shieldwallAt: number | undefined;
    let keepMarchAt: number | undefined;
    const putFigure = (x: number, y: number, r: number, look: string, facing: 1 | -1, form: EnemyForm): void => {
      let at = figures[figuresCount];
      if (!at) {
        at = { x: 0, y: 0, r: 0, look: '', facing: 1, form: FIGURE_FORM };
        figures.push(at);
      }
      at.x = x; at.y = y; at.r = r; at.look = look; at.facing = facing; at.form = form;
      figuresCount++;
      // The highest first, a figure after those of its own height listed before it: put in its place as it comes.
      for (let k = figuresCount - 1; k > 0 && figures[k - 1]!.y > figures[k]!.y; k--) {
        const up = figures[k - 1]!;
        figures[k - 1] = figures[k]!;
        figures[k] = up;
      }
    };
    for (const h of state.hazards) {
      const row = rowFiguresOf(h);
      if (row.length === 0) continue;
      if (this.landCode === 'LA1' && h.card === 'W4') keepMarchAt = h.liveAt;
      if ((this.landCode === 'LA5' || this.landCode === 'LA6') && h.card === 'W4' && h.phase === 'live') shieldwallAt = h.liveAt;
      const facing = figureFacing(h);
      for (const f of row) {
        const look = figureLook(f.body);
        if (look === null) continue;
        const r = figureRadius(f.body);
        if (!seen(f.x, f.y, r)) continue;
        putFigure(f.x, f.y, r, look, facing, FIGURE_FORM);
      }
    }
    // THE FALSE FIGURES OF A LORD (row-figures.ts, lordFiguresOf; BossFight.figures, B14; row O760): each a
    // body's item as a row's figure is, in the form and the size of the fight's own body, facing as it says.
    const falseFigures = lordFiguresOf(state.boss);
    if (falseFigures.length > 0) {
      const lord = enemyById(state, state.boss!.enemyId);
      if (lord) {
        for (const f of falseFigures) {
          const look = figureLook(f.body, lord.form);
          if (look === null || !seen(f.x, f.y, lord.radius)) continue;
          putFigure(f.x, f.y, lord.radius, look, f.facing, lord.form);
        }
      }
    }
    // With one standing layer, an unseen body only advances the same depth
    // cursor as the next visible body or spark. Multiple layers can interleave
    // at those stops; keep them all, and keep alternate anchors and copies.
    const visiblePack = !snappedLanding && !copies?.size && !heldParts.size &&
      !barrels.length && !rollsCount && !figuresCount;
    if (visiblePack) {
      let kept = 0;
      for (const b of bodies) {
        if (seen(b.x, b.y, b.enemy.radius)) bodies[kept++] = b;
      }
      bodies.length = kept;
    }
    if (heldParts.size === 0) bodies.sort((p, q) => p.level - q.level || p.y - q.y || p.enemy.id - q.enemy.id);
    else {
      // The same three keys, a held part's two last being its boss's: his height, and his id before his own.
      const heightOf = (e: Enemy): number => {
        const by = heldParts.get(e.id) ?? e;
        return lerp(by.prev.y, by.pos.y, a);
      };
      bodies.sort(({enemy: p}, {enemy: q}) => {
        const bp = heldParts.get(p.id);
        const bq = heldParts.get(q.id);
        return over(p, now) - over(q, now) || heightOf(p) - heightOf(q) || (bp ?? p).id - (bq ?? q).id || (bp ? 0 : 1) - (bq ? 0 : 1) || p.id - q.id;
      });
    }
    let figuresLaid = 0;
    const strength = figuresCount > 0 ? figureStrength() : 0;
    const layFigure = (f: { x: number; y: number; r: number; look: string; facing: 1 | -1; form: EnemyForm }): void => {
      const it = this.item('enemy', FIGURE_ID, f.x, f.y, f.r);
      it.look = f.look;
      it.form = f.form;
      it.facing = f.facing;
      it.pale = strength;
      if (keepMarchAt !== undefined && f.form === FIGURE_FORM) it.liveAt = keepMarchAt;
      if (shieldwallAt !== undefined &&
          (f.look === 'enemy_la5_icebound_huskarl' || f.look === 'enemy_la6_obsidian_knight')) {
        it.stateSince = shieldwallAt;
        if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
      }
      const card = state.boss?.own['card'];
      if (this.reduceMotion && (card === 'G8' || card === 'G2' || card === 'G5' || card === 'G6')) it.flags |= FLAG.reduceMotion;
    };
    let rollsLaid = 0;
    const layRoll = (r: { id: number; x: number; y: number; half: number; heading: number; flown: number; from: number; until: number }): void => {
      const it = this.item(KEG_KIND, r.id, r.x, r.y, r.half);
      it.look = KEG_ROLL;
      if (bowl) Object.assign(it, bowl);
      it.angle = r.heading;
      it.flown = r.flown;
      it.t = r.until > r.from ? clamp01((now + a - r.from) / (r.until - r.from)) : 0;
      it.stateSince = r.from;
      it.until = r.until;
      if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
    };
    let barrelsLaid = 0;
    const layBarrel = (h: Hazard): void => {
      const look = standingKegOf(h);
      if (h.shape.kind !== 'circle' || look === null) return;
      const began = h.tellAt ?? this.hazardSeen.get(h.id) ?? now;
      const it = this.item(KEG_KIND, h.id, h.shape.x, h.shape.y, h.shape.r);
      it.look = look;
      it.t = h.liveAt > began ? clamp01((now + a - began) / (h.liveAt - began)) : 0;
      it.stateSince = began;
      it.until = h.liveAt;
      if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
    };
    const layUpTo = (windsUp: boolean, y: number): void => {
      while (stood < standing.length && (windsUp || standing[stood]!.anchor <= y)) {
        layStanding(stood);
        stood++;
      }
      while (barrelsLaid < barrels.length && (windsUp || (barrels[barrelsLaid]!.shape as { y: number }).y <= y)) layBarrel(barrels[barrelsLaid++]!);
      while (rollsLaid < rollsCount && (windsUp || rolls[rollsLaid]!.y <= y)) layRoll(rolls[rollsLaid++]!);
      while (figuresLaid < figuresCount && (windsUp || figures[figuresLaid]!.y <= y)) layFigure(figures[figuresLaid++]!);
    };
    // THE SPARK AND THE DEATH BURST OF A FOE, WITH THE BODY THEY ARE OF (the lead's fx57, row (b), of Dec 10,
    // 2026, 7:06 AM MT, as the effects' painter gives it at 7:07 AM MT: "the spark and the death burst of a
    // foe take the place in the order of the body they are of, by its place on the ground"; MEASURED by the
    // painter on the Thunder Bell's ride: a foe struck up the screen from the knight lay under him and its
    // spark and burst over him). The plan and the kit hold no line on the order of a spark or a burst;
    // kit/REQUESTS.md R90 has "the burst at a death is the dying body's own look, drawn with the body".
    // Each is laid as a body standing at its place would be (kit/02-SUBJECT.md l.82): right before the
    // first body that lies over that place, with the solids, barrels, rolls and figures of the order up to
    // it laid first. So it lies over every body and solid higher up the screen and under every one lower
    // down, under the bodies aloft and those that wind up, and under all that is laid after the bodies:
    // the lines of the danger marks, the health marks, the status rows, the shapes under the knight, the
    // rings of a take, the knight. Before the order it lay over all of those.
    // PICKS (the order says "the place of the body" and no more):
    //  - a spark never lies under the body it struck: while that body lives its place is the body's where
    //    the body has gone lower or lies at a higher level (aloft, winding up; a held part at its boss's
    //    height), else the place of the hit. A spark whose body is gone, and a burst: the place of the event.
    //  - at one height with a body the mark lies over it; two marks by their heights, then as they began.
    //  - a line's splash (isSplash), the Rot's paint, a keg's blast and the Great Barrel's burst are no
    //    death burst of a foe and stay where they were.
    // To undo: sparksLie (kinds.ts, SPARKS_LIE.onTop).
    const ofBody = this.ofBody;
    ofBody.length = 0;
    if (this.sparksLie === SPARKS_LIE.withBody) {
      for (const fx of this.effects) {
        if (!isOfBody(fx)) continue;
        const rec = this.ofBodyPool[ofBody.length] ?? (this.ofBodyPool[ofBody.length] = { fx, level: 0, y: 0 });
        const body = fx.owner >= 0 ? enemyById(state, fx.owner) : undefined;
        rec.fx = fx;
        rec.level = 0;
        rec.y = fx.y;
        if (body && !body.gone) {
          const by = heldParts.get(body.id) ?? body;
          rec.level = over(body, now);
          rec.y = Math.max(fx.y, lerp(by.prev.y, by.pos.y, a));
        }
        ofBody.push(rec);
      }
      if (ofBody.length > 1) ofBody.sort((p, q) => p.level - q.level || p.y - q.y || p.fx.id - q.fx.id);
    }
    let ofLaid = 0;
    const layOf = (m: OfBody): void => {
      layUpTo(m.level !== 0, m.y);
      this.effect(m.fx, flashNow, a, rx, ry);
    };
    // Against the Mire bridge's upper wall, the Destrier hides the
    // Bog Drowned's raised hook and the rider flash hides its release.
    const mireRail = this.landCode === 'LA3' && bounds?.x0 === null && bounds.y0 !== null &&
      ry - bounds.y0 <= this.riderR * 2 && state.meta.start.loadout.mount === 'mount_destrier';
    const mireHook = (b: DrawItem, dy: number) => mireRail && b.look === 'enemy_la3_bog_drowned' &&
      b.form === 'regular' && dy < 0 && Math.hypot(b.x - rx, b.y - ry) <= this.riderR * 3;
    let rearContact: DrawItem | undefined;
    for (const projected of bodies) {
      const e = projected.enemy;
      // When the outline disappears, the regular's body is the only
      // warning. Plant it at the real stop even if the step was cut short.
      const landed = e.act?.state === 'tell' && e.act.since === now &&
        (e.body === 'enemy_la7_giant_gloam_hound' || this.glamourSteps.get(e.id) === now - 1);
      const x = landed ? e.pos.x : projected.x;
      const y = landed ? e.pos.y : projected.y;
      // Before a body aloft or one that winds up, every solid left: those are the last of the order. A part
      // laid by its boss (heldParts) stands in the order at his height, so nothing comes between the two.
      const holder = heldParts.get(e.id);
      const level = projected.level;
      const height = holder ? lerp(holder.prev.y, holder.pos.y, a) : y;
      // The sparks and the bursts this body lies over (ofBody, above).
      while (ofLaid < ofBody.length && (ofBody[ofLaid]!.level < level || (ofBody[ofLaid]!.level === level && ofBody[ofLaid]!.y < height))) layOf(ofBody[ofLaid++]!);
      layUpTo(level !== 0, height);
      const copy = copies?.get(e.id);
      if (!visiblePack && !seen(x, y, e.radius) && !(copy && seen(copy.x, copy.y, e.radius))) continue;
      // His status marks that lie on the ground under him (kinds.ts, STATUS_UNDER; the lead's order of Dec 5,
      // 2026, 9:03 AM MT, (1)): listed right BEFORE him, as many as the facts he carries of them; each is
      // filled below, when his flags and his facing are known.
      const underFrom = this.out.length;
      for (const m of UNDER_MARKS) if (carries(e, m.flag, now)) this.item('status', e.id, x, y, e.radius).look = m.look;
      const underTo = this.out.length;
      const it = this.item('enemy', e.id, x, y, e.radius);
      it.look = bodyLook(e.body).id;
      // Keep his feet behind the mount even when he hits twice under the cape.
      if (e.id === this.riderContactId && now < rider.contactUntil && e.contact &&
          e.form === 'regular' && it.look === 'enemy_la1_boar_raider' && rider.hp > 0 &&
          (rx - x) * rider.facing > e.radius && y <= ry) {
        rearContact = it;
      }
      it.glamour = copy;
      it.rallyRise = rallyRise(e, now);
      // The tell retires at release. A prop can slide a runner sideways for
      // the rest of the crossing. On resume without the tell, show live feet.
      if (state.meta.level.land === 1 && e.form === 'event' && e.ai['lane'] === 1 &&
          e.contact && !e.gone && e.body !== 'enemy_la1_carrion_crow_swarm') {
        const lane = this.keepLane?.at === e.spawnTick ? this.keepLane.box : undefined;
        if (!lane || Math.abs((y - lane.y) * lane.hx - (x - lane.x) * lane.hy) >
            (lane.w - e.radius) * Math.hypot(lane.hx, lane.hy))
          it.rushFront = Math.atan2(e.vel.y, e.vel.x);
      }
      // The cast can end empty. Only a surviving snapshot link keeps the cage lit.
      if (e.body === 'enemy_la6_banner_of_ruin' && e.targetable &&
          state.enemies.some(o => !o.gone && o.rallyUntil !== undefined && o.rallyUntil > now && o.ai['rallyBy'] === e.id))
        it.litStandard = true;
      // Burrowers stay vulnerable until the underground wake. The
      // simulation also owns the shifted deadline after a hold or Double Break.
      if (e.targetable && !e.gone && ((e.form === 'regular' && e.body === 'enemy_la4_dune_wyrmling') ||
          ((e.form === 'regular' || e.form === 'elite') &&
            (e.body === 'enemy_la2_root_creeper' || e.body === 'enemy_la5_ice_burrower')) ||
          (!e.act && e.body === 'enemy_la3_mud_lurker')))
        it.digProgress = digProgress(e, now + (now < e.stunUntil ? 0 : a));
      if (e.form === 'event' || e.form === 'helper') it.fieldRecruit = this.moments.fieldRecruitOf(e.id);
      it.splitterAge = splitterAge(e, now + a);
      if (it.splitterAge !== undefined) {
        it.lateFoot = this.moments.lateFootOf(e.id);
        if (it.lateFoot) it.lateBrood = true;
      }
      if (e.ai['summon']) it.raiseRise = riseFromRaise(e, now + (now < e.stunUntil ? 0 : a));
      // Field cuts use the motion option during a stride and attack, not only while held.
      if (this.reduceMotion && /^enemy_la[2-8]_/.test(it.look)) it.flags |= FLAG.reduceMotion;
      it.form = e.form;
      if (e.form === 'helper' && fight && it.look === 'enemy_la2_dire_wolf' && !this.reduceMotion)
        it.huntEntry = thaneEntry(fight, e, now + a);
      if (e.form === 'helper' && fight?.own['kind'] === 'lord') {
        const call = fight.own;
        const until = call['until'];
        if (call['step'] === 'strike' && (call['card'] === 'W4' || call['card'] === 'G4') &&
            e.spawnTick === call['from'] && typeof until === 'number') {
          it.huntEntry = (now + a - e.spawnTick) / Math.max(1, until - e.spawnTick);
          if ((call['card'] === 'W4' && it.look === 'enemy_la2_dire_wolf') ||
              (call['card'] === 'G4' && it.look === 'enemy_la7_gloam_hound')) it.huntStride = true;
        }
      }
      // HOW A PART STANDS (T51; src/sim/contract/types.ts, Enemy.stand; the lead's order of Dec 6, 2026, 12:48
      // AM MT, "hand the word on to the painter"): the rules' own word on a part's item, and on no other
      // body's (the contract: "absent on every body that is no part").
      if (e.form === PART_FORM) it.stand = e.stand;
      // A body faces the way its owner tells (Enemy.facing, src/sim/contract/types.ts l.541 to l.545).
      // PICK (the same lines, "Absent = not told: a reader takes the way it moves"; no line says what a body
      // that stands and is not told faces): not told, it faces the way it moves; one that stands faces the rider.
      // It turns by bodies.ts (a dead zone and a hold, counted in ticks); a state the scene was not ticked
      // with is looked at as it stands.
      const side = this.moments.facingOf(e.id, now);
      it.facing = side !== 0 ? side : facingAtFirst(e, rx, x);
      it.speed = Math.hypot(e.vel.x, e.vel.y);
      // The way it moves in this step, from the velocity `facing` is reckoned from (bodies.ts, `moves`); none
      // while it stands (DrawItem.moveAngle; O2633).
      it.moveAngle = e.vel.x !== 0 || e.vel.y !== 0 ? Math.atan2(e.vel.y, e.vel.x) : undefined;
      it.since = e.onScreenTick >= 0 ? e.onScreenTick : undefined;
      // V6 and W4 paint their helpers on the marks at birth, before visibility
      // is sampled. Don't replay the last arrival step as the call ends.
      if (e.form === 'helper' && (e.body === 'enemy_la2_dire_wolf' || e.body === 'enemy_la1_battering_rammer') &&
          fight?.own['kind'] === 'lord')
        it.since = e.spawnTick;
      // Kennel Call births are already painted on their circles one step before
      // the first visibility check. Start the arrival there, without an idle flash.
      if (e.body === 'enemy_la1_gargoyle_hound' && e.form === 'regular' && e.ai['summon'] !== undefined &&
          (now === e.spawnTick || e.onScreenTick === e.spawnTick + 1)) it.since = e.spawnTick;
      // THE TICKS IT HAS STOOD HELD SINCE THAT `since` (kinds.ts, DrawItem.heldTicks; row O3617; the lead's
      // ruling pr293): the scene's count, absent where it is 0 (a body with no `since` is not counted).
      const stood = this.moments.heldTicksOf(e.id);
      it.heldTicks = stood > 0 ? stood : undefined;
      it.hitAt = this.moments.hitAtOf(e.id);
      if (showsBossFlinch(it)) it.flinchAt = this.moments.flinchAtOf(e.id);
      if (hasBar(e)) {
        it.value = e.maxHp > 0 ? clamp01(e.hp / e.maxHp) : 0;
        this.barBodies.set(e.id, it);
      }
      const flashed = this.flashAt.get(e.id);
      if (flashed !== undefined && flashNow - flashed < this.life.flash && this.flashing !== FLASHING.off) it.flags |= FLAG.flash;
      // THE TWO TICKS OF A HOLD (kinds.ts, DrawItem.heldSince, heldUntil; kit/REQUESTS.md R212: "a held living
      // body's item says `heldSince` and `heldUntil` (the scene's heldSinceOf, Enemy.stunUntil) and wears the
      // bit reduceMotion while the option is on"): with the bit `stunned`, both or neither. The first tick is
      // the scene's memory of this hold, and this picture's tick where the scene was not ticked with the state.
      if (carries(e, FLAG.stunned, now)) {
        it.flags |= FLAG.stunned;
        it.heldSince = this.moments.heldSinceOf(e.id) ?? now;
        it.heldUntil = e.stunUntil;
        if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
      }
      if (carries(e, FLAG.slowed, now)) it.flags |= FLAG.slowed;
      if (!e.targetable) it.flags |= FLAG.untargetable;
      if (e.carriesGold) it.flags |= FLAG.carriesGold;
      if (fight && fight.open && fight.enemyId === e.id) it.flags |= FLAG.open;
      // THE SECOND BODIES OF A FIGHT THAT STAND OPEN (row O954; the lead's order sc43 of Dec 9, 2026, 12:29 PM MT;
      // src/sim/contract/types.ts l.2156 to l.2165, BossFight.openIds: "The scene flags each body in it as it
      // flags `enemyId` while `open` is true"; "a body may stand in it while `open` is false"): the same bit on
      // each body the list names, whatever `open` says. The key is absent where none stands open.
      // bodies.ts retains the Forge Hammer's own bit when the pair falls.
      if (fight && fight.openIds !== undefined && fight.openIds.includes(e.id)) it.flags |= FLAG.open;
      it.flags |= this.veteranBit(state, e.form);
      it.picture = this.pictureOf(e.tougher === true, e.id, fight);
      // WHERE A BOSS'S BODY IS (the lead's row of Dec 5, 2026, 6:57 PM MT, on the bodies' builder's ask: "a
      // boss's item says where its body is (the body's own word: air, out, or nothing for the ground) and
      // the step that word began"): the owner's word as it stands, and the scene's memory of its first tick.
      // PICKS (the row names "a boss's item" and three words): a body of the form `boss` alone (a giant, a
      // part and a helper say neither: one condition to widen); the word 'under' is handed on as the owner
      // wrote it; the step is given for the ground too (the tick he came down, or the first the scene saw
      // him), so that a landing has its own first tick.
      if (e.form === BOSS_FORM) {
        if (e.body === HAUL_BOSS) {
          it.censerOut = !!bowl;
          it.snagWindow = snagWindow;
          if (!returning && remnant?.id === e.id) it.snagRoot = { x: remnant.x2, y: remnant.y2 };
          if (bowl) { it.x2 = bowl.x2; it.y2 = bowl.y2; }
        }
        if (fight?.enemyId === e.id && fight.own[KEEP_THE_HEAD_KEY]) it.seraphHeadOut = !!released || seraphHeadOut(fight);
        it.pose = poseWord(e.pose);
        it.poseSince = this.moments.poseSinceOf(e.id, it.pose);
      } else if (e.form === 'regular' && e.body === 'enemy_la8_winged_sentinel' &&
                 e.act?.card === 'Dive, Flier' && e.pose === 'air') {
        // The Sentinel's dive pays back the airborne lift as the spear
        // descends. Without it the point is planted throughout the warning.
        it.pose = 'air';
      }
      // THE TICKS ITS CRANK STILL SPINS (src/contracts/world.ts, WorldItem.spin; the lead's row of Dec 7, 2026,
      // 6:56 AM MT): on the fight's own body, the rules' count on every tick the rules say the crank spins
      // (crank-wind.ts: the one reading of the bag, by name). A body listed here lives: a dead one is listed
      // by its own row and says none.
      // PICK (the contract's "a living body of a fight that keeps the Crank Wind"; the card's l.65 has one
      // crank, the Quarrelmaster's): the fight's own body alone (`enemyId`), no part and no helper of it. To
      // undo: the condition.
      if (fight && fight.enemyId === e.id) it.spin = crankSpinOf(fight);
      // Use the lane the fight actually committed, including after a resume.
      if (fight && fight.enemyId === e.id && typeof fight.own.run === 'number' && (
        (e.form === 'giant' && (it.look === 'enemy_la2_giant_dire_wolf' || it.look === 'enemy_la3_giant_marsh_leech') &&
          fight.pose === 'strike' && fight.own.attack === 'pounce') ||
        (e.form === 'boss' && (it.look === 'enemy_la2_hollow_sentinel' || it.look === 'enemy_la3_drowned_colossus' || it.look === 'enemy_la7_briar_boggart') &&
          (fight.pose === 'tell' || fight.pose === 'strike') && fight.own.attack === 'twin')
      )) {
        it.run = fight.own.run;
      }
      // What it does now (kit/REQUESTS.md R7, R19): the fight's pose for a body of the fight, else its own act.
      const act = e.act;
      // The planted staff has no act of its own. Follow its holder's current
      // Bell-Arc (including a separately warned echo), never a guessed timer.
      if (e.form === PART_FORM && e.body === 'enemy_la8_chime_caller' && e.parent !== undefined) {
        const holder = enemyById(state, e.parent);
        const pulse = holder?.act;
        if (holder && !holder.gone && pulse?.card === 'Resonant Chime-Staff, Chime Caller' &&
            (pulse.state === 'tell' || pulse.state === 'strike')) {
          it.flags |= this.veteranBit(state, holder.form);
          it.card = pulse.card;
          it.state = pulse.state;
          it.stateSince = pulse.since;
          it.until = pulse.until;
          it.x2 = holder.pos.x;
          it.y2 = holder.pos.y;
          it.value = e.maxHp > 0 ? clamp01(e.hp / e.maxHp) : 0;
          // Keep the same clearance above the mount for the fracture bar
          // and the sounding bells that replace it, not a new pulse origin.
          it.size2 = chimeLift(x, y, rx, ry);
        }
      }
      if (act) {
        it.state = act.state;
        it.stateSince = act.since;
        // A held Lancer delays its own release, not its partner's. Keep the
        // painted tuck, thrust and skid on the same active clock as its lane.
        if (e.body === 'enemy_la8_dawn_lancer' && act.card === RAM_TELL) {
          if (act.state === 'tell') it.stateSince = act.until - RAM_TICKS;
          if (act.state === 'strike') it.stateSince = act.until - (e.tougher ? LANCER_TOUGH_TRAVEL : LANCER_TRAVEL);
          if (act.state === 'recover') it.stateSince = act.until - LANCER_BRAKE;
        }
        // A hold shifts release, not since. Keep the Wisp's eyes and wind on active tell time.
        const wispTell = e.form === 'regular' && it.look === 'enemy_la7_will_o_wisp' &&
          act.card === WISP_BOLT && act.state === 'tell';
        if (wispTell) it.stateSince = act.until - WISP_TICKS;
        const cleaveTell = !this.veterans && e.form === 'namedElite' && e.body === 'enemy_la1_ironclad_captain' &&
          act.card === CAPTAIN_CLEAVE && act.state === 'tell';
        if (cleaveTell) it.stateSince = act.until - CLEAVE_TICKS;
        it.until = act.until;
        it.card = act.card;
        if (act.card === 'Judgement Halberd-Cross, Judicator of the Gate' &&
            (e.ai['elite'] as { act?: number } | undefined)?.act === 1) it.starTurn = true;
        if (it.look === 'enemy_la3_toadback_smuggler') it.liveAt = smugglerImpact(state);
        if (act.card === 'Solar Standard, Sun-Priestess' && act.state === 'recover') {
          const zone = state.hazards.find(h => h.ownerId === e.id && h.phase === 'live' &&
            h.mark?.kind === 'aura.sun' && h.own['form'] === 'zone' && now < h.endAt);
          if (zone) it.liveAt = zone.liveAt;
        }
        if (act.card === 'Tri-Orb Barrage, Brimstone Warlock') {
          const slot = (e.ai['elite'] as { act?: number } | undefined)?.act;
          if (slot === 0 || slot === 1 || slot === 2) it.orbIndex = slot;
        }
        if (e.form === 'regular' && act.state === 'strike' &&
            (it.look === 'enemy_la2_dire_wolf' || it.look === 'enemy_la3_marsh_leech' ||
             it.look === 'enemy_la4_jackal_raider' || it.look === 'enemy_la6_hellhound' ||
             it.look === 'enemy_la7_gloam_hound' || it.look === 'enemy_la8_brazen_eye_wheel')) {
          // Regular Cut-ins have no lane mark. Trail only the ground already swept.
          const cut = state.hazards.find(h => h.owner === 'enemies' && h.ownerId === e.id &&
            h.card === act.card && h.phase === 'live' && !seenSpent(h));
          if (cut?.shape.kind === 'box') it.liveBox = cut.shape;
        }
        if ((e.form === 'regular' || e.form === 'elite') && act.state === 'strike' && it.look === 'enemy_la3_venom_toad') {
          // The centre glob owns the fan's group id. Never move the jet onto a side ray after it stops.
          const glob = state.hazards.find(h => h.ownerId === e.id && h.phase === 'live' && isShot(h) &&
            (e.form === 'regular' || h.id === h.own['group']));
          const p = glob?.shape;
          if (p?.kind === 'capsule' && glob?.flown !== undefined) {
            it.spit = { x: lerp(p.x0, p.x1, a), y: lerp(p.y0, p.y1, a),
              flown: glob.flown + a * Math.hypot(p.x1 - p.x0, p.y1 - p.y0) };
          }
        }
        if (it.look === 'enemy_la3_fen_hydra_spawn' && act.card === 'M1' && act.state === 'tell' &&
            fight?.enemyId === e.id && fight.own[ACID_BACKWASH_KEY] && archer?.attack === 'fan')
          it.hydraAcid = acidOwn(fight).reserved && archer.neutral.some(s => s.kind === 'circle');
        if (it.look === 'enemy_la3_fen_hydra_spawn' && act.card === 'M2' && archer &&
            (act.state === 'tell' || act.state === 'strike')) {
          const lines: NonNullable<DrawItem['hydraPursuit']>[number][] = [];
          for (const shot of archer.shots) {
            if (shot.attack !== 'burst') continue;
            const mark = state.hazards.find(h => h.id === shot.id && h.ownerId === e.id);
            if (mark?.tellAt === undefined) continue;
            lines.push({ neck: shot.nth, angle: Math.atan2(shot.y1 - shot.y0, shot.x1 - shot.x0),
              tellAt: mark.tellAt, liveAt: shot.liveAt });
          }
          it.hydraPursuit = lines;
        }
        // Keep the locked ray number even if a neighbouring glob has already hit.
        if (it.look === 'enemy_la3_fen_hydra_spawn' && (act.card === 'M1' || act.card === 'M2' || act.card === 'M4') && act.state === 'strike' && archer) {
          const volley = act.card === 'M2' ? 'burst' : act.card === 'M4' ? 'wall' : 'fan';
          const fan: NonNullable<DrawItem['hydraFan']>[number][] = [];
          for (const shot of archer.shots) {
            if (shot.attack !== volley || now < shot.liveAt || now >= shot.liveAt + 3) continue;
            const glob = state.hazards.find(h => h.id === shot.id && h.ownerId === e.id && isShot(h) && !seenSpent(h));
            const p = glob?.shape;
            if (p?.kind !== 'capsule' || glob?.flown === undefined) continue;
            // Wall slots run toward the chosen gap side. Order them like
            // the fan before mirroring the painted jaws for facing.
            const ray = volley === 'wall' && archer.gap.side < 0 ? 9 - shot.nth : shot.nth;
            fan.push({
              ray, x: lerp(p.x0, p.x1, a), y: lerp(p.y0, p.y1, a),
              flown: glob.flown + a * Math.hypot(p.x1 - p.x0, p.y1 - p.y0),
            });
          }
          if (fan.length) it.hydraFan = fan;
        }
        // Only a break clears the Bell-Arc id during recovery. A freeze
        // can stretch an intact recall past the usual shatter duration.
        if (act.card === 'Resonant Chime-Staff, Chime Caller' && act.state === 'recover') {
          if (e.ai['hz'] === -1) it.chimeBroken = true;
          else {
            // The part is gone. Use the original lock, not the pushed body or a new rider bearing.
            const lock = (e.ai['elite'] as { lock?: { ox: number; oy: number } } | undefined)?.lock;
            if (lock) {
              const reach = eliteNumber(act.card, 'plant_L');
              it.chimeRecall = { x: lock.ox + act.dir.x*reach, y: lock.oy + act.dir.y*reach };
            }
          }
        }
        // The aim of its act, in `angle` (asked by the giants' painter on Dec 5, 2026, 4:14 AM MT, on the
        // lead's word to it of 4:02 AM MT, "the scene hands a boss's aim": the Quarrelmaster's crossbow is a
        // layer its painter turns at his shoulder). The rules' own way, Enemy.act.dir, and nothing of a
        // fight's bag: for a boss of a role the fight's frame writes it on every tick from its bag's aim
        // (src/sim/boss/index.ts, `body.act`), so it stands at rest as in a tell.
        // PICK (src/contracts/world.ts l.109 to l.115 give an enemy's item no meaning of `angle`, and no line
        // of the plan names a field for an aim): radians as atan2(y, x) on the state's ground, 0 to the right
        // and a quarter turn down the screen, as every other item's `angle`; not mirrored by `facing`; a way
        // of no length, and a body with no act, say 0 as before. The line of the contract is the lead's to lay.
        if (act.dir.x !== 0 || act.dir.y !== 0) it.angle = Math.atan2(act.dir.y, act.dir.x);
        // The wind-up a stand-in shows by code (kinds.ts, windShare): a regular's and an elite's own act.
        if (WIND_UP_FORMS.includes(e.form)) {
          const ram = act.card === RAM_TELL && act.state === 'tell';
          const hound = act.card === HOUND_PAIR && act.state === 'tell' && e.body === 'enemy_la1_gargoyle_hound';
          const start = hound ? act.until - HOUND_CUT_TICKS : ram ? act.until - RAM_TICKS : it.stateSince;
          it.wind = windShare(act.state, start, act.until,
            (hound || ram || wispTell || cleaveTell) && it.heldSince !== undefined ? now : now + a);
          it.windX = act.dir.x;
          it.windY = act.dir.y;
          if (it.wind !== 0) winders.push(it);
        }
      }
      if (fight && fight.pose !== undefined && fight.pose !== '' && (fight.enemyId === e.id || (fight.enemyIds !== undefined && fight.enemyIds.includes(e.id)))) it.state = fight.pose;
      if (fight) bossBodyCues(it, state, fight, e, a);
      if (it.look === 'enemy_la6_ember_wyrm' && fight?.enemyId === e.id && fight.open) {
        const role = skylordOwn(fight);
        // A weapon can vent the slab after the flight act was stamped this tick.
        if (role.phase === 'beat' && role.inter?.part === 'stand') {
          it.state = 'slabStagger';
          it.stateSince = role.inter.began;
          it.until = role.until;
        }
      }
      if (it.look === 'enemy_la3_drowned_colossus' && it.card === 'B2' && fight?.enemyId === e.id) {
        const rim = bellside(fight);
        if (rim) {
          // The iron is on the right of all three unmirrored cuts. The rider
          // can cross behind the wrist on approach; the planted bell cannot.
          const dx = rim.x + rim.r * Math.cos(rim.lip) - e.pos.x;
          it.facing = dx < 0 ? -1 : 1;
          it.bellLip = rim.lip;
        }
      }
      // The Gargoyle's empty claws are on its release key. Don't draw a
      // second stone in the raised grip once the falling item takes over.
      if (released && fight?.enemyId === e.id && it.look === 'enemy_la1_battlement_gargoyle' && it.state === 'tell') {
        it.state = 'strike';
      }
      if (it.look === 'enemy_la4_great_roc' && fight?.enemyId === e.id) {
        it.drumOut = !!released || it.state === 'flight';
        // Sun-Cross banks onto a new lane without changing the first aim.
        // Keep the talons on the actual pass through the cardless touchdown.
        if (it.state === 'perch' || ((it.card === 'S1' || it.card === 'S4') &&
            (it.state === 'tell' || it.state === 'strike'))) {
          const { x0, y0, x1, y1 } = skylordOwn(fight).lane;
          it.angle = Math.atan2(y1 - y0, x1 - x0);
          if (x1 !== x0) it.facing = x1 < x0 ? -1 : 1;
        }
      }
      // A pillar can catch the Ogre's shoulder while the lane centre misses it.
      if (it.look === 'enemy_la1_siege_breaker_ogre' && it.state === 'wallStun' && fight?.enemyId === e.id) {
        const { x, y } = e.pos;
        const pillar = solidsOf(state).find(p => p.class === 'pillar' && solidGap(p.shape, x, y, e.radius) <= 1e-7);
        if (pillar) {
          const n = solidNormal(pillar.shape, x, y);
          it.pillarImpact = { x: x - n.x * e.radius, y: y - n.y * e.radius };
        }
      }
      // The boots move with B016, not two steps after the opening starts.
      if (it.look === 'enemy_la1_siege_breaker_ogre' && fight?.enemyId === e.id && !fight.open &&
          (it.state === 'rest' || it.state === 'recovery')) {
        const step = this.lastShuffle(e.id);
        if (step?.shufflePose) it.state = step.shufflePose;
      }
      // A side-on approach puts the far tip behind the tabard. Lay the
      // crossing with the Herald, above its painted legs, not under them.
      if (fight?.enemyId === e.id && fight.own[BETWEEN_THE_STILTS_KEY]) {
        const legs = heraldStilts(fight);
        if (legs) {
          it.plantedStilts = legs;
          const { x0, y0, x1, y1 } = legs;
          const arch = this.item('prop', -1, x0, y0, Math.hypot(x1 - x0, y1 - y0));
          arch.look = HERALD_STILTS;
          arch.x2 = x1;
          arch.y2 = y1;
          arch.t = 1;
          if (this.reduceMotion) arch.flags |= FLAG.reduceMotion;
        }
      }
      if (it.look === 'enemy_la8_giant_dawn_lancer' && fight?.enemyId === e.id) lockLance(it, fight);
      if (fight?.enemyId === e.id && fight.own.attack === 'pounce' && typeof fight.own.aim === 'number' &&
          ((it.look === 'enemy_la3_giant_marsh_leech' && fight.pose === 'strike') ||
           (it.look === 'enemy_la2_giant_dire_wolf' &&
            (fight.pose === 'tell' || fight.pose === 'crouch' || fight.pose === 'strike')))) {
        it.angle = fight.own.aim;
        if (it.look === 'enemy_la2_giant_dire_wolf') it.facing = Math.cos(it.angle) < 0 ? -1 : 1;
      }
      if (fight?.stage === 'fight' && fight.enemyId === e.id &&
          it.look === 'enemy_la3_bloodfen_mosquito_queen') {
        const role = skylordOwn(fight), beat = role.inter;
        // Do not turn the needle back toward a rider behind the landing.
        if (it.state === 'perch' || (it.state === 'strike' && (it.card === 'S1' || it.card === 'S4'))) {
          const { x0, y0, x1, y1 } = role.lane;
          it.angle = Math.atan2(y1 - y0, x1 - x0);
          if (x1 !== x0) it.facing = x1 < x0 ? -1 : 1;
        }
        if (it.state === 'beat' && beat?.name === FEEDING_REACH) {
          it.angle = role.aim;
          it.facing = Math.cos(role.aim) < 0 ? -1 : 1;
          it.stateSince = role.from;
          it.until = role.until;
          // Let releaseBendLA3 finish the lift from Swarm Whine before bracing in the air.
          if (beat.part === 'strike' || (beat.part === 'tell' && now - role.from >= ticksOf(.16))) {
            it.state = beat.part;
            it.card = FEEDING_REACH;
          }
        }
      }
      if (it.look === 'enemy_la2_wolfmother_thane' && fight?.enemyId === e.id) {
        it.huntHand = huntHand(fight);
        if (it.huntHand === 'interrupt') it.huntReach = e.hurtRadius;
        if (it.huntHand) {
          const wolf = ownerOf(state.enemies, orderedWolf(fight));
          if (wolf && wolf.hp > 0) it.huntAim = Math.atan2(lerp(wolf.prev.y, wolf.pos.y, a) - it.y,
            lerp(wolf.prev.x, wolf.pos.x, a) - it.x);
        }
      }
      if (forkStart < forkEnd && it.look === 'enemy_la4_sand_khan_of_the_jackals' && fight?.enemyId === e.id) {
        const paint = lookFor('enemy', it.look, it.form);
        const disc = paint && sunDisc(it, paint, now + a);
        if (disc) for (let k = forkStart; k < forkEnd; k++) {
          const ribbon = this.out[k]!;
          // The standard dips on the step after the kill. Only a living
          // tether follows it; loose shards fall from the first snap pose.
          const fallen = ribbon.look === OUTRIDER_SNAP
            ? this.moments.dead.find(d => d.id === ribbon.id) : undefined;
          ribbon.khanDisc = fallen ? (fallen.ribbonDiscAtBreak ??= disc) : disc;
        }
      }
      if (it.look === 'enemy_la4_gold_thief_on_a_sand_strider' && fight?.enemyId === e.id)
        it.sandPlunge = sandPlungeOf(state);
      if (it.card === 'D5' && it.look === 'enemy_la4_pharaoh_of_dust' &&
          (it.state === 'tell' || it.state === 'strike')) {
        it.crossedCaps = {};
        for (const h of state.hazards) {
          if (h.ownerId !== e.id || h.card !== 'D5' || h.phase === 'spent' || seenSpent(h) ||
              h.shape.kind !== 'box' || (h.strikeBeat !== 1 && h.strikeBeat !== 2)) continue;
          it.crossedCaps[h.strikeBeat] = { axis: Math.atan2(h.shape.hy, h.shape.hx), live: h.phase === 'live' };
        }
      }
      if (it.card === 'D6' && it.look === 'enemy_la4_pharaoh_of_dust' &&
          (it.state === 'tell' || it.state === 'strike')) {
        it.sandGlasses = {};
        for (const h of state.hazards) {
          if (h.ownerId !== e.id || h.card !== 'D6' || h.phase === 'spent' || seenSpent(h)) continue;
          const side = h.own['part'];
          if (side === 'near' || side === 'far') it.sandGlasses[side] = h.phase;
        }
      }
      if (it.look === 'enemy_la8_the_dawn_archon' && it.card === 'R8') {
        const held = state.hazards.find(h => h.ownerId === e.id && h.card === 'R8' &&
          h.own['dotted'] === true && h.phase === 'live' && !seenSpent(h));
        if (held?.shape.kind === 'sector') it.terraceBearing = held.shape.dir;
      }
      // The Archon keeps his cast clock after a hit. Count the future
      // pair too: during a normal handover neither pair is live.
      if (it.look === 'enemy_la8_the_dawn_archon' && it.card === 'R6' && it.state === 'strike' &&
          !state.hazards.some(h => h.ownerId === e.id && h.card === 'R6' && h.phase !== 'spent' && !seenSpent(h))) {
        it.firstLightSpent = true;
      }
      // His status marks (kit/REQUESTS.md R62): one item a fact he carries, right after him, so that each
      // lies over him and under the body in front of him, as the marks of his own picture did.
      // They are handed his bits less the option's (R212 names "a held living body's item" and no mark of
      // his): a mark that is to know the option says it of its own, as the thaw's does below.
      const flags = it.flags & ~FLAG.reduceMotion;
      const facing = it.facing;
      // The ice of the weapons' Freeze (kinds.ts, STATUS_FROZEN; R78): the rules' own word of what he
      // shows; it stands in the place of the stun's mark, last of his marks, so the ice lies over them.
      const frozen = e.shown !== undefined && e.shown.includes(STATUS_FROZEN);
      for (let k = underFrom; k < underTo; k++) {
        const st = this.out[k]!;
        st.facing = facing;
        st.flags = flags;
        st.form = e.form;
      }
      for (const m of STATUS_MARKS) {
        if ((flags & m.flag) === 0 || (frozen && m.flag === FLAG.stunned) || STATUS_UNDER.includes(m.look)) continue;
        // These four purses already glint on the moving body. Keep the
        // random coin in the simulation without drawing a second marker.
        if (m.flag === FLAG.carriesGold && GOLD_RUNNERS.has(it.look)) continue;
        const st = this.item('status', e.id, x, y, e.radius);
        st.look = m.look;
        st.facing = facing;
        st.flags = flags;
        // The body's form word, as a hit's spark says it (the lead's ruling of Dec 5, 2026, 7:43 AM MT, on
        // the effects painter's ask: "so that the slowed mark of a big form can be laid at his heels").
        st.form = e.form;
      }
      // No ice for a body under ground (the mapper's row O1217, ruled by the lead on Dec 4, 2026, 10:49 PM
      // MT: "no frozen item in the pose under ground"; the manager's BUILD-53 point 7 (c): "no ice is drawn
      // where no body shows"). The stun's own mark stays away as on any body the rules show as frozen, so
      // nothing of the hold is listed until the body comes up; then the ice says the hold's first tick.
      if (frozen && e.pose !== POSE_UNDER) {
        const st = this.item('status', e.id, x, y, e.radius);
        st.look = STATUS_FROZEN;
        st.facing = facing;
        st.flags = flags;
        // When the hold began, as the scene saw it, and when the rules end it (kit/REQUESTS.md R104; the
        // manager's BUILD-56, point 1: a long hold tells its end): Enemy.stunUntil, the hold's own end (the
        // lead's mail of Dec 4, 2026, 11:09 AM MT), never the field's status.frozenUntil.
        st.stateSince = this.moments.frozenSinceOf(e.id);
        st.until = e.stunUntil;
      }
      // THE THAW (kinds.ts, STATUS_THAWED; kit/REQUESTS.md R211): where the ice stood, in the ice's place among
      // his marks, for the thaw's ticks (src/world/bodies/plan.ts, thawTimes), and only where a painter
      // answers the look (the scene has no stand-in for it). None while he is held anew (bodies.ts, thawAtOf)
      // and none under ground, as the ice has none there.
      const thawAt = frozen ? undefined : this.moments.thawAtOf(e.id);
      if (thawAt !== undefined && now - thawAt < thawTimes().ticks && e.pose !== POSE_UNDER && lookFor('status', STATUS_THAWED, '')) {
        const st = this.item('status', e.id, this.moments.thawXOf(e.id), this.moments.thawYOf(e.id), e.radius);
        st.look = STATUS_THAWED;
        st.x2 = x;
        st.y2 = y;
        st.facing = facing;
        st.flags = this.reduceMotion ? flags | FLAG.reduceMotion : flags;
        st.t = clamp01((now + a - thawAt) / thawTimes().ticks);
        st.stateSince = thawAt;
      }
      // The pennant of a body the War Banner's rally stands on (kinds.ts, STATUS_RALLIED; kit/REQUESTS.md
      // R131): last of his marks, while the rules' own tick `rallyUntil` is past now, and only where a
      // painter answers the look (the scene has no stand-in for it).
      if (e.rallyUntil !== undefined && e.rallyUntil > now && lookFor('status', STATUS_RALLIED, '')) {
        const st = this.item('status', e.id, x, y, e.radius);
        st.look = STATUS_RALLIED;
        st.facing = facing;
        st.flags = flags;
        st.form = e.form;
        st.until = e.rallyUntil;
        st.stateSince = e.rallyRefreshedAt;
        // The link outlasts the cast. Its actual source, not distance to
        // the old octagon, distinguishes Cadence from an ordinary Rally.
        const by = e.ai['rallyBy'];
        const source = typeof by === 'number' ? enemyById(state, by)?.body : undefined;
        if (source === 'enemy_la8_chime_caller') st.card = 'Harmonic Cadence, Chime Caller';
        if (source === 'enemy_la3_coven_mire_witch') st.card = 'Drowned Toll, Coven Mire-Witch';
        if (source === 'enemy_la4_sun_priestess') st.card = 'Solar Standard, Sun-Priestess';
        if (source === 'enemy_la6_banner_of_ruin') st.card = 'Rally, War Banner';
      }
      // The swing of his close strike (kinds.ts, SWING_FORMS; kit/REQUESTS.md R72): an item of its own, for
      // the ticks his own act is in the strike, after his marks.
      if (act && act.state === SWING_STATE && SWING_FORMS.includes(e.form)) {
        const look = it.look;
        const sw = this.item('swing', e.id, x, y, e.radius);
        sw.look = look;
        sw.form = e.form;
        sw.facing = facing;
        sw.flags = flags;
        sw.angle = Math.atan2(act.dir.y, act.dir.x);
        sw.state = act.state;
        sw.stateSince = act.since;
        sw.until = act.until;
        sw.card = act.card;
        sw.t = act.until > act.since ? clamp01((now + a - act.since) / (act.until - act.since)) : 0;
        // The mount and hit flash can hide the entire contact arc.
        // Defer just the existing crescent to the foreground weapon pass.
        if (act.card === 'Hook, Swarmer' &&
            ((look === 'enemy_la1_boar_raider' && state.meta.start.loadout.mount === 'mount_destrier' &&
              y >= ry && act.dir.y < 0) ||
             (look === 'enemy_la3_bog_drowned' && state.meta.start.loadout.mount === 'mount_war_wolf') ||
             mireHook(sw, act.dir.y))) {
          this.out.pop();
          winders.push(sw);
        }
      }
    }
    // The sparks and the bursts no body lies over (ofBody), each with the solids up to its place.
    while (ofLaid < ofBody.length) layOf(ofBody[ofLaid++]!);
    // The solids lower down than every body.
    layUpTo(true, 0);

    // A landing behind the Courtier can be under her bow or gown. Lift
    // only the print above her, still below danger lines and the rider.
    if (arches?.path.length && lookFor('warning', arches.look, 'hoof')) {
      const print = this.item('warning', 0, arches.x, arches.y, arches.size);
      Object.assign(print, arches);
      print.form = 'hoof';
    }

    // THE LINE of each danger mark (kit/REQUESTS.md R123; kit/addenda/029-the-pale-line-of-a-danger-mark.md,
    // rule 5: "The line lies above every body and above a body's status marks and ice. It lies under every
    // health mark, under the knight and under all that is drawn after him"): every mark of rule 6 (kinds.ts,
    // isLined), once more, in the order the marks were laid in (the soonest last, on top), with every field
    // of the first and the word `line` (src/contracts/world.ts, WorldItem.line: "every field of the mark
    // stands on it as on the first, the same numbers of the same picture"). In every picture the mark is
    // listed in, its tell and its strike alike, holed or whole (rule 7). With the switch off (markLine;
    // kinds.ts, MARK_LINE_LISTED; rule 9) none is listed and the list is as it was.
    // PICK (rule 5 says "above every body" and names no place against a solid that stands lower down than
    // every body, which is laid right above; kit/02-SUBJECT.md l.82 orders what stands and not a mark's
    // line): after those solids too, so the line is the last thing before the health marks, as it is over
    // every solid that stands among the bodies. To undo: move this block above the `layUpTo(true, 0)` over it.
    // THE DEAD FUSE'S SMOKE (dead-fuse.ts; the ruling of 5:39 AM MT: "the puffs over the bodies (smoke is in
    // the air)"; kit/REQUESTS.md R197: the health marks "are listed after the Dead Fuse's smoke ..., so that
    // they are drawn over it: no puff lies over a bar"): over every body, under every health mark, and so
    // under the knight as the health marks are.
    // PICK (neither line orders the smoke and a danger mark's pale line): under the line, so no puff hides
    // a line that warns (kit/addenda/029, rule 5: the line "lies above every body"). To undo: move this one
    // line below the lines'.
    for (const fx of this.effects) if (isDeadFuseShown(fx, DEAD_FUSE_SMOKE)) this.effect(fx, flashNow, a, rx, ry);
    // Shards and Stormward links cross victims, not warning lines or the rider.
    this.listFusionImpacts(flashNow, a, rx, ry, true);
    // THE TELL OF A HARMLESS PATCH ITS OWN MAKER STANDS ON (kinds.ts, TELL_OVER_ITS_MAKER; row O1730): here
    // and not among the marks, the same item it would have been there, in the marks' own order.
    // PICK (no line of the plan or the kit orders it): over every body and the Dead Fuse's smoke, as a line
    // that warns is; under the danger marks' lines, so a mark that hurts is never hidden by one that does
    // not; and so under every health mark and under the knight (game-plan/ENEMIES-lords.md l.31, "never over
    // the rider"). To undo: move this one line.
    for (const h of this.raised) this.hazard(h, now, a, false, state.enemies);
    for (const i of this.lined) this.lineOf(i, bounds !== undefined);

    // The health marks (kit/REQUESTS.md R38): one for each living body that has one, an item of its own, over
    // every body and under the rider. Its place is the bar's middle: clear of the body as drawn where a
    // painter lays the body (R12), and where the stand-in's own top is where none does.
    // PICK (no line of the plan orders a body's health mark among the bodies; game-plan/BALANCE-feel.md l.19
    // on makes the knight the first thing read): the marks lie under the knight, so that none hides him.
    // None over a body whose health the large bar at the top shows (kinds.ts, barAtTopShows: BUILD-37, 5).
    // None at all while the Revive prompt is up (the lead's ruling of Dec 5, 2026, 2:15 AM MT: "NO ENEMY'S
    // BAR WHILE THE REVIVE PROMPT IS UP ... a Rammer's bar 0.18 L from him reads as his; the bars come back
    // on the step the prompt closes"): the prompt is the rules' overlay of the kind `revive`, read on every
    // picture, nothing kept.
    const barsHidden = state.run.overlay !== null && state.run.overlay.kind === OVERLAY_REVIVE;
    // A device pixel of this picture in L, as the view hands it to every painter (view.ts, `sink.pixelL`); 0 for no screen.
    const pixelL = this.pointLOf(cam) / this.screenPxPerPt;
    for (const { enemy: e, x, y } of bodies) {
      if (barsHidden) break;
      if (!hasBar(e) || barAtTopShows(state, e.id)) continue;
      if (!visiblePack && !seen(x, y, e.radius)) continue;
      const look = bodyLook(e.body).id;
      // HOW HIGH (the lead's ruling of Dec 6, 2026, 12:57 AM MT, point 3; healthLift): at its rest the mark is
      // its own gap over the highest he is drawn as he walks and stands, and it HOLDS STILL there while he
      // is drawn clear under it. In a picture where his own item is drawn up to the mark's lower edge
      // (a blade raised in a tell), the mark stands that gap over him as drawn there: never on his body
      // (BUILD-37, point 5). His top in the picture is his painter's, asked with his own item at the
      // picture's moment and pixel, into a sink that keeps nothing (measure.ts, drawnTopOver). The moment is
      // the one the view hands every painter (view.ts, `sink.now`): the rules' tick and the picture's share
      // of a step, no clock of the machine, so one state listed twice gives one place.
      // PICK (the ruling does not say what the bar does where a pose is drawn higher than his walk): it is
      // lifted only where he would otherwise be drawn nearer its lower edge than the mark's own dark rim is
      // wide (bodies.ts, paintedHealthBarRim: no new length), and not for every picture drawn a little
      // higher than his rest: a body's stride peaks a pixel or two over what a second of whole steps shows
      // (land 1's boar raider), and a bar that followed it would twitch at every stride. To undo: lift it
      // wherever `top` is over his rest (the bar then never nearer than its gap), or never (the bar then
      // holds still in every pose and lies on a raised weapon).
      const own = this.barBodies.get(e.id);
      const painter = own ? lookFor('enemy', look, e.form) : null;
      // EASED, AND NONE FOR A SHORT POSE (the lead's ruling of Dec 6, 2026, 4:21 AM MT; kinds.ts,
      // BAR_LIFT_POSE_STEPS: "NO LIFT for a pose that stands fewer than 20 steps ... A lift for a pose of 20
      // steps or more is kept ..., and it EASES: up over 8 steps, down over 8 steps, never in one step; the
      // frozen body's lift the same"): barRise, below.
      const rest = healthLift(look, e.form, e.radius);
      let lift = rest;
      let barX = x;
      if (own && isStandingStandard(e)) {
        // The pole stands on the planted side of its target circle, often
        // sharing a centre with the Warchief. Keep the bar below the jaw
        // of the actual ripple cut, not across the skull or over his head.
        barX += own.facing * e.radius;
        lift = standardSkullUnderL(e.radius, own.picture === FURTHER_PICTURE)
          - paintedMarkHalf(look, e.form, e.radius) - paintedHealthBarRim(e.radius);
      } else if (own && painter && !this.barHeldDev) {
        const edge = rest - healthLow(look, e.form, e.radius) - paintedHealthBarRim(e.radius);
        lift += this.barRise(painter, own, e, now, now + a, pixelL, rest, edge);
      }
      const it = this.item('health', e.id, barX, y - lift, e.radius);
      if (!beforeCut) this.barListed(e.id, it.x, it.y, it.size);
      it.look = look;
      it.form = e.form;
      it.value = e.maxHp > 0 ? clamp01(e.hp / e.maxHp) : 0;
      if (!e.targetable) it.flags |= FLAG.untargetable;
      // The mark's top in this picture, its lift with it: where the row of his status marks stands (below).
      this.markTops.set(e.id, lift + healthTop(look, e.form, e.radius) - rest);
    }
    this.auraBegins(this.pointLOf(cam));

    // THE ROWS OF STATUS MARKS (the lead's order of Dec 8, 2026, 8:57 AM MT, the keeper's row O2055; status-row.ts;
    // game-plan/GAME-PLAN-systems.md l.182: "Icons sit in a short row above the foe and under a boss's bar"):
    // ONE item of the kind `status` for each living body that shows any of bleed, burn, chill, rot, shock
    // (Enemy.shown). `look` its words (statusRowLook), `value` the stacks of Chill that stand (the rules' own
    // reader, statusRowStacks), `size` and `form` the body's, of `flags` its `untargetable` alone, as on its
    // health mark. ITS PLACE IS THE TOP THE ROW'S FOOT STANDS OVER, a place of the field ("handed as the ONE
    // top of the body as it walks and stands (your own restTopOf, as for the health mark) or the top of its
    // health mark where it has one"): the top of his health mark as THIS picture lists it, its lift with it,
    // else the one top of his body (bodyRestTop). The gap over it and the row's size are the painter's.
    // NONE over the body whose health the bar at the top shows (barAtTopShows: the marks' painter's
    // statusRowStands answers `under-bar` there, and that row is not the scene's to list).
    // LISTED ONLY WHERE A PAINTER ANSWERS THE LOOK ("Until the painter's piece is in, the item must draw
    // nothing"), as the pennant is (STATUS_RALLIED): the scene has no stand-in for it, the stand-in table no
    // row, and with no painter the list is as it was before the order.
    // WHERE IN THE LIST. PICK (the order names no place; the plan's "above the foe"): after every health mark
    // and before the rings of a take and the rider, so that no body and no other body's bar hides a row, and
    // none hides the knight. To undo: the loop moves.
    // NONE AT ALL WHILE THE REVIVE PROMPT IS UP (the lead's ruling of Dec 8, 2026, 10:53 AM MT, on the marks'
    // painter's stills of a real ride: "NO STATUS ROW IS LISTED FOR ANY BODY WHILE THE REVIVE PROMPT IS UP,
    // plain foe or body with a health mark, by the word that hides the bars ... Every row is listed again at
    // the step the prompt closes, the row of a body with a health mark over its mark as before"): what
    // stands by the fallen knight reads as his. The same word as the health marks', read on every picture,
    // nothing kept; the world stands under the prompt, so a row comes back with the foot it had. Before the
    // ruling a body with a health mark bore its row over its body's own top under the prompt (the scene's
    // pick of 9:42 AM MT), and the row came down its mark's height in one step and went up again.
    // PICK (the order says "a living body" and no more; one condition, easy to undo): none for a body under
    // ground, where no body shows (as the ice: the mapper's row O1217).
    for (const { enemy: e, x, y } of bodies) {
      if (barsHidden) break;
      const row = statusRowLook(e.shown);
      if (row === '' || e.pose === POSE_UNDER || barAtTopShows(state, e.id)) continue;
      if (lookFor('status', row, e.form) === null) continue;
      if (!visiblePack && !seen(x, y, e.radius)) continue;
      const top = this.markTops.get(e.id) ?? bodyRestTop(bodyLook(e.body).id, e.form, e.radius);
      const it = this.item('status', e.id, x, y - top, e.radius);
      it.look = row;
      it.form = e.form;
      it.value = statusRowStacks(e, now);
      if (!e.targetable) it.flags |= FLAG.untargetable;
    }

    // The rings of a take (a gem's, a pickup's), under the knight and over every enemy and its marks, in the
    // order they began (the lead's ruling of Dec 4, 2026, 2:15 AM MT: "THE RINGS gem AND pickup ARE LISTED
    // UNDER THE KNIGHT AND OVER THE ENEMIES ... the other rings stay as listed"; his word of 12:13 AM MT: over
    // him is not the cure if it hides him). MEASURED by the effects' painter: listed over him, a take's glint
    // lay on the horse's body when he rode down the screen. It rests on that word and on no plan line.
    // To undo: isTakeRing gives false.
    // Before them, in the same pass, the knight's own steel pulse (its circle) and his frost breath (its
    // sector), live and kept alike (kit/REQUESTS.md R124; the lead's order of Dec 4, 2026, 5:29 PM MT: "THE
    // KNIGHT'S PICTURE IS DRAWN OVER HIS OWN STEEL PULSE AND HIS OWN FROST BREATH ... under the knight and
    // over every enemy and its marks, after the bodies and their health marks, before the rider's item";
    // kinds.ts, SHAPES_UNDER_THE_KNIGHT). "Known and wanted with it: the striking parts of winding bodies and
    // the enemy shots then lie OVER the pulse and the breath."
    // PICK (the order names the pass and not the order inside it; no plan line): the shapes first, the rings
    // of a take over them, so that a take's small glint is not lost under a wave as wide as the pulse.
    // To undo: the two lines change places.
    const underKnight = this.used;
    // Blightborn's smoke stays on the floor. Carry only its threads over
    // intervening bodies, using the same interpolated recipients and clock.
    for (let i = groundStart; i < groundEnd; i++) {
      const puff = this.pool[i]!;
      if (puff.look !== 'mutation_blight' || !puff.cast?.length) continue;
      Object.assign(this.item('shape', puff.id, puff.x, puff.y, puff.size), puff,
        { state: 'rotLinks', noCap: true });
      puff.cast = undefined;
    }
    this.shapes(state, now, a, rx, ry, SHAPE_LAYER.underKnight);
    const endOfWeapons = this.used;
    // The fallback of the lead's fx57 (b) (kinds.ts, SPARKS_LIE.underKnight; nothing of the game sets it): the
    // sparks and the death bursts of the foes here, over the shapes and under the rings of a take.
    if (this.sparksLie === SPARKS_LIE.underKnight) for (const fx of this.effects) if (isOfBody(fx)) this.effect(fx, flashNow, a, rx, ry);
    this.pull.draw(state, stillLoot, rx, ry, this.stampLoot);
    for (const fx of this.effects) if (isTakeRing(fx)) this.effect(fx, flashNow, a, rx, ry);

    const r = this.item('rider', 0, rx, ry, this.riderR);
    r.size2 = MOUNT_HALF_LENGTH_L;
    // The run owns the selection, including on resume and replay, not the current profile.
    r.mountId = state.meta.start.loadout.mount;
    r.starterId = state.meta.start.loadout.starter;
    for (const sh of state.shapes ?? NO_SHAPES) {
      if (sh.weapon !== 'frost_horn' || sh.shape.kind !== 'sector' || sh.phase !== SHAPE_LIVE ||
          now < sh.from || now > sh.until) continue;
      r.hornBlast = { angle: sh.shape.dir, winter: sh.form === 'evolved' };
      break;
    }
    // Bind live effects independently of the grip: the chain and head
    // keep orbiting even while the glove is committed to another weapon.
    for (let i = underKnight; i < endOfWeapons; i++) {
      const it = this.pool[i]!;
      if (it.endAt !== undefined) continue;
      if ((it.look === LANCE_LOOK || it.look === CHARGE_LOOK) && it.shape === 'capsule' && it.state === SHAPE_LIVE) {
        r.lanceAngle ??= Math.atan2(it.y2 - it.y, it.x2 - it.x);
        it.lanceRider = r;
      }
      // Comet's thrown fireballs are circles too. Only the orbiting iron gets a chain.
      if (it.shape !== 'circle' || (it.look !== FLAIL_LOOK &&
          !(it.look === COMET_LOOK && it.size < num('f_comet_blast_radius_L')))) continue;
      it.flailRider = r;
      if (it.y >= ry - r.size && (!r.flailNear || it.y > r.flailNear.y)) {
        r.flailNear = { x: it.x, y: it.y, size: it.size, look: it.look };
      }
      // An evolved pair turns one handle.
      r.flailOrbit ??= Math.atan2(it.y - it.y2, it.x - it.x2);
      if (it.look === FLAIL_LOOK) r.flailFacing ??= this.shapesSeen.get(it.id)?.flailHand;
    }
    // A live thrust keeps its grip. A cut can overlap a bow draw, but the
    // brief loose must show the same glove we captured for the arrow.
    const loose = this.bowRelease && now - this.bowRelease.tick <= 2
      ? mountedBowShot(state, a, this.bowRelease) : undefined;
    if (r.lanceAngle === undefined && loose?.pull !== 0) {
      for (const sh of state.shapes ?? NO_SHAPES) {
        if (sh.weapon !== 'greatsword' || sh.shape.kind !== 'sector' || now < sh.from || now > sh.until) continue;
        const seen = this.shapesSeen.get(sh.id);
        const sense = seen?.sense ?? sweepSense(sh, aimAngle(state));
        r.swordFacing = seen?.swordFacing;
        const t = clamp01((now + a - sh.from) / Math.max(1, sh.until - sh.from));
        // Crimson Oath's full sector is centred opposite its starting aim.
        // Follow the painted edge from the first live tick, not the turning mount.
        const round = seen?.firstAngle ?? roundAngle(sh);
        if (sh.phase === SHAPE_LIVE && round !== undefined) {
          const bearing = round - Math.PI + sense * t * 2 * Math.PI;
          const x = Math.cos(bearing);
          r.swordFacing = x < 0 ? -1 : 1;
          r.swordAim = { angle: Math.atan2(Math.sin(bearing), Math.abs(x)), reach: 1 };
          r.swordSweep = 0; // Keep the grip without adding the side cut's lean.
          break;
        }
        // Draw back on the tell, pass through guard, then settle before the next tell.
        r.swordSweep = sense * (sh.phase === SHAPE_TELL ? -Math.sin(t * Math.PI / 2)
          : t < 2 / 3 ? -Math.cos(t * 1.5 * Math.PI) : Math.sin((1 - t) * 1.5 * Math.PI));
        if (seen?.swordFacing !== undefined) {
          const reach = sh.phase !== SHAPE_TELL && t < 2 / 3 ? 1 : Math.abs(r.swordSweep);
          // The hand is mirrored, the sector is not. Keep the committed
          // side even when the sweep crosses the vertical behind the grip.
          const lead = sideBladeAt(sh.phase === SHAPE_TELL ? 0 : t);
          const edge = sh.shape.dir + sense * (2 * lead - 1) * sh.shape.halfAngle;
          const angle = Math.atan2(Math.sin(edge), Math.max(0, seen.swordFacing * Math.cos(edge)));
          r.swordAim = { angle, reach };
        }
        break;
      }
    }
    if (r.lanceAngle === undefined && r.swordSweep === undefined) {
      r.bowShot = loose ?? mountedBowShot(state, a, this.bowRelease);
      if (!r.bowShot && r.flailOrbit === undefined && r.starterId === LANCE_LOOK) {
        r.lanceAngle = aimAngle(state);
      }
    }
    // The mount's mutation, a word a line (kit/REQUESTS.md R120; mount-look.ts).
    r.look = this.mountLook.of(state.build.mutation);
    this.riderMotion(r, state);
    r.value = rider.maxHp > 0 ? clamp01(rider.hp / rider.maxHp) : 0;
    // His last wing sweep (kinds.ts, DrawItem.sweepAt; the lead's row of Dec 7, 2026, 5:29 AM MT, (2)): its
    // tick, earlier by what the world has stood since, as its light's ticks are (shapes).
    if (this.wing.tick >= 0) r.sweepAt = this.wing.tick - this.wingOff(this.stoodBefore + this.stoodFor(state));
    if (r.mountId === 'mount_war_bear') for (const light of this.sweepLights) light.sweepRider = r;
    // His fall and the safety after a rise, by the three fields a body says its act by (the lead's ruling
    // of Dec 3, 2026, 12:37 PM MT: "NO new field where the three that stand can say it"; src/contracts/world.ts,
    // `state`, kit/REQUESTS.md R75). Each is read from the rules' state at every picture, so a list drawn
    // from a state the scene never saw a tick of says the same.
    //  - The fall (the manager's BUILD-31, 3 (c)): the run ended by death, which is the lethal hit with no
    //    revive left and the press of Fall alike (src/sim/rider/index.ts, death and overlayInput): the word
    //    RIDER_STATE.down, and `stateSince` the tick of that end. No `until`: its length is his painter's.
    //  - The safety after a rise (BUILD-31, 2 (e): "golden, on the mount's own picture, for
    //    `revive_safety_s`"; game-plan/SCREENS-run.md l.1130, l.1143): while the rules hold it
    //    (rider.reviveSafetyUntil, 0 where none runs: written at a rise and again where the rewards a rise
    //    opened close, taken back at its end): the word RIDER_STATE.risen, `until` that tick, and
    //    `stateSince` the tick of the rise where the scene saw the event. The picture is his painter's; the
    //    scene lays nothing of it on the floor (game-plan/LEAD-RULINGS.md l.377, LR290 (1)).
    const word = riderWord(state);
    if (word === RIDER_STATE.down) {
      r.state = word;
      r.stateSince = state.run.end!.tick;
    } else if (word === RIDER_STATE.risen) {
      r.state = word;
      if (this.riderRoseAt >= 0) r.stateSince = this.riderRoseAt;
      r.until = rider.reviveSafetyUntil;
    }
    // Where a whole swing of his wings to his gait would have begun (gaitFrom): the scene's own count less
    // all the world has stood, so it is the world's tick of it, earlier by what the world stood since. Under
    // every word of Flashing and of Reduce Motion alike.
    if (this.riderGaitTold) r.gaitFrom = this.riderGaitFrom - (this.stoodBefore + this.stoodFor(state));
    // By the word of `flashing` (setFlashing): his pulse, or his capped pulse, or neither; one length.
    if (this.riderFlashUntil > flashNow) {
      if (this.flashing === FLASHING.on) r.flags |= FLAG.flash;
      else if (this.flashing === FLASHING.reduced) r.flags |= FLAG.hitTint;
    }
    if (rider.hp <= 0) r.flags |= FLAG.down;
    // The ring of his safety, listed among the floor paint above: his place, his two sizes, his facing, his
    // flags and the three words of his state, as his own item has them in this picture (kinds.ts, RIDER_FORM).
    if (safetyRing) {
      safetyRing.form = RIDER_FORM.safetyRing;
      safetyRing.x = r.x; safetyRing.y = r.y; safetyRing.size = r.size; safetyRing.size2 = r.size2;
      safetyRing.facing = r.facing; safetyRing.flags = r.flags;
      safetyRing.state = r.state; safetyRing.stateSince = r.stateSince; safetyRing.until = r.until;
    }

    if (rearContact) {
      const b = rearContact;
      // Ease back under the cape over the last fraction of contact, not
      // all at once when the rider crosses the edge of the collision disc.
      const room = this.riderR + b.size - Math.hypot(b.x - rx, b.y - ry);
      const reveal = clamp01(Math.min(room, (rx - b.x) * rider.facing - b.size, ry - b.y) / (.4 * b.size));
      if (reveal > 0) {
        const part = this.item('enemy', b.id, b.x, b.y, b.size);
        Object.assign(part, b, { windPart: true, rearReveal: reveal });
      }
    }

    // THE HEALTH BAR UNDER THE MOUNT (mount-bar.ts; the lead's ruling of Dec 5, 2026, 4:23 PM MT: "listed above
    // the bodies and under the damage numbers"): after every enemy's body and health mark, the shapes under
    // the knight and the rings of a take, and RIGHT AFTER THE KNIGHT'S OWN ITEM, over his picture; the numbers
    // are listed last.
    // OVER HIS PICTURE (the lead's ruling of Dec 6, 2026, 10:46 PM MT, on the effects painter's finding: at
    // the picture of a hit dealt from over him his painter throws his picture `rider_hit_recoil_L` down,
    // game-plan/BALANCE-feel.md l.252, farther than the bar's top stands under his place, and his white
    // shape covered his own bar: "the knight's own health bar is listed right AFTER his own item, over his
    // picture, still over the bodies and under the damage numbers ... the plan, settings l.32, names no
    // layer against his picture; the flinch ... is the plan's and stays"). His item is whole before the
    // bar's is made: what follows reads it and writes nothing on it.
    if (this.mountBarDev === null || mountBarWay(this.mountBarDev) === 'over') this.mountBarItem(state, rx, ry);

    // The breath's second place is the mount's muzzle (kit/REQUESTS.md R112 and R122; BUILD-56, point 4: "the
    // frost breath is the mount's and leaves the muzzle"; the lead's order of Dec 4, 2026, 4:00 PM MT: "the
    // line's far end is `muzzleAt`"): the knight's painter's own answer for his item of this very picture
    // (src/world/rider/index.ts, muzzleAt), as far from the breath's own point as the muzzle is drawn from
    // his shown place. The breath's painter reads it there (src/world/effects/mutations.ts, frostBreath: "x2,
    // y2 = THE MUZZLE'S POINT in the picture where the scene names one (another place than x, y), else the
    // knight's place"). The hit shape stays the rules': nothing but the second place moves.
    // PICK (R112 names the point and not what the breath's point is where it is not the knight's shown
    // place: a kept breath stands where it last was, a live one may be a tick behind him): the muzzle's
    // offset from his shown place is laid on the breath's own point, so the fall stands over the cone it
    // belongs to. To undo: the muzzle's own place, `m.x` and `m.y`.
    // PICK (no line says it): only where a painter answers for the knight (the stand-in has no horse and
    // so no muzzle), and not after the run's end (the rules fire nothing then, and the point of the fall is
    // the sink's `sinceEnd`, which the list is not handed). To undo: drop the two terms.
    // TURNED TO THE WAY THE BREATH GOES (the lead's word of Dec 5, 2026, 10:08 PM MT, on the knight's painter's
    // reading: "lanceAt and muzzleAt answer a point on the side he faces, so a streak or a breath begun there
    // and aimed by rider.dir starts ahead of him sideways though it flies up or down ... use it where a
    // forward weapons picture begins"): the knight's painter's `aimAt` for the muzzle and the breath's OWN
    // direction, the middle of its sector as the rules laid it (the item's `angle`), so that a kept breath
    // begins where it went and not where he has turned to since. Along the field's width, to the side he
    // faces, it is the muzzle as painted.
    if (this.breaths.length > 0 && state.run.end === null && lookFor('rider', r.look, r.form) !== null) {
      const way = this.breathWay;
      for (const it of this.breaths) {
        way.x = Math.cos(it.angle);
        way.y = Math.sin(it.angle);
        const m = aimAt(r, now + a, way, 'muzzle');
        if (m !== null) { it.x2 = it.x + (m.x - r.x); it.y2 = it.y + (m.y - r.y); }
        // The muzzle as painted (src/contracts/world.ts, WorldItem.muzzle; row O3849, the lead's scene254 of
        // Dec 13, 2026, 7:24 PM MT): the painter's own answer for the knight's item of this very list, no
        // number of the scene's. `x2` and `y2` above are not touched by it.
        // PICK (the scene's builder, row O3849): it is told as the place itself, where the muzzle is drawn,
        // and is not laid off from the breath's own point as `x2` is, so that the puff stands on the head
        // while he rides. To undo: `it.x + (d.x - r.x)` and `it.y + (d.y - r.y)` in the line below.
        const d = muzzleAt(r, now + a);
        it.muzzle = d === null ? undefined : this.shapesSeen.get(it.id)?.breathReleased
          ? { x: d.x, y: d.y, released: true } : { x: d.x, y: d.y };
      }
    }

    // The solids the knight is behind (BUILD-57, point 9 (c): "THE KNIGHT IS NEVER HIDDEN BY A PROP, AND HE
    // NEVER READS AS STANDING ON ONE HE IS BEHIND"; the lead's ruling of Dec 4, 2026, 2:18 PM MT, point 5: "He
    // is laid under the thinned part as you built it; the foot covers nothing of him"): the part over the
    // foot of each once more, right after him, at the strength it has over him; the foot lies in the solid's
    // own place, under him as every solid's does (R93).
    for (const st of standing) {
      if (!st.laid || !st.g.covers) continue;
      const it = this.solidItem(st.so, bounds, barriers);
      it.gives = st.g;
      it.givePart = 'over';
    }

    // The striking parts of the bodies that wind up or strike (kinds.ts, windShare), over the rider: a second
    // item of the body, which lays that part alone (table.ts, enemy). Only where the stand-in lays the body:
    // a painted body's wind-up is its painter's own keys, except for the
    // returning collar and the Acolyte's blade behind the Hart's antlers.
    // PICK, game-plan/ENEMIES-behaviours.md l.81 ("No ground mark for a regular ... The wind-up is the
    // warning") against game-plan/BALANCE-feel.md l.19 on (the knight is the first thing read): the plan
    // orders no part of a body over the knight; a warning that lies under him for its whole length warns
    // nobody, so the striking part alone is laid over him, and under his weapons' shapes and the shots
    // (the lead's ruling of Dec 3, 2026, 5:40 AM MT). One pass; easy to undo.
    for (const b of winders) {
      if (b.kind === 'swing') {
        this.out.push(b);
        continue;
      }
      if (lookFor('enemy', b.look, b.form)) {
        // The regular Idol has no Clamp mark. Its bronze frame alone
        // warns of Shell Snap when the mount overlaps the locked box.
        if (b.look === 'enemy_la8_shattered_idol' && b.form === 'regular' &&
            b.card === 'Shell Snap, Splitter' && (b.state === 'tell' || b.state === 'strike') &&
            b.y <= ry && b.y >= ry - r.size2 - r.size && Math.abs(b.x - rx) <= r.size2 + r.size &&
            !(b.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable))) {
          const part = this.item('enemy', b.id, b.x, b.y, b.size);
          Object.assign(part, b, { windPart: true });
        }
        // No floor mark warns of a regular Hook. Keep the loaded blade
        // readable over the mount, never the whole attacker or its shadow.
        const behindMount = ((r.mountId === 'mount_ninth' && b.look === 'enemy_la8_marble_acolyte') ||
             (r.mountId === 'mount_destrier' && b.look === 'enemy_la1_boar_raider')) &&
            b.y <= ry && b.y >= ry - r.size2 - r.size && Math.abs(b.x - rx) <= r.size2 + r.size;
        if ((behindMount || mireHook(b, b.windY)) &&
            b.form === 'regular' && b.card === 'Hook, Swarmer' && b.state === 'tell' &&
            !(b.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable))) {
          const part = this.item('enemy', b.id, b.x, b.y, b.size);
          Object.assign(part, b, { windPart: true });
        }
        // A dead or interrupted caster has no matching strike here;
        // a later lash has a new start.
        if (b.card === 'Chain-Collar Lash, Houndmaster' && b.state === 'strike' &&
            this.lashHit?.owner === b.id && b.stateSince !== undefined && this.lashHit.at >= b.stateSince &&
            b.until !== undefined && now < b.until) {
          const part = this.item('enemy', b.id, b.x, b.y, b.size);
          b.lashReturn = this.lashHit;
          Object.assign(part, b, { windPart: true });
        }
        continue;
      }
      const it = this.item('enemy', b.id, b.x, b.y, b.size);
      it.look = b.look;
      it.form = b.form;
      it.facing = b.facing;
      it.flags = b.flags & (FLAG.flash | FLAG.untargetable);
      it.wind = b.wind;
      it.windX = b.windX;
      it.windY = b.windY;
      it.windPart = true;
    }

    // The block of the Skylord's Block Drop while it falls (skylord-blocks.ts; the lead's ruling of Dec 5,
    // 2026, 9:29 AM MT, (5): "solid item, look barrier, state falling, over the bodies until it lands"): a
    // solid of the look `barrier` as wide and as long as it will lie, with the word
    // `falling`, the tick its fall began (`stateSince`), the handoff tick (`until`) and the share of the
    // fall that is spent (`t`). For a painter alone, and for one of its own: the item's form is the word
    // too, and it is listed only where a painter answers for (solid, barrier, falling) that is not the
    // look's own (skylord-blocks.ts, BARRIER_FALLING: a painter of every form would draw it standing). The
    // stand-in has no fall of a block: its warning is the landing ring.
    // PICK (the ruling says "over the bodies" and names no place among what else lies over them): under
    // the knight's weapons' shapes and the scene's own marks, so that none hides where a weapon hits, and
    // so under the shots too, which lie over the shapes (below). To undo: move this block.
    // The Wyrm's painted claws are empty. Keep the same slab in them
    // until release; its locked shadow stays on the landing ring.
    const falls = this.landCode === 'LA6' ? load : released;
    const fallPainter = falls && lookFor('solid', BARRIER, BARRIER_FALLING);
    if (falls && fallPainter && fallPainter !== lookFor('solid', BARRIER, '') && now + a < falls.lands && seen(falls.x, falls.y, Math.hypot(falls.hx, falls.hy) + falls.r)) {
      const span = falls.from - release;
      const t = span > 0 ? clamp01((now + a - release) / span) : 1;
      // Flight can leave the carrier short of the lock. Carry only the
      // load across that gap, never the shadow or the damage footprint.
      const carrier = t < 1 && state.boss ? enemyById(state, state.boss.enemyId) : undefined;
      let x = carrier ? lerp(lerp(carrier.prev.x, carrier.pos.x, a), falls.x, t) : falls.x;
      if (carrier && this.landCode === 'LA6') {
        const face = this.moments.facingOf(carrier.id, now) || facingAtFirst(carrier, rx, x);
        x -= face * falls.r * .5 * (1 - t);
      }
      const y = carrier ? lerp(lerp(carrier.prev.y, carrier.pos.y, a), falls.y, t) : falls.y;
      const it = this.item('solid', falls.id, x, y, falls.r);
      it.look = BARRIER;
      it.form = BARRIER_FALLING;
      it.dropLand = this.landCode;
      it.x2 = falls.hx;
      it.y2 = falls.hy;
      it.state = BARRIER_FALLING;
      it.stateSince = release;
      it.until = falls.lands;
      it.t = t;
    }

    // The knight's weapons' shapes (R24), under the shots: those of the rules' list in its order (slot order),
    // then those that left it, kept on for the scene's short time. The shapes that lie on the ground are not
    // among them: they were laid under the bodies (above; kinds.ts, GROUND_SHAPE_LOOKS). Nor are the pulse's
    // circle and the breath's sector: they were laid under the knight (above; R124).
    // PICK (no line of the plan orders a weapon's shape among the bodies; game-plan/BALANCE-feel.md l.326:
    // a solid never blocks "player weapons"): over the bodies and the knight, so that none hides where a
    // weapon hits; under the scene's own marks of a hit. (Since the lead's fx57, row (b), a foe's spark and
    // the burst of its death lie with the bodies, ofBody above, and so under these shapes.) NOT over the
    // shots: that part of the pick went out by the lead's ruling of Dec 12, 2026, 9:12 PM MT (below).
    const overStart = this.used;
    this.shapes(state, now, a, rx, ry, SHAPE_LAYER.over);
    for (let i = overStart; i < this.used; i++) {
      const shot = this.pool[i]!;
      if (shot.look === 'mutation_storm' && this.shapesSeen.get(shot.id)?.crestArc) shot.stormRider = r;
      if (shot.endAt !== undefined && (shot.look === 'storm_falcons' || shot.look === 'the_wild_hunt')) {
        const perch = this.shapesSeen.get(shot.id)?.perch;
        if (perch) for (let j = overStart; j < i; j++) {
          const home = this.pool[j]!;
          if (home.look !== 'the_wild_hunt' && home.look !== 'storm_falcons') continue;
          if (home.endAt !== undefined || home.state !== 'armed' || !home.what?.startsWith(perch)) continue;
          // The live flock is listed before spent strikes. Keep one bird
          // in transit until it reaches its own moving perch, not the saddle.
          home.state = 'reserved';
          shot.state = 'return';
          shot.x2 = home.x; shot.y2 = home.y;
          break;
        }
      }
      if ((shot.look === 'longbow' || shot.look === 'the_wild_hunt') && shot.shape === 'capsule' && shot.endAt === undefined) {
        // Use the same seated glove as the secondary throw. Capture it once:
        // the shaft must not follow the mount when the rider turns away.
        const seen = this.shapesSeen.get(shot.id);
        if (!seen) continue;
        if (seen.bow) {
          const { x, y, x0, y0, span, coverAt } = seen.bow;
          const travel = Math.hypot(shot.x2 - x0, shot.y2 - y0);
          const lift = span > 0 ? Math.max(0, 1 - travel / span) : 0;
          // Let the shaft leave along the string's aim before lowering it
          // onto the ground lane. Close hits and cover need the full descent.
          const clear = shot.look === 'longbow' && shot.form === 'base' && span === BOW_LIFT_L;
          const share = coverAt !== undefined ? Math.min(lift, Math.max(0, (coverAt - travel) / BOW_LIFT_L))
            : clear ? lift + lift * lift * (1 - lift) : lift;
          shot.bowLaunch = shot.stateSince === now
            ? { x: x + rx - x0, y: y + ry - y0, share, travel }
            : { x, y, share, travel };
        }
        continue;
      }
      if (shot.look !== VOLLEY_LOOK || shot.shape !== 'capsule' || shot.endAt !== undefined) continue;
      const seen = this.shapesSeen.get(shot.id);
      // No attachment to a moving rider after release. Keep one offset for the
      // whole flight, including sparks emitted during the initial ease.
      let grip = seen?.item.hatchetGrip;
      if (!grip) {
        grip = hatchetGrip(r, shot.stateSince ?? now);
        // The capsule begins at the end of the rider step. The painted
        // glove releases at its start, before the saddle moves across it.
        if (grip && shot.stateSince === now) {
          grip.x += rider.prev.x - rider.pos.x;
          grip.y += rider.prev.y - rider.pos.y;
        }
        if (seen) seen.item.hatchetGrip = grip;
      }
      shot.hatchetGrip = grip;
    }
    const glaive = state.build.weapons.find(w => w.item === 'rime_glaive');
    if (glaive) {
      for (let i = overStart; i < this.used; i++) {
        const blade = this.pool[i]!;
        if (blade.look !== 'rime_glaive') continue;
        const bearing = this.shapesSeen.get(blade.id)?.glaiveBearing ?? blade.angle;
        if (blade.state === 'catch') {
          // The catch spends the shot after sweeping one final segment.
          // Finish it from the last live centre before following the saddle.
          if (blade.endAt === now - 1) {
            blade.x = lerp(blade.x, rider.pos.x, a);
            blade.y = lerp(blade.y, rider.pos.y, a);
          } else {
            blade.x = rx; blade.y = ry;
          }
        } else if (blade.stateSince === now) {
          // The first step starts at this tick's simulated rider. Move that
          // origin back to the interpolated seat before showing the step.
          blade.x += rx - state.rider.pos.x;
          blade.y += ry - state.rider.pos.y;
        }
        if (blade.endAt === undefined || blade.state === 'catch') blade.glaivePose = { rider: r, bearing };
      }
      // Only windup tracks a target. From release onward each blade owns its direction.
      if (glaive.own['loosed'] === false && !state.run.end) {
        const at = state.rider.pos;
        const target = nearest(aimable(state), at, num('aim_reach_nearest_L'));
        if (target) {
          const dx = target.pos.x - at.x, dy = target.pos.y - at.y;
          const blade = this.item('shape', -1 - state.build.weapons.indexOf(glaive), rx, ry,
            num('w_glaive_radius_L') * state.build.derived.areaMult);
          blade.look = 'rime_glaive'; blade.shape = 'circle'; blade.state = SHAPE_TELL;
          blade.x2 = rx; blade.y2 = ry;
          blade.glaivePose = { rider: r, bearing: dx || dy ? Math.atan2(dy, dx) : aimAngle(state) };
        }
      }
    }

    // THE EDGES of every danger mark that hurts, over the weapons' shapes (kinds.ts, DrawItem.edges; the
    // lead's rulings of Dec 6, 2026, 9:57 and 10:03 PM MT, on game-plan/ENEMIES-lords.md l.31, "draw marks
    // above weapon effects, never over the rider": "the cut's arc stays over the bodies, and the two edge
    // lines of every danger mark (the dark outer and the pale inner) are drawn above every weapon effect, the
    // cut's arc included; the fill stays on the floor"): every item of the kind `hazard` of this picture (an
    // enemy's, the field's, a boss's and a lord's mark, its tell and its strike, holed or whole; never a shot
    // nor a `warning`, which hurt nobody where they lie), once more, in the order the marks were laid in (the
    // soonest last, on top), with every field of the first, the word `edges` and the word `line` (a painter
    // that knows `line` alone lays the pale line and never the mark again), and the map's walls that cut a
    // line. With the switch off (markEdges; kinds.ts, MARK_EDGES_LISTED) none is listed and the list is as it
    // was.
    // PICK (the ruling of 10:03 PM MT: "the sparks, traces and bursts of a hit stay over the lines, only the
    // weapons' shapes go under"; no plan line orders the edges against the gold cues, the keg in the air and
    // the numbers): right after the last weapon's shape, under all that is listed after it. To undo: move
    // this one line.
    for (const i of this.edged) this.lineOf(i, bounds !== undefined).edges = true;

    // The scene's own marks, in the order they began (the traces, the bursts, the rings that are no gold
    // cue; with SPARKS_LIE.onTop the sparks and the death bursts of the foes too, which else lie with their
    // bodies: ofBody, above; sparksLie). UNDER THE SHOTS (the lead's ruling of Dec 12, 2026, 9:57 PM MT,
    // scene228 (2)(ii), a fault: "The traces, the sparks, the bursts and every ring that is no gold cue ...
    // are effects ... THE SHOTS GO OVER THEM"; game-plan/BALANCE-feel.md l.205 and l.206, "the player's own
    // effects give way"). Until that ruling this loop stood after the Hart's arrow, right before the
    // numbers, over the shots.
    // PICK (the ruling orders them against the shots, the gold cues and the numbers alone): right before
    // the shots' own comment and call, so they stay over the marks' edges as before and lie now UNDER the
    // gold cues, the keg in the air, the leg of the Runner's knives and the Hart's arrow, which they lay
    // over. To undo: move this one loop.
    for (const fx of this.effects) if (!(sporeFloor && isSporeBlast(fx)) && fx.kind !== 'number' && (this.sparksLie === SPARKS_LIE.onTop || !isOfBody(fx)) && !isFloorPaint(fx) && !isRingUnderMarks(fx) && !isShuffleDust(fx) && !isHoofDust(fx) && !isDustCloud(fx) && !isTakeRing(fx) && !isSplash(fx) && !isDeadFuse(fx) && !isStrayCoin(fx) && (fx.kind !== 'burst' || (isKegLook(fx.look) ? lookFor(KEG_KIND, fx.look, fx.form) !== null : burstShown(fx.look, fx.form)))) this.effect(fx, flashNow, a, rx, ry);

    // THE NUMBERS, over the scene's other marks and UNDER THE SHOTS (the lead's ruling of Dec 12, 2026,
    // 10:37 PM MT, scene231: "the damage numbers are of the field and lie UNDER a foes missile, since a
    // number over a shot hides a thing that can hurt; the gold cue of an elite stays over it"; the plan's
    // line he reads it from: game-plan/BALANCE-feel.md l.205, "The missile, its lines and its tail are drawn
    // above every body and every weapon effect, under the HUD only"). Until that ruling they were listed
    // last, on top of all.
    // None under a screen that halts the field (numbersCut), in a state the scene was not ticked with too.
    // (A screen of the app's own needs no word here: its door drops the numbers at the call, setFieldHalted.)
    // PICK (the ruling orders the numbers against a foe's missile and the gold cue alone): right before the
    // shots' own comment and call, after the loop of the other marks. So they lie now UNDER the gold cues
    // too (a shot lies under a gold cue), and under the keg in the air (a foe's missile itself), the leg of
    // the Runner's knives and the Hart's arrow, which are listed after the shots. To undo: move this block
    // back to right before `this.thinUnder(cam)`.
    const cutNumbers = numbersCut(state);
    for (const fx of this.effects) {
      if (fx.kind !== 'number' || cutNumbers) continue;
      const it = this.effect(fx, flashNow, a, rx, ry);
      if (!it) continue;
      // Where the stack laid it at its birth (stackNumbers), before the strip's push.
      it.x += fx.ox;
      it.y += fx.oy;
      // A meal can arrive one tick after the sword's numbers were stacked.
      // Keep the receipt by the saddle; lift only ink that would cross it.
      // effect() can fill the box after this frame's reset.
      const meal = this.mealBox as LaidBox | undefined;
      if (meal) {
        const pointL = this.pointLOf(cam);
        const top = meal.y0 - NUMBER_CLEAR_PX * pointL / this.screenPxPerPt;
        const box = laidBoxOf(it, pointL, this.figuresPt, this.figureBox);
        if (box && it.x + box.x1 > meal.x0 && it.x + box.x0 < meal.x1 &&
            it.y + box.y0 < meal.y1 && it.y + box.y1 > top) {
          it.y = top - box.y1;
        }
      }
      this.keepUnder(state, it, cam, fx);
    }

    // THE SHOTS, over the rider, over every weapon's shape and over the marks' edges (the lead's ruling of
    // Dec 12, 2026, 9:12 PM MT, scene227 (i), a fault: "a shot that can hurt the knight is listed after every
    // weapon shape and is drawn over them"; game-plan/BALANCE-feel.md l.205: the missile is "drawn above every
    // body and every weapon effect ... a shot that can hurt is never hidden"). Until that ruling they were
    // listed right after the bodies' striking parts, under the shapes.
    // PICK (the ruling names the shapes alone): after the edges too, which stay "right after the last
    // weapon's shape" (above; mark-edges.test.ts), so that a mark's two lines never cross a shot; under the
    // gold cues as before; over the traces, the sparks, the bursts and the rings that are no gold cue (the
    // loop above) and, by the ruling of 10:37 PM MT, over the numbers (the block above). To undo: move this
    // one call.
    this.shots(state, now, a);

    // The gold cue of each elite going off that this picture shows (kit/REQUESTS.md R36): an item of its own
    // on the kind `ring`, the look `going`, at his shown place, with his way, his radius and his form; `t`
    // the share of his going that is spent, between two ticks too.
    // PICK (game-plan/ENEMIES-elites.md l.19, "withdraws cleanly off the nearest edge with a gold departure
    // cue", names no layer for the cue): it lies where its kind lies, among the scene's own marks, over the
    // bodies, the knight, the shots and the weapons' shapes, under the marks that began in play and the
    // numbers; in the order the elites were taken off.
    for (const g of this.goings) {
      // None with the player's Guide arrows off (setGuideArrows): his body goes off as before.
      if (!this.guideArrows) break;
      // Listed where the tick said so (tick(), cuedBodies), and nowhere else.
      if (!g.listed) continue;
      const it = this.item('ring', g.id, lerp(g.px, g.x, a), lerp(g.py, g.y, a), g.radius);
      it.look = RING_GOING;
      it.form = g.form;
      // The player's word on motion on every ring, as on the rider's item and on the marks of an event
      // (the lead's order of Dec 3, 2026, 6:12 PM MT, O817: "on the item of EVERY spark and ring").
      if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
      // How far over his place the top of a health mark of his form is, in L, as on the coming's item (asked
      // by the marks' painter on Dec 3, 2026, 2:13 PM MT; the lead's YES of 2:35 PM MT): a cue laid over him
      // starts where it started while he was coming. He is listed with no health mark as he goes (R36).
      it.size2 = FORMS_WITH_HEALTH.includes(g.form) ? healthTop(bodyLook(g.body).id, g.form, g.radius) : 0;
      it.facing = g.facing;
      it.angle = Math.atan2(g.dy, g.dx);
      const span = g.end - g.born;
      it.t = span > 0 ? clamp01((now + a - g.born) / span) : 1;
    }

    // The gold cue of each elite coming on through an edge of the view (kinds.ts, RING_COMING): an item of
    // its own on the kind `ring`, the look `coming`, at his drawn place in this picture, with the way he
    // comes, his radius, his form and the side he is drawn with; `t` 0 until the rules say he is on screen,
    // then the share of his arrival's grace that is spent, between two ticks too. It lies where the going's
    // cue lies, after it, in the order the elites began to come.
    for (const [id, c] of this.comings) {
      const e = enemyById(state, id);
      if (!e || e.gone) continue;
      const x = lerp(e.prev.x, e.pos.x, a);
      const y = lerp(e.prev.y, e.pos.y, a);
      // Listed where the tick said so (tick(), cuedBodies), and nowhere else.
      if (!c.listed || !this.guideArrows) continue;
      // Counted from the tick the scene took for it (tick(), the PICK of the cue's time); for a state the
      // scene was not ticked with since the rules had him on screen, from the rules' tick.
      const from = c.shown >= 0 ? c.shown : c.hid ? -1 : e.onScreenTick;
      // The time rests at a tick his place is out of the field again (tick(), THE TIME RESTS): the whole
      // ticks counted, with no share of this one.
      const spent = from >= 0 ? (now + (c.rests ? 1 : a) - from) / this.comingLasts : 0;
      if (spent >= 1) continue;
      const it = this.item('ring', e.id, x, y, e.radius);
      it.look = RING_COMING;
      it.form = e.form;
      // The player's word on motion, as on the going's cue (O817).
      if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
      // His drawn place held to the view of this picture (asked by the marks' painter, Dec 3, 2026, 10:27 AM
      // MT): equal to `x`, `y` once he is inside and clear of the side edges (ACROSS HIS WAY, below); while
      // he is outside, the place on the view's edge nearest him, where a painter lays the cue so that it
      // is seen before he is.
      // PICK (game-plan/ENEMIES-bosses.md l.71, "through the screen edge ... with an edge cue", names no
      // rectangle): the view of this picture, the camera's, without the shake, less the top HUD strip as
      // the rules hold it (State.view.base.hudTop, in L at 1.00x, times the zoom that stands: the strip's
      // height in L of the view shown; the lead's yes of Dec 3, 2026, 12:10 PM MT, the app's builder's
      // word for the field). So a cue of an elite that comes from above lies under the strip, not behind
      // it. To undo: `top` back to the view's own edge.
      // THIS PICK ENDED for the second place with the lead's ruling of Dec 9, 2026, 4:55 AM MT (it "stood
      // for want of that line and ends here"): the plan names the rectangle (ON THE PLAN'S BORDER, below).
      // WHICH STRIP (row O592; kinds.ts, stripStandingL): the one that stands on the screen now, the row
      // alone in the field and the boss's block where one hangs, as the field of tick() reads it.
      const top = cam.y - halfH + stripStandingL(state) * state.view.zoom;
      // ACROSS HIS WAY (the lead's ruling of Dec 9, 2026, 2:52 AM MT, on a still of the built page where
      // the cue of an elite who came on at a corner stood half out through the side edge: "the place of
      // the cue across the line he comes on is held to the view as its place along that line is, so that
      // the whole cue stands inside the side edge"): along his way the second place is held to the edge
      // he comes through, as before; across it, inside each side edge of the same rectangle by `inset`.
      // So within `inset` of a side edge the second place is not his own across his way, inside the view
      // or out of it; a painter lays the cue from the second place across his way and stands it whole.
      // PICK (the ruling names no length): his radius. It is more than the stand-in's point reaches to a
      // side (table.ts, goingCue: RATIO.leavingPoint of his radius) and more than the marks' painter's
      // heads do (numbers.ts, GOING: an arm of armR of his radius at armDeg, and half a line), both held
      // by tests/scenes/level/coming-corner.test.ts. A view narrower than its two holds: its middle.
      // To undo: `inset` 0.
      // UNDER THE TOP, for one who comes through a side edge (the lead's ruling of Dec 9, 2026, 3:31 AM
      // MT: "the whole cue stands under the strip's edge ... the place is held under the top by the whole
      // of what the painter's cue reaches up from it (his lift and his heads' reach), not by his radius;
      // at the foot his radius stands ... you take it from him ... and copy no figure of his"): the marks'
      // painter's read (src/world/marks/paint.ts, comingTopL, of his radius and one point of the screen
      // in L at this picture; the name agreed by mail, 3:31 to 3:35 AM MT), which holds on a level way,
      // the only way it is asked for here. His radius at the least, so that the stand-in's point stands
      // whole whatever his number is. To undo: `under` to `inset`.
      // ON THE PLAN'S BORDER (the lead's ruling of Dec 9, 2026, 4:55 AM MT, on the marks' painter's sheet
      // of the built page, where the outer head of the cue met the edge he came through with no pixel to
      // spare; game-plan/BALANCE-feel.md l.405, the HUD-safe edge-marker boundary: "the second place is
      // held inside the plan's rectangle at every edge AND inside what my rulings of 2:52 and 3:31 AM
      // hold; at each edge the inner of the two. So ALONG his way the place lies on the plan's border and
      // no more on the view's own edge ... ACROSS his way nothing is loosened ... where the plan's inset
      // is the greater, it holds"). The border is the one the other markers stand on (kinds.ts,
      // edgeMarkerInsetsL; src/ui/edge-marker.ts, hudSafe), in the view of this picture. It ends the PICK
      // of the rectangle above for the second place; `top` stays the strip's foot, which the border is
      // counted from.
      // THE HOLD ITSELF is one function (comingHold, above; the lead's order of Dec 9, 2026, 5:57 AM MT),
      // asked here with his drawn place, his way, his radius, the field of this picture and its point.
      const ask = this.holdAsk;
      ask.x = x;
      ask.y = y;
      // His way is upright (through the top or the bottom edge) or level (through a side edge).
      ask.upright = c.dy !== 0;
      ask.radius = e.radius;
      ask.field.left = cam.x - halfW;
      ask.field.right = cam.x + halfW;
      ask.field.top = top;
      ask.field.bottom = cam.y + halfH;
      ask.pointL = this.pointLOf(cam);
      // How far over his place the top of his health mark is, in L, by the painters registered now (asked
      // by the marks' painter; the lead's yes of the same mail): a cue laid over him starts clear of it.
      // 0 on a form with no health mark.
      it.size2 = FORMS_WITH_HEALTH.includes(e.form) ? healthTop(bodyLook(e.body).id, e.form, e.radius) : 0;
      it.angle = Math.atan2(c.dy, c.dx);
      // THE PARTS OVER THE FIELD (comingHold; the lead's order of Dec 9, 2026, 7:00 AM MT): the contract's
      // rectangles (hudOverGround: the tray of slots on the computer), laid in the view of this picture as
      // `top` is, from the camera's upper left corner. A window with none hands none.
      const parts = this.holdParts;
      parts.length = 0;
      if (state.view.base.hudOver !== undefined) {
        const v = state.view;
        const dx = cam.x - halfW - (v.x - v.w / 2);
        const dy = cam.y - halfH - (v.y - v.h / 2);
        for (const p of hudOverGround(state)) {
          let part = this.holdPartPool[parts.length];
          if (part === undefined) {
            part = { x: 0, y: 0, w: 0, h: 0 };
            this.holdPartPool.push(part);
          }
          part.x = p.x + dx; part.y = p.y + dy; part.w = p.w; part.h = p.h;
          parts.push(part);
        }
      }
      ask.over = parts;
      ask.angle = it.angle;
      ask.size2 = it.size2;
      const held = comingHold(ask, this.holdAt);
      it.x2 = held.x;
      it.y2 = held.y;
      const side = this.moments.facingOf(e.id, now);
      it.facing = side !== 0 ? side : facingAtFirst(e, rx, x);
      it.t = clamp01(spent);
    }

    // THE KEG IN THE AIR over each told ring of the Keg Lob (kegs.ts): from where his body stood when the
    // ring was first seen to the ring's middle, over every body, where its painter answers.
    // Its shadow is an item of its own, under the bodies (kegLobs, above the ground shapes).
    this.kegLobs(state, now, a, '');

    // THE LEG OF THE RUNNER'S KNIVES (flick-leg.ts; kit/REQUESTS.md R161): one burst of the look `flick_leg`
    // with the fight's number, from the hand (kept) to the root, its share by the rules' clock, where a
    // painter answers for the look (NO STAND-IN).
    // PICK (R161 names no place in the order): over every body, with the keg in the air, as a shot in
    // flight lies over the bodies. To undo: move this block.
    const leg = this.flickLegs.shown(now);
    if (leg !== null && lookFor(FLICK_LEG_KIND, FLICK_LEG_LOOK, '') !== null) {
      const it = this.item(FLICK_LEG_KIND, leg.fight, leg.x, leg.y, flickLegHalfWide());
      it.x2 = leg.x2;
      it.y2 = leg.y2;
      it.look = FLICK_LEG_LOOK;
      const thrower = fight && enemyById(state, fight.enemyId);
      if (thrower) it.by = bodyLook(thrower.body).id;
      it.t = clamp01((now + a - leg.first) / this.flickLegs.legTicks());
      if (this.reduceMotion) it.flags = FLAG.reduceMotion;
    }

    // THE HART'S PALE ARROW (cutoff-arrow.ts; kit/REQUESTS.md R45): one burst of the look `cutoff_arrow` with
    // the fight's number, from the wall's inside end to the gap, its share by the rules' clock, where a
    // painter answers for the look (NO STAND-IN).
    // PICK (R45 names no place in the order): with the leg, over every body. The lines of a tell are read
    // over the bodies in this game (the edges of a danger mark, above), and the knight rides to the gap the
    // arrow points at. To undo: move this block.
    const lip = bellside(fight);
    if (fight?.stage === 'fight' && lip && lookFor('burst', 'bellside', '')) {
      const it = this.item('burst', fight.enemyId, lip.x, lip.y, lip.r);
      it.look = 'bellside';
      if (this.fenceStands) it.paintCut = this.fenceCut;
      it.angle = lip.lip;
      it.arc = lip.half;
      it.state = lip.state;
    }
    const arrow = this.cutoffArrows.shown(now);
    if (arrow !== null && lookFor(CUTOFF_ARROW_KIND, CUTOFF_ARROW_LOOK, '') !== null) {
      const it = this.item(CUTOFF_ARROW_KIND, arrow.fight, arrow.x, arrow.y, cutoffArrowSize());
      it.x2 = arrow.x2;
      it.y2 = arrow.y2;
      it.look = CUTOFF_ARROW_LOOK;
      it.t = clamp01((now + a - arrow.first) / (arrow.until - arrow.first));
      if (this.reduceMotion) it.flags = FLAG.reduceMotion;
    }

    this.thinUnder(cam);

    return this.out;
  }

  private riderMotion(r: DrawItem, state: State): void {
    const rider = state.rider;
    r.facing = rider.facing;
    // His moments (R9): how fast the rules move him, his last hit and the way it threw him, his last turn.
    r.speed = Math.hypot(rider.vel.x, rider.vel.y);
    if (this.riderHitAt >= 0) {
      r.hitAt = this.riderHitAt;
      r.angle = this.riderHitAngle;
      r.endAt = this.riderHitSafeUntil;
    }
    // The player's option, said to his painter (R63): while Reduce Motion is on, in every picture, so that
    // the hurt's outline holds one strength and the jolt is the setting's own; the scene draws neither.
    if (this.reduceMotion) r.flags |= FLAG.reduceMotion;
    // Under Reduce motion he carries no `since` (R18): a painter's flip is then at once, a crisp mirror
    // (game-plan/BALANCE-feel.md l.178), with no word of the setting in the painter.
    if (this.riderTurnedAt >= 0 && !this.reduceMotion) {
      r.since = this.riderTurnedAt;
      // The turn before it (R22): a painter takes a turn begun inside an unfinished flip up where that
      // flip stood. `since - sinceBefore` is how long the facing before this one had lasted.
      if (this.riderTurnedBefore >= 0) r.sinceBefore = this.riderTurnedBefore;
      // And where a whole flip to this facing would have begun, whatever turns came before (turnFrom).
      r.turnFrom = this.riderTurnFrom;
    }
  }

  /**
   * The knight's weapons' shapes of one layer (shapeLayer): those on the ground under the marks, those that lie
   * on the ground over them, those listed under the knight, or the others. Those of the rules' list in its order (slot order), then those that left it,
   * kept on for the scene's short time. Every shape is of one layer and no other, so it is listed once there.
   * With `reach`: the
   * shapes that are listed ONCE MORE as their reach (kinds.ts, SHAPES_REACH_UNDER_THE_MARKS), whatever their
   * own layer, each as its first listing is in this picture but for the word in `state` (SHAPE_REACH): so
   * the second is listed on the pictures the first is, and on no other; and on none while the shape is a
   * tell (kinds.ts, SHAPE_TELL): a tell is listed once.
   */
  private shapes(state: State, now: number, a: number, rx: number, ry: number, layer: ShapeLayer, reach = false): void {
    const ofThis = (look: string, kind: string | undefined, what: string | undefined, phase: string | undefined, form: string, id: number): boolean =>
      reach ? isShapeReachUnderTheMarks(look, kind) : shapeLayer(look, kind, what, phase,
        (look === FIREBALL_LOOK && form === 'evolved') ||
        ((look === FIREBALL_LOOK || look === BELL_LOOK) && this.shapesSeen.get(id)?.clusteredImpact)) === layer;
    // The flash of the Charge's block (kinds.ts, CHARGE_BLOCK), by the marks' own count as a spark is: it
    // plays out where the world stands. While it is listed the waiting shield (`armed`) is not.
    const block = this.chargeBlock;
    const blockAge = block.born >= 0 ? now + this.stoodBefore + this.stoodFor(state) - block.born : -1;
    const blocking = blockAge >= 0 && blockAge < this.life.spark;
    // What the world has stood by this picture, in the gate's ticks: the scene's own clock is the world's
    // tick and this (Effect, `born`).
    const stood = this.stoodBefore + this.stoodFor(state);
    for (const sh of state.shapes ?? NO_SHAPES) {
      if (!ofThis(sh.weapon, sh.shape.kind, sh.what, sh.phase, sh.form, sh.id)) continue;
      // A box of the wing sweep is listed by the row alone (below; kinds.ts, WING_LOOK).
      if (this.isSweptBox(sh.id)) continue;
      // THE TELL OF A KNIGHT'S WEAPON HAS NO REACH TWIN (ROW B of the lead's mails of Dec 6, 2026, 6:34 PM and
      // 7:19 PM MT: "a tell listed once, on its own layer, no reach twin"): while it warns it is listed once,
      // where its first listing stands, with the rules' own phase; the reach is listed from its strike on.
      // PICK (the effects' painter asked the tell "on the ground under every danger mark's fill and every
      // body (where the reach is)"; the ruling says "on its own layer"): the layer its first listing has
      // today, so no tell of another weapon moves. A WORKING PICK: the lead rules the layer (his mail of
      // 8:26 PM MT), and no test holds it. To undo: this line and its like below.
      if (reach && sh.phase === SHAPE_TELL) continue;
      if (blocking && sh.phase === CHARGE_ARMED && sh.weapon === CHARGE_LOOK && sh.shape.kind === CHARGE_SHIELD_SHAPE) continue;
      const seen = this.shapesSeen.get(sh.id);
      const kept = seen !== undefined && seen.tick === now;
      // A short show of the rules that RUNS (kinds.ts, SHOW_RUNS_OUT_WHEN: on its last tick, or after a run's
      // end) runs on by the scene's own clock: `off` is what that clock is ahead of the world's tick for it.
      // One that has run out and spent its kept time is listed no more, though the rules list it still (on
      // its last tick they list it no more once the world goes on). A show with life left has no `off`: it
      // is listed as the rules say it, at every step the world stands and on every tick after.
      // AFTER A RUN'S END the scene may be told no step (the app takes none of the rules, model.ts,
      // stoodFor): a show the scene last saw standing runs from that last step, by the same word.
      const runs = kept && (seen.runs || (seen.show && showRunsOut(sh.until <= now, state.run.end !== null)));
      const off = runs ? stood - seen.base : 0;
      const ended = off > 0 && now > sh.until - off;
      if (ended && now - (sh.until - off) > this.keptAfter(seen!.item)) continue;
      const it = this.item('shape', sh.id, 0, 0, 0);
      shapeInto(it, sh);
      if (it.look === 'mutation_blight') it.cast = spreadAt(state, it.cast, a);
      if (isArrowStep(sh)) {
        it.bounds = state.field.bounds;
        if (kept) it.angle = seen.item.angle;
      }
      this.stampWords(it, sh.id, now);
      if (kept) {
        // Hatchets interpolate their own two endpoints. Don't move them a second time.
        if (!(sh.weapon === VOLLEY_LOOK && sh.flight && it.shape === 'capsule')) {
          const back = 1 - a;
          it.x -= seen.dx * back;
          it.y -= seen.dy * back;
          it.x2 -= seen.dx * back;
          it.y2 -= seen.dy * back;
        }
        it.facing = seen.sense;
        // A CIRCLE IN FLIGHT SAYS ITS LAST STEP (the effects' painter's ask of Dec 6, 2026, 2:47 AM MT, (B):
        // "`angle` = atan2(dy, dx) and `size2` = the step's length in L (0 = not told)"): the move the scene
        // saw from the tick before to this one, whole, the same at every picture between the two ticks. Not
        // told (0 and 0) on the first tick the scene sees it, where it stood (a newborn stone's first step is
        // told: newbornFromKnight, O2876), and on a circle the rules give no `flight`.
        if (sh.flight === true && it.shape === 'circle' && (seen.dx !== 0 || seen.dy !== 0)) {
          it.angle = Math.atan2(seen.dy, seen.dx);
          it.size2 = Math.hypot(seen.dx, seen.dy);
        }
        // A chord skips the contact and can even stand still on a centred bounce.
        const rail = sh.weapon === RUNE_STONES_LOOK ? this.stoneRails.get(sh.id) : undefined;
        if (rail && sh.shape.kind === 'circle') {
          const x = sh.shape.x - seen.dx, y = sh.shape.y - seen.dy;
          const incoming = Math.hypot(rail.x - x, rail.y - y);
          const outgoing = Math.hypot(sh.shape.x - rail.x, sh.shape.y - rail.y);
          it.size2 = incoming + outgoing;
          const distance = a * it.size2;
          if (distance < incoming) {
            it.x = lerp(x, rail.x, distance / incoming);
            it.y = lerp(y, rail.y, distance / incoming);
            it.angle = Math.atan2(rail.y - y, rail.x - x);
          } else if (outgoing > 0) {
            it.x = lerp(rail.x, sh.shape.x, (distance - incoming) / outgoing);
            it.y = lerp(rail.y, sh.shape.y, (distance - incoming) / outgoing);
            it.angle = Math.atan2(sh.shape.y - rail.y, sh.shape.x - rail.x);
          }
        }
        const tip = seen.glaiveTurn;
        if (tip?.tick === now && sh.shape.kind === 'circle') {
          const end = sh.shape, x = end.x - seen.dx, y = end.y - seen.dy;
          const out = Math.hypot(tip.x - x, tip.y - y), back = Math.hypot(end.x - tip.x, end.y - tip.y);
          const travelled = a * (out + back);
          if (travelled < out || back === 0) {
            const t = out > 0 ? travelled / out : 0;
            it.x = lerp(x, tip.x, t); it.y = lerp(y, tip.y, t);
            it.angle = Math.atan2(tip.y - y, tip.x - x);
          } else {
            const t = (travelled - out) / back;
            it.x = lerp(tip.x, end.x, t); it.y = lerp(tip.y, end.y, t);
            it.angle = Math.atan2(end.y - tip.y, end.x - tip.x);
          }
          it.size2 = out + back;
        }
      } else {
        it.facing = sweepSense(sh, aimAngle(state));
      }
      // A whole round says the angle of the first tick the scene listed it (row O3674; scene248): kept from
      // that tick (tick, SeenShape.firstAngle); a scene that has not seen the shape says the angle as it
      // stands, the angle of the tick it first lists it on (scene248: "a ride taken up again").
      it.firstAngle = seen !== undefined ? seen.firstAngle : roundAngle(sh);
      it.falconApproach = seen?.item.falconApproach;
      // A box of a wing sweep says his facing and his way of the sweep's tick (row O2121; fx174 (1)(b),
      // scene242), under every word of Flashing; no other shape says them.
      // PICK 1 (O2121): fx174 (1)(b) and scene242 are silent on a box of the look that the rules list with
      // no sweep (no event of the line on its tick: wingSwept); it says neither word, for there is no sweep's
      // tick to say them of. To undo: lay the two words in wingSwept for every box of the look begun on a tick.
      const swept = this.wing.swept.get(sh.id);
      if (swept !== undefined) {
        it.sweepFacing = swept.facing; it.sweepAngle = swept.angle;
        this.sweepLights.push(it);
        it.mountId = state.meta.start.loadout.mount;
      }
      // A circle's second place is the knight's shown place in this picture (kit/REQUESTS.md R48): the far
      // end of a ball's chain, the start of a fall from him. A circle has no second place of its own.
      if (it.shape === 'circle') { it.x2 = rx; it.y2 = ry; }
      if (seen?.fireballLaunch && sh.phase === SHAPE_TELL) {
        it.x2 = seen.fireballLaunch.x;
        it.y2 = seen.fireballLaunch.y;
      } else if (seen?.cometLaunch && sh.phase === SHAPE_TELL) {
        const launch = seen.cometLaunch;
        const head = launch.tick === now ? this.shapesSeen.get(launch.id) : undefined;
        it.x2 = launch.x - (head?.dx ?? 0) * (1 - a);
        it.y2 = launch.y - (head?.dy ?? 0) * (1 - a);
      }
      if (SNARES_SPRUNG_OVER_THE_BODIES.includes(it.look)) it.bounds = state.field.bounds;
      // Anchor only active rider attacks. A retained flash stays at its cast, even as he rides away.
      if (!ended && sh.phase === SHAPE_LIVE) {
        // Ray sweeps with the saddle. Dawn flashes once: its first frame
        // must use the same planted hit box as the fading spoke.
        if (sh.thread) {
          // New jumps have no prior shape to interpolate. Use the same
          // displayed bodies (or final death points) as the fading vine.
          placeThread(state, sh.thread, it, a, this.reduceMotion);
        } else if (sh.shape.kind === 'box' && it.look === RAY_LOOK) {
          const { hx, hy } = sh.shape;
          it.x = rx + hx; it.y = ry + hy;
          it.x2 = rx + 2 * hx; it.y2 = ry + 2 * hy;
        } else if (sh.shape.kind === 'capsule' && (it.look === CHARGE_LOOK || it.look === 'knight_lance')) {
          it.x2 = rx + (sh.shape.x1 - sh.shape.x0);
          it.y2 = ry + (sh.shape.y1 - sh.shape.y0);
          it.x = rx; it.y = ry;
        } else if (it.shape === 'sector' && (it.look === 'greatsword' || it.look === 'frost_horn')) {
          it.x = it.x2 = rx; it.y = it.y2 = ry;
          // First Light leaves the exposed visor at blade height. Keep the cut
          // above the kneeling Archon, but let the visor show through its flare.
          const fight = state.boss;
          if (!reach && it.look === 'greatsword' && state.meta.level.land === 8 && fight?.phase === 3 && fight.open) {
            const archon = state.enemies.find(e => e.id === fight.enemyId);
            if (archon?.act?.card === 'R6' && inSector(archon, rx, ry, it.size, it.angle - it.arc, it.angle + it.arc)) {
              it.thins = 1 - solidSeenThroughShare();
            }
          }
        } else if (it.shape === 'ring' && (it.look === MAELSTROM_LOOK || it.look === PYRE_LOOK)) {
          // Each band starts with a new shape id and no previous centre to interpolate.
          it.x = it.x2 = rx; it.y = it.y2 = ry;
        }
      }
      if (it.look === BREATH_FROM_THE_MUZZLE[0] && it.shape === BREATH_FROM_THE_MUZZLE[1]) this.breaths.push(it);
      const span = sh.until - sh.from;
      if (off > 0) {
        // Every tick the item says is the scene's clock's, laid back into the world's count: a painter reads
        // `sink.now`, which stands with the world, against them and finds the age the scene's clock gives.
        it.stateSince = sh.from - off;
        it.until = sh.until - off;
      }
      if (ended) {
        it.t = 1;
        it.endAt = sh.until - off;
        it.keptUntil = it.endAt + this.keptAfter(seen!.item);
      } else {
        it.t = span > 0 ? clamp01((now + a - (sh.from - off)) / span) : 1;
      }
      if (!ended && sh.phase === SHAPE_TELL && (sh.weapon === 'the_wild_hunt' || sh.weapon === 'storm_falcons')) {
        const rise = huntRise(state, sh);
        if (rise) {
          it.state = 'rise';
          it.t = clamp01((now + a - sh.from) / (rise.flyAt - sh.from));
          it.angle = Math.atan2(rise.target.y - it.y, rise.target.x - it.x);
        }
      }
      if (reach) it.state = SHAPE_REACH;
    }
    for (const [id, seen] of this.shapesSeen) {
      if (seen.tick >= now || !ofThis(seen.item.look, seen.item.shape, seen.item.what, seen.item.state, seen.item.form, id)) continue;
      if (this.isSweptBox(id)) continue;
      const from = seen.item;
      if (seen.caught) {
        // A standing trap, not a longer attack or a fade on the scene clock.
        const iron = this.item('shape', id, from.x, from.y, from.size);
        iron.look = from.look; iron.form = from.form; iron.shape = from.shape;
        iron.state = 'held'; iron.value = from.value; iron.bounds = state.field.bounds;
        if (from.look === 'iron_snares') {
          // A second trap can take over just one of several roots.
          iron.snareCatches = seen.caught.flatMap(({ id, until }) => {
            const body = enemyById(state, id);
            return body && catchUntil(state, id) === until ? [{ x: body.pos.x, y: body.pos.y }] : [];
          });
        }
        continue;
      }
      // A tell that left the rules' list before it struck: kept as it was last listed, with no reach twin.
      if (reach && from.state === SHAPE_TELL) continue;
      // What the world has stood since the shape left the rules' list, and what the scene's clock is ahead
      // for it: a short show's since its clock began, any other's since it left. Its end by that clock, in
      // the world's count: a short show's own last tick where that came first.
      const since = seen.left >= 0 ? stood - seen.left : 0;
      const off = seen.runs ? Math.max(since, stood - seen.base) : since;
      const endAt = seen.runs ? Math.min(seen.until - off, seen.tick - since) : seen.tick - since;
      const keptAfter = this.keptAfter(from);
      if (now - endAt > keptAfter) continue;
      const it = this.item('shape', id, from.x, from.y, from.size);
      it.x2 = from.x2; it.y2 = from.y2; it.size2 = from.size2; it.angle = from.angle; it.arc = from.arc;
      it.look = from.look; it.form = from.form; it.value = from.value; it.shape = from.shape;
      // The weapon's word of which of its shapes it is, kept as it was last said (WorldItem.what).
      it.what = from.what;
      if (seen.thread) placeThread(state, seen.thread, it, a, this.reduceMotion);
      this.stampWords(it, id, now);
      it.state = from.state;
      it.stateSince = from.stateSince === undefined ? undefined : from.stateSince - off;
      it.until = from.until === undefined ? undefined : from.until - off;
      it.facing = seen.sense;
      it.firstAngle = seen.firstAngle;
      it.falconApproach = from.falconApproach;
      // A close impact can end before the hatchet clears its release pose.
      // Keep that grip so the blade and its embers don't jump as they fade.
      it.hatchetGrip = from.hatchetGrip;
      // A box of a wing sweep says his facing and his way of the sweep's tick (row O2121; fx174 (1)(b),
      // scene242), under every word of Flashing; no other shape says them.
      // PICK 2 (O2121): fx174 (1)(b) names "the one-tick box of reduced and off" and is silent on the short
      // time it is kept after its tick; the kept box says the two words still, so a reader finds them on
      // every picture the box is in. To undo: the two lines under this mark.
      const sweptKept = this.wing.swept.get(id);
      if (sweptKept !== undefined) {
        it.sweepFacing = sweptKept.facing; it.sweepAngle = sweptKept.angle;
        this.sweepLights.push(it);
        it.mountId = state.meta.start.loadout.mount;
      }
      it.t = 1;
      it.endAt = endAt;
      // The last tick it is listed (kit/REQUESTS.md R94): the tick tick() forgets it after (keptAfter), or
      // sooner by what the world has stood.
      it.keptUntil = endAt + keptAfter;
      // A kept circle too (R48): where the knight is shown now, not where he was when it left the list.
      if (it.shape === 'circle') { it.x2 = rx; it.y2 = ry; }
      if (SNARES_SPRUNG_OVER_THE_BODIES.includes(it.look)) it.bounds = state.field.bounds;
      it.cast = it.look === 'mutation_blight' ? spreadAt(state, from.cast, a) : from.cast;
      if (it.look === BREATH_FROM_THE_MUZZLE[0] && it.shape === BREATH_FROM_THE_MUZZLE[1]) this.breaths.push(it);
      if (reach) it.state = SHAPE_REACH;
    }
    // A thrust restarts the lance clock, not the mounted shield. Read the
    // same ride and block clocks as contact, after any hit this tick.
    const shieldLayer = !reach && shapeLayer(CHARGE_LOOK, CHARGE_SHIELD_SHAPE, undefined) === layer;
    const shieldSlot = shieldLayer && !blocking
      ? state.build.weapons.findIndex(w => w.item === CHARGE_LOOK && chargeShieldReady(w.own, now)) : -1;
    if (shieldLayer && (blocking || shieldSlot >= 0)) {
      const slot = blocking ? block.slot : shieldSlot;
      // An id no shape of the rules bears (theirs count up from 1): under 0, one for each slot.
      const it = this.item('shape', -1 - slot, rx, ry, 0);
      it.x2 = rx; it.y2 = ry;
      it.look = CHARGE_LOOK;
      it.form = blocking ? block.form : state.build.weapons[slot]!.form;
      it.value = slot;
      it.shape = CHARGE_SHIELD_SHAPE;
      it.state = blocking ? CHARGE_BLOCK : CHARGE_ARMED;
      it.stateSince = blocking ? block.tick : now;
      it.angle = blocking && block.from ? block.angle : aimAngle(state);
      if (blocking) it.from = block.from;
      it.facing = 1;
      it.t = blocking ? clamp01((blockAge + a) / this.life.spark) : 0;
    }
    // Show each impact above the struck body, only where a painter answers the weapon's look.
    if (!reach && layer === SHAPE_LAYER.over) {
      // The pulse is independent of protection. Even a second Aegis
      // charge cannot block during the short gap after a contact.
      const ward = state.build.weapons.findIndex(w => w.item === 'iron_bulwark');
      const shield = state.build.weapons[ward];
      if (shield && lookFor('shape', shield.item, shield.form)) {
        // A pick or Collect can precede the very next bolt. The cached count
        // isn't updated until weapons fire; read the block rule's timers now.
        const { recharge, blockAt } = shield.own;
        let charges = row({ id: shield.item, key: 'bulwark', prefix: 'w', slot: shield }, 'charges');
        if (Array.isArray(recharge)) {
          for (const until of recharge) if (typeof until === 'number' && until > now) charges--;
        }
        if (charges > 0 &&
            (typeof blockAt !== 'number' || now >= blockAt + ticksOf(num('w_bulwark_block_gap_s')))) {
          const it = this.item('shape', -1 - ward, rx, ry, 0);
          it.x2 = rx; it.y2 = ry;
          it.look = shield.item; it.form = shield.form; it.value = ward;
          it.shape = 'circle'; it.state = charges > 1 ? 'doubleReady' : 'ready';
          it.t = 0;
        }
      }
      this.listFusionImpacts(now + stood, a, rx, ry, false);
    }
    // THE LIGHT OF THE WING SWEEP (kinds.ts, WING_LOOK; the lead's rows of Dec 7, 2026, 5:29 AM MT): the two
    // boxes of the last sweep, from its tick to the last step before the knight's wing begins to close, each
    // listed WHERE THE RULES LAID IT ON THE SWEEP'S TICK, from the knight's place and way of that tick, the
    // same on every picture of that life (row O2121; the lead's fx174 (1)(a) of Dec 13, 2026, 6:16 AM MT,
    // which turns "listed anew on every picture ... from the knight's shown place"), with his facing and his
    // way of that tick (`sweepFacing`, `sweepAngle`; fx174 (1)(b), scene242). On the ground under the marks,
    // after the Pyre Nova's ring, and outside the ground looks' cap (`noCap`).
    const wing = this.wing;
    if (!reach && layer === SHAPE_LAYER.underMarks && wing.tick >= 0 && this.wingLit()) {
      const off = this.wingOff(stood);
      const age = now - wing.tick + off;
      if (age >= 0 && age < this.wingLife) {
        for (const b of wing.boxes) {
          // The rules' own box of the sweep's tick, as every box is said (shapeInto): its middle, the middle
          // of its far short side, its half width, the way of its long side.
          const it = this.item('shape', b.id, b.x, b.y, b.wide);
          it.x2 = b.x + b.hx; it.y2 = b.y + b.hy;
          it.angle = Math.atan2(b.hy, b.hx);
          it.sweepFacing = b.facing;
          this.sweepLights.push(it);
          it.sweepAngle = b.angle;
          it.mountId = state.meta.start.loadout.mount;
          it.look = WING_LOOK;
          it.form = b.form;
          it.value = b.slot;
          it.shape = WING_SHAPE;
          it.state = SHAPE_LIVE;
          it.facing = 1;
          // The scene's clock laid back into the world's count, as a show's that runs is (above).
          it.stateSince = wing.tick - off;
          it.until = it.stateSince + this.wingLife;
          it.t = clamp01((age + a) / this.wingLife);
          it.noCap = true;
        }
      }
    }
  }

  /**
   * The entry marks of a boss's call on the ring wall, as warnings: helpers enter there, the marks themselves
   * hurt nobody.
   *  - A giant's (ENEMIES-bosses.md l.628, card G1: "six points of the ring wall"), shown from the call's
   *    tell to the end of its strike. PICK (src/sim/contract/types.ts, BossFight.own: the contract gives the
   *    scene no word for the marks): they are read from the boss module's own bag, by the three keys of
   *    src/sim/boss/index.ts l.56 to l.64 (`marks`, `attack` 'warcry', `hazard`), on the lead's word that the
   *    marks are to be seen; a bag of another form shows no mark and stops nothing. A need of the contract.
   *  - A role's (the lead's order of Dec 5, 2026, 7:30 AM MT: "the scene hands the marks of
   *    own.warlord.marks and own.skylord.marks to the marks painter as warning, look entry, as a giants"):
   *    the Warlord's Call to Arms and the Skylord's Rookery Call, through the call's tell; at its end the
   *    helpers step in and the marks are gone (src/sim/boss/warlord.ts l.929: "The strike has no time of its
   *    own"; skylord.ts l.1290, callFliers at the tell's end). A NEW READING OF fight.own, ordered by name:
   *    the role's bag under the role's own key (WARLORD_KEY, SKYLORD_KEY), its `phase` 'tell', `attack`
   *    'call', `from`, `until` and `marks` (src/sim/boss/role.ts, LoopOwn). A need of the contract.
   * What each is handed with: entryMarks.
   */
  private wallMarks(state: State, fight: BossFight, now: number, alpha: number): void {
    // THE CONTRACT'S OWN WORD (T49: src/sim/contract/types.ts, BossFight.entryMarks, read with entryMarksOf;
    // the lead's yes of Dec 5, 2026, 11:11 AM MT, on the scene's need): where the fight carries it, its
    // points and its ticks are the marks and no bag is read for them. In the tell (before `liveAt`) the
    // form is 'tell' and `t` the share of the tell run; from `liveAt` the form is 'live', as a giant's call's.
    // PICK (types.ts: "taken off (the key deleted) once the marks are over"): the marks are listed for as
    // long as the fight carries the word, and no end is reckoned here from `endAt`.
    // The readings of the bags below stand for a module that does not write the word yet; they go, with
    // their PICKS, the day every module does.
    const told = entryMarksOf(fight);
    if (told !== null) {
      const tell = now < told.liveAt;
      const span = told.liveAt - told.from;
      const t = tell && span > 0 ? clamp01((now + alpha - told.from) / span) : 1;
      // THE FORM OF THE CALL (row O2238; src/contracts/world.ts, WorldItem.entryForm): the rules' word as it
      // stands, on every mark of the call. The rules' field (EntryMarks.form) is the contract builder's and is
      // not under this branch yet: read off the word by its name, a string or nothing. A call read from a
      // bag below names no form: the bags hold none.
      const named = (told as { form?: unknown }).form;
      const form = typeof named === 'string' ? named : undefined;
      for (let k = 0; k < told.marks.length; k++) this.entryMark(fight, k, told.marks[k]!.x, told.marks[k]!.y, tell ? ENTRY_TELL : ENTRY_LIVE, t, told.liveAt, told.endAt).entryForm = form;
      return;
    }
    // A projected call can be empty even with four raw locks.
    if (fight.own[EMPTY_BANK_CLAPPER_KEY] || fight.own[PLATFORM_CREW_KEY] ||
        fight.own[BETWEEN_THE_STILTS_KEY] || fight.own[BREAK_THE_SQUARE_KEY]) return;
    for (const key of ROLE_CALL_KEYS) {
      const bag = fight.own[key];
      if (bag === undefined || bag === null || typeof bag !== 'object' || Array.isArray(bag)) continue;
      const marks = bag['marks'];
      const from = bag['from'];
      const until = bag['until'];
      if (bag['phase'] !== ROLE_CALL.phase || bag['attack'] !== ROLE_CALL.attack || !Array.isArray(marks) || typeof from !== 'number' || typeof until !== 'number') continue;
      const span = until - from;
      this.entryMarks(fight, marks, ROLE_CALL.phase, span > 0 ? clamp01((now + alpha - from) / span) : 1, until, until);
      return;
    }
    // A full call has no entry cue. Raw requests don't account for
    // rider clearance or the Acolytes' files.
    if (fight.card === 'Giant Marble Acolyte' || fight.card === 'Giant Ash Thrall' ||
        fight.card === 'Giant Boar Raider' || fight.card === 'Giant Redcap Cutthroat') return;
    const marks = fight.own['marks'];
    if (fight.own['attack'] !== 'warcry' || !Array.isArray(marks)) return;
    const id = fight.own['hazard'];
    let call: Hazard | null = null;
    for (const h of state.hazards) if (h.owner === 'boss' && h.id === id && h.phase !== 'spent') call = h;
    if (!call) return;
    let t = 1;
    if (call.phase === 'tell') {
      const from = this.hazardSeen.get(call.id) ?? now;
      const span = call.liveAt - from;
      t = span > 0 ? clamp01((now + alpha - from) / span) : 1;
    }
    this.entryMarks(fight, marks, call.phase, t, call.liveAt, call.endAt);
  }

  /**
   * One `warning` of the look `entry` for each rules point of a call, the size the knight's radius, AT the
   * rules' point on the ring's wall, and with it the ring: `x2`, `y2` its middle and `size2` its wall's
   * radius. The lead's ruling of Dec 5, 2026, 8:19 AM MT (on the marks' painter's sheet 9, (b) and (c), as
   * the marks' painter's mail of 8:21 AM MT carries it; it stands over the ruling of 7:36 AM MT, by which
   * the scene moved the mark itself): "the scene hands the rules point, the ring and the turning; the
   * painter shifts and turns; never both." The marks' painter draws the mark one of its own drawn radii
   * toward the ring's middle and turns a gap to the wall. `angle` is the mark's turning alone: nought, a
   * mark of a call stands. With no ring the mark names none (`size2` nought) and is drawn where it lies.
   */
  private entryMarks(fight: BossFight, marks: readonly Json[], form: string, t: number, liveAt: number, endAt: number): void {
    for (let k = 0; k < marks.length; k++) {
      const m = marks[k];
      if (m === null || m === undefined || typeof m !== 'object' || Array.isArray(m)) continue;
      const x = m['x'];
      const y = m['y'];
      if (typeof x !== 'number' || typeof y !== 'number') continue;
      this.entryMark(fight, k, x, y, form, t, liveAt, endAt);
    }
  }

  /** One entry mark of a call (entryMarks): the point `k` of its marks. */
  private entryMark(fight: BossFight, k: number, x: number, y: number, form: string, t: number, liveAt: number, endAt: number): DrawItem {
    const ring = fight.ring;
    const it = this.item('warning', k, x, y, this.riderR);
    it.look = ENTRY_MARK_LOOK;
    if (fight.own[BETWEEN_THE_STILTS_KEY]) it.card = 'Call to Arms, Hollow Herald';
    else if (fight.card === 'Giant Redcap Cutthroat') it.card = fight.card;
    it.form = form;
    it.t = t;
    it.liveAt = liveAt;
    it.endAt = endAt;
    // Followers queue outside the ring. Only a head on the wall needs
    // the entry painter's inward offset to clear the wall.
    if (ring && !(fight.card === 'Giant Marble Acolyte' && Math.hypot(x - ring.x, y - ring.y) > ring.r + it.size)) {
      it.x2 = ring.x;
      it.y2 = ring.y;
      it.size2 = ring.r;
    }
    return it;
  }

  /**
   * THE FOX'S DUST TRAIL (the lead's order of Dec 6, 2026, 1:47 PM MT; card game-plan/boss-cards/
   * LA1-borderland-keep.md l.175 to l.178): one `warning` of the look `trail`, the marks' painter's row
   * (src/world/marks/trail.ts), while the fight's bag holds a trail (fox-trail.ts, foxTrailOf: the one reading
   * of fight.own, by name): `x`, `y` the Runner's shown place in this picture, `size` its body's radius,
   * `path` the rules' own list. Listed where the Runner's body is not (a body out of the view is not
   * listed; its dust may lie in it).
   * WITH NO PAINTER OF THE LOOK NOTHING IS LISTED: the stand-in of a `warning` is a ring of its `size`, a
   * ring about the Runner that no card names.
   * PICK (the painter's word is "the Runner's shown place"; a fight whose boss's body is gone from the state
   * has none): no body, no trail.
   */
  private foxTrail(state: State, fight: BossFight, alpha: number): void {
    const places = foxTrailOf(fight);
    if (places === null || lookFor('warning', TRAIL_LOOK, '') === null) return;
    for (const e of state.enemies) {
      if (e.id !== fight.enemyId) continue;
      const it = this.item('warning', TRAIL_ID, lerp(e.prev.x, e.pos.x, alpha), lerp(e.prev.y, e.pos.y, alpha), e.radius);
      it.look = TRAIL_LOOK;
      it.path = places;
      return;
    }
  }

  /**
   * THE MOTH'S DUST CLOUDS THAT HANG (kinds.ts, RING_DUST_CLOUD; the keeper's row O338): one ring of the look
   * `dustCloud` for each cloud the rules keep, read through its owner's reader (dustKept), with the id the
   * scene gave it when it first saw it (dust-cloud.ts). A pure reading of the state but for that id.
   */
  private dustCloudsHang(fight: BossFight, now: number, a: number): void {
    const kept = dustKept(fight);
    if (kept === null) return;
    for (const c of kept.clouds) {
      // A cloud the scene was not told of yet (a state shown by hand before its tick is told) has no id to carry.
      const id = this.dustClouds.itemOf(c.id);
      if (id === null) continue;
      const it = this.item('ring', id, c.x, c.y, c.r);
      const born = c.until - this.cloudLife;
      it.look = RING_DUST_CLOUD;
      it.t = clamp01((now - born + a) / this.cloudLife);
      it.state = DUST_CLOUD_HANGS;
      it.stateSince = born;
      // By the PICK (d) of kinds.ts at RING_DUST_CLOUD: the cloud the Moth is lost at says no end. To undo: this condition.
      // Lost at it, it says the tick the search began at, as the scene saw it (dust-cloud.ts, the PICK 3 there).
      if (kept.lost === null || kept.lost.cloud !== c.id) it.until = c.until;
      else it.value = this.dustClouds.lostSinceOf(c.id);
      if (this.reduceMotion) it.flags = FLAG.reduceMotion;
    }
  }

  /**
   * THE NEUTRAL GROUNDS OF A FIGHT (the mapper's row O1835; src/sim/contract/types.ts, BossFight.grounds and
   * FightGround, read with the contract's own groundsOf: "a ground is what the picture may read of it"; the
   * first is the seam of Crossed Graft, game-plan/boss-cards/LA2-blackwood-weald.md l.32 to l.34). No bag
   * of the fight is read and nothing is written.
   * For each ground the fight says, in the fight's order, ONE `warning` whose look is the ground's `kind`:
   *  - `id` the ground's own ("a ground keeps its number while it stands, so that a picture follows it");
   *  - `shape` the word of its geometry, and the geometry in the fields a weapon's shape has it in
   *    (src/contracts/world.ts, WorldItem.shape): circle `x`, `y`, `size`; capsule `x`, `y` and `x2`, `y2`
   *    its two ends in the rules' order, `size` its radius (nought: a line); ring `x`, `y`, `size` the outer
   *    radius and `size2` the inner; sector as the ring, with `angle` its way and `arc` its half angle;
   *  - `since`, `until`, `state` and `stateSince` the ground's own, in ticks of the rules, absent where the
   *    ground says none: a painter reckons its run with `sink.now`;
   *  - `value` its side (FightGround.side: 1 or -1, by the ends' order), 0 where none is told;
   *  - the bit of Reduce motion, as on every mark a painter moves (the roots that "follow under the horse").
   * No form and no `t`: the ticks say the run.
   * WITH NO PAINTER OF THE LOOK BY A LINE OF ITS OWN NOTHING IS LISTED, as the facing mark is asked: the
   * marks' painter of every warning answers a look it does not know with its plain circle (src/world/marks/
   * index.ts), and the stand-in of a `warning` is a ring of its `size`; neither is a ground any card names
   * (the lead's word of Dec 8, 2026, 5:37 AM MT: "do not build a stand-in look"). So on a tree whose
   * painters name no line for a ground's look, the list is as it was before this.
   * The ground is listed for exactly as long as the fight says it: gone in the list of the step its owner
   * takes it out, with no fade of the scene's.
   * NOT DONE: no cut at a map's wall or at the ring's fence (WorldItem.paintCut) is said on it: the seam is
   * locked "on clear floor" by its card (l.32), and no ground that reaches a wall is written yet.
   */
  private fightGrounds(state: State, fight: BossFight, a: number, now: number): void {
    const said = groundsOf(fight);
    if (said.length === 0) return;
    const any = lookFor('warning', '', '');
    for (const g of said) {
      const painter = lookFor('warning', g.kind, '');
      if (painter === null || painter === any) continue;
      this.fightGround(state, fight, g, a, now);
    }
  }

  /**
   * One ground of a fight as its item (fightGrounds). The seam's carries the roots under the horse
   * (seam-roots.ts) and the Sentinel's hands at the same pose as the displayed body.
   */
  private fightGround(state: State, fight: BossFight, g: FightGround, a: number, now: number): void {
    const s = g.shape;
    let it: DrawItem;
    switch (s.kind) {
      case 'circle':
        it = this.item('warning', g.id, s.x, s.y, s.r);
        break;
      case 'capsule':
        it = this.item('warning', g.id, s.x0, s.y0, s.r);
        it.x2 = s.x1;
        it.y2 = s.y1;
        break;
      case 'ring':
        it = this.item('warning', g.id, s.x, s.y, s.rOuter);
        it.size2 = s.rInner;
        break;
      case 'sector':
        it = this.item('warning', g.id, s.x, s.y, s.rOuter);
        it.size2 = s.rInner;
        it.angle = s.dir;
        it.arc = s.halfAngle;
        break;
      default:
        throw new Error(`The scene has no row for the shape "${(s as { kind: string }).kind}" of a fight's ground (${g.kind}, ground ${g.id})`);
    }
    it.look = g.kind;
    it.shape = s.kind;
    it.since = g.since;
    it.until = g.until;
    it.state = g.state;
    it.stateSince = g.stateSince;
    it.value = g.side ?? 0;
    if (g.kind === SEAM_LOOK) {
      it.roots = this.seamRoots.rootsOf(g, this.drawnRider.x, this.drawnRider.y, a < 1, now);
      it.graftReturn = this.seamRoots.returnOf(g);
      const boss = enemyById(state, fight.enemyId);
      if (boss) {
        it.from = { x: lerp(boss.prev.x, boss.pos.x, a), y: lerp(boss.prev.y, boss.pos.y, a) };
        const side = this.moments.facingOf(boss.id, now);
        it.facing = side !== 0 ? side : facingAtFirst(boss, this.drawnRider.x, it.from.x);
      }
    }
    if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
  }

  /**
   * THE MUSTER LINE'S ROW, SEEN WHERE IT HURTS (muster-band.ts; card W4, game-plan/ENEMIES-bosses.md l.524):
   * for each side that is live, ONE band, the capsule or the box that hurts on this tick as the rules hold it: a plain
   * live danger capsule with no word of a printed mark, under the hazard's own id. Its printed mark, the
   * floor still to be struck, is listed before it among the marks (hazard). A STAND-IN, never shown as art.
   * The locked ring's fence is said on it as on every mark of the ground (hazard, fenceOf).
   */
  /** The row of a side that is a box, written anew for each (muster-band.ts, musterRowOf). */
  private readonly musterRow = musterRowSlot();

  private musterBands(state: State, now: number, a: number): void {
    // THE BAND AS THE EFFECTS' PAINTER'S PICTURE (muster-band.ts, MUSTER_BAND_LOOK; the scene's answers to him
    // of Dec 6, 2026, 4:16 PM MT and his ask of 4:50 PM MT): where a painter answers it, the band is listed
    // for it IN PLACE OF the plain capsule, in the same place of the order: the capsule's two ends and its
    // radius, the march's way in `angle`, the share of the march done in `t` (from the tick the side went
    // live to its end, at this picture), the side in `value` (musterSide), the hazard's two ticks.
    // ITS OWN LINE, not the line of a look no one names (the effects' painter's finding of Dec 6, 2026, 5:04 PM
    // MT: the effects name the death's painter for the kind `burst` in every look and every form, so the
    // register answers this look with the death's painter on every tree with the effects): as the facing
    // mark's painter is asked.
    const painter = lookFor(MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM);
    const painted = painter !== null && painter !== lookFor(MUSTER_BAND_KIND, '', MUSTER_BAND_FORM);
    const ring = state.boss?.ring;
    for (const h of state.hazards) {
      const row = musterRowOf(h, this.musterRow);
      if (row === null) continue;
      const it = this.item(painted ? MUSTER_BAND_KIND : 'hazard', h.id, row.x0, row.y0, row.r);
      it.x2 = row.x1;
      it.y2 = row.y1;
      it.liveAt = h.liveAt;
      it.endAt = h.endAt;
      if (painted) {
        it.look = MUSTER_BAND_LOOK;
        it.form = MUSTER_BAND_FORM;
        it.angle = musterWay(h, row);
        it.value = ring ? musterSide(h, row, it.angle, ring.x, ring.y) : musterSide(h, row, it.angle, row.x0, row.y0);
        it.t = h.endAt > h.liveAt ? clamp01((now + a - h.liveAt) / (h.endAt - h.liveAt)) : 1;
        if (this.reduceMotion) it.flags |= FLAG.reduceMotion;
      } else {
        it.form = h.phase;
        it.t = 1;
        it.look = hazardLook('capsule', h.class);
        // A row that is a box says its rectangle, as a box's lane does (hazard): its half length and its way.
        if (row.half !== undefined && row.way !== undefined) {
          it.size2 = row.half;
          it.angle = row.way;
        }
        // Seen and hurting no more (WorldItem.seen, on the rows hazard and warning): the band says it as the side's mark does.
        if (seenSpent(h)) it.seen = 'spent';
      }
      if (this.fenceStands) {
        const f = this.fence;
        if (Math.hypot(it.x - f.x, it.y - f.y) + this.grownReach(it, true) > f.r) it.paintCut = this.fenceCut;
      }
    }
  }

  /**
   * THE RALLYING ROAR'S GUST (the lead's ruling of Dec 5, 2026, 9:29 AM MT, (2), and his order of 2:46 PM
   * MT; card W2, game-plan/ENEMIES-bosses.md l.497 to l.504): one `warning` of the look `gust`, the marks'
   * painter's row (src/world/marks/gust.ts), at the banner's foot. In the Roar's tell: `form` 'tell', `t`
   * the share of the tell run, `size` the radius of the body that stands on the foot (nought: the banner
   * stands alone), `liveAt` the tell's end. In its strike: `form` 'live', `size` how far the gust's front
   * is from the banner (RoarGust.frontAt), `x2`, `y2`, `size2` the ring's middle and its wall, `endAt` the
   * strike's end. What of fight.own is read, by name: roar-gust.ts, roarOf. AFTER the strike's last tick the
   * row goes on, `form` 'live', its `size` carried on by the scene (RoarGust.restAt) up to the settle's reach.
   * WITH NO PAINTER OF THE LOOK NOTHING IS LISTED: the stand-in of a `warning` is a ring of its `size`, and
   * a ring that grows is what the gust must never be (LEAD-RULINGS.md l.415, LR328 (2): "never a line or
   * band that travels").
   * PICK (ENEMIES-bosses.md l.500, "litter stirring at the banner's foot", says not what stands on the
   * foot; the marks' painter's word is "the radius of the body that stands on the foot"): the Warlord's own
   * radius where its circle holds the banner's foot, else nought.
   */
  private gust(state: State, fight: BossFight, now: number, alpha: number): void {
    const roar = roarOf(fight);
    if (roar === null) {
      // THE SETTLE (roar-gust.ts, the header): after the strike's last tick the same row, its front carried
      // on by the scene up to the settle's reach; the banner and the ring as the strike's last tick had them.
      const rest = this.roarGust.restAt(now, alpha);
      if (rest === null || lookFor('warning', GUST_LOOK, GUST_LIVE) === null) return;
      const it = this.item('warning', GUST_ID, rest.x, rest.y, rest.size);
      it.look = GUST_LOOK;
      it.gustLand = this.landCode;
      it.form = GUST_LIVE;
      it.t = 1;
      it.liveAt = rest.from;
      it.endAt = rest.until;
      if (rest.size2 > 0) {
        it.x2 = rest.x2;
        it.y2 = rest.y2;
        it.size2 = rest.size2;
      }
      return;
    }
    const form = roar.strikes ? GUST_LIVE : GUST_TELL;
    if (lookFor('warning', GUST_LOOK, form) === null) return;
    if (roar.strikes) {
      const it = this.item('warning', GUST_ID, roar.x, roar.y, this.roarGust.frontAt(roar, now, alpha));
      it.look = GUST_LOOK;
      it.gustLand = this.landCode;
      it.form = form;
      it.t = 1;
      it.liveAt = roar.from;
      it.endAt = roar.until;
      const ring = fight.ring;
      if (ring) {
        it.x2 = ring.x;
        it.y2 = ring.y;
        it.size2 = ring.r;
      }
      return;
    }
    let on = 0;
    for (const e of state.enemies) if (e.id === fight.enemyId && Math.hypot(e.pos.x - roar.x, e.pos.y - roar.y) <= e.radius) on = e.radius;
    const it = this.item('warning', GUST_ID, roar.x, roar.y, on);
    it.look = GUST_LOOK;
    it.gustLand = this.landCode;
    it.form = form;
    const span = roar.until - roar.from;
    it.t = span > 0 ? clamp01((now + alpha - roar.from) / span) : 1;
    it.liveAt = roar.until;
    it.endAt = roar.until;
  }

  /** The ring's wall with all the ring's own item carries (kinds.ts, `arenaWall`); where it is listed: list, R193. */
  private wallOf(arena: DrawItem, state: State): void {
    const it = this.item('arenaWall', arena.id, arena.x, arena.y, arena.size);
    it.form = arena.form;
    it.flags = arena.flags;
    it.t = arena.t;
    it.gates = arena.gates;
    // THE SOLIDS THAT KEEP THEIR PLACE (src/contracts/world.ts, WorldItem.solids; wall-solids.ts): the map's
    // solids the ring did not clear whose body reaches the wall's band, each the five numbers of its own
    // item (solidItem), in the field's order. A raised barrier stands in a list of its own and is not read.
    // PICK (wall-solids.ts): every class of the map's solids, and whether it stands in the window is not asked.
    const solids = state.field.solids;
    if (solids === undefined || solids.length === 0) return;
    const list = this.wallSolids;
    list.length = 0;
    const outer = arena.size + arenaBandL();
    for (const so of solids) {
      if (clearedAtOf(so) !== undefined) continue;
      const sh = so.shape;
      if (!reachesBand(sh, arena.x, arena.y, arena.size, outer)) continue;
      let one = this.wallSolidsMade[list.length];
      if (!one) {
        one = { x: 0, y: 0, size: 0, x2: 0, y2: 0 };
        this.wallSolidsMade.push(one);
      }
      one.x = sh.x;
      one.y = sh.y;
      one.size = sh.r;
      one.x2 = sh.kind === 'capsule' ? sh.hx : 0;
      one.y2 = sh.kind === 'capsule' ? sh.hy : 0;
      list.push(one);
    }
    if (list.length > 0) it.solids = list;
  }

  /**
   * The casts of this picture's patches (kinds.ts, DrawItem.cast): for each cast (Hazard.group) the printed
   * circles of its live patches among the marks this picture lists, in the order of their ids. Nothing is
   * made in a picture with no patch of a cast.
   */
  private castsOf(marks: readonly Hazard[]): void {
    const casts = this.casts;
    if (casts.size > 0) casts.clear();
    const members = this.castMembers;
    members.length = 0;
    for (const h of marks) if (h.group !== undefined && isCastDisc(h)) members.push(h);
    if (members.length === 0) return;
    members.sort((p, q) => p.id - q.id);
    for (const h of members) {
      const s = h.mark!.shape as { x: number; y: number; r: number };
      const discs = casts.get(h.group!);
      const disc: CastDisc = { x: s.x, y: s.y, r: s.r };
      if (discs) discs.push(disc);
      else casts.set(h.group!, [disc]);
    }
  }

  /**
   * The boards of this picture's boxes (kinds.ts, DrawItem.board; src/contracts/world.ts, WorldItem.board):
   * for each cast (Hazard.group) the boxes of its marks among those this picture lists whose hazard's shape
   * is a box, told and live alike, in the order of their ids, each as the state holds it. Nothing is made
   * in a picture with no box of a cast.
   * PICK (the word says "an item whose hazard's shape is a box ... each as the state holds it"): the shape
   * that hurts, Hazard.shape, also on a mark that is drawn from a printed footprint. To undo: read
   * printedOf(h)'s shape first, here and at the item (hazard).
   */
  private boardsOf(marks: readonly Hazard[]): void {
    const boards = this.boards;
    if (boards.size > 0) boards.clear();
    const members = this.castMembers;
    members.length = 0;
    for (const h of marks) if (h.group !== undefined && h.shape.kind === 'box') members.push(h);
    if (members.length === 0) return;
    members.sort((p, q) => p.id - q.id);
    for (const h of members) {
      const s = h.shape;
      if (s.kind !== 'box') continue;
      const box: BoardBox = { x: s.x, y: s.y, hx: s.hx, hy: s.hy, w: s.w };
      const boxes = boards.get(h.group!);
      if (boxes) boxes.push(box);
      else boards.set(h.group!, [box]);
    }
  }

  /**
   * One hazard as an item. On the ground it is drawn from its printed footprint where it carries one
   * (Hazard.mark, H7: "`shape` is what is drawn"), else from the shape that hurts, as before the mark; the
   * item then says the footprint's kind in `mark`. A lane of a run that is live (footprint.ts, CUT_BEHIND) is
   * kept from the back of what hurts, or of the body that runs it where that is farther back, to its far end
   * (keptLane); a preview is drawn whole. As a shot it is drawn from the shape that hurts, the place it was and the place it is.
   * A SHAPE WITH A HOLE (src/sim/contract/types.ts, HazardShape: a reader "tests the hole ... or it says that
   * it fills it (wholeOf)"; game-plan/boss-cards/LA7-gloaming-glade.md l.53 "left unfilled behind it, in a
   * strip") is listed as its whole: the item's own places and sizes are the whole's (wholeOf), and the hole
   * is said beside them (kinds.ts, DrawItem.hole; kit/REQUESTS.md R81; holeOf below), the rules' box in the
   * item's words, for the painter to cut (src/world/marks/hole.ts) and the stand-in to edge (table.ts,
   * holeEdge). Held on hand-laid shapes by tests/scenes/level/holed.test.ts and on the real Quake of Land 7
   * by tests/scenes/level/quake-hole.test.ts.
   */
  private hazard(h: Hazard, now: number, alpha: number, shot: boolean, enemies: readonly Enemy[]): DrawItem {
    // First Light keeps a full cone for the second pair's preview and tell.
    // Once either pair fires, only the floor the sweep has reached is live.
    const sweeping = h.owner === 'boss' && h.card === 'R6' && h.phase === 'live';
    const drum = rocRoll(this.fightNow, h);
    const printed = shot || sweeping || drum ? null : printedOf(h);
    const s: AnyShape = printed ? printed.shape : wholeOf(h.shape);
    let it: DrawItem;
    let shape: Shape['kind'];
    if (s.kind === 'circle') {
      it = this.item('hazard', h.id, s.x, s.y, s.r);
      shape = s.kind;
    } else if (s.kind === 'capsule' && shot) {
      // A shot: the capsule runs from where it was to where it is, so its head lies between the two.
      it = this.item('shot', h.id, lerp(s.x0, s.x1, alpha), lerp(s.y0, s.y1, alpha), s.r);
      it.x2 = s.x0;
      it.y2 = s.y0;
      // Its way, and with the scene's memory of its flight the bow's mouth and the way flown (shot-flights.ts).
      const flight = this.shotFlights.of(h.id);
      // Whose missile it is (shot-by.ts; src/contracts/world.ts, WorldItem.by): absent where there is none to say.
      it.by = this.shotBy.of(h.id, h);
      // Elite fans share the regular shooters' body ids but not their release poses.
      if (h.attack === 'Single Bolt' &&
          (it.by === 'enemy_la1_brigand_crossbowman' || it.by === 'enemy_la4_sun_cult_archer' ||
           it.by === 'enemy_la6_cinder_acolyte'))
        it.state = 'singleBolt';
      // The two M2 halves share the bow leg's id as their hit group.
      if (h.card === 'M2' && it.by === 'enemy_la4_jackal_sun_archer' &&
          h.group !== undefined && h.group !== h.id) it.mirrorLaunch = true;
      const stepX = s.x1 - s.x0;
      const stepY = s.y1 - s.y0;
      it.angle = stepX !== 0 || stepY !== 0 ? Math.atan2(stepY, stepX) : flight !== undefined ? flight.way : 0;
      // Where the printed line it flies over ends (footprint.ts, lineEndOf; row O3844): absent with no line.
      it.lineEnd = lineEndOf(h, it.angle);
      if (stoppedJavelin(h)) it.lineEnd = { x: s.x1, y: s.y1 };
      // THE RULES' OWN WORDS where its maker writes them (T49: src/sim/contract/types.ts, Hazard.mouth and
      // Hazard.flown) stand over the scene's memory, each for itself: the mouth as written; the way flown
      // behind the head of this picture.
      // WHICH END (T51, types.ts, Hazard.flown, on the second boss roles' builder's question of Dec 6, 2026,
      // 1:36 AM MT): "`flown` is the way from the mouth to the first end of the piece laid on that tick (the
      // place of `prev`), not to the shot's place now ... the count the scene kept in the word's place
      // (shot-flights.ts), which adds the share of the tick's piece for the head in a picture". So the head
      // of a picture has the word and the picture's share of this tick's piece, as the scene's memory does.
      // (Before T51 the word named no end and this read it as the way to the shot's place now: a PICK, gone.)
      const stepL = Math.hypot(stepX, stepY);
      if (h.mouth !== undefined) it.from = h.mouth;
      else if (flight !== undefined) it.from = flight.mouth;
      if (h.flown !== undefined) it.flown = Math.max(0, h.flown) + alpha * stepL;
      else if (flight !== undefined) it.flown = flight.behind + alpha * stepL;
      // At both ends of a rebound the clipped hit capsule runs across
      // the shard. Follow its locked wall ray, not that cross-section.
      if (h.attack === WALL_SHATTER_RICOCHET && this.fightNow?.own[WALL_SHATTER_RICOCHET_KEY]) {
        const shard = ricochetOwn(this.fightNow).shards.find(s => s.hazard === h.id);
        if (shard && shard.endAt > shard.liveAt) {
          const span = shard.endAt - shard.liveAt;
          const was = (now - shard.liveAt) / span, head = was + alpha / span;
          it.angle = Math.atan2(shard.y1 - shard.y0, shard.x1 - shard.x0);
          // At a clipped tip boltOn turns the capsule across the ray.
          // Its cap radius alone would shrink the ground shadow even
          // though the live slice still spans the full warned width.
          const across = stepY * Math.cos(it.angle) - stepX * Math.sin(it.angle);
          it.size = s.r + Math.abs(across) / 2;
          it.x2 = lerp(shard.x0, shard.x1, was);
          it.y2 = lerp(shard.y0, shard.y1, was);
          it.x = lerp(shard.x0, shard.x1, head);
          it.y = lerp(shard.y0, shard.y1, head);
          it.flown = shard.length * head;
          it.lineEnd = { x: shard.x1, y: shard.y1 };
        }
      }
      // On short straight bolts, boltOn turns the clipped end slice across
      // the lane to keep its full width. Its ends are no longer a path.
      // The locked capsule is symmetric about the mouth-to-wall midpoint.
      // Marksman.lock gives only single straight shots this mark; bent
      // pieces must keep their own tangents, not aim from the bow.
      if (h.mouth && h.mark?.kind === 'boltLine' && h.mark.shape.kind === 'capsule' &&
          (s.r < h.mark.shape.r || stepL === 0) && h.owner === 'boss' &&
          (h.attack === kitCard('M1').name || h.attack === kitCard('M2').name || h.attack === kitCard('M4').name)) {
        const line = h.mark.shape;
        const x = line.x0 + line.x1 - h.mouth.x, y = line.y0 + line.y1 - h.mouth.y;
        it.angle = Math.atan2(y - h.mouth.y, x - h.mouth.x);
        it.lineEnd = { x, y };
        it.x = it.x2 = (s.x0 + s.x1) / 2;
        it.y = it.y2 = (s.y0 + s.y1) / 2;
        it.flown = h.flown;
      }
      shape = s.kind;
    } else if (s.kind === 'box' && shot) {
      // A box that is a shot (footprint.ts, isShot: the front of a bolt line that travels; lent to the lords'
      // builder by the scene's builder, Dec 10, 2026, 9:00 PM MT): its head runs from the front the scene saw
      // at the tick before to the front now (shot-flights.ts, front: the far end of the capsule that lies in
      // the box), as wide as the box, its way the box's own, with the flight the scene kept of it.
      const lane = laneOf(s)!;
      const flight = this.shotFlights.of(h.id);
      const was = flight !== undefined && flight.was !== undefined ? flight.was : { x: lane.x1, y: lane.y1 };
      it = this.item('shot', h.id, lerp(was.x, lane.x1, alpha), lerp(was.y, lane.y1, alpha), lane.r);
      it.x2 = was.x;
      it.y2 = was.y;
      it.angle = lane.way ?? 0;
      // Where the printed line it flies over ends (footprint.ts, lineEndOf; row O3844): absent with no line.
      it.lineEnd = lineEndOf(h, it.angle);
      if (h.mouth !== undefined) it.from = h.mouth;
      else if (flight !== undefined) it.from = flight.mouth;
      if (h.flown !== undefined) it.flown = Math.max(0, h.flown) + alpha * Math.hypot(lane.x1 - was.x, lane.y1 - was.y);
      else if (flight !== undefined) it.flown = flight.behind + alpha * flight.step;
      shape = 'capsule';
    } else if (s.kind === 'capsule' || s.kind === 'box') {
      // A lane: a capsule as it is, a box as the capsule that lies in it with its rectangle said (footprint.ts, laneOf).
      let lane = laneOf(s)!;
      const hex = h.card === 'Crossed Hex-Wands, Elder Briar Witch';
      // Straight Marksman shots print a boltLine and hurt only on this tick's
      // swept segment. Bent paths use unmarked pieces; pools have their own marks.
      const marksmanRay = h.owner === 'boss' && h.once && s.kind === 'capsule' &&
        (h.card === 'M1' || h.card === 'M2' || h.card === 'M4');
      // Rake the Furnace leaves harmless cinders behind the moving censer.
      const rake = h.card === 'A4' && h.attack === 'Rake the Furnace';
      // The six feathers travel different distances. Release the ground
      // beside each wing as its own feather passes, not at volley expiry.
      const quill = h.owner === 'boss' && h.attack === BARE_WING_VOLLEY;
      // The Jarl's follow-up rays leave the buried axe independently.
      // Once a splinter passes, the rider can cut back across its wake.
      const splinter = h.card === 'Glacial Cleave, Frost Giant Jarl';
      // Shatter Shards outlive the Wisp. Keep each ray's own wall stop
      // and free the ground behind its swept disk, not the dead caster.
      if (printed?.kind === 'boltLine' && h.phase === 'live' &&
          (h.card === SHATTER_CARD ||
           splinter || quill || marksmanRay || rake || h.card === 'W5' || hex || h.card === 'Crystal Hail Fan, Blizzard Caller' || h.card === 'Sunburst Split-Orb, Sun-Priestess')) {
        lane = keptLane(lane, h.shape);
      }
      if (printed && h.phase === 'live' && printed.preview !== true && CUT_BEHIND.includes(printed.kind)) {
        // The body that runs it, where it is drawn in this picture: the cut never crosses it (keptLane).
        // Neither the Archon nor the Pharaoh travels with these fronts.
        // Their bodies must not pin the warning over already safe ground.
        const detached = (h.card === 'R3' && h.attack === 'Procession of Blades') ||
          (h.card === 'D2' && h.attack === 'Sandstorm Wall');
        const owner = detached ? null : ownerOf(enemies, h.ownerId);
        this.runner.x = owner ? lerp(owner.prev.x, owner.pos.x, alpha) : 0;
        this.runner.y = owner ? lerp(owner.prev.y, owner.pos.y, alpha) : 0;
        this.runner.r = owner ? owner.radius : 0;
        lane = keptLane(lane, h.shape, owner ? this.runner : null);
      }
      it = this.item('hazard', h.id, lane.x0, lane.y0, lane.r);
      // The shot cache starts at release. Identify locked bearings during
      // the tell too, before the rider reaches the edge of the ring.
      if (h.owner === 'boss' && (h.card === 'M1' || h.card === 'M2')) {
        const caster = h.phase === 'tell' ? ownerOf(enemies, h.ownerId) : null;
        const by = caster ? bodyLook(caster.body).id : this.shotBy.of(h.id);
        if (by === 'enemy_la8_arbiter_of_rays') it.by = by;
      }
      // The role saves its full boltLine only when the quills launch.
      if (quill && h.shape.kind === 'capsule') {
        if (h.phase === 'tell') it.mark = 'boltLine';
        else if (h.phase === 'live') it.liveCapsule = h.shape;
      }
      if (hex && h.phase === 'tell') {
        const bag = ownerOf(enemies, h.ownerId)?.ai['elite'] as { lock?: { ax: number; ay: number } } | undefined;
        if (bag?.lock) it.hexCrossL = Math.hypot(bag.lock.ax - lane.x0, bag.lock.ay - lane.y0);
      }
      it.x2 = lane.x1;
      it.y2 = lane.y1;
      // A lane with square ends (a box): its half length and its way, the rectangle whole (footprint.ts,
      // Lane; the marks' painter's ask by the lead's mail of Dec 3, 2026, 5:05 PM MT). 0 and 0 on a capsule.
      it.size2 = lane.half ?? 0;
      it.angle = lane.way ?? 0;
      shape = 'capsule';
    } else if (s.kind === 'sector') {
      it = this.item('hazard', h.id, s.x, s.y, s.rOuter);
      it.size2 = s.rInner;
      it.angle = s.dir;
      it.arc = s.halfAngle;
      shape = s.kind;
    } else if (s.kind === 'ring') {
      it = this.item('hazard', h.id, s.x, s.y, s.rOuter);
      it.size2 = s.rInner;
      shape = s.kind;
    } else {
      throw new Error(`The scene has no row for the hazard shape "${(s as { kind: string }).kind}" (hazard ${h.id}, ${h.attack})`);
    }
    // The walls' clip of a round mark, a ring or a sector (clipOf): what is left of it, where a wall cuts it.
    // And of its PAINT (shadowOf; R128): the walls' shadow of the grown mark and the boxes of those walls.
    let shadow: Shadow | undefined;
    if (!shot && h.clip === 'walls') {
      if (s.kind === 'circle' || s.kind === 'ring') it.cut = this.clipOf(h, s.x, s.y, it.size, 0, Math.PI);
      else if (s.kind === 'sector') it.cut = this.clipOf(h, s.x, s.y, it.size, s.dir, s.halfAngle);
      if (s.kind === 'circle' || s.kind === 'ring' || s.kind === 'sector') shadow = this.shadowOf(h, s.x, s.y, it.size + this.markOutset);
    }
    // The hole of a shape that has one (kinds.ts, DrawItem.hole; kit/REQUESTS.md R81): the rules' box as it
    // stands, said as a box is said (footprint.ts, laneOf), beside the whole's or the footprint's own places.
    // A missile has none (footprint.ts, isShot: a holed shape is no missile).
    if (!shot) it.hole = holeOf(h.shape);
    it.form = h.phase;
    if (!shot) it.strikeBeat = h.strikeBeat;
    // A strike seen and hurting no more (src/contracts/world.ts, WorldItem.seen; Hazard.seen, read by the ONE
    // reading, seenSpent): 'spent' on its item of the ground, a mark or a notice; never on a shot's, never 'hurting'.
    if (!shot && seenSpent(h)) it.seen = 'spent';
    // A piece of a bolt of several, on the ground (its tell): the line of the whole, the same array on each
    // of the thing's pieces and on its shot (kinds.ts, DrawItem.boltPath; bolt-paths.ts).
    // With it the two numbers of the one line (boltNumbers).
    if (!shot && !this.boltPaths.none) {
      const line = this.boltPaths.of(thingOf(h));
      if (line !== undefined) {
        it.boltPath = line.path;
        this.boltNumbers(it, line, now, alpha);
      }
    }
    if (printed) it.mark = printed.kind;
    if (this.landCode === 'LA6' && h.owner === 'boss' && printed?.kind === 'fuse' && h.phase === 'tell')
      it.state = 'crucibleFuse';
    // The Thane's beat supplies a bare box, not the guard's own Cut-in
    // mark. Point down the locked lane only until the moving bite takes over.
    if (h.owner === 'boss' && h.attack === BROKEN_HUNT_COUNT && h.phase === 'tell' && s.kind === 'box')
      it.mark = 'chevrons';
    if (h.attack === WALL_SHATTER_RICOCHET && h.phase === 'tell' && this.fightNow?.own[WALL_SHATTER_RICOCHET_KEY]) {
      // The capsule is inset at both ends and can even run across a short
      // rebound. Keep the same wall contact and bearing as the flying shot.
      const ray = ricochetOwn(this.fightNow).shards.find(s => s.hazard === h.id);
      if (ray) {
        it.state = 'wallShatter';
        it.from = { x: ray.x0, y: ray.y0 };
        it.lineEnd = { x: ray.x1, y: ray.y1 };
      }
    }
    if (h.owner === 'boss' && h.attack === FALSE_MOORINGS && h.phase === 'tell' && s.kind === 'circle') {
      it.mark = 'mooring';
    }
    // The flock owns a damaging band, so its tell arrives as a hazard rather
    // than a director warning. Show the crossing train, not a boss's fill.
    if (h.phase === 'tell' && h.owner === 'enemies' && h.attack === 'Crow Sweep' && printed?.kind === 'stampede') {
      it.mark = 'chevronTrain';
    }
    // An aura about the body that made it (kinds.ts, AURA_MARK): where its line begins is said once his small
    // bar is listed (auraBegins), so the hazard and its maker are kept for this picture alone.
    if (printed && markFamilyOf(printed.kind) === AURA_MARK && s.kind === 'circle' && h.owner === 'enemies' && h.ownerId >= 0) this.auras.push(h.id, h.ownerId);
    // A swept fan's part that hurts (kinds.ts, DrawItem.part; src/contracts/world.ts, WorldItem.part, T52): on
    // a live fan whose printed word is of the sweep, the middle and the half angle of the rules' own live
    // shape, copied; the item's places and sizes stay the printed fan's (`s` above).
    // The five words more of T53 (frontPart): a beam's breadth from the tell's first tick and its way in the
    // strike, a head's middle and half angle, a band's angles and radii.
    if (printed) it.part = this.frontPart(h, printed);
    // A patch of a cast: the discs of the whole cast (kinds.ts, DrawItem.cast; castsOf).
    if (h.group !== undefined && isCastDisc(h)) {
      const discs = this.casts.get(h.group);
      // One disc alone is no cast: the patch is drawn as it stands.
      if (discs !== undefined && discs.length > 1) it.cast = discs;
    }
    // A box of a board: the boxes of the whole cast, told and live alike (kinds.ts, DrawItem.board; boardsOf).
    if (!shot && h.group !== undefined && h.shape.kind === 'box') {
      const boxes = this.boards.get(h.group);
      // One box alone is no board: the mark is drawn as it stands.
      if (boxes !== undefined && boxes.length > 1) it.board = boxes;
    }
    // The rules' two ticks of the mark (kit/REQUESTS.md R29): a painter reckons a live mark's age by them.
    it.liveAt = h.liveAt;
    it.endAt = h.endAt;
    // THE CARD OF THE MARK (the keeper's row O2565; the lead's sc65 of Dec 10, 2026, 1:08 AM MT; the
    // contract's clause at src/contracts/world.ts, WorldItem.card, "ON AN ITEM OF A HAZARD"): the code its
    // maker wrote on the hazard (src/sim/contract/types.ts, Hazard.card: the rules' one word for it), on every
    // row of it: a mark in its tell and its strike, a warning, a shot. Absent where he wrote none or '';
    // never read from his own bag (`own`). No `state`, `stateSince` or `until` comes with it.
    if (h.card !== undefined && h.card !== '') it.card = h.card;
    // stampHazards adds W3 after startReave. The Horned Warden also has a W3.
    if (!shot && h.owner === 'boss' && h.card === 'W3' && h.attack === 'Scimitar Reave' &&
        h.phase === 'live' && !it.seen && s.kind === 'sector' && this.landCode !== 'LA1') {
      it.reaveLand = this.landCode;
    }
    // A patch can outlive its maker. Use its own card and clock, not the next fight's.
    if (!shot && h.owner === 'boss' && h.phase === 'live' && !it.seen && !isNeutralHazard(h) &&
        this.landCode !== 'LA1' && s.kind === 'circle' && printed?.kind === 'patch' &&
        ((h.card === 'R1' && h.attack === 'Caltrop Spill') || (h.card === 'M3' && h.attack === 'Fall Back'))) {
      it.spillLand = this.landCode;
    }
    // The fan reserved the disk, so the deposited acid has no separate tell print.
    if (!shot && h.owner === 'boss' && h.attack === ACID_BACKWASH && this.landCode === 'LA3' &&
        h.phase === 'live' && !it.seen && !isNeutralHazard(h) && s.kind === 'circle') {
      it.mark = 'patch';
      it.card = ACID_BACKWASH;
      it.spillLand = this.landCode;
    }
    if (drum) { it.card = ROC_ROLL; it.mark = 'lane'; }
    if (h.attack === 'Cracked Step Plates' && printed?.kind === 'patch') it.card = h.attack;
    if (h.attack === 'Acid Glob and Puddle' && printed?.kind === 'patch') {
      it.card = 'Lingering Bile, LA3 Flanker, Skirmisher and Sapper';
    }
    if (h.card === CINDER_FALL) it.cinderTop = this.camera.y - this.camera.h / 2;
    if (h.attack === 'Venom Spray' && h.owner === 'boss' && h.shape.kind === 'capsule')
      it.state = 'venomSpray';
    if (h.attack === CHAIN_BLAST) {
      it.state = 'cinderBurst';
      // A kill removes the helper, not the armed ring. Leave its hot
      // core at the locked centre until the burst or a real cancellation.
      if (h.phase === 'tell' && this.fightNow?.own[CHAIN_BLAST_KEY]) {
        const husk = chainOwn(this.fightNow).husks.find(k => k.hazard === h.id);
        if (husk && !enemies.some(e => e.id === husk.id && !e.gone)) it.state = 'cinderCore';
      }
    }
    // R8 chooses at lock, not from the rider's position later in the tell.
    if (h.card === 'R8' && s.kind === 'sector' && h.own['dotted'] === true) it.lingeringSector = true;
    if (h.card === 'R6' && h.strikeBeat === 2 && h.phase === 'tell') it.firstLightPreview = printed?.preview === true;
    // The first frame of the second tell also has zero progress. The
    // locked preview flag, not the fill fraction, distinguishes them.
    if ((this.landCode === 'LA4' || this.landCode === 'LA6') && h.card === 'S4' && h.attack === 'Cross Swoop' &&
        h.phase === 'tell' && printed?.preview) it.state = 'crossSwoopPreview';
    let spawn = false;
    if (!shot && isNeutralHazard(h) && isSolidHazard(h)) {
      // The tell of a thing that will stand solid (kinds.ts, WARNING_SOLID): neutral, a look of its own, its
      // geometry said in `shape`.
      it.kind = 'warning';
      it.look = WARNING_SOLID;
      it.shape = shape;
    } else if (!shot && isPlainNeutral(h)) {
      // A hazard with an effect that is no solid (kinds.ts, WARNING_NEUTRAL): never under a danger look, a
      // look of its own, its geometry said in `shape`.
      it.kind = 'warning';
      it.look = WARNING_NEUTRAL;
      it.shape = shape;
      // A boss's spawn mark (types.ts, the neutral mark `spot`: "a neutral broken circle where a body will
      // stand"; today the lords' calling cards alone lay one for a boss, src/sim/boss/lords/frame.ts,
      // neutralMark) arrives as the entry mark (the lead's ruling of Dec 5, 2026, 7:30 AM MT;
      // LEAD-RULINGS.md LR328 (10): the two "name one mark"), its size the rules' radius; its turn below.
      // PICK (the ruling names the lords' marks; a hazard says no lord): every `spot` on a whole circle whose
      // owner is the boss. An enemy's `spot` (ENEMIES-behaviours.md l.367, the child spots) stays the
      // neutral mark the marks' painter draws in toward its centre. To undo: this one line.
      spawn = printed !== null && printed.kind === SPAWN_MARK && h.owner === 'boss' && s.kind === 'circle';
      if (spawn) it.look = ENTRY_MARK_LOOK;
      else if (printed?.kind === SPAWN_MARK && h.owner === 'enemies' && h.phase === 'tell') {
        const caster = ownerOf(enemies, h.ownerId);
        if (caster?.body === 'enemy_la8_gate_prelate') it.state = 'gateRaise';
        else if (caster?.body === 'enemy_la2_coven_hexer' && caster.form === 'regular' && h.attack === 'Raise')
          it.state = 'hexerRaise';
      }
      // The War Banner's outline (rally-outline.ts; kit/REQUESTS.md R129, the mapper's row O1315): the look
      // of its own and the shape word of the level's land, where a painter answers the look. Its place among
      // the marks is the hazard's (underMarks: under every other); every other field is as on any mark.
      // PICK (R131's rule of the pennant, kinds.ts, STATUS_RALLIED: "lists it only where a painter answers
      // it"; the look is no look of WARNING_LOOKS, which tests/world/marks/looks.test.ts holds equal to the
      // marks' painter's cases): with no painter for it the outline stays the look `neutral`, as before, and
      // the scene builds no stand-in of the outline's own. To undo: drop the ask of lookFor.
      else if (isRallyOutline(h) && lookFor('warning', RALLY_LOOK, h.phase)) {
        it.look = RALLY_LOOK;
        it.shape = this.rallyShape;
      }
    } else if (!shot && isNeutralHazard(h)) {
      // A mark that hurts nobody and has no effect (kinds.ts, isNeutralHazard: it deals nothing): the
      // warning of an event (the director's ground mark), drawn as a notice. The ring's gap is read from the
      // two keys the lead named (own.gapDir, own.gapL of src/sim/director/index.ts): a need of the contract.
      it.kind = 'warning';
      it.look = warningLook(shape);
      // The event it warns of, in the director's own word (kinds.ts, DrawItem.event; row O2126).
      const event = h.own['event'];
      if (typeof event === 'string') it.event = event;
      if (s.kind === 'ring') {
        // The ring's open gap: its bearing, and half its arc at the ring's middle (the gap's width over the radius).
        const gapDir = h.own['gapDir'];
        const gapL = h.own['gapL'];
        const mid = (s.rInner + s.rOuter) / 2;
        if (typeof gapDir === 'number' && typeof gapL === 'number' && mid > 0) {
          it.angle = gapDir;
          it.arc = Math.min(Math.PI, gapL / 2 / mid);
        }
      }
    } else {
      it.look = hazardLook(shape, h.class);
      // The body that laid it (kinds.ts, DrawItem.maker; R123; src/contracts/world.ts, WorldItem.maker, turned
      // for the edges by the lead's order of Dec 6, 2026, 10:03 PM MT: "maker on a bosss and a lords mark
      // (Hazard.ownerId names the body)"): the rules' own reading, makerOf (src/sim/contract/maker.ts), which
      // is the mark's ownerId wherever it names a body, whichever module owns the mark; none where no body
      // made it (the field's).
      if (!shot) {
        const maker = makerOf(h);
        if (maker !== null) it.maker = maker;
      }
    }
    it.t = this.toldShare(h, printed, now, alpha);
    if (h.owner === 'enemies' && h.card === RAM_TELL && h.phase === 'tell' && printed?.kind === 'lane' && !printed.preview) {
      // A hold delays liveAt but leaves tellAt at the original stamp.
      // Count down from release like the Ram's painted wind-up, even after thaw.
      const step = this.moments.heldSinceOf(h.ownerId) === undefined ? alpha : 0;
      it.t = clamp01((RAM_TICKS - (h.liveAt - now) + step) / RAM_TICKS);
    }
    if (h.owner === 'enemies' && h.card === HOUND_PAIR && h.phase === 'tell' &&
        printed?.kind === 'chevrons' && !printed.preview) {
      // Each cut locks separately. Only its release moves during Freeze,
      // so tellAt would count the hold as part of the chevrons' travel.
      const hound = enemies.find(e => e.id === h.ownerId);
      if (hound?.body === 'enemy_la1_gargoyle_hound') {
        const step = hound.stunUntil > now ? 0 : alpha;
        it.t = clamp01((HOUND_CUT_TICKS - (h.liveAt - now) + step) / HOUND_CUT_TICKS);
      }
    }
    // The base Captain's cone follows the painted axe's remaining wind-up.
    // Veterans can use the same heading for a shorter backhand.
    if (!this.veterans && h.owner === 'enemies' && h.card === CAPTAIN_CLEAVE && h.phase === 'tell' &&
        h.own['body'] === 'enemy_la1_ironclad_captain' && h.own['form'] === 'cone' && !printed?.preview) {
      const step = this.moments.heldSinceOf(h.ownerId) === undefined ? alpha : 0;
      it.t = clamp01((CLEAVE_TICKS - (h.liveAt - now) + step) / CLEAVE_TICKS);
    }
    if (printed?.kind === 'spark' && siegeLink(h)) {
      // liveAt is the *end* of this harmless mark, not the enemy hit.
      const at = h.own['at'];
      if (typeof at === 'number' && at > printed.from) it.t = clamp01((now + alpha - printed.from) / (at - printed.from));
      fitSiegeLink(it, this.camera);
    }
    // A spawn mark turns in place over its tell and stands turned through its strike (entry-marks.ts).
    if (spawn) it.angle = spawnMarkTurn(it.t);
    // THE LOCKED RING'S FENCE (fenceOf): on a mark of the ground whose grown circle passes the face, the face
    // itself, on this listing (the marks' painter's ask of Dec 6, 2026, 10:42 AM MT: "on the FIRST listing")
    // and so on its line's (list: every field of the first stands on the line). A missile in flight lies on
    // no ground and carries none.
    // PICK (the order says "a mark" and names no owner and no kind; src/contracts/world.ts gives the word to
    // "kinds hazard and warning"): every mark this lists on the ground, a boss's, an enemy's and the field's,
    // a danger and a notice alike. To undo: an owner or a kind asked here.
    // The boxes of the clip's walls on every other mark of the ground (wallsOf; OWED O3080).
    const boxed = !shot && shadow === undefined ? this.wallsOf(h, it.x, it.y, this.grownReach(it, shape === 'capsule')) : undefined;
    if (shadow !== undefined) it.paintCut = shadow.cut;
    else if (boxed !== undefined) it.paintCut = boxed.cut;
    if (!shot && this.fenceStands) {
      const f = this.fence;
      if (Math.hypot(it.x - f.x, it.y - f.y) + this.grownReach(it, shape === 'capsule') > f.r) it.paintCut = shadow !== undefined ? shadow.fenced : boxed !== undefined ? boxed.fenced : this.fenceCut;
    }
    return it;
  }

  /**
   * How far a hazard's tell has run at a picture, 0 to 1 (the item's `t`): 1 from the tick it is live.
   */
  private toldShare(h: Hazard, printed: HazardMark | null, now: number, alpha: number): number {
    if (h.phase !== 'tell') return 1;
    // A footprint shown ahead of its tell (types.ts l.655, HazardMark.preview: "shown as an outline only
    // and cannot hurt yet"; the lead's ruling of Dec 3, 2026, 8:14 AM MT: "a preview is drawn whole").
    // PICK (the seam has no word for an outline only): the mark at the first moment of its tell, `t` 0,
    // where nothing has grown; the item's `mark` says its kind. A need of the seam: a word.
    if (printed && printed.preview === true) return 0;
    // The tick its tell began: the one its maker wrote (Hazard.tellAt, H6), else the first the scene saw it.
    const from = h.tellAt ?? this.hazardSeen.get(h.id) ?? now;
    // G3 fills the landing ring with the lane, then holds it through the
    // shortened run. Its damage still starts at liveAt, when the ram lands.
    const fullAt = h.owner === 'boss' && h.card === 'G3' && h.attack === 'Wall Breaker' &&
      printed?.kind === 'ring' ? h.own['fullAt'] : undefined;
    const span = (typeof fullAt === 'number' ? fullAt : h.liveAt) - from;
    return span > 0 ? clamp01((now + alpha - from) / span) : 1;
  }

  /**
   * THE TWO NUMBERS OF A BOLT DRAWN AS ONE LINE (kinds.ts, DrawItem.boltTold and DrawItem.boltOver;
   * src/contracts/world.ts, the marks' painter's R-BOLT-1 and R-BOLT-2), on an item that carries the line:
   * the share of the FIRST piece's tell run at this picture, reckoned as that piece's own `t` is (toldShare),
   * 1 once it is told no more; and the count of the thing's pieces over from its first (bolt-paths.ts).
   * WITH THEM (DrawItem.boltGround; WorldItem.boltGround, the marks' painter's ask of Dec 9, 2026, 6:30 PM
   * MT): the count of the thing's pieces, from its first, listed on the ground no more (bolt-paths.ts).
   */
  private boltNumbers(it: DrawItem, line: BoltPath, now: number, alpha: number): void {
    const first = line.first;
    it.boltTold = first !== null ? this.toldShare(first, printedOf(first), now, alpha) : 1;
    it.boltOver = line.over;
    it.boltGround = line.ground;
  }

  /**
   * THE SHOTS OVER THE RIDER. A missile is an item of its own, as it was. A BOLT THE RULES LAY AS SEVERAL
   * PIECES (src/sim/contract/types.ts, Hazard.pieceOf; the lead's rulings of Dec 6, 2026, 12:29 PM MT, point
   * 3, and 1:00 PM MT, point 5: "list ONE shot a bolt with its head on the live piece of greatest flown")
   * is ONE item, under the thing's number (thingOf: the same on every tick of its flight, also after its
   * first piece is over), listed where its first live piece stands in the rules' list (boltShot).
   * The pieces are put together by the number and the first is never looked up (the word's sentence). A
   * first piece may say none: it is known for one by a piece after it that names it, asked only in a
   * picture in which some hazard says the word at all.
   */
  private shots(state: State, now: number, a: number): void {
    const hazards = state.hazards;
    // A hit removes the last swept segment before the crowd is painted.
    const impact = this.boltHit;
    if (impact?.at === now && impact.shot.shape.kind === 'capsule' && impact.shot.mouth &&
        !hazardPresent(hazards, impact.shot.id)) {
      const { x, y, shot } = impact;
      const bolt = this.item('shot', shot.id, x, y, impact.shot.shape.r);
      bolt.by = String(shot.own['by']);
      bolt.look = hazardLook('capsule', shot.class);
      bolt.form = 'live';
      bolt.x2 = x;
      bolt.y2 = y;
      bolt.from = impact.shot.mouth;
      bolt.angle = Math.atan2(y - bolt.from.y, x - bolt.from.x);
      bolt.flown = Math.hypot(x - bolt.from.x, y - bolt.from.y);
    }
    // Cleanup spends a landed Cinder Bead before list(). Finish its flight
    // at contact for this tick only, not on either newer lock in the band.
    const hit = this.beadHit;
    if (hit?.at === now && state.boss?.enemyId === hit.owner && state.boss.own[MARKSMAN_KEY]) {
      const shot = marksmanOwn(state.boss).shots.find(s => s.attack === 'burst' && s.liveAt <= now && now < s.endAt);
      if (shot && !hazardPresent(hazards, shot.id)) {
        const bead = this.item('shot', shot.id, hit.x, hit.y, shot.wideL / 2);
        bead.by = 'enemy_la6_ruin_arbalester';
        bead.look = hazardLook('capsule', 'Hit');
        bead.form = 'live';
        bead.x2 = hit.x;
        bead.y2 = hit.y;
        bead.angle = Math.atan2(shot.y1 - shot.y0, shot.x1 - shot.x0);
        bead.from = { x: shot.x0, y: shot.y0 };
        bead.flown = Math.hypot(hit.x - shot.x0, hit.y - shot.y0);
      }
    }
    let pieces = false;
    for (const h of hazards) {
      if (h.pieceOf === undefined || h.phase === 'spent') continue;
      pieces = true;
      break;
    }
    for (let i = 0; i < hazards.length; i++) {
      const h = hazards[i]!;
      const lane = bossLane(h, now, a);
      if (lane) {
        const missile = this.item('shot', h.id, lane.x, lane.y, lane.size);
        Object.assign(missile, lane);
        missile.look = hazardLook('capsule', h.class);
        continue;
      }
      const sun = solarPause(h);
      if (sun) {
        const orb = this.item('shot', h.id, sun.x, sun.y, sun.size);
        orb.card = h.card;
        orb.form = 'tell';
        orb.angle = sun.angle;
        if (sun.cross) orb.flags |= FLAG.veteran;
        orb.t = this.toldShare(h, null, now, a);
        continue;
      }
      if (h.phase === 'spent' || !isShot(h)) continue;
      if (!pieces || (h.pieceOf === undefined && !namedAfter(hazards, i))) {
        const shot = this.hazard(h, now, a, true, state.enemies);
        // The painted crystal leads the swept disk by more than a step.
        // Catch the parapet before the last step, or the point crosses it
        // and jumps back when stoppedJavelin supplies the break location.
        // Each fan ray can meet a different part of a newly raised ridge.
        // Keep the elite release pose; only the painted tip shares the stop.
        const arrow = (shot.by === 'enemy_la4_sun_cult_archer' &&
          (h.attack === 'Single Bolt' || h.attack === 'Fan Shot')) ||
          (shot.by === 'enemy_la1_brigand_crossbowman' && h.attack === 'Single Bolt');
        if (shot.by === 'enemy_la3_venom_toad' && h.own['stopped'] && h.shape.kind === 'capsule')
          shot.lineEnd = { x: h.shape.x1, y: h.shape.y1 };
        if (!shot.lineEnd && (arrow || (shot.by === 'enemy_la5_rime_javelineer' &&
            (h.attack === 'Single Bolt' || h.attack === 'Fan Shot')))) {
          const reach = settingNumber('shot_body_max_len_L');
          const ux = Math.cos(shot.angle), uy = Math.sin(shot.angle);
          const stop = arrow && h.own['stopped'] && h.shape.kind === 'capsule'
            ? { x: h.shape.x1, y: h.shape.y1 }
            : firstHit(solidsOf(state).filter(stopsShot), shot.x, shot.y,
              shot.x + reach * ux, shot.y + reach * uy, shot.size);
          // The arrow point meets the front rim of the disk. The crystal
          // breaks at the disk centre instead.
          if (stop) shot.lineEnd = arrow
            ? { x: stop.x + shot.size * ux, y: stop.y + shot.size * uy }
            : { x: stop.x, y: stop.y };
        }
      }
      else if (!flownBefore(hazards, i)) this.boltShot(hazards, i, now, a, state.enemies);
    }
  }

  /**
   * ONE shot for a bolt of several pieces, whose first live piece stands at `first` in the rules' list.
   * THE HEAD lies on the part of the line the bolt flies in this tick: the live pieces of the thing one
   * after the other (the list keeps the order laid, first piece first), each as its maker wrote it for
   * the tick, the place it was and the place it is. The picture's share of the tick is a share of their
   * whole length, so the head runs over a joint without a leap and stands, at the tick's last picture, at
   * the far end of the live piece of greatest flown. The item is that piece's as a missile's is (hazard):
   * its way the piece's, its mouth and its way flown the rules' words where the maker writes them
   * (Hazard.mouth, Hazard.flown: "along the path it flew"). Its second place is where the bolt was at the
   * tick's first moment: the first end of the first live piece.
   * With it the line of the whole where the scene saw the thing told (bolt-paths.ts; DrawItem.boltPath),
   * and from that line the mouth and the way flown where the maker writes none.
   * PICK (the ruling says "its head on the live piece of greatest flown" and no place between two ticks):
   * the share of the tick is laid over ALL the pieces live on it, not over the last alone, which would
   * leap the part of the earlier piece on a tick that crosses a joint. To undo: lay `alpha` on the last.
   * NOT SAID (a limit, in the report): `liveAt` and `endAt` are the head piece's own ticks; the rules
   * have no word of the ticks of the whole bolt.
   */
  private boltShot(hazards: readonly Hazard[], first: number, now: number, alpha: number, enemies: readonly Enemy[]): void {
    const lead = hazards[first]!;
    const thing = thingOf(lead);
    let whole = 0;
    let last = first;
    for (let k = first; k < hazards.length; k++) {
      const p = hazards[k]!;
      if (p.phase === 'spent' || thingOf(p) !== thing || !isShot(p)) continue;
      whole += stepOf(p);
      last = k;
    }
    let left = alpha * whole;
    let head = lead;
    let share = alpha;
    for (let k = first; k <= last; k++) {
      const p = hazards[k]!;
      if (p.phase === 'spent' || thingOf(p) !== thing || !isShot(p)) continue;
      const step = stepOf(p);
      head = p;
      if (k === last || (step > 0 && left <= step)) {
        share = step > 0 ? Math.min(1, left / step) : alpha;
        break;
      }
      left -= step;
    }
    const it = this.hazard(head, now, share, true, enemies);
    it.id = thing;
    const was = lead.shape;
    if (was.kind === 'capsule') {
      it.x2 = was.x0;
      it.y2 = was.y0;
    }
    const line = this.boltPaths.of(thing);
    if (line === undefined) return;
    it.boltPath = line.path;
    this.boltNumbers(it, line, now, alpha);
    if (head.mouth === undefined) it.from = line.mouth;
    if (head.flown === undefined) {
      const flown = this.boltPaths.flownTo(line, head.id, it.x, it.y);
      if (flown !== undefined) it.flown = flown;
    }
  }

  /**
   * THE PART OF A MARK THAT HURTS ON THIS TICK (kinds.ts, DrawItem.part; src/contracts/world.ts, WorldItem.part,
   * T52 and T53), copied from the state and never reckoned: the item's places and sizes stay the printed
   * mark's, whole. Word by word, by what the word says of itself (src/sim/contract/marks.ts, sweepTurnOf and
   * markFrontOf: no pointed word is compared by name here):
   *  - a swept fan (`sweep`, `sweep.against`) and a HEAD that turns across a fan (`sweep.head`,
   *    `sweep.against.head`), live: `angle` and `arc`, the live sector's `dir` and `halfAngle`;
   *  - a BEAM that turns across a fan (`sweep.beam`): `wide`, the breadth its maker wrote (Hazard.mark.wide),
   *    from the tell's first tick; live, `angle` beside it: the bearing of the capsule that hurts, from the
   *    fan's point;
   *  - a BAND, live: of a fan (`cone.front`) `angle`, `arc`, `inner` and `outer`; of a ring (`ring.front`)
   *    `inner` and `outer`: the live shape's own.
   * Undefined on every other word, in the tell of every word but the beam's, and where the live shape is not
   * the form its word asks (the rules hold a maker to it: marks.ts, sweepStrays and frontStrays; a painter
   * then "lays the whole mark as its family's") or a beam's mark carries no breadth.
   */
  private frontPart(h: Hazard, printed: HazardMark): DrawItem['part'] {
    const front = markFrontOf(printed.kind);
    const live = h.phase === 'live';
    const s = h.shape;
    if (front === 'beam') {
      const wide = printed.wide;
      if (wide === undefined) return undefined;
      if (live && s.kind === 'capsule') {
        const part = this.partFor(PART.beamLive);
        part.wide = wide;
        // The way as the contract measures it (world.ts: "ways in radians as atan2(y, x) of src/core/math.ts").
        part.angle = atan2(s.y1 - s.y0, s.x1 - s.x0);
        return part;
      }
      const part = this.partFor(PART.beam);
      part.wide = wide;
      return part;
    }
    if (!live) return undefined;
    if (front === 'head' || (front === null && sweepTurnOf(printed.kind) !== 0)) {
      if (s.kind !== 'sector') return undefined;
      const part = this.partFor(PART.fan);
      part.angle = s.dir;
      part.arc = s.halfAngle;
      return part;
    }
    if (front !== 'band') return undefined;
    if (s.kind === 'sector') {
      const part = this.partFor(PART.fanBand);
      part.angle = s.dir;
      part.arc = s.halfAngle;
      part.inner = s.rInner;
      part.outer = s.rOuter;
      return part;
    }
    if (s.kind === 'ring') {
      const part = this.partFor(PART.ringBand);
      part.inner = s.rInner;
      part.outer = s.rOuter;
      return part;
    }
    return undefined;
  }

  /** A part of this picture with the keys of the set `set` (PART_KEYS) and no other: from the pool, or made once. */
  private partFor(set: number): FrontPart {
    const pool = this.parts[set]!;
    const used = this.partsUsed[set]!;
    let part = pool[used];
    if (part === undefined) {
      part = {};
      for (const key of PART_KEYS[set]!) part[key] = 0;
      pool.push(part);
    }
    this.partsUsed[set] = used + 1;
    return part;
  }

  /**
   * What the walls leave of a clipped round mark, ring or sector (Hazard.clip, 'walls'; wall-clip.ts): its
   * pieces, or undefined where it is whole. `x`, `y`, `r`: the printed mark's middle (a sector's point) and
   * reach; `dir`, `half`: a sector's way and half angle (a round mark and a ring: 0 and half a turn). The cut is seen from
   * the middle the rules cut from, the middle of what hurts (src/sim/contract/clip.ts, clipCentre). Where
   * the printed mark's middle is another place (a footprint printed off what hurts) nothing is cut: no
   * wedge of the one middle says the other's ground, and whole is never less than what hurts. A need of the
   * contract where a maker ever prints such a mark with the key.
   */
  private clipOf(h: Hazard, x: number, y: number, r: number, dir: number, half: number): CutPiece[] | undefined {
    if (this.clipWallsNow.length === 0) return undefined;
    // A shape with a hole: the cut's middle is the whole's (wholeOf: a centre fills the hole).
    const centre = clipCentre(wholeOf(h.shape));
    if (centre === null || centre.x !== x || centre.y !== y) return undefined;
    let kept = this.clips.get(h.id);
    if (!kept || kept.x !== x || kept.y !== y || kept.r !== r || kept.dir !== dir || kept.half !== half) {
      kept = { x, y, r, dir, half, cut: wallCut(x, y, r, this.clipWallsNow, dir, half) };
      this.clips.set(h.id, kept);
    }
    return kept.cut ?? undefined;
  }

  /**
   * THE WALLS' SHADOW OF A CLIPPED MARK'S PAINT (kit/REQUESTS.md R128; src/contracts/world.ts,
   * WorldItem.paintCut, `wedges` and `boxes`; the marks' painter's figures of Dec 11, 2026, 2:23 AM MT): for
   * a round mark, a ring or a sector whose hazard carries the walls' clip, about its own place `x`, `y` out
   * to `reach` (its size and the paint's outset): the few wedges of wall-clip.ts, wallShadow, and the box of
   * every wall of the clip whose body stands nearer than `reach` (the contract's capsule, as `hole` says
   * one). Undefined where no wall stands that near (the grown mark is whole), and where the printed middle
   * is not the middle the rules cut from (clipOf: nothing is cut there).
   * PICK (the lead's word of Dec 6, 2026, 12:04 AM MT put the MAP's walls on the line alone, "so no pixel
   * of any paint moves"; the contract's `boxes` asks every solid of the clip on a mark, and the marks'
   * painter's measure is that wedges alone end the fill in a stair inside the wall's body): on a mark with
   * the walls' clip the first listing carries these boxes beside the wedges. To undo: leave `boxes` empty
   * in `cut` and `fenced` and keep them on `line`. ("And on no other" stood here until OWED O3080: wallsOf.)
   */
  private shadowOf(h: Hazard, x: number, y: number, reach: number): Shadow | undefined {
    if (this.clipWallsNow.length === 0) return undefined;
    const centre = clipCentre(wholeOf(h.shape));
    if (centre === null || centre.x !== x || centre.y !== y) return undefined;
    let kept = this.shadows.get(h.id);
    if (kept === undefined) {
      const boxes: PaintBox[] = [];
      const wedges: CutPiece[] = [];
      kept = {
        rev: -1, x: 0, y: 0, reach: 0, none: true, made: [],
        cut: { ring: undefined, boxes, wedges }, fenced: { ring: this.fence, boxes, wedges }, line: { ring: undefined, boxes: [], wedges },
      };
      this.shadows.set(h.id, kept);
    }
    if (kept.rev !== this.clipRev || kept.x !== x || kept.y !== y || kept.reach !== reach) {
      const boxes = kept.cut.boxes;
      boxes.length = 0;
      kept.none = wallShadow(x, y, reach, this.clipWallsNow, kept.cut.wedges) === null;
      if (!kept.none) {
        for (let i = 0; i < this.clipWallsNow.length; i++) {
          const w = this.clipWallsNow[i]!.shape;
          if (!(solidGap(w, x, y) < reach)) continue;
          const box = kept.made[boxes.length] ?? (kept.made[boxes.length] = { x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0 });
          boxes.push(boxInto(box, w));
        }
      }
      kept.x = x;
      kept.y = y;
      kept.reach = reach;
    }
    kept.rev = this.clipRev;
    return kept.none ? undefined : kept;
  }

  /**
   * THE BOXES OF THE CLIP'S WALLS ON EVERY OTHER MARK (OWED O3080, the lead's sc216 of Dec 11, 2026; src/
   * contracts/world.ts, WorldItem.paintCut, `boxes`: "every one that reaches the grown mark, and none that
   * lies clear of that circle ... They stand on a mark of any shape, with the hazard's clip or without";
   * `wedges`: "never a capsule or a box, which carry boxes alone"): for a mark of the ground that carries no
   * shadow (a mark without the walls' clip, of any shape; a lane with it; a round one with it whose printed
   * middle is not the rules'), the box of every wall of the clip whose body stands nearer its listed place
   * `x`, `y` than `reach`, the radius of the circle about the grown mark (grownReach). Undefined where no
   * wall stands that near, and nothing is kept for such a mark.
   * This takes back the second half of shadowOf's PICK ("and on no other"). MEASURED before it on three
   * stored rides (the record, O3080): the game lays unclipped marks at a map's wall.
   * PICK: a shot's item carries none, as it carries no fence (hazard, `shot`): the word is of a mark on the
   * ground. To undo: drop `!shot` where hazard asks this.
   * NOT DONE: the marks listed elsewhere than by hazard (a `warning`'s) carry none.
   */
  private wallsOf(h: Hazard, x: number, y: number, reach: number): WallBoxes | undefined {
    const walls = this.clipWallsNow;
    if (walls.length === 0) return undefined;
    let kept = this.firstWalls.get(h.id);
    if (kept !== undefined && kept.rev === this.clipRev && kept.x === x && kept.y === y && kept.reach === reach) return kept.none ? undefined : kept;
    let first = -1;
    for (let i = 0; i < walls.length && first < 0; i++) if (solidGap(walls[i]!.shape, x, y) < reach) first = i;
    if (kept === undefined) {
      if (first < 0) return undefined;
      const boxes: PaintBox[] = [];
      kept = { rev: -1, x: 0, y: 0, reach: 0, none: true, made: [], cut: { ring: undefined, boxes }, fenced: { ring: this.fence, boxes }, line: { ring: undefined, boxes: [] } };
      this.firstWalls.set(h.id, kept);
    }
    const boxes = kept.cut.boxes;
    boxes.length = 0;
    if (first >= 0) {
      for (let i = first; i < walls.length; i++) {
        const w = walls[i]!.shape;
        if (!(solidGap(w, x, y) < reach)) continue;
        boxes.push(boxInto(kept.made[boxes.length] ?? (kept.made[boxes.length] = { x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0 }), w));
      }
    }
    kept.none = first < 0;
    kept.x = x;
    kept.y = y;
    kept.reach = reach;
    kept.rev = this.clipRev;
    return kept.none ? undefined : kept;
  }

  /**
   * The cut of the LINE of a mark that carries the walls' boxes and no shadow (wallsOf), where a map's walls
   * cut the line too (lineOf; src/contracts/world.ts, WorldItem.line: "Every box of the first stands on the
   * second too"): the first's ring, its boxes and after them the map's walls'.
   */
  private boxedLine(first: DrawItem, walls: NonNullable<DrawItem['paintCut']>): DrawItem['paintCut'] {
    const kept = this.firstWalls.get(first.id);
    const mine = first.paintCut;
    if (kept === undefined || mine === undefined) return mine;
    const line = kept.line;
    line.ring = mine === kept.fenced ? kept.fenced.ring : undefined;
    line.boxes.length = 0;
    for (const box of kept.cut.boxes) line.boxes.push(box);
    if (walls.boxes) for (const box of walls.boxes) line.boxes.push(box);
    return line;
  }

  /**
   * The cut of the LINE of a mark that carries the walls' shadow, where a map's walls cut the line too
   * (lineOf; src/contracts/world.ts, WorldItem.line: "Every box of the first stands on the second too"):
   * the first's wedges and ring, its boxes and after them the map's walls'.
   */
  private shadowLine(first: DrawItem, walls: NonNullable<DrawItem['paintCut']>): DrawItem['paintCut'] {
    const kept = this.shadows.get(first.id);
    const mine = first.paintCut;
    if (kept === undefined || mine === undefined) return mine;
    const line = kept.line;
    line.ring = mine === kept.fenced ? kept.fenced.ring : undefined;
    line.boxes.length = 0;
    for (const box of kept.cut.boxes) line.boxes.push(box);
    if (walls.boxes) for (const box of walls.boxes) line.boxes.push(box);
    return line;
  }

  /**
   * The props of a lord's fight as the lords' reader gives them (lord-props.ts, lordProps; the lead's order of
   * Dec 3, 2026, 4:05 PM MT), each a `warning` of the look `neutral` with its geometry said in `shape`: none
   * of them hurts (src/sim/boss/lords/seam.ts, LordProp: a thing "for the picture"), so none wears a danger
   * look, and they lie under every hazard's mark. Its two ticks are the prop's own (`from`, `until`).
   *  - A seam (PROP_SEAM): the trail behind the lord's body, a thin lane from the seam's first end to his
   *    drawn place on it (trailOf).
   *    PICK (game-plan/ENEMIES-lords.md l.320, "a thin neutral trail": the plan names no width, and the
   *    lords' shape has none, "a capsule of no width, the line itself; its stroke is the picture's"): the
   *    stand-in's trace width (standin-style.ts, RATIO.traceWide) for its half width, a number of the
   *    picture alone. PICK (the marks' painter has no case for a seam, and a look added to WARNING_LOOKS
   *    with no case of his is red in his test): the look `neutral` with the shape `capsule`, which he draws
   *    as a neutral lane's broken sides. To undo both: a look of the seam's own when he has its case.
   *  - A solid prop (pikes) is a raised solid of the field when the field laid it (LordProp.barrier): it
   *    stands in state.field.barriers and is drawn from there (list: the raised solids); a false figure (PROP_COPY) is a body's picture and no mark (BossFight.figures, B14:
   *    laid among the bodies, row-figures.ts, lordFiguresOf). Neither is laid here.
   *  - Every other prop.
   *    PICK (the order says "the props" and names no rule for a kind the scene has no word for; the
   *    Sovereign's 'rim' is one, game-plan/ENEMIES-lords.md l.409, and src/sim/contract/types.ts l.1053 to
   *    l.1060 has the scene draw the warned rim): it is laid as the neutral mark of its own shape. To
   *    undo: skip it.
   * The ids are below zero, the first prop's the nearest to it: a prop has no id of the rules, and no
   * hazard's id is below zero (src/sim/contract/state.ts, takeId: the state's count, which goes up).
   */
  private lordProps(state: State, fight: BossFight, alpha: number): void {
    const props = lordProps(fight);
    if (props.length === 0) {
      // A phase hit or revive cancels F3's prop one tick before the Sovereign
      // refreshes it. The closing wall still owns the inward route.
      const ring = fight.ring;
      const resting = fight.stage === 'fight' && fight.own['step'] === 'rest';
      if ((fight.stage === 'break' || resting) && ring?.next && ring.next.r < ring.r) {
        const rim = this.item('warning', -1, ring.x, ring.y, ring.r);
        rim.look = WARNING_NEUTRAL;
        rim.shape = 'ring';
        rim.size2 = ring.next.r;
        rim.state = 'inward';
        rim.angle = Math.atan2(state.rider.pos.y - ring.y, state.rider.pos.x - ring.x);
        rim.t = 1;
        rim.liveAt = state.clock.tick;
        rim.endAt = state.clock.tick + 1;
      }
      return;
    }
    const body = enemyById(state, fight.enemyId);
    for (let k = 0; k < props.length; k++) {
      const p = props[k]!;
      if (p.solid || p.kind === PROP_COPY) continue;
      const s = p.shape;
      let it: DrawItem;
      if (p.kind === PROP_SEAM && s.kind === 'capsule') {
        this.runner.x = body ? lerp(body.prev.x, body.pos.x, alpha) : 0;
        this.runner.y = body ? lerp(body.prev.y, body.pos.y, alpha) : 0;
        const trail = trailOf(s.x0, s.y0, s.x1, s.y1, body ? this.runner : null);
        if (!trail) continue;
        it = this.item('warning', -1 - k, trail.x0, trail.y0, RATIO.traceWide);
        it.x2 = trail.x1;
        it.y2 = trail.y1;
      } else if (s.kind === 'circle') {
        it = this.item('warning', -1 - k, s.x, s.y, s.r);
      } else if (s.kind === 'capsule') {
        it = this.item('warning', -1 - k, s.x0, s.y0, s.r);
        it.x2 = s.x1;
        it.y2 = s.y1;
      } else if (s.kind === 'sector') {
        it = this.item('warning', -1 - k, s.x, s.y, s.rOuter);
        it.size2 = s.rInner;
        it.angle = s.dir;
        it.arc = s.halfAngle;
      } else if (s.kind === 'ring') {
        it = this.item('warning', -1 - k, s.x, s.y, s.rOuter);
        it.size2 = s.rInner;
        if (p.card === 'F3' && fight.ring?.next && state.clock.tick >= fight.ring.next.from) {
          it.state = 'inward';
          it.angle = Math.atan2(state.rider.pos.y - s.y, state.rider.pos.x - s.x);
        }
      } else {
        throw new Error(`The scene has no row for the shape "${(s as { kind: string }).kind}" of a lord's prop (${p.kind}, ${p.card})`);
      }
      it.look = WARNING_NEUTRAL;
      it.shape = s.kind;
      it.t = 1;
      it.liveAt = p.from;
      it.endAt = p.until;
    }
  }

  /** One mark of the scene's own, at `now` of the marks' count (Effect); none once its life is spent. */
  private effect(fx: Effect, now: number, alpha: number, rx: number, ry: number): DrawItem | null {
    if (now - fx.born >= fx.life) return null;
    const t = clamp01((now - fx.born + alpha) / fx.life);
    const it = this.item(fx.kind, fx.itemId ?? fx.id, fx.follow ? rx : fx.px !== undefined ? lerp(fx.px, fx.x, alpha) : fx.x, fx.follow ? ry : fx.py !== undefined ? lerp(fx.py, fx.y, alpha) : fx.y, fx.size);
    it.x2 = fx.x2;
    it.y2 = fx.y2;
    it.look = fx.look;
    it.t = t;
    it.value = fx.value;
    // The player's word on motion, on the marks a painter moves (the effects' painter's ask of Dec 3, 2026,
    // 2:43 PM MT: "set the bit on every `ring` item while the option is on (also `spark` and `burst`)").
    // But the shuffle dust (kinds.ts, RING_SHUFFLE_DUST: "Under Reduce Motion ...: the same item, unchanged"),
    // and the Badger's hoof dust (kinds.ts, RING_HOOF_DUST: the effects' painter's word, "`flags` 0").
    it.flags = this.reduceMotion && STILLED.includes(fx.kind) && !isShuffleDust(fx) && !isHoofDust(fx) ? fx.flags | FLAG.reduceMotion : fx.flags;
    // A number: how far it starts over its body. A spark: the radius of the body it struck (onEvent, enemyHit).
    // The ring of a stone's bounce: whether its `angle` tells a way (kinds.ts, WAY_TOLD), and the bounce's tick.
    it.size2 = fx.kind === 'number' ? numberLift(fx.overLook, fx.overForm, fx.overR) : fx.kind === 'spark' ? fx.overR : fx.wayTold === undefined ? 0 : fx.wayTold ? WAY_TOLD : WAY_NOT_TOLD;
    if (fx.since !== undefined) it.stateSince = fx.since;
    it.form = fx.form;
    it.angle = fx.angle;
    if (fx.kind === 'ring' && fx.look === 'heal' && fx.value > 0) {
      it.angle = this.facingMarkAngle;
      const { x, y } = mealLabel(it), h = it.size;
      this.mealBox = { x0: x - .35 * h, x1: x + (.7 * String(it.value).length + .35) * h,
        y0: y - .5 * h, y1: y + .5 * h };
    }
    if (fx.contactR) {
      // Keep the feet as the depth sort point. Put the glint on the near
      // shoulder, with less vertical travel on the foreshortened chest.
      it.x -= .6 * fx.contactR * Math.cos(fx.angle);
      it.y -= .3 * fx.contactR * Math.sin(fx.angle);
    }
    if (fx.way !== undefined) it.facing = fx.way;
    if (fx.faced !== undefined) it.facing = fx.faced;
    if (fx.line !== undefined) it.state = fx.line;
    if (fx.deathElement) it.what = fx.deathElement;
    if (fx.said !== undefined) it.state = fx.said;
    if (fx.siegeLink) fitSiegeLink(it, this.camera);
    return it;
  }
}

function chimeLift(x: number, y: number, rx: number, ry: number): number {
  return Math.abs(rx - x) < .92 && ry > y - 1.2 && ry < y + .92 ? y - ry + 1.88 : 0;
}

/**
 * The mutation line whose circle the rules laid about a body on the tick of its death, at the place it
 * fell: the id of the line as the rules name its shapes (`mutation_<line>`, src/sim/contract/types.ts,
 * WeaponShape.weapon), read from the rules' list of shapes as it stands on that tick; undefined where none
 * lies there. Today the one such shape is the Blight line's spread (src/sim/weapons/mutation.ts: "the
 * spread's circle about the fallen body, on its one tick", `from` the tick, its middle the kill's place).
 * Stunned bodies can die on the same spot. Only the triggering corpse gets the spread;
 * circles recorded before the source was named still use the position match.
 */
function lineAbout(state: State, tick: number, id: number, x: number, y: number): string | undefined {
  for (const sh of state.shapes ?? NO_SHAPES) {
    if (sh.from !== tick || sh.shape.kind !== 'circle' || !isMutationLine(sh.weapon)) continue;
    if (sh.spreadFrom !== undefined && sh.spreadFrom !== id) continue;
    if (sh.shape.x === x && sh.shape.y === y) return sh.weapon;
  }
  return undefined;
}

/**
 * The direction of a blow that landed at (x, y), in radians: the way from the rider to that place; where the
 * two are one place, the way he faces.
 * PICK (src/sim/contract/events.ts, enemyHit and enemyKilled: each names the place the blow landed and the
 * weapon, and neither the place it came from nor its way; kit/REQUESTS.md R15): every blow is the rider's
 * and is taken as dealt from where he stands, the way the scene's own trace of a hit runs. A shot that
 * flew another way, a blade that swept, a burn and a field's clearing are read the same until the events
 * carry the blow's own way: a need of the rules' contract.
 */
function blowAngle(state: State, x: number, y: number): number {
  const r = state.rider.pos;
  const dx = x - r.x;
  const dy = y - r.y;
  return dx !== 0 || dy !== 0 ? Math.atan2(dy, dx) : aimAngle(state);
}

const NO_SOLIDS: readonly Solid[] = [];
const NO_SHAPES: readonly WeaponShape[] = [];

/**
 * True for the item of a mutation line's circle that the rules list for one tick alone (R91): the Blight's
 * spread and puff, and each other line's circle of one tick (src/sim/weapons/mutation.ts lays them
 * `from: m.now, until: m.now`). R233 (kit/REQUESTS.md; the lead's ruling of Dec 10, 2026, 11:11 PM MT: "the
 * circle of the Wildfire Volleys burst is kept for the bursts own time"): the Volley's burst too, the one
 * circle its weapon lists (src/sim/weapons/cinder_hatchets.ts l.79, for one tick).
 */
function isLineFlash(it: DrawItem): boolean {
  return it.shape === 'circle' && it.until !== undefined && it.until === it.stateSince && (isMutationLine(it.look) || it.look === VOLLEY_LOOK);
}

/** The weapon whose evolved form, the Wildfire Volley, bursts: the rules' own id of it (src/sim/weapons/cinder_hatchets.ts). */
const VOLLEY_LOOK = 'cinder_hatchets';

const BOW_LIFT_L = 2.4;

export function mountedBowShot(state: State, alpha: number, release?: { tick: number; angle: number }): DrawItem['bowShot'] {
  const slot = state.build.weapons.find(w => w.item === 'longbow' || w.item === 'the_wild_hunt');
  const own = slot?.own;
  const start = own?.['startAt'], next = own?.['nextAt'];
  if (!own || typeof start !== 'number' || start < 0 || typeof next !== 'number') return;
  const now = state.clock.tick;
  if (own['loosed'] === false) {
    // The target isn't locked until release. Use the weapon's own ordering while tracking.
    const at = state.rider.pos;
    const foes = aimable(state);
    const marks = own['marks'];
    const marked = slot?.item === 'the_wild_hunt' && Array.isArray(marks)
      ? nearest(foes.filter(e => marks.some(m => Array.isArray(m) && m[0] === e.id)), at, num('aim_reach_strongest_L'))
      : undefined;
    const target = marked ?? nearest(foes, at, num('aim_reach_nearest_L'));
    if (!target) return;
    const scale = animScale((next - start) * stepSeconds(), num('w_longbow_anim_s'));
    const span = Math.max(1, ticksOf(num('w_longbow_windup_s') * scale));
    const dx = target.pos.x - at.x, dy = target.pos.y - at.y;
    return { angle: dx || dy ? Math.atan2(dy, dx) : aimAngle(state), pull: clamp01((now + alpha - start) / span) };
  }
  // A cancelled draw has no flight. Older volleys cannot release a later draw.
  if (release && release.tick >= start && release.tick <= now && now - release.tick <= 2) {
    return { angle: release.angle, pull: 0 };
  }
  const arrow = state.shapes?.find(sh => sh.weapon === slot?.item && isArrowStep(sh) && sh.from >= start);
  if (arrow?.shape.kind !== 'capsule' || now - arrow.from > 2) return;
  const { x0, y0, x1, y1 } = arrow.shape;
  return { angle: Math.atan2(y1 - y0, x1 - x0), pull: 0 };
}

function isArrowStep(sh: WeaponShape): boolean {
  return sh.flight === true && sh.shape.kind === 'capsule' && (sh.weapon === 'longbow' || sh.weapon === 'the_wild_hunt');
}

/**
 * Whether a short show of the rules runs out on the scene's own clock where the world stands, by the word of
 * kinds.ts (SHOW_RUNS_OUT_WHEN): `spent` is true of it on its last tick; `ended` after a run's end.
 */
function showRunsOut(spent: boolean, ended: boolean): boolean {
  if (SHOW_RUNS_OUT_WHEN === SHOW_RUNS_OUT.always) return true;
  if (ended) return true;
  return SHOW_RUNS_OUT_WHEN === SHOW_RUNS_OUT.spent && spent;
}

/** A box of the last wing sweep as the rules laid it on the sweep's tick (model.ts, wing; kinds.ts, WING_LOOK). */
interface WingBox { id: number; slot: number; form: string; x: number; y: number; hx: number; hy: number; wide: number; facing: 1 | -1; angle: number }

// Never reselect by proximity: another foe may have crossed the strike point.
function placeThread(state: State, thread: NonNullable<WeaponShape['thread']>, it: DrawItem, a: number, reduced: boolean): void {
  // Only a return to the same victim travels out and back. Two foes can share a foot point.
  if (thread.from === thread.to) it.what = reduced ? undefined : 'return';
  for (const end of ['from', 'to'] as const) {
    const id = thread[end];
    if (id === null) continue;
    const body = enemyById(state, id);
    const live = body && !body.gone && body.hp > 0;
    const pos = live ? body.pos : state.departed.find(d => d.enemyId === id)?.pos;
    if (!pos) continue;
    const x = live ? lerp(body.prev.x, pos.x, a) : pos.x;
    const y = live ? lerp(body.prev.y, pos.y, a) : pos.y;
    if (end === 'from') { it.x = x; it.y = y; }
    else { it.x2 = x; it.y2 = y; }
  }
}

function catchUntil(state: State, id: number): number | undefined {
  const body = enemyById(state, id);
  return body && !body.gone && body.hp > 0 && body.shown?.includes('root') ? sharedStatus(body).rootUntil : undefined;
}

/** A weapon's shape as the scene last saw it in the rules' list (model.ts, shapesSeen). */
interface SeenShape {
  flailHand?: 1 | -1;
  breathReleased?: boolean;
  thread?: WeaponShape['thread'];
  crestArc?: boolean;
  perch?: string;
  fireballLaunch?: { x: number; y: number };
  clusteredImpact?: boolean;
  cometLaunch?: { id: number; tick: number; x: number; y: number };
  bow?: { x: number; y: number; x0: number; y0: number; span: number; coverAt?: number };
  glaiveBearing?: number;
  stone?: { x: number; y: number };
  glaiveTurn?: { tick: number; x: number; y: number };
  caught?: readonly { id: number; until: number }[];
  tick: number; dx: number; dy: number; sense: 1 | -1; item: DrawItem;
  swordFacing?: 1 | -1 | undefined;
  /** A whole round's angle on the first tick the scene saw it (roundAngle; row O3674), `undefined` on every other shape. */
  firstAngle: number | undefined;
  /**
   * The rules' `until` of it at `tick`; whether it is a short show of the rules (SceneModel.isShortShow); and
   * whether it RUNS OUT on the scene's own clock where the world stands (kinds.ts, SHOW_RUNS_OUT_WHEN).
   */
  until: number; show: boolean; runs: boolean;
  /** What the world had stood, in the gate's ticks, when its show's clock began; and when it left the rules' list, -1 while it is in it. */
  base: number; left: number;
  /**
   * A stamp of a trail (kinds.ts, TRAIL_STAMP; row O2797): its number in its unbroken run, and the ids of the
   * stamp laid before it and of the one laid after it in that run; NO_STAMP each where there is none, and
   * all three on a shape that is no stamp (SceneModel.countStamp).
   */
  nth: number; before: number; after: number;
}

/** No stamp, and no number of a stamp (SeenShape.nth, before, after): the rules count a shape's id from one (src/sim/weapons/frame.ts, writeShapes). */
const NO_STAMP = -1;

/** 1 for a regular or an elite in its tell or its strike (Enemy.act), 0 for every other body: the bodies' order (list). */
/**
 * Where a living body lies among the standing solids: 0 by its feet; 1 aloft, over every solid and under
 * the bodies that wind up (game-plan/GAME-PLAN-systems.md l.451, "fliers pass over"; BUILD-57, point 9 (e),
 * "A flyer is drawn over every solid"; Enemy.pose, the contract's own word since contract 3); 2 winding up
 * or striking; 3 the planted Chime-Staff.
 * PICK (no line orders a flier against a body that winds up): the wind-up stays on top, as it was. To undo:
 * the two numbers.
 */
function over(e: Enemy, now: number): number {
  // The staff borrows its holder's tell, so winds() cannot see it. Keep
  // the fracture bar and the toll above both the crowd and the Caller.
  if (e.form === PART_FORM && e.body === 'enemy_la8_chime_caller' && e.parent !== undefined) return 3;
  return winds(e, now) !== 0 ? 2 : e.pose === POSE_ALOFT ? 1 : 0;
}

// Hammer is a second boss body, not an attachment. Its flinch belongs to the struck id, not the shared bar.
function showsBossFlinch(it: DrawItem): boolean {
  return it.form === BOSS_FORM || (it.form === 'giant' && (
    it.look === 'enemy_la1_giant_boar_raider' || it.look === 'enemy_la1_giant_gargoyle_hound'
    || it.look === 'enemy_la1_giant_battering_rammer' || /^enemy_la[2-8]_/.test(it.look)))
    || (it.form === PART_FORM && it.look === 'enemy_la6_twin_forge_wardens');
}

/**
 * 1 for a regular or an elite in its tell or its strike, 0 for every other body, and 0 for a body the rules
 * HOLD at the tick `now` (Enemy.stunUntil past it; the mapper's row O1636, the lead's ruling of Dec 5, 2026,
 * 12:21 PM MT, on the second eye's stills of 1:21 PM MT: a hound frozen in its tell lay over the Giant that
 * stood in front of it). The rules stop a held body with its act as it was (src/sim/enemies/index.ts, think),
 * so its tell would keep it over the pack through the whole hold.
 * PICK (game-plan/ENEMIES-behaviours.md l.81, "The wind-up is the warning", orders no body over another and
 * says nothing of a held body): a held body warns of nothing, and is laid by its feet until the hold ends.
 * To undo: the one condition on stunUntil.
 */
function winds(e: Enemy, now: number): number {
  const act = e.act;
  return act !== undefined && now >= e.stunUntil && (act.state === 'tell' || act.state === 'strike') && WIND_UP_FORMS.includes(e.form) ? 1 : 0;
}

/**
 * What a flown circle says in `arc` where its shape says no `sinceTurn`: not told (shapeInto, below).
 * PICK (the contract says "below 0" and names no value): -1. A reader asks whether `arc` is below 0, never
 * what it is. To undo: another value below 0 here; tests/scenes/level/rune-stones.test.ts asks for below 0 alone.
 */
const ARC_NOT_TOLD = -1;

/**
 * How far a newborn stone's `sinceTurn` may lie from its way from the knight's place and still be read as
 * that way, in L (newbornFromKnight). No number of the game: the slack of two sums of the machine.
 * PICK (no line of the plan names it): a millionth of L, far under a pixel at any view. To undo: this number.
 */
const NEWBORN_WAY_SLACK_L = 1e-6;

// The bounce beat names the end of the step, not the point where the rim
// touched the parapet. Only undo the distance actually flown after that turn.
// The camera edge can overtake the rider's box as a ring locks or breaks.
// A foe hit or a return keeps its own marker.
function stoneRailContact(state: State, e: Extract<SimEvent, { type: 'weaponFired' }>) {
  const bounds = state.field.bounds;
  if (e.way === undefined) return;
  const dx = Math.cos(e.way), dy = Math.sin(e.way);
  for (const sh of state.shapes ?? NO_SHAPES) {
    if (sh.weapon !== e.weapon || sh.slot !== e.slot || !sh.flight || !sh.sinceTurn) continue;
    const p = sh.shape;
    if (p.kind !== 'circle' || p.x !== e.pos.x || p.y !== e.pos.y) continue;
    const x = p.x - dx * sh.sinceTurn, y = p.y - dy * sh.sinceTurn;
    const v = state.view, at = state.rider.pos, half = num('w_runestones_box_L') / 2;
    const edgeX = dx > 0 ? Math.max(at.x - half, v.x - v.w / 2, (bounds?.x0 ?? -Infinity) + p.r)
      : Math.min(at.x + half, v.x + v.w / 2, (bounds?.x1 ?? Infinity) - p.r);
    const edgeY = dy > 0 ? Math.max(at.y - half, v.y - v.h / 2, (bounds?.y0 ?? -Infinity) + p.r)
      : Math.min(at.y + half, v.y + v.h / 2, (bounds?.y1 ?? Infinity) - p.r);
    if ((Math.abs(dx) > NEWBORN_WAY_SLACK_L && Math.abs(x - edgeX) <= NEWBORN_WAY_SLACK_L) ||
        (Math.abs(dy) > NEWBORN_WAY_SLACK_L && Math.abs(y - edgeY) <= NEWBORN_WAY_SLACK_L)) {
      return { id: sh.id, born: sh.from, x, y };
    }
  }
}
/**
 * Whether a shape the scene sees for the first time is a Rune Stone BORN ON THIS TICK ONE STEP FROM THE
 * KNIGHT: it flies, its `from` is this tick, and the rules' own word of how far it has flown (`sinceTurn`) is
 * its way from the knight's place (src/sim/contract/types.ts, WeaponShape.from and sinceTurn; the stone is
 * made so, src/sim/weapons/rune_stones.ts). `it` is the shape's item as shapeInto laid it.
 * PICK (no line of the plan says where a newborn shape was the tick before; the contract's `sinceTurn` on the
 * tick of the release is the first step, measured from the place it was released): the scene reads the place
 * of the release as the knight's place for the Rune Stones alone, the one weapon whose builder has said so,
 * and ONLY where that word and the way from him agree, so it makes up no move the rules do not say; a stone
 * that says no `sinceTurn`, one seen later than its `from`, one made elsewhere and every other weapon's shape
 * stand as before. To undo: return false here.
 */
function newbornFromKnight(sh: WeaponShape, it: DrawItem, knight: { x: number; y: number }, now: number): boolean {
  if (sh.weapon !== RUNE_STONES_LOOK || sh.flight !== true || sh.from !== now) return false;
  if (sh.sinceTurn === undefined) return false;
  return Math.abs(Math.hypot(it.x - knight.x, it.y - knight.y) - sh.sinceTurn) <= NEWBORN_WAY_SLACK_L;
}

// Only the tips follow the marked bodies. Never move the death origin or seek a replacement.
function spreadAt(state: State, cast: DrawItem['cast'], a: number): DrawItem['cast'] {
  return cast?.flatMap(target => {
    if (target.recipient === undefined) return [target];
    const e = enemyById(state, target.recipient);
    if (!e || e.gone) return [];
    return [{ ...target, x: lerp(e.prev.x, e.pos.x, a), y: lerp(e.prev.y, e.pos.y, a) }];
  });
}

/**
 * A weapon's shape of the rules laid into an item, as the rules hold it at their tick (src/contracts/world.ts,
 * WorldItem.shape, says which field carries what). The item's kind, id, `t`, `facing` and `endAt` are the caller's.
 */
function shapeInto(it: DrawItem, sh: WeaponShape): void {
  const s = sh.shape;
  it.look = sh.weapon;
  it.form = sh.form;
  it.value = sh.slot;
  it.shape = s.kind;
  it.state = sh.phase;
  it.stateSince = sh.from;
  it.until = sh.until;
  // The weapon's word of which of its shapes it is, as the rules say it (src/contracts/world.ts,
  // WorldItem.what: "on kind shape the weapon's word ... where the weapon said one; absent where none was
  // said"): no word made, none changed.
  it.what = sh.what;
  it.cast = sh.cast;
  it.size2 = 0;
  it.angle = 0;
  it.arc = 0;
  switch (s.kind) {
    case 'circle':
      it.x = s.x; it.y = s.y; it.x2 = s.x; it.y2 = s.y; it.size = s.r;
      // A FLOWN CIRCLE SAYS HOW FAR IT HAS FLOWN SINCE ITS TURN (T55; src/contracts/world.ts, at `shape`: "on a
      // flown circle `arc` how far it has flown since its way last turned, in L, to its place on this tick
      // (WeaponShape.sinceTurn ..., handed on as the rules say it)"): the rules' own word, the same at every
      // picture of the tick. NOT TOLD IS BELOW 0 (kit/REQUESTS.md R229, the lead's sc194 of Dec 10, 2026,
      // 8:51 PM MT; the contract's sentence at the contract builder's 82078d3f: "`arc` 0 on a flown circle:
      // nought, the tick of a turn or of the release, and no trace is laid behind it on that tick. `arc` below
      // 0 on a flown circle: not told (its shape says no `sinceTurn`), and the trace is then drawn as before
      // the word; a circle of no flight carries 0 in `arc`, as before the word"): a flown circle whose shape
      // says none says ARC_NOT_TOLD, so 0 is said at a turn alone. A circle of no flight keeps 0.
      // To undo: the second half of this line (0 where the shape says none).
      if (sh.flight === true) it.arc = sh.sinceTurn !== undefined ? sh.sinceTurn : ARC_NOT_TOLD;
      break;
    case 'capsule':
      it.x = s.x0; it.y = s.y0; it.x2 = s.x1; it.y2 = s.y1; it.size = s.r;
      break;
    case 'sector':
      it.x = s.x; it.y = s.y; it.x2 = s.x; it.y2 = s.y; it.size = s.rOuter; it.size2 = s.rInner; it.angle = s.dir; it.arc = s.halfAngle;
      break;
    case 'ring':
      it.x = s.x; it.y = s.y; it.x2 = s.x; it.y2 = s.y; it.size = s.rOuter; it.size2 = s.rInner;
      break;
    case 'box':
      it.x = s.x; it.y = s.y; it.x2 = s.x + s.hx; it.y2 = s.y + s.hy; it.size = s.w; it.angle = Math.atan2(s.hy, s.hx);
      // A box with no length is its own middle only (the manager's word in the lead's order of Dec 3, 2026,
      // 4:12 PM MT: "V1's box with no length: yes, if every reader of the box reads it so"; footprint.ts,
      // laneOf, reads a hazard's so): nothing as wide as the box is given for it.
      if (s.hx === 0 && s.hy === 0) it.size = 0;
      break;
    default:
      throw new Error(`The scene has no row for the weapon's shape "${(s as { kind: string }).kind}" (shape ${sh.id} of ${sh.weapon})`);
  }
}

/** A part as the scene fills one (kinds.ts, DrawItem.part): the keys of its set and no other. */
type FrontPart = { angle?: number; arc?: number; wide?: number; inner?: number; outer?: number };
/**
 * The sets of keys a part carries, word by word (src/contracts/world.ts, WorldItem.part), and the place of
 * each in PART_KEYS: a swept fan's and a head's; a beam's in its tell; a beam's in its strike; a fan's band;
 * a ring's band.
 */
const PART = { fan: 0, beam: 1, beamLive: 2, fanBand: 3, ringBand: 4 } as const;
const PART_KEYS: readonly (readonly (keyof FrontPart)[])[] = [['angle', 'arc'], ['wide'], ['wide', 'angle'], ['angle', 'arc', 'inner', 'outer'], ['inner', 'outer']];

/**
 * The sense of a sector's sweep: 1 = clockwise as the player sees it, -1 = against the clock; 1 for every
 * other shape. The rules give a shape no field for it (kit/REQUESTS.md R24): the plan names it
 * (game-plan/BALANCE-weapons.md l.124: cut 1, on the left side, sweeps from the left of the facing to the
 * right; cut 2 mirrors it; the evolved third cut is a full circle turning clockwise), so a sector whose
 * middle lies to the knight's left of his facing sweeps to his right, with the clock, and one whose middle
 * lies to his right sweeps against it. `face` is the way his forward weapons go as an angle (aim.ts), of any
 * direction: the rules lay the cut about that way (src/sim/weapons/frame.ts, facingAngle), not about a side.
 * PICK (the same line; a sector's middle may lie on the facing itself, as the whole round's does where its
 * owner writes it so): a sector that is the whole round, and one whose middle is neither to the left nor to
 * the right, turn clockwise, the one sense the plan names for a round.
 */
function sweepSense(sh: WeaponShape, face: number): 1 | -1 {
  const s = sh.shape;
  if (s.kind !== 'sector' || s.halfAngle >= Math.PI - 1e-9) return 1;
  // The side of the middle: the sine of its turn from the facing, in the sense of the left.
  const side = Math.sin(s.dir - face) * Math.sign(leftOf(0));
  // To the left: side > 0. A sweep from the left to the right turns the way of the right: with the clock.
  if (side > SIDE_EPS) return CLOCKWISE === 1 ? 1 : -1;
  if (side < -SIDE_EPS) return CLOCKWISE === 1 ? -1 : 1;
  return 1;
}

/**
 * The sense a shape says for its life, found on the first tick the scene sees it (row O3669): that of the
 * aim of that tick (sweepSense), but for a cut that follows its tell.
 * PICK (game-plan/BALANCE-weapons.md l.124 names the sense of each cut and is silent on the tick it is read
 * on; the rules give a shape no kept aim, kit/REQUESTS.md R24): a sector first seen says the sense kept by
 * another sector of the same slot with the same middle and half angle that the scene saw on this
 * tick or the tick before, where there is one: the rules lay a cut's tell and the cut itself as two shapes
 * on one arc (src/sim/weapons/greatsword.ts), the cut beginning the tick after its tell ends, and he may
 * turn inside the wind-up. Of several, the one the scene saw first. To undo: the loop (every sector first
 * seen then says the sense by the aim of its own first tick).
 */
function matchingSector(sh: WeaponShape, seenAll: ReadonlyMap<number, SeenShape>, now: number): SeenShape | undefined {
  const s = sh.shape;
  if (s.kind === 'sector') {
    for (const [id, was] of seenAll) {
      const it = was.item;
      if (id === sh.id || was.tick < now - 1 || it.shape !== 'sector') continue;
      if (it.value === sh.slot && it.angle === s.dir && it.arc === s.halfAngle) return was;
    }
  }
}

/**
 * The angle a whole round says as its first (DrawItem.firstAngle; row O3674, the lead's scene248 of Dec 13,
 * 2026, 7:56 AM MT): the middle of a sector whose half angle is pi or more, as the rules say it on this
 * tick (the item's `angle`, shapeInto); `undefined` for every other shape.
 */
function roundAngle(sh: WeaponShape): number | undefined {
  return sh.shape.kind === 'sector' && sh.shape.halfAngle >= Math.PI - 1e-9 ? sh.shape.dir : undefined;
}

/** Under this sine a sector's middle is on the facing or straight behind it: a rounding of an angle, not a side. */
const SIDE_EPS = 1e-9;

/**
 * The tick a solid was cleared by a lord's ring, or undefined for one that stands: the field stamps
 * `Solid.clearedAt` on the cleared entries of state.field.solids (CONTRACT 3).
 */
export function clearedAtOf(solid: Solid): number | undefined {
  return solid.clearedAt;
}

/** A shot: a live capsule that is spent by its first landed hit. It flies over the bodies. */
/** A place of two numbers in a thing of unknown shape, or null. */
function placeIn(v: unknown): { x: number; y: number } | null {
  if (typeof v !== 'object' || v === null) return null;
  const { x, y } = v as { x?: unknown; y?: unknown };
  return typeof x === 'number' && typeof y === 'number' ? { x, y } : null;
}

/**
 * The one spot the ring is drawn on, faint and locked, which is the camera's aim as well (addendum 007, rule
 * 6: "neither the faint ring nor the picture moves by a step in one frame"; Decision 137: "the scene's ring,
 * faint and locked, and the camera's aim read it and nothing else"). The lead's order of Dec 3, 2026, 4:38 AM
 * MT: the fight's own field `ringShown` where it stands (CONTRACT 3, src/sim/contract/types.ts, BossFight),
 * else the same name in the fight's bag (where the boss module wrote it before that cut and keeps it beside
 * the field until the lead says: src/sim/boss/index.ts, "ringShown is the spot of this tick, for the
 * scene"), else the rules' ring itself. Call it only for a fight with a ring.
 */
export function shownRing(fight: BossFight): { x: number; y: number } {
  return fight.ringShown ?? placeIn(fight.own['ringShown']) ?? fight.ring!;
}

/**
 * How far over a body's middle (over its feet, where a painter lays the body) the middle of its health mark
 * lies AT ITS REST, in L: clear of the body as drawn over a painted body (R12), and where the stand-in's own
 * top is over a stand-in.
 * Over a painted body: the mark's own gap, one fill-height, over the highest the body is drawn AS IT WALKS
 * AND AS IT STANDS (restTopOf), the same in every pose, so that the mark does not bob with his stride (the
 * lead's ruling of Dec 6, 2026, 12:57 AM MT, point 3: "The elite's bar a body's height over his head ...
 * the bar sits a few pixels over the top of his drawn body at every view"). The list lifts it higher for a
 * picture in which he is drawn up into it (list, the health marks), so it lies on no raised weapon.
 * Before that ruling it stood over the ONE top of a body, its highest over all its poses (BUILD-37, point 5:
 * src/world/bodies/top.ts, bodyTopL): a blade raised in one key of one attack, most of a body over his head
 * as he walks. That number is still read where the body's painter lays nothing to measure (a painter whose
 * pack is not entered), and after it the drawn length of the body's class.
 * The lines the draw makes round an elite (a few device px) are not in the measure (measure.ts, Drawn); the
 * mark's gap stands over them, as it did.
 * PICKS (the ruling names no gap in pixels and no pose): (a) "a few pixels" is the gap the mark has had over
 * its top since BUILD-37, one fill-height: tests/scenes/level/bar-over-body.test.ts holds it over one device
 * pixel and under the mark's own height; (b) "the top of his drawn body" is his top as he walks and stands,
 * and his top in a picture only where that reaches the mark: never his top in each picture alone, which
 * rises and sinks with every step of his walk. To undo (b): the list's own lift for every picture.
 */
function healthLift(look: string, form: EnemyForm, r: number): number {
  const painter = lookFor('enemy', look, form);
  if (painter === null) return healthBarLift(form === 'namedElite', r);
  const rest = restTopOf(painter, look, form, r);
  if (rest > 0) return paintedHealthBarLiftOver(rest, r);
  const top = bodyTopL(look, form);
  return top !== undefined ? paintedHealthBarLiftOver(top, r) : paintedHealthBarLift(r);
}

/**
 * The rise of a health mark over a pose asked of the body's painter (SceneModel.barRise): `need(m)` is what
 * the mark must rise at the moment `m`, 0 where he is clear under it; `here` is the need at `p`, over 0.
 * The pose is the steps about `p`, one after another, at which he needs a rise, within the state of his
 * card (`act`, absent or moving: no bound), asked for the ruling's count of steps on either side.
 */
function barPoseRise(need: (m: number) => number, here: number, p: number, act: Enemy['act']): number {
  const bound = act !== undefined && act.state !== 'move';
  const first = bound ? act.since : -Infinity;
  const end = bound ? act.until : Infinity;
  let level = here;
  let back = 0;
  let ahead = 0;
  for (let k = 1; k <= BAR_LIFT_POSE_STEPS && p - k >= first; k++) {
    const n = need(p - k);
    if (n <= 0) break;
    back = k;
    level = Math.max(level, n * barReachShare(k));
  }
  for (let k = 1; k <= BAR_LIFT_POSE_STEPS && p + k < end; k++) {
    const n = need(p + k);
    if (n <= 0) break;
    ahead = k;
    level = Math.max(level, n * barReachShare(k));
  }
  if (back + 1 + ahead < BAR_LIFT_POSE_STEPS) return 0;
  return level * Math.min(1, (back + 1) / BAR_LIFT_EASE_STEPS, (ahead + 1) / BAR_LIFT_EASE_STEPS);
}

/** How much of a need `k` steps off counts at this picture: whole, and falling to nothing over the ease's steps at the end of the reach. */
function barReachShare(k: number): number {
  return clamp01((BAR_LIFT_POSE_STEPS - k) / BAR_LIFT_EASE_STEPS);
}

/** A body's resting top as it was last measured, and by which painter. */
interface RestTop { painter: WorldPainter; top: number }
const restTops = new Map<string, RestTop>();
const restBody = blankItem();

/**
 * The highest a painted body is drawn over its place as it walks and as it stands, in L: its painter is
 * asked to lay a body of this look, form and size that does nothing (no act, no hit, no arrival, no death,
 * no bit), once moving and once still, at every tick of one second, into a sink that keeps no part and names
 * no pixel (measure.ts, drawnTopOver). 0 where the painter lays nothing. Kept for the body's look, form and
 * size, so the painter is asked this once and not in every picture; measured anew where the painter
 * registered for the body is another (a pack entered since).
 * PICK (no word of the contract says how long a body's walk or rest is before it comes round): one second
 * of each, at whole steps. A walk that comes round later, a stride that peaks between two steps, or a body
 * drawn higher for a bit of its item or a pixel of the picture, is no fault: the mark's gap is over it, and
 * the list lifts the mark over any picture drawn up to it.
 */
function restTopOf(painter: WorldPainter, look: string, form: EnemyForm, r: number): number {
  const key = `${look}|${form}|${r}`;
  const kept = restTops.get(key);
  if (kept && kept.painter === painter) return kept.top;
  restBody.kind = 'enemy';
  restBody.look = look;
  restBody.form = form;
  restBody.size = r;
  let top = 0;
  const ticks = ticksOf(1);
  for (const speed of REST_SPEEDS) {
    restBody.speed = speed;
    for (let now = 0; now < ticks; now++) top = Math.max(top, drawnTopOver(painter, restBody, now, 0));
  }
  if (kept) { kept.painter = painter; kept.top = top; }
  else restTops.set(key, { painter, top });
  return top;
}

/**
 * How far over its place the ONE top of a body with no health mark is, in L, for the row of its status marks
 * (list, the rows): over a painted body the highest it is drawn as it walks and as it stands (restTopOf, the
 * health mark's own measure, so the row does not bob with a stride); where its painter lays nothing to
 * measure, the one top of its pictures (src/world/bodies/top.ts, bodyTopL) and after it the drawn length of
 * its class, as healthLift reads them.
 * PICK (the order names the painted body's top alone): over a stand-in body, which is a disc about its place,
 * its radius. To undo: 0, and the row's foot stands the painter's gap over the body's middle.
 */
function bodyRestTop(look: string, form: EnemyForm, r: number): number {
  const painter = lookFor('enemy', look, form);
  if (painter === null) return r;
  const rest = restTopOf(painter, look, form, r);
  if (rest > 0) return rest;
  return bodyTopL(look, form) ?? drawnHeightL(r);
}

/**
 * The two speeds a body that does nothing is asked at (src/contracts/world.ts l.175 to l.176, a body's moment:
 * "`speed`: how fast the rules move it, in L a second; 0 where it stands", "absent where the scene does not
 * know it"): standing, and not known, which the bodies' painters draw as a walk (bar-over-body.test.ts holds
 * the mark's gap over the walk of the ride, so a painter that drew it otherwise would turn that test).
 */
const REST_SPEEDS: readonly (number | undefined)[] = [undefined, 0];

const measured = blankItem();

/**
 * How far over the same place the top of the health mark is, in L (a number starts clear of it). Where a
 * painter of `health` answers for the body, the top is the painted mark's (kit/REQUESTS.md R39): the painter
 * is asked to lay a full mark of this radius and the highest of its parts is taken (measure.ts, topOver); a
 * painter that lays nothing leaves the stand-in's top.
 */
function healthTop(look: string, form: EnemyForm, r: number): number {
  const half = paintedMarkHalf(look, form, r);
  if (half > 0) return healthLift(look, form, r) + half;
  return lookFor('enemy', look, form) !== null ? healthLift(look, form, r) + paintedHealthBarHalf(r) : healthBarTop(form === 'namedElite', r);
}

/** From the middle of the health mark a painter of `health` lays for the body to its top, in L (measure.ts, topOver: a full mark of this radius); 0 where none answers or it lays nothing. */
function paintedMarkHalf(look: string, form: EnemyForm, r: number): number {
  const painter = lookFor('health', look, form);
  if (!painter) return 0;
  measured.kind = 'health';
  measured.look = look;
  measured.form = form;
  measured.size = r;
  measured.value = 1;
  return topOver(painter, measured);
}

/**
 * From the middle of a painted body's health mark DOWN to its lower edge, in L: the painted mark's where a
 * painter of `health` lays one (measure.ts, lowUnder: a full mark of this radius, read off what the painter
 * lays), else the stand-in mark's over a painted body (bodies.ts, paintedHealthBarHalf).
 */
function healthLow(look: string, form: EnemyForm, r: number): number {
  const painter = lookFor('health', look, form);
  if (painter) {
    measured.kind = 'health';
    measured.look = look;
    measured.form = form;
    measured.size = r;
    measured.value = 1;
    const low = lowUnder(painter, measured);
    if (low > 0) return low;
  }
  return paintedHealthBarHalf(r);
}

/**
 * How far over the place of its hit a number starts, in L, by the painters registered now.
 * Over a body with a health mark: the mark's top. Where a painter of `health` is registered for the body it
 * is the painted track's top (kit/REQUESTS.md R39), measured off what the painter lays; else the stand-in
 * bar's. A painted body with no health mark: the figure starts clear of the body as drawn, over its drawn
 * top (kit/REQUESTS.md R12; the lead's mail of Dec 3, 2026, 3:45 AM MT), where over a stand-in's disk it
 * starts at the blow's place. A hit with no body: at its place.
 */
function numberLift(look: string, form: EnemyForm | '', r: number): number {
  if (form === '') return 0;
  if (FORMS_WITH_HEALTH.includes(form)) return healthTop(look, form, r);
  return lookFor('enemy', look, form) !== null ? drawnHeightL(r) : 0;
}

/**
 * The word of the knight's state at a picture, read from the rules' state alone: `down` where the run ended
 * by death, else `risen` while the rules hold the safety of a rise, else none. One judge for his own item
 * and for the ring of his safety, so that the two never part.
 */
function riderWord(state: State): (typeof RIDER_STATE)[keyof typeof RIDER_STATE] | undefined {
  const end = state.run.end;
  if (end !== null && end.route === 'death') return RIDER_STATE.down;
  return state.rider.reviveSafetyUntil !== 0 ? RIDER_STATE.risen : undefined;
}

/** The two classes of a walled map's edge in the order they are listed: a gate's opening lies over the wall. */
const EDGE_PASSES: readonly SolidClass[] = [MAP_WALL, MAP_GATE];

/** The two looks of a Dead Fuse's pop, in the order they are made: the ground's, then the smoke's (dead-fuse.ts). */
const DEAD_FUSE_LOOKS_LISTED = [DEAD_FUSE_LOOK, DEAD_FUSE_SMOKE] as const;

/** True for a stray coin of a Camp Looter (stray-coins.ts): listed in its own place, before the gems, and nowhere else. */
function isStrayCoin(fx: { kind: string; look: string }): boolean {
  return fx.kind === STRAY_COIN_KIND && isStrayCoinLook(fx.look);
}

/** A stray coin where a painter answers for it (NO STAND-IN, as the Dead Fuse's pop: with no painter the scene lays none). */
function isStrayCoinShown(fx: { kind: string; look: string; form: string }): boolean {
  return isStrayCoin(fx) && lookFor(STRAY_COIN_KIND, STRAY_COIN_LOOK, fx.form) !== null;
}

/** A burst of a Dead Fuse's pop, of either look: laid in its own two places and nowhere else (dead-fuse.ts). */
function isDeadFuse(fx: { kind: string; look: string }): boolean {
  return fx.kind === DEAD_FUSE_KIND && isDeadFuseLook(fx.look);
}

/** A burst of a Dead Fuse's pop of the look `look`, where a painter answers for it (dead-fuse.ts, NO STAND-IN). */
function isDeadFuseShown(fx: { kind: string; look: string; form: string }, look: string): boolean {
  return fx.kind === DEAD_FUSE_KIND && fx.look === look && lookFor(DEAD_FUSE_KIND, look, fx.form) !== null;
}

/** True for a mark of the scene's own that is paint on the floor: listed under every body (list). */
function isFloorPaint(fx: { kind: string; look: string }): boolean {
  return fx.kind === 'ring' && fx.look === RING_REVIVE_FLOOR;
}

function isSporeBlast(fx: Effect): boolean {
  return fx.kind === KEG_KIND && (fx.look === KEG_BLAST || fx.look === GREAT_BURST) &&
    lookFor(KEG_KIND, fx.look, fx.form) !== null;
}

/** The status marks that lie under their body (kinds.ts, STATUS_UNDER), with the bit each stands for. */
const UNDER_MARKS = STATUS_MARKS.filter((m) => STATUS_UNDER.includes(m.look));
const GOLD_RUNNERS = new Set([
  'enemy_la1_camp_looter', 'enemy_la2_relic_stag', 'enemy_la3_sunken_peddler', 'enemy_la7_gilded_hob',
]);

/**
 * Whether a living body carries the fact a bit of an item's flags stands for, of the two the rules hold as
 * numbers: slowed (Enemy.slowMult under 1) and stunned (Enemy.stunUntil past now). One reading for the
 * body's own flags and for the marks listed before it.
 */
function carries(e: Enemy, flag: number, now: number): boolean {
  if (flag === FLAG.slowed) return e.slowMult < 1;
  if (flag === FLAG.stunned) return e.stunUntil > now;
  throw new Error(`The scene reads no fact of a body for the bit ${flag}`);
}

/**
 * The knight's footprint as a hole of a raised barrier's item (wall-foot.ts, BARRIER_PASSING): a square about
 * his place, in the hole's own habit (kinds.ts, DrawItem.hole): the two ends of the capsule in it are its
 * middle, its half width and its half length his radius, its way 0.
 */
function riderHole(x: number, y: number, r: number): DrawItem['hole'] {
  return { x, y, x2: x, y2: y, size: r, size2: r, angle: 0 };
}

/**
 * The hole of a hazard's shape in the item's words (kinds.ts, DrawItem.hole), undefined for a whole shape.
 * It takes the wider type by name, so that it reads the hole before the flip of Hazard.shape as after it.
 */
function holeOf(shape: HazardShape): DrawItem['hole'] {
  if (!isHoled(shape)) return undefined;
  const box = laneOf(shape.hole)!;
  return { x: box.x0, y: box.y0, x2: box.x1, y2: box.y1, size: box.r, size2: box.half ?? 0, angle: box.way ?? 0 };
}

/** The four places of the list a weapon's shape is listed at (list; shapes). */
const SHAPE_LAYER = { underMarks: 'underMarks', ground: 'ground', underKnight: 'underKnight', over: 'over' } as const;
type ShapeLayer = (typeof SHAPE_LAYER)[keyof typeof SHAPE_LAYER];

/**
 * The place of a weapon's shape of that look and that kind of geometry: on the ground under every body
 * (kinds.ts, GROUND_SHAPE_LOOKS), under the knight and over the enemies (SHAPES_UNDER_THE_KNIGHT, R124), or
 * over the bodies, the knight and the shots as every other shape is. A ground look is on the ground whatever
 * its geometry, as before R124; the Cathedral of Dawn's smoke by its look and its circle (kinds.ts,
 * SHAPES_ON_THE_GROUND; row O2110), its beams' boxes under the knight and over the enemies (the sweep of Dec 10, 2026); the Stormward Snares' snare
 * by its look where the shape says no word, its bolt over the bodies (GROUND_LOOKS_WHERE_NO_WORD). The kind
 * and the word are the rules' own (WeaponShape.shape.kind, WeaponShape.what), as the item keeps them for a
 * kept shape.
 */
function shapeLayer(look: string, kind: string | undefined, what: string | undefined, state?: string, clusteredImpact?: boolean): ShapeLayer {
  // Keep the target and its warning readable through stacked bolts and blasts, not incoming balls.
  if (clusteredImpact && kind === 'circle' && state === SHAPE_LIVE) return SHAPE_LAYER.underMarks;
  // A snare that has sprung is no ground look: over the bodies, as every other shape (kinds.ts, isSprungSnare).
  if (isGroundShape(look, kind, what, state)) return SHAPE_LAYER.ground;
  // On the ground under the danger marks (kinds.ts, SHAPES_UNDER_THE_MARKS): the Pyre Nova's ring; and by its
  // word (SHAPES_UNDER_THE_MARKS_BY_WORD): the Wild Hunt's mark.
  if (isShapeUnderTheMarks(look, kind, what)) return SHAPE_LAYER.underMarks;
  return isShapeUnderTheKnight(look, kind) ? SHAPE_LAYER.underKnight : SHAPE_LAYER.over;
}

/** True for a puff of the Ogre's shuffle dust (kinds.ts, RING_SHUFFLE_DUST): listed on the ground under the marks (list). */
function isShuffleDust(fx: { kind: string; look: string }): boolean {
  return fx.kind === 'ring' && fx.look === RING_SHUFFLE_DUST;
}

/** True for a kick of the Badger's hoof dust (kinds.ts, RING_HOOF_DUST): listed on the ground under the marks, with the shuffle dust (list). */
function isHoofDust(fx: { kind: string; look: string }): boolean {
  return fx.kind === 'ring' && fx.look === RING_HOOF_DUST;
}

/** True for a cloud of the Moth's dust that was fanned away (kinds.ts, RING_DUST_CLOUD): listed on the ground under the marks, with the clouds that hang (list). */
function isDustCloud(fx: { kind: string; look: string }): boolean {
  return fx.kind === 'ring' && fx.look === RING_DUST_CLOUD;
}

/** True where a painter is named for the Moth's dust cloud by a line of its own, and not the painter that answers a ring of no look (fightGrounds asks a ground's the same way). */
function dustCloudPainted(): boolean {
  const painter = lookFor('ring', RING_DUST_CLOUD, '');
  return painter !== null && painter !== lookFor('ring', '', '');
}

/** An angle brought into the half turn each way, as the rules bring a turn (src/sim/boss/breaker-la1.ts, wrap). */
function halfTurn(a: number): number {
  const turn = 2 * Math.PI;
  let r = a % turn;
  if (r > Math.PI) r -= turn;
  if (r <= -Math.PI) r += turn;
  return r;
}

/** True for a ring that lies on the ground under the marks (kinds.ts, RINGS_UNDER_THE_MARKS): the Level Up ring. */
function isRingUnderMarks(fx: { kind: string; look: string }): boolean {
  return fx.kind === 'ring' && (fx.look === TOAD_STOP || (RINGS_UNDER_THE_MARKS as readonly string[]).includes(fx.look));
}

/** True for the ring of a take: listed under the knight and over the enemies (list; kinds.ts, RINGS_OF_A_TAKE). */
function isTakeRing(fx: { kind: string; look: string }): boolean {
  return fx.kind === 'ring' && (RINGS_OF_A_TAKE as readonly string[]).includes(fx.look);
}

/**
 * Whether a death's burst is laid in this picture, by the painters registered now: with no painter of the
 * body the burst is the death, as the stand-in has it; over a painted death the scene's own burst is not
 * laid, and a burst a painter answers for is laid at every death (the PICK at enemyKilled, onEvent).
 */
function burstShown(look: string, form: string): boolean {
  return lookFor('enemy', look, form) === null || lookFor('burst', look, form) !== null;
}

/**
 * True for a foe's spark and for the burst of a foe's death that the list lays over the ground (list, ofBody;
 * the lead's fx57, row (b)): every spark, which only a hit on a foe makes (onEvent, enemyHit), and a burst
 * that is no keg's (kegs.ts), no line's splash (isSplash) and is laid in this picture (burstShown).
 */
function isOfBody(fx: Effect): boolean {
  if (fx.overMount || fx.floorSpray) return false;
  return fx.kind === 'spark' || (fx.kind === 'burst' && fx.line === undefined && !isKegLook(fx.look) && !isDeadFuseLook(fx.look) && !isStrayCoinLook(fx.look) && burstShown(fx.look, fx.form));
}

/**
 * True for a line's splash at a death (list; kit/REQUESTS.md R108): a death's burst that is laid in this
 * picture (burstShown) and says a mutation line (onEvent, enemyKilled; lineAbout). Listed on the floor.
 */
function isSplash(fx: Effect): boolean {
  return fx.kind === 'burst' && (fx.line !== undefined || !!fx.floorSpray) && burstShown(fx.look, fx.form);
}

/**
 * The gates of a locked ring as the scene keeps them for the time after the fight: the copy it holds
 * already where that is the same fight's and says the same, else a new copy of the rules' array.
 */
function gatesKept(seen: { id: number; gates: readonly RingGate[] | undefined } | null, fight: number, gates: readonly RingGate[] | undefined): readonly RingGate[] | undefined {
  if (gates === undefined) return undefined;
  const held = seen !== null && seen.id === fight ? seen.gates : undefined;
  if (held !== undefined && held.length === gates.length) {
    let same = true;
    for (let i = 0; i < gates.length; i++) if (held[i]!.dir !== gates[i]!.dir || held[i]!.open !== gates[i]!.open) { same = false; break; }
    if (same) return held;
  }
  return gates.map((g) => ({ dir: g.dir, open: g.open }));
}

/**
 * A disc of a cast (kinds.ts, DrawItem.cast): a live hazard whose printed footprint is a circle of the family
 * `patch`. A patch in its tell is none: its place may still move, and it is drawn as it stands.
 * THE FAMILY, not the word (T52, the glyph's ruling of Dec 6, 2026, 7:41 AM MT; src/sim/contract/marks.ts,
 * markFamilyOf): a pointed word of the family (`patch.cross`, the Hex-Cross Root Glyph) is a patch here from
 * the tick its maker writes it; the item's `mark` hands the whole word on.
 */
function isCastDisc(h: Hazard): boolean {
  const m = h.mark;
  return h.phase === 'live' && m !== undefined && markFamilyOf(m.kind) === MARK_PATCH && m.shape.kind === 'circle';
}

/** The living body that owns a hazard (Hazard.ownerId: "the enemy that made it (its id), or -1"), or null. */
function ownerOf(enemies: readonly Enemy[], id: number): Enemy | null {
  if (id < 0) return null;
  for (const e of enemies) if (e.id === id) return e.gone ? null : e;
  return null;
}

function hazardPresent(hazards: readonly Hazard[], id: number): boolean {
  for (const h of hazards) if (h.id === id) return true;
  return false;
}
