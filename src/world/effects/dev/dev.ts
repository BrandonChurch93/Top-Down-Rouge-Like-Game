// The dev page of the effects (index.html): the scene of the build (createLevelScene of src/scenes/level/) on
// the one render path of the build (src/core/renderer.ts), shown a run of the real rules which this page rides
// by inputs alone, with the painted world entered by the app's door (`install` of src/world/index.ts) and the
// effects' painters named by `installEffects()`. Nothing here is the scene's: the scene asks `lookFor`, the
// painter lays frames, the scene's own sink draws them. The page reads no clock. On `window.effectsDev`:
//   load(base)     the door and the effects; the run's land entered;
//   paint(on)      the effects' lines in or out of the register (out: the scene's stand-ins show);
//   set(blood, brightnessPct, quality?)   the player's settings, as the app would say them;
//   startRun, rideTo, show, png, deaths   the run and its picture;
//   strip(...)     one death, one hit or one guarded hit alone on a flat ground, over a painted body where
//                  asked, drawn by the same painters through a sink of the page's own: one figure a moment.
//   swing(...)     the Greatsword's cut on the data's sector on a flat ground, a figure a moment, by the
//                  painter of greatsword.ts through a sink of the page's own (the scene lists no such item yet).
//   starters(...)  the Knight's Lance's thrust, the Spiked Flail's ball and the Longbow's arrow on the data's
//                  shapes on a flat ground, a figure a moment, by the painters of starters.ts, the same way.
//   rings(...)     the field's small lights (a gem, a pickup, a chest, a heal, a level, a revive), a row a look
//   open(...)      the six weapons a run opens (Fireball, Frost Horn, Iron Bulwark, Thunder Bell, Censer, Blight
//                  Curse) on the data's shapes on a flat ground, by the painters of open.ts, the same way.
// Nothing here is in the built site, and nothing here is a number of the game: the page's own choices are named.
import { Application, Container, Graphics, Sprite, Texture } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import type { SettingName } from '../../../data/index';
import { proseNumber, settingNumber, settingNumbers } from '../../../data/index';
import { CAP_ROW_NAMES, STEER_GRID, buildData, buildModules, createSim, firstRideStart, refuseReplay, viewOf } from '../../../sim/index';
import type { CapRowName, InputBody, ReplayFile, Sim, State } from '../../../sim/index';
import { capRow } from '../../../core/window';
import type { CapRow } from '../../../core/window';
import { capRule } from '../../../scenes/test/plan';
import { createLevelScene } from '../../../scenes/level/index';
import { CHANNEL_WHOLE, GROUND_SHAPE_LOOKS, ITEM_KINDS, SHAPE_KEPT_S, deathBurstTicks, groundShownAt, isNeutralHazard, shapeCases } from '../../../scenes/level/kinds';
import { isGround, isShot, laneOf, lineEndOf, printedOf } from '../../../scenes/level/footprint';
import { hazardsOf, inHazardItem, inMark, markOver } from '../../../scenes/level/in-mark';
import type { DrawItem } from '../../../scenes/level/kinds';
import { LANDS } from '../../floors/index';
import { GROUND_LAYER, setInMarkDim } from '../../../scenes/level/view';
import { CAP_SHOWN } from '../../../scenes/level/ground-step';
import * as groundStep from '../../../scenes/level/ground-step';
import type { LevelView } from '../../../scenes/level/view';
import { levelId } from '../../../sim/contract/data';
import { shapeBox } from '../../../sim/contract/state';
import type { WorldItem, WorldKind, WorldPainter, WorldSink } from '../../../contracts/world';
import { ANY, enter, entered, frame, frameInfo, install, lookFor, register, unregister } from '../../index';
import type { WorldDoor } from '../../index';
import { PAINTED, bodyLines } from '../../bodies/index';
import { momentOf, regularBody, regularPainter } from '../../bodies/regular';
import { bodyBoxOf, deathClipShare, deathPainter, greatFacts, kegFacts, pennantFacts, pulseRadiusL } from '../index';
import { CHIME, CINDER, HEXBOLT, JAVELIN, QUARREL as GAME_QUARREL, SPIT, THORN, THROWN, WISPBOLT } from '../shots';
import { HOOK_CARD, hookSwingPainter, smiteSparkPainter, GUARD, PACK, mutationLines, trailBandL, trailStampTicks, weaponLines, deathFacts, arrowPainter, bellPainter, bigDeathSpray, bulwarkPainter, censerPainter, cursePainter, effects, fireballBlastPainter, fireballFlightPainter, flailPainter, greatswordPainter, hornPainter, installEffects, ringPainter, statusFacts, lancePainter, sunderLifeTicks, sunderPainter, paintedForL, setEffects, censerTurnTicks, CENSER_MOST_SETTING } from '../index';
import { guardSpark, hitSpark, steelDeath, BIG, BIG_FORMS } from '../steel';
import type { BigWords } from '../steel';
import { bigDeathSprayWith } from '../index';
import { MUTATION_BLIGHT, MUTATION_FIRE, MUTATION_HOLY, MUTATION_STORM, WINGS, WING_LIGHT, flashOf, rotBurst, trailFire, wingsOf } from '../mutations';
import { SWING, greatswordCut, lightAt } from '../greatsword';
import { FLARE_DROPPED, flareLaid } from '../flare';
import { installRider } from '../../rider/index';
import { sparkTrial } from './sparks';
import type { SparkFoe, SparkWords } from './sparks';
import { WING_ROOTED as WING_ROOTED_FRAMES, wingOffer, wingRooted } from './wings';
import { censerDrift as censerDriftPainter } from './drift';
import { busiestOf } from './busiest';
import { crowdAbout } from './crowd';
import type { CrowdNow } from './crowd';
import { toTheStep } from './steps';
import { whiteAt, whiteShareOf } from './white';
import { foesOf, hitsAs, HIT_STATES, nextLone } from './hits';
import type { FoeDrawn, HitStand, HitState, HitsWord } from './hits';
import type { StepEvents } from './busiest';
import type { DriftCurl, DriftOffer } from './drift';
import riderRigOfWing from '../../rider/rig.json';
import { REDUCE_MOTION, RING_LOOKS } from '../rings';
import { PENNANT as PENNANT_WORDS, RALLIED_LOOK, STATUS_KIND, STATUS_LOOKS, rallyPennant } from '../status';
import { STRIKE, SWING_KIND } from '../swing';
import { SMITE } from '../smite';
import { ticksOf } from '../../../sim/contract/ticks';
import { views } from '../../../data/index';
import { NEUTRAL_CLASS } from '../../../sim/enemies/reads';
import { NEUTRAL_LOOK, warning as marksWarning } from '../../marks/paint';
import { aura as bannerAura, pennant as bannerPennant, pennantWith, unfolded as bannerUnfolded, type PennantWords } from './banner';
import { AURA, AURA_LIFTED, RALLY_LOOK, RALLY_OCTAGON, rallyAura, unfolded as rallyUnfolded } from '../banner';
import type { BoneWord, PulseWord } from './banner';
import { behaviourAttackNumber, eliteAttackNumber, enemyAttackNumber, enemyCardNumber } from '../../../data/index';
/** The cards of two thrown missiles' disks (`thrownFacts`): the Elder Briar Witch's and the Venom Toad's. */
const HEX_CARD = 'Crossed Hex-Wands, Elder Briar Witch', ACID_CARD = 'Acid Glob and Puddle, LA3 Venom Toad';
import type { RingLook } from '../rings';
import { laidOnBareFloor } from './measure';
import { CHARGE_LOOK, CHARGE_WORDS, chargePainter } from './unbroken';
import type { ChargeWords } from './unbroken';
import { lanceTimes } from '../../../sim/weapons/knight_lance';
import { GLINT, drawnAt, quarrelPainter, sightGlint } from './quarrel';
import type { QuarrelFacts, QuarrelLook } from './quarrel';
import { MUSTER_TRIAL, musterBandTrial } from './muster';
import { musterBandCapsule, musterRow } from './muster-row';
import { MUSTER_BAND_FORM, MUSTER_BAND_KIND, MUSTER_BAND_LOOK } from '../muster';
import type { MusterLook } from './muster';
import { KEG as KEG_LOOK, KEG2 as KEG2_LOOK, KEG_FRAME, kegAt, kegBlast, kegFlight, kegRoll, kegSize, kegView, kegViewAt, rollFrame } from './kegs';
import { BOMBARDIER_KEY } from '../../../sim/boss/bombardier';
import { HOLD_STILL_KEY } from '../../../sim/boss/bombardier-la1';
import type { HoldStillOwn } from '../../../sim/boss/bombardier-la1';
import { strideFallsOn, strideTicks } from '../hoof';
import { CRANK_WIND_KEY, crankSpins } from '../../../sim/boss/marksman-la1';
import { MARKSMAN_KEY } from '../../../sim/boss/marksman';
import { OGRE_PART, QUARRELMASTER_PART, aimMarginRad, aimOf, bigMomentOf, bowAt, layeredPainter, layeredPoseAt, ogreBody, quarrelmasterBody, strongerLaid } from '../../bodies/big/index';
import type { LayeredBody } from '../../bodies/big/index';
import { knuckleOf } from '../../bodies/big/layered';
import { STRONGER_PICTURE } from '../../bodies/big/big';
import { FLAG } from '../../index';
import { PROP as FIELD_PROP } from '../../../sim/field/index';
import type { BombardierOwn } from '../../../sim/boss/bombardier';
import type { KegBlast, KegFlight, KegRoll, KegView } from './kegs';
import { KEG_FLASH as GAME_KEG_FLASH, KEG_LOOKS as GAME_KEG_LOOKS, blastSplinters as gameBlastSplinters, kegBlastLife as gameKegBlastLife, kegLobAt as gameKegLobAt, kegPainter as gameKegPainter, kegRollAt as gameKegRollAt } from '../kegs';
import type { KegLook as GameKegLook } from '../kegs';
import { kitCard, kitCardDurationS, kitCardNumber, kitNumber } from '../../../data/index';
import { boltTold } from '../../../sim/boss/role';
import { COIN, coinAt, coinDropTicks, coinLifeTicks, coinStray, flickLeg, legAt, legPieceOf } from './strays';
import type { LegLook } from './strays';
import { greatBurst, greatBurstLife } from './great';
import { PYRE_LOOK, PYRE_WORDS, pyreBand, pyreEmbers } from './pyre';
import { FALCON_CUT } from '../falcons';
import { GLAIVE_LOOK, GLAIVE_PART_SETTING, glaiveStepL, rimeGlaive } from '../glaive';
import { HATCHET_BURST_SETTING, HATCHET_LOOK, HATCHET_PART_SETTING } from '../hatchets';
import { REACH, REACH_STATE, greatswordReach, tellFill } from '../reach';
import { lightLeft, listed } from '../weapons';
import { HUNT_MARK as HUNT_MARK_WORD, MARK as MARK_LOOK, huntMark } from '../hunt';
import { SHUFFLE_DUST_LOOK, shuffleBoot, shuffleDust } from '../ogre';
import { DUST_CLOUD_FANNED, DUST_CLOUD_HANGS, DUST_CLOUD_LOOK, dustCloud, dustCloudPuffs } from '../cloud';
import { shuffleDustTicks } from '../../../scenes/level/kinds';
import { STONE_BOUNCE_LOOK, STONE_LOOK, STONE_PART_SETTING, planShadow, runeStone, stoneBounce } from '../stones';
import { isOver, pyreRing } from '../pyre';
import { BELL_PART_SETTING, CENSER_PART_SETTING, FIREBALL_PART_SETTING } from '../open';
import type { PyreWords } from './pyre';
import { bandAt as pyreBandAt } from '../../../sim/weapons/pyre_nova';
import { planWord } from '../../../sim/weapons/plan_words';
import { DEG, LEFT, TURN, facingAngle, wayForward } from '../../../sim/weapons/frame';
import { GREAT_BARREL_PART, greatBarrel, greatBarrelFuse } from '../great';
import { KEG_PUFFS } from '../kegs';
import { CHAIN as CHAIN_LOOKS, haulChain } from '../haulchain';
import { ARROW as ARROW_LOOKS, arrowAt, arrowDark, cutoffArrow } from '../cutoff';
import { DEAD_FUSE_CARD, deadFusePainter } from '../deadfuse';
import { deadFuseFacts, deadFuseLifeTicks } from '../index';
import { swingPaintedForL, wingArcDeg } from '../index';
import type { GreatLook } from './great';
import { frameOf, poseAt, tellKeys } from '../../bodies/clip';
import { codeMotionOfRegular, lineNumber, paintedAs, regularClipTable, stepHz } from '../../bodies/plan';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
let run: Sim | null = null;
let door: WorldDoor | null = null;
/** The page's rider: seconds for one turn of his round. His way of riding, no number of the game. */
const ROUND_S = 9;

/** The weapons the page's rider takes at a hand where one is offered, the first named first (`want`): his way of riding. */
let wants: string[] = [];
/** The weapons' shapes of the rules (state.shapes) as they began, since the run's start: for the search of a tick to show. */
let begun: { tick: number; weapon: string; form: string; kind: string; phase: string; until: number }[] = [];
const begunIds = new Set<number>();
/** The turns of the fire line's trail since the run's start: the tick a stamp was laid, the degrees it turned from the stamp before, its length in L. */
const turns: { tick: number; deg: number; wayL: number }[] = [];
let lastStamp: { x0: number; y0: number; x1: number; y1: number; way: number } | null = null;
/** The inputs of one step: a slow round on the field; every overlay answered with its first choice. */
/** The tick the page's rider begins to weave at; -1: never. The turn of a leg of the weave: two fifths of a round, the star of five points. */
let weaveFrom = -1;
/** From this tick the page's rider stands still (`halt`); -1: never. */
let haltFrom = -1;
const WEAVE_TURN = (4 * Math.PI) / 5;
/**
 * From this tick the page's rider rides straight legs, each turned `veerDeg` degrees from the leg before, a new leg every
 * `veerLegStamps` stamps of the fire line's trail (`veer`); -1: never. For a still of the trail at a sharp turn with a
 * length of trail on either side of it (`weave` turns at every stamp and lays next to no trail).
 */
let veerFrom = -1, veerDeg = 0, veerLegStamps = 1;
/** From this tick the page's rider rides at the bodies nearest him (`meet`); -1: never. The bodies whose middle he steers at: his way of riding. */
let meetFrom = -1;
/** Where the living bodies stood at the last `blowNow`, each with its radius. */
let blowStood: { x: number; y: number; r: number }[] = [];
const MEET_BODIES = 12;
function inputs(state: State, hz: number): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay !== null) {
    if (state.run.gateTick < overlay.inputFrom) return [];
    if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
    if (overlay.kind === 'chest') {
      if (overlay.stage === 'reveal') return [{ type: 'skip' }];
      if (overlay.stage === 'choice') {
        // a recipe asked for by name first (`want` holds it as `chest:<id of the result>`), else the first offered: a ride that names none rides as before
        const asked = wants.filter((w) => w.startsWith('chest:')).map((w) => w.slice('chest:'.length)).find((w) => overlay.choices.some((c) => String(c) === w));
        return [{ type: 'prompt', prompt: 'chestChoice', choice: (asked as never) ?? overlay.choices[0] ?? null }];
      }
      return [{ type: 'prompt', prompt: 'chestCollect' }];
    }
    if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
    if (overlay.cards.length === 0) return [{ type: 'skip' }];
    // The weapons the page was asked to carry (`want`), the first named first; else the first card.
    for (const w of wants) {
      // a weapon by its id, or a relic by its id (`relic_...`: no weapon's id begins so, so a ride that names weapons alone rides as before)
      const at = overlay.cards.findIndex((c) => (c.kind === 'weapon' || (c.kind === 'relic' && w.startsWith('relic_'))) && c.item === w);
      if (at >= 0) return [{ type: 'pick', position: at }];
    }
    return [{ type: 'pick', position: 0 }];
  }
  // `weave`: from that tick the rider turns back across his own way, a new leg every stamp of the fire line's
  // trail, each turned WEAVE_TURN from the one before: a star, whose legs cross (for a still of stamps that
  // share a place; another ride than without from that tick on, and the still says so).
  if (weaveFrom >= 0 && state.clock.tick >= weaveFrom) {
    const leg = Math.floor((state.clock.tick - weaveFrom) / Math.max(1, trailStampTicks()));
    const a = (weaveFrom / (ROUND_S * hz)) * 2 * Math.PI + leg * WEAVE_TURN;
    return [{ type: 'steer', x: Math.round(Math.cos(a) * STEER_GRID) + 0, y: Math.round(Math.sin(a) * STEER_GRID) + 0 }];
  }
  // `veer`: from that tick the rider rides straight legs, each turned by the degrees asked from the leg before, a new
  // leg every so many stamps of the fire line's trail (another ride than without from that tick on; said in the facts).
  if (veerFrom >= 0 && state.clock.tick >= veerFrom) {
    const leg = Math.floor((state.clock.tick - veerFrom) / Math.max(1, trailStampTicks() * veerLegStamps));
    const a = (veerFrom / (ROUND_S * hz)) * 2 * Math.PI + (leg * veerDeg * Math.PI) / 180;
    return [{ type: 'steer', x: Math.round(Math.cos(a) * STEER_GRID) + 0, y: Math.round(Math.sin(a) * STEER_GRID) + 0 }];
  }
  // `meet`: from that tick the rider steers at the middle of the living bodies nearest him (MEET_BODIES of them): he rides INTO the crowd in place of round it, so
  // that a blow aimed by his way forward has bodies in it (for the sheet of where his weapons strike; another ride from that tick on, said in the facts).
  // (where `halt` is named for a tick at or after `meet`'s, he rides into the crowd and then STANDS from the halt's tick: steered at the bodies tick by tick his
  // facing turns right and left on single ticks once he stands on one, and a blow aimed by his facing turns with it.)
  if (meetFrom >= 0 && state.clock.tick >= meetFrom && !(haltFrom >= meetFrom && state.clock.tick >= haltFrom)) {
    const at = state.rider.pos;
    const near = state.enemies.filter((e) => (e as unknown as { hp: number }).hp > 0).map((e) => ({ x: e.pos.x - at.x, y: e.pos.y - at.y })).sort((p, q) => Math.hypot(p.x, p.y) - Math.hypot(q.x, q.y)).slice(0, MEET_BODIES);
    if (near.length) {
      const mx = near.reduce((sum, p) => sum + p.x, 0) / near.length, my = near.reduce((sum, p) => sum + p.y, 0) / near.length;
      const long = Math.hypot(mx, my);
      if (long > 0) return [{ type: 'steer', x: Math.round((mx / long) * STEER_GRID) + 0, y: Math.round((my / long) * STEER_GRID) + 0 }];
    }
  }
  // `halt`: from that tick the rider steers nowhere and stands (for a still of a close strike that reaches
  // him: the page's own rider rides off during every tell; another ride from that tick on, said in the facts).
  if (haltFrom >= 0 && state.clock.tick >= haltFrom) return [{ type: 'steer', x: 0, y: 0 }];
  const turn = (state.clock.tick / (ROUND_S * hz)) * 2 * Math.PI;
  // `+ 0` so that no minus zero goes into an input.
  return [{ type: 'steer', x: Math.round(Math.cos(turn) * STEER_GRID) + 0, y: Math.round(Math.sin(turn) * STEER_GRID) + 0 }];
}

/** The inputs of a replay on hand, by the tick of the gate each was taken at; null while the page's own rider rides. */
let replayInputs: Map<number, InputBody[]> | null = null;
let played = 0;
/** For a measure alone (`busiest`): by step played, how many events the rules reported on it, by the event's own name. Read only; nothing of the ride reads it. */
const eventsOfSteps: StepEvents[] = [];
/** For a measure alone (`guideBlocks`): the pad the drawn picture is read back through, and the sRGB bytes made linear once. */
let guidePad: HTMLCanvasElement | null = null;
let guideLinear: Float64Array | null = null;
/** `rideOn`: the count of steps the ride stops at, or -1 (rideToTick stops at its tick alone). */
let stepStop = -1;

/** The ids of the bodies shown to the scene as held (`stunHere`), for a still alone; none in a ride. */
let held: number[] = [];
/** The state the scene is shown: the rules' own, or, for a still of `stunHere`, a copy with those bodies held past now. */
/**
 * The shapes `flashHere` laid that STAND (the Censer's circle, which the rules list every tick and the scene
 * reads anew at every draw): shown to the scene's draw as well, for the tick they were laid at and no longer.
 * A FAULT OF MINE MENDED HERE (found Dec 3, 2026, 11:30 PM MT): the stand-in was shown to the scene's tick
 * alone and was gone again at its draw, so a still of `censer1` or `censerEvolved` showed the ride's own circle.
 */
let stood: { tick: number; shapes: unknown[] } | null = null;
/** `chargeHere`: the words the sheet's painter of the Unbroken Charge reads (dev/unbroken.ts). */
let chargeWords: ChargeWords = CHARGE_WORDS;
/** `blockOn`: the tick of the ride on which the page hands the scene a beat `block` of the Unbroken Charge beside the rules' own events (dev alone; under 0: none). */
let blockOnTick = -1;
/** The bodies the last `pulseHere` laid a capsule by (dev alone). */
let pulsedBodies: { id: number; x: number; y: number; r: number }[] = [];

/** A hazard of the state as this page copies one: the keys it reads and moves; every other key goes with it untouched. */
type MarkCopy = { id: number; phase: string; liveAt: number; endAt: number; tellAt?: number; clip?: string; mark?: { kind: string; from: number }; attack: string; class: string; shape: Record<string, number | string> };
/**
 * The last danger mark of each shape the ride's own enemies laid on the ground (no shot, no mark that hurts
 * nobody), with the tick it was first seen at: what `markHere` copies. Read in `rideToTick`, nothing written back.
 */
const lastMark = new Map<string, { hazard: MarkCopy; seen: number }>();
/**
 * The War Banner's own outlines of the ride (src/sim/enemies/banner.ts: a hazard that hurts nobody, its hand's
 * word `banner.outline`), each at the tick it was first seen, with the bodies of its role alive then and the
 * most bodies a rally stood on at once so far: where a still of the built Rally can be taken. Read in
 * `rideToTick`, nothing written back.
 */
const BANNER_HAND = 'banner.outline';
const BANNER_ROLE = 'War Banner';
const rallies: { id: number; tick: number; attack: string; by: number; x: number; y: number; r: number; liveAt: number; awayL: number; inView: boolean; bearers: number }[] = [];
const rallyIds = new Set<number>();
const linkedMost = { tick: 0, n: 0, bearersMost: 0, bearersAt: 0 };
const markSeen = new Map<number, number>();
/**
 * `markHere`: a stand-in danger mark shown to the scene's draw on this tick alone, in a copy of the state
 * (BUILD-44 10: whether a mark reads through the Censer's smoke). `on`: shown or not, so that one tick gives
 * the still with the mark and the still without it.
 */
let marked: { tick: number; hazard: MarkCopy; on: boolean; until?: number } | null = null;
/**
 * `bannerHere`: a stand-in of the War Banner's own outline (src/sim/enemies/banner.ts: the hazard its tell
 * adds, typed here field for field as that file's `addHazard` call writes it, with the tick its tell began),
 * shown to the scene's draw on this tick alone in a copy of the state. `as`: who paints the scene's item of
 * it: `mine` the sheet's painter (dev/banner.ts), `built` the marks' painter as the game paints such a
 * hazard today (the plain neutral cue), `aura` the marks' painter with the contract's word `aura` on it.
 */
const BANNER_ID = Number.MAX_SAFE_INTEGER - 78;
/** `game`: the game's own painter (../banner.ts), handed the item as the seam of kit/REQUESTS.md R129 will list it. */
type BannerAs = 'mine' | 'built' | 'aura' | 'game';
/**
 * THE SEAM OF R129 AS A STAND-IN, for the Banner's outlines the RIDE lays (`ralliesAs`): until the scene lists
 * such a hazard under a look of its own, this page hands the scene's item of it (kind `warning`, look
 * `neutral`) to the game's painter with the look and the shape word the seam will carry. `built`: left to the
 * marks' painter, as the game paints it today. `none`: not painted at all (the still a measure is taken against).
 */
let ridden: { as: 'game' | 'flat' | 'lifted' | 'built' | 'none'; skin: 'circle' | 'octagon' } = { as: 'built', skin: 'circle' };
const gameRally = rallyAura();
/** The game's painter with a look of the page's own: the ends never lifted (the lead's ruling of Dec 5, 2026, 12:24 AM MT: a clip, "ends lifted left and flat right (AURA.raised nothing)"). */
const flatRally = rallyAura({ ...AURA, raised: 0 });
/** The look that lost that clip (banner.ts, AURA_LIFTED): from the ruling of Dec 5, 2026, 2:05 AM MT the game's own painter is the flat one, and the clip's lifted side is this. */
const liftedRally = rallyAura(AURA_LIFTED);
/**
 * WHAT THE GAME'S PAINTER ASKS OF THE SINK for the stand-in outline, a picture (the lead, Dec 5, 2026, 12:35 AM
 * MT: "name the cost in calls a picture at the worst crowd"): the boxes and the places (a box of no size) it
 * asked `markOver` for since the count was last read (`asksSeen`). The sink is not changed: the painter is
 * handed one that hands every call on.
 */
/** A sink that hands every call on but a picture of added light, which it lays at `share` of its strength, or not at all at 0 (see `reachWay`, `glow`). */
function glowAt(share: number, sink: WorldSink): WorldSink {
  const out = Object.create(sink) as WorldSink;
  const add = (sink as unknown as Record<string, unknown>)['add'];
  if (typeof add === 'function') (out as unknown as Record<string, unknown>)['add'] = (add as (...a: unknown[]) => unknown).bind(sink);
  (out as { picture: WorldSink['picture'] }).picture = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, added, cutFoot) => {
    if (added && share <= 0) return;
    sink.picture(frame, x, y, sx, sy, rot, tint, added ? alpha * share : alpha, ax, ay, added, cutFoot);
  };
  return out;
}
const asked = { boxes: 0, places: 0, yes: 0 };
function counting(sink: WorldSink): WorldSink {
  const over = sink.markOver;
  if (!over) return sink;
  const out = Object.create(sink) as WorldSink & { markOver: NonNullable<WorldSink['markOver']> };
  for (const name of ['add', 'picture'] as const) { const f = (sink as unknown as Record<string, unknown>)[name]; if (typeof f === 'function') (out as unknown as Record<string, unknown>)[name] = (f as (...a: unknown[]) => unknown).bind(sink); }
  out.markOver = (x0, y0, x1, y1) => {
    if (x0 === x1 && y0 === y1) asked.places++; else asked.boxes++;
    const yes = over.call(sink, x0, y0, x1, y1);
    if (yes) asked.yes++;
    return yes;
  };
  return out;
}
/** The page's line for the look `neutral`: the Banner's outlines to the painter asked for, every other mark of the look to the marks' painter as before. */
function routeNeutral(): void {
  register('warning', NEUTRAL_LOOK, ANY, (it, sink) => {
    if (it.id === BANNER_ID && bannered && bannered.as === 'mine') bannerAura(it, sink, bannered.skin, bannered.bone);
    else if (it.id === BANNER_ID && bannered && bannered.as === 'game') gameRally(asSeam(it, bannered.skin), counting(sink));
    else if (it.id !== BANNER_ID && ridden.as === 'game' && rallyIds.has(it.id)) gameRally(asSeam(it, ridden.skin), sink);
    else if (it.id !== BANNER_ID && ridden.as === 'flat' && rallyIds.has(it.id)) flatRally(asSeam(it, ridden.skin), sink);
    else if (it.id !== BANNER_ID && ridden.as === 'lifted' && rallyIds.has(it.id)) liftedRally(asSeam(it, ridden.skin), sink);
    else if (it.id !== BANNER_ID && ridden.as === 'none' && rallyIds.has(it.id)) return;
    else marksWarning(it, sink);
  });
}
function asSeam(it: WorldItem, skin: 'circle' | 'octagon'): WorldItem { return { ...it, look: RALLY_LOOK, shape: skin === 'octagon' ? RALLY_OCTAGON : 'circle' }; }
let bannered: { tick: number; hazard: MarkCopy; on: boolean; skin: 'circle' | 'octagon'; bone: BoneWord; as: BannerAs } | null = null;
/** `pennantsHere`: the bodies the page lays the sheet's pennant over, right after each body's own picture; `pulse`: the share of the refresh's pulse gone, -1 for none. */
let pennants: { ids: number[]; pulse: number; on: boolean; bone: BoneWord; as: PulseWord } | null = null;
/**
 * `pennantsBy`: who paints the pennants of `pennantsHere`: `sheet` the sheet's painter (dev/banner.ts), `game`
 * the game's own (../status.ts, rallyPennant) through a STAND-IN OF ITS SEAM: until the scene lists an item of
 * the kind `status` and the look `rallied`, the page hands the body's own item to the painter with that kind
 * and look, right after the body's picture, or right after its ice where the body is shown frozen (the last
 * of its marks, as the seam asks); `stateSince` the tick a pulse of the share asked began.
 */
let pennantsBy: 'sheet' | 'game' = 'sheet';
const gamePennant = rallyPennant(pennantFacts());
/** `pennantsCured`: the words a sheet's cure lays the game's pennant under (dev/banner.ts, pennantWith); null: the game's own painter. Nothing of it in the game. */
let curedPennant: WorldPainter | null = null;
function layGamePennant(item: WorldItem, sink: WorldSink): void {
  if (!pennants) return;
  const since = pennants.pulse >= 0 ? (sink.now ?? 0) - Math.round(pennants.pulse * pennantFacts().pulseTicks) : undefined;
  (curedPennant ?? gamePennant)({ ...item, kind: STATUS_KIND as WorldKind, look: RALLIED_LOOK, stateSince: since } as WorldItem, sink);
}
/** The ids of the bodies shown to the scene as frozen (`iceHere`), for a still alone; none in a ride. */
let iced: number[] = [];
const FROZEN_LOOK = 'frozen';
/** Where the page lays its stand-in Rune Stones, in L from the knight (the key `stones1t20`): two close as the two of one throw, one below him, one above. */
/** The strength of the round disc a sheet sets beside the plan's shadow (assets-src/fx-stone/sheet_take.py, RIM_FILL: what the lead looked at). */
const STONE_ROUND_DISC = 0.2;
const STONE_PLACES: readonly (readonly [number, number])[] = [[1.5, -0.55], [1.95, 0.1], [-1.35, 0.9], [0.35, -1.6]];
/**
 * THE RUNE STONES' CORNER, A SHEET'S STAND-IN (the keys `stoneCornerA<age>`, flashHere): where the page's one stone bounced, in L from the knight, and the way it
 * left by, in radians. Places of the page, not of a ride. The ways the page tells of its stone, by the shape's id, as `glaiveWays` below.
 */
const STONE_CORNER: readonly [number, number] = [1.7, -0.5];
const STONE_CORNER_NEW_WAY = -2.2;
const stoneWays = new Map<number, number>();
/**
 * The ways the page tells of its stand-in glaives, by the id of the shape (the keys `glaiveOt<age>` and `glaiveBt<age>`): the scene of this main tells a flown circle no way
 * (the contract's line (B) is T52's), so the page's own line of the Rime Glaive writes `size2` (the data's step, the length of its last move) and `angle` into the item it hands the GAME'S painter, as the scene will.
 */
const glaiveWays = new Map<number, number>();
/** The lines of the bodies' painters the page has laid its pennant behind, so that none is wrapped twice. */
const pennantLines = new Set<string>();
/** `groundShownAs`: the strength the page shows the ground looks' one layer at in place of the scene's own (view.ts, GROUND_LAYER); null: the scene's own. */
let groundAs: number | null = null;
/**
 * The label of the flat picture that shows the scene's SECOND texture, of the Censer's smoke outside a mark (src/scenes/level/ground-step.ts,
 * SMOKE_SHOWN; view.ts, SMOKE_LAYER: kit/addenda/022 and 049), read by its name where the scene has one; null on a tree whose scene has none.
 */
const SMOKE_SHOWN_LABEL: string | null = ((): string | null => { const l = (groundStep as Record<string, unknown>)['SMOKE_SHOWN']; return typeof l === 'string' ? l : null; })();

/** The game's own shaft, read once before the page sets another for a sheet (`quarrelsHere`, `shaft`). */
const GAME_SHAFT_WIDE: number = GAME_QUARREL.shaftWide;
/** `quarrelsHere`: the Crossbowman's quarrel in flight and his sight's glint, a sheet's stills (dev/quarrel.ts). Nothing of it in the game. */
const BOWMAN = 'enemy_la1_brigand_crossbowman';
const BOWMAN_FORM = 'regular';
const BOLT_CARD = 'Single Bolt, Skirmisher';
/** As the rules name a Skirmisher's shot (src/sim/enemies/skirmisher.ts l.26, not exported): a word, no number. */
const BOLT_HAND = 'skirmisher.shot';
const TELL = 'tell';
export interface QuarrelPoints { release: { forward: number; up: number }; sight: { forward: number; up: number } }
interface QuarrelPose { id: number; state: string; share: number; way: number }
/**
 * A STAND-IN BOLT OF SEVERAL PIECES (a sheet's words, nothing of the game; the lead's ruling of Dec 6, 2026, 1:00 PM MT,
 * point 5; the scene's row 2533cafe and the contract's word 1a9e8d12 are on no main this page is built on). `at`: the
 * mouth, L from the knight. `ways`, `longs`: each piece's way in radians and its length in L along the line the bolt
 * flies (the mouth to the first joint, joint to joint, the last joint to the tip): the PAGE'S OWN. `flown`: how far the
 * head has flown along that line. The breadth is card M1's by name. The page lays ONE live shot of the rules at the head
 * (as its other stand-in flights) and hands THE GAME'S painter of the kind `shot` the item the scene will list: the
 * head, the piece's way, the mouth, `flown` and the list `boltPath` (`list` false: without the list, the tail as before
 * the build). `tell` (default true): the pieces the head has not reached stand as lanes in their tell, `share` of it
 * spent, so that the marks' painter of this tree paints them under the shot (each piece whole, as today); `'all'`: the
 * piece the head is on as well (for the count of a mark's edge read through the shot that flies over its own lane).
 */
interface BoltStandIn { at: { dx: number; dy: number }; ways: number[]; longs: number[]; flown: number; list?: boolean; tell?: boolean | 'all'; share?: number }
const BOLT_STAND_IN_ID = Number.MAX_SAFE_INTEGER - 7000;

interface Quarrelled {
  tick: number; points: QuarrelPoints; shots: 'sheet' | 'none' | 'game'; bodies: boolean; glint: boolean; look: QuarrelLook;
  pose: QuarrelPose | null; flights: { id: number; way: number; travelled: number; free: boolean; from: { x: number; y: number } }[]; hazards: unknown[];
  body: WorldPainter | null; shot: WorldPainter | null;
  /** What the wrapped painters laid in the picture last shown, read back for the facts. */
  seen: { bodies: { id: number; x: number; y: number; facing: number; state: string; share: number; glint: number | null; key: string; tilt: number; squash: number; sight: { x: number; y: number }; release: { x: number; y: number } }[]; shots: { id: number; x: number; y: number; r: number; travelled: number; way: number; drawn: { x: number; y: number; height: number; side: number } }[] };
}
let quarrelled: Quarrelled | null = null;

/**
 * THE MUSTER LINE'S ROW, A SHEET'S STAND-IN, NOTHING OF IT IN THE GAME (dev/muster.ts; `musterHere`). No main lists the
 * band yet (the scene's row of Dec 6, 2026, 3:24 PM MT), and this page rides a level, not a boss's fight: the two sides
 * of the row are stand-in hazards laid in a copy of the state as the rules lay them on a marching tick (a copy of
 * src/sim/boss/warlord.ts, rowReach and rowOf, AS THEY STAND SINCE 822b148c: each side the contract's BOX from the
 * aisle's edge to the wall, by the lead's order br196 of Dec 11, 2026, 7:54 AM MT; dev/muster-row.ts, moved after the
 * rules and held to them by a check; the band's own capsule is the scene's working from that box, musterBandCapsule there), read by name from the card W4 and `boss_arena_radius_L`; the ring is the page's own,
 * round the knight, and NO WALL is drawn), each with a printed mark of the family `stampede`: the floor still to be
 * struck on its side, from the row's back to the far wall (square at the page's wall, where the game's is cut round).
 * The marks' painter draws them. The band is the item the scene will list (kind `burst`, look 'muster.band', form
 * 'live'), handed to a trial of dev/muster.ts right after the last of the two marks (`A`, `B`, `C`: its looks on the
 * capsule's own ground; `Ag`, `Bg`, `Cg`: the same grown by the marks' outset); `today`: no band, the plain live
 * capsule the scene lists today in its place; `mark`: the marks alone.
 */
const MUSTER_STAND_IN_ID = Number.MAX_SAFE_INTEGER - 7100;
type MusterShow = MusterLook | 'Ag' | 'Bg' | 'Cg' | 'today' | 'mark' | 'game';
type Mustered = { tick: number; hazards: unknown[]; items: WorldItem[]; show: MusterShow; was: { kind: WorldKind; look: string; form: string; painter: WorldPainter }[] };
let mustered: Mustered | null = null;

/**
 * THE KEGS OF THE POWDER-BADGER, A SHEET'S STILLS, NOTHING OF THEM IN THE GAME (dev/kegs.ts; `kegsHere`). The Landing
 * rings are stand-in hazards as the rules lay them (src/sim/boss/bombardier.ts, lock: a circle of the card's radius,
 * its class, its tell and its strike), shown to the scene in a copy of the state: the marks' painter draws them. Each
 * keg, blast and rolling keg rides a stand-in shot (the scene lists an item of the kind `shot` for it, as for a
 * quarrel), which the page's painter of the kind lays as the draft of dev/kegs.ts. The scene hands NO item for a keg
 * today: said on the sheet, with the line for kit/REQUESTS.md.
 */
/** The rules' word of a food prop (src/sim/field/index.ts, PROP). */
const FOOD_PROP = FIELD_PROP.food;

type Kegged = {
  tick: number; hazards: unknown[]; shotWas: WorldPainter | null; kegs: boolean; alone?: boolean;
  /** Stand-in food barrels (`barrels` of kegsHere): props of the kind `food` in the copy of the state the scene is shown, so the scene's own painter of a prop draws each. */
  props?: unknown[];
  /** Frames of the pack laid as pictures (`frames` of kegsHere, by the game's painters alone): the carrier's id to the frame and its place. */
  frames?: Map<number, { frame: string; x: number; y: number }>;
  /** Drafts of dev/strays.ts (`coins`, `legs` of kegsHere), each on its carrier: laid by the page alone, nothing of them in the game. */
  strays?: Map<number, (sink: WorldSink) => void>;
  /** Stand-in coins of the rules (`gold` of kegsHere): coins of the field in the copy of the state the scene is shown, so the scene's own painter draws each as land 1's pickup. */
  gold?: unknown[];
  flights: Map<number, KegFlight>; blasts: Map<number, KegBlast>; rolls: Map<number, KegRoll>; views?: Map<number, KegView>;
  /** By the GAME's painters (`kegsAs('game')`): the item the scene will hand for the carrier's id, and its look. */
  game?: Map<number, { look: GameKegLook; item: KegItemOfScene }>;
};
let kegged: Kegged | null = null;
/** What `arrowView` asked of the game's painter on the picture last shown (see `arrowSeen`). */
let arrowSaid: Record<string, unknown>[] = [];
/**
 * THE KEGS BY THE GAME'S OWN PAINTERS (src/world/effects/kegs.ts, kegPainter; the lead's order of Dec 5, 2026, 9:10 AM
 * MT: "lob and blast built at T49"): `kegsAs('game')` and the stills of `kegsHere` and `kegsRide` are laid by the
 * painters `installEffects()` names, each on an item shaped as the scene builder and I agreed (10:12 AM: kind `burst`,
 * looks `keg_lob`, `keg_set`, `keg_blast`, `keg_roll`; id, x, y, size, t; the lob's x2, y2; the roll's angle and
 * flown). The scene hands no such item before its T49: the page builds it from the same facts, STATED on the sheet.
 */
let kegsBy: 'draft' | 'game' = 'draft';
/** The picks of the Pyre Nova's draft (dev/pyre.ts) the page's painters read, and the naming of its painter (`pyreAs`; a word of `flashHere`). */
let pyreWords: PyreWords = PYRE_WORDS;
function pyreBy(by: 'band' | 'embers' | 'rule' | 'built'): void {
  // `built`: the game's own painter (src/world/effects/pyre.ts), named as index.ts names it
  // R192: the scene lists the ring twice (the contract's word `over` on the second). The game's painter lays its two halves (`twice`); a draft of this
  // page is laid whole on the first listing alone.
  if (by === 'built') { register('shape', PYRE_LOOK, ANY, pyreRing(frameInfo, effects, trailBandL(), settingNumber(FIREBALL_PART_SETTING), true)); return; }
  const once = (p: WorldPainter): WorldPainter => (item, sink) => { if (!isOver(item)) p(item, sink); };
  if (by === 'band') register('shape', PYRE_LOOK, ANY, once(pyreBand(frameInfo, effects, () => pyreWords, trailBandL(), settingNumber(FIREBALL_PART_SETTING))));
  else if (by === 'embers') register('shape', PYRE_LOOK, ANY, once(pyreEmbers(frameInfo, effects, () => pyreWords)));
  else unregister('shape', PYRE_LOOK, ANY);
}
const GAME_FLASH_BY = GAME_KEG_FLASH.by;
const GAME_FLASH_REDUCED = GAME_KEG_FLASH.reduced;
type KegItemOfScene = { id: number; x: number; y: number; x2: number; y2: number; size: number; angle: number; t: number; flown: number };
const kegItem = (over: Partial<KegItemOfScene> & { id: number; x: number; y: number }): KegItemOfScene => ({ x2: 0, y2: 0, size: 0, angle: 0, t: 0, flown: 0, ...over });
function kegsByGame(q: Kegged): WorldPainter {
  const by = (alone: boolean): Record<GameKegLook, ReturnType<typeof gameKegPainter>> => Object.fromEntries(GAME_KEG_LOOKS.map((l) => [l, gameKegPainter(l, frameInfo, kegFacts, alone, effects)])) as Record<GameKegLook, ReturnType<typeof gameKegPainter>>;
  const whole = by(false), alone = by(true);
  return (item, sink) => {
    // a frame of the pack laid as a picture at the pack's own size and anchor (the Badger's key beside a set keg: no body of the rules)
    const fr = q.frames?.get(item.id);
    if (fr) { const f = frameInfo(fr.frame); if (f) sink.picture(fr.frame, fr.x, fr.y, f.wL, f.hL, 0, 0xffffff, 1, f.ax, f.ay); return; }
    const stray = q.strays?.get(item.id);
    if (stray) { if (q.kegs) stray(sink); return; }
    const g = q.game?.get(item.id);
    if (!g) { q.shotWas?.(item, sink); return; }
    if (!q.kegs) return;
    (q.alone ? alone : whole)[g.look](g.item, sink);
  };
}
/** PICK of the sheet (no body is painted for the Badger): the paw that throws stands this many of a boss's body radii over his ground point. */
const KEG_PAW_RADII = 2;
/** A measuring still's flat panel, in the Great Barrel's ring radii a side: the page's own, wide enough for all of the burst's smoke (the script reads its place back from the picture). */
const PANEL_OF_RING = 3.2;
/** A sink that lets through the smoke's two pictures and nothing else (a measuring still: the game's burst, its other pieces held back). */
function smokeAlone(sink: WorldSink): WorldSink {
  const o = Object.create(sink) as WorldSink;
  o.add = () => undefined;
  o.picture = (frame, ...rest) => { if ((KEG_PUFFS as readonly string[]).includes(frame)) sink.picture(frame, ...rest); };
  return o;
}

/**
 * THE KEGS OF A REAL FIGHT (the kegs' sheet 2): what the page saw of the Powder-Badger's bag while it rode, read
 * after each step and never written (src/sim/boss/bombardier.ts, BombardierOwn: `blasts`, the rings that have
 * locked, and `roll`, the rolling keg). A ring is kept from the tick it locked with where his body stood on that
 * tick (the throw); one a stun cleared before it burst is forgotten. The scene hands no item for a keg today, so
 * the page remembers what an item would say.
 */
type KegSeen = { id: number; attack: string; x: number; y: number; r: number; from: number; liveAt: number; endAt: number; body: { x: number; y: number; r: number } };
type RollSeen = { id: number; x0: number; y0: number; x1: number; y1: number; length: number; liveAt: number; endAt: number; from: number };
const kegsSeen = new Map<number, KegSeen>();
const rollsSeen = new Map<number, RollSeen>();
let kegsWatchedAt = -1;
function watchKegs(st: State): void {
  const now = st.clock.tick;
  if (now < kegsWatchedAt) { kegsSeen.clear(); rollsSeen.clear(); }
  kegsWatchedAt = now;
  const fight = st.boss;
  const own = fight ? (fight.own[BOMBARDIER_KEY] as unknown as BombardierOwn | undefined) : undefined;
  const there = new Set<number>();
  if (fight && own) {
    const body = st.enemies.find((e) => e.id === fight.enemyId);
    for (const b of own.blasts) {
      there.add(b.id);
      if (!kegsSeen.has(b.id)) kegsSeen.set(b.id, { id: b.id, attack: b.attack, x: b.x, y: b.y, r: b.r, from: b.from, liveAt: b.liveAt, endAt: b.endAt, body: body ? { x: body.pos.x, y: body.pos.y, r: body.radius } : { x: b.x, y: b.y, r: 0 } });
    }
    if (own.roll.id >= 0) {
      there.add(own.roll.id);
      if (!rollsSeen.has(own.roll.id)) rollsSeen.set(own.roll.id, { ...own.roll, from: now });
    }
  }
  // cleared before it burst (a stun): it bursts no more
  for (const [id, k] of kegsSeen) if (!there.has(id) && now <= k.liveAt) kegsSeen.delete(id);
  for (const [id, k] of rollsSeen) if (!there.has(id) && now < k.endAt) rollsSeen.delete(id);
}

/**
 * THE DEAD FUSE'S POPS OF A REAL RIDE (the lead's ruling of Dec 6, 2026, 5:39 AM MT: "THE PROOF is a film ... in the
 * game ... with a real death"): what the page saw of the rules' pops while it rode, read after each step and never
 * written (src/sim/enemies/sapper.ts, `died`: a hazard of the hand `sapper.dead`, a circle at the death point, `own.at`
 * the tick it goes off, `own.waits` true on a chain's link). The scene of this main hands no item for a pop, so the
 * page remembers what its two items would say, and `tellDeadFuses` shows the scene a COPY of the state with them:
 * the pop's ground look on the rules' own neutral mark while the hazard stands and on a copy of it after (under the
 * bodies), its smoke on a carrier among the shots (over the bodies). The rules' state is never written.
 */
type PopSeen = { id: number; x: number; y: number; r: number; at: number; link: boolean; seen: number; hazard: State['hazards'][number]; view: { x: number; y: number; w: number; h: number } };
const popsSeen = new Map<number, PopSeen>();
let popsWatchedAt = -1;
let popsTold = false;
const POP_HAND = 'sapper.dead';
function watchPops(st: State): void {
  const now = st.clock.tick;
  if (now < popsWatchedAt) popsSeen.clear();
  popsWatchedAt = now;
  for (const h of st.hazards) {
    if (h.own['hand'] !== POP_HAND || h.shape.kind !== 'circle' || popsSeen.has(h.id)) continue;
    popsSeen.set(h.id, { id: h.id, x: h.shape.x, y: h.shape.y, r: h.shape.r, at: h.own['at'] as number, link: h.own['waits'] === true, seen: now, hazard: h, view: { x: st.view.x, y: st.view.y, w: st.view.w, h: st.view.h } });
  }
}
/**
 * THE MISSILES OF A RIDE BY THEIR SHOOTER (a strip of a shot that is no quarrel; ../shots.ts, THROWN): what the page saw
 * of the rules' missiles while it rode, read after each step and never written: the tick each hazard the scene lists as
 * a shot (isShot) first stood live, the body of the data that loosed it (the rules' `ownerId`, the body of that id on that
 * tick) and its disk's radius. `shotsBegun` hands them to a search of still.mjs (--shotscan).
 * AND WHERE ITS LINE ENDS (the keeper's row O2569, for the sheet of the knife held at its line's end): `last`, the last
 * tick it stood live, and as they stand on that tick `laneL`, the length of its printed line, and `leftL`, how far
 * along its way the line's end lies beyond its head (lineLeft, by the scene's own reading: footprint.ts, printedOf,
 * laneOf, lineEndOf): a search says by them which missile's line a wall cut short and on which tick it ends.
 */
type ShotSeen = { id: number; tick: number; body: string; r: number; last: number; laneL: number | null; leftL: number | null };
/**
 * A live missile's printed line on this tick, read and never written: its length in L and how far along the missile's
 * way (the step from the place it was to the place it is, as the scene reads an item's `angle`) the line's end lies
 * beyond the place it is. null: no printed line that is a lane, or (for `leftL`) a step of no length.
 */
function lineLeft(h: State['hazards'][number]): { laneL: number | null; leftL: number | null } {
  const told = printedOf(h);
  const lane = told !== null ? laneOf(told.shape) : null;
  if (lane === null) return { laneL: null, leftL: null };
  const laneL = Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0);
  if (h.shape.kind !== 'capsule') return { laneL, leftL: null };
  const stepX = h.shape.x1 - h.shape.x0, stepY = h.shape.y1 - h.shape.y0;
  if (stepX === 0 && stepY === 0) return { laneL, leftL: null };
  const way = Math.atan2(stepY, stepX);
  const end = lineEndOf(h, way);
  return { laneL, leftL: end ? (end.x - h.shape.x1) * Math.cos(way) + (end.y - h.shape.y1) * Math.sin(way) : null };
}
const shotsSeen = new Map<number, ShotSeen>();
let shotsWatchedAt = -1;
function watchShots(st: State): void {
  const now = st.clock.tick;
  if (now < shotsWatchedAt) shotsSeen.clear();
  shotsWatchedAt = now;
  for (const h of st.hazards) {
    if (h.phase !== 'live' || !isShot(h)) continue;
    // one seen before: its last live tick and its line as they stand on this tick (row O2569), and no more
    const seen = shotsSeen.get(h.id);
    if (seen) { seen.last = now; Object.assign(seen, lineLeft(h)); continue; }
    const owner = (h as unknown as { ownerId?: number }).ownerId;
    const body = owner === undefined ? '' : String(st.enemies.find((e) => e.id === owner)?.body ?? '');
    shotsSeen.set(h.id, { id: h.id, tick: now, body, r: h.shape.kind === 'capsule' ? h.shape.r : 0, last: now, ...lineLeft(h) });
  }
}
/**
 * THE OGRE'S SHUFFLE STEPS OF A REAL FIGHT (the mapper's row O1459; game-plan/boss-cards/LA1-borderland-keep.md l.37: "It turns to face the rider on heavy
 * shuffle steps, one step for every 30 degrees ... Every step kicks a puff of dust"): what the page heard of the rules' beat B016 while it rode (src/sim/boss/
 * breaker-la1.ts, `sayMoment(ctx, boss, 'B016')`: one each time his turn since the last step reaches `ogre.turn_step_deg`), read from each step's events and
 * never written. The scene of this main reads no `bossBeat`, so the page remembers what an item would say: the tick, the body's place and radius, and which
 * way he turned (his bearing to the rider on this tick against the tick before: +1 as the angle grows, the rules' own sign).
 * THE DUST IS THE GAME'S (../ogre.ts, on the scene's own ring). THE SHEETS' AND THE FILMS' DRAFT (dev/ogre.ts: the offers A, B, C, R, S, T, W) IS GONE with
 * the page's ways that laid it: the offers are closed (the lead's rulings of Dec 7, 2026, 12:39 PM and 9:13 PM MT); the last tree their scripts run on is
 * named in the report. What the page keeps: the steps it heard (`stepsLog`, a look's way to its ticks), the game's own rings read back (`shuffleDustSaid`)
 * and the stand-in step that lays the GAME'S painter on another floor (`withShuffleStand`).
 */
type StepSeen = { tick: number; id: number; body: string; x: number; y: number; r: number; bearing: number; way: number; state: string; rider: { x: number; y: number } };
const stepsSeen: StepSeen[] = [];
const bearingWas = new Map<number, number>();
let stepsWatchedAt = -1;
let bossStoodAt = -1;
const STEP_MOMENT = 'B016';
function watchSteps(st: State, events: readonly unknown[]): void {
  const now = st.clock.tick;
  if (now < stepsWatchedAt) { stepsSeen.length = 0; bearingWas.clear(); bossStoodAt = -1; }
  stepsWatchedAt = now;
  const fight = st.boss;
  const body = fight ? st.enemies.find((e) => e.id === fight.enemyId) : undefined;
  if (!body) return;
  if (bossStoodAt < 0) bossStoodAt = now;
  const bearing = Math.atan2(st.rider.pos.y - body.pos.y, st.rider.pos.x - body.pos.x);
  const was = bearingWas.get(body.id);
  bearingWas.set(body.id, bearing);
  for (const e of events as { type: string; id?: number; moment?: string; body?: string }[]) {
    if (e.type !== 'bossBeat' || e.moment !== STEP_MOMENT || e.id !== body.id) continue;
    let turn = was === undefined ? 0 : bearing - was;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    stepsSeen.push({ tick: now, id: body.id, body: String(e.body ?? ''), x: body.pos.x, y: body.pos.y, r: body.radius, bearing, way: Math.sign(turn), state: String((body as unknown as { act?: { state?: string } }).act?.state ?? ''), rider: { x: st.rider.pos.x, y: st.rider.pos.y } });
  }
}
/**
 * THE STRIDES OF THE HORSE IN THE BADGER'S FIGHT (the mapper's row O1463; game-plan/boss-cards/LA1-borderland-keep.md l.93: "Through each throw's tell ... a
 * small ring of hoof-dust puffs under the horse with every stride. When the horse stops, the puffs stop"): what the page saw while it rode, read after each
 * step and never written.
 *   A STRIDE FALLS (PICK: the plan names a stride and no tick of it; the knight's painter steps the gallop's painted keys by the world's tick at his plan's
 *     rate, ../../rider/index.ts, poseAt, and his rig says of each key whether a hoof touches the ground, ../../rider/rig.json, `touch`) on the tick the key
 *     turns from one that touches nothing to one that touches: once a turn of the keys.
 *   HE RIDES while the rules count no standing tick of his (src/sim/boss/bombardier-la1.ts, HoldStillOwn.still: "none while he rides (the hoof-dust puffs)").
 *   A THROW'S TELL is the time from the tick a Keg Lob's ring locked to the tick it bursts (`watchKegs`: the rules' own ring, `from` and `liveAt`).
 * The page remembers what an item would say: the tick, his place and radius, the way he rode (`stridesLog`, a look's way to its ticks).
 * THE KICK IS THE GAME'S (../hoof.ts, on the scene's own ring). THE SHEETS' AND THE FILMS' DRAFT (dev/hoof.ts: the offers P, O, Q, R, U, K, F, H and the
 * stand-in B) IS GONE with the page's ways that laid it: the kick is built (the lead's ruling of Dec 7, 2026, 11:53 AM MT) and the scene hands its item; the
 * last tree their scripts run on is named in the report.
 */
type StrideSeen = { tick: number; x: number; y: number; r: number; hx: number; hy: number; told: boolean; rode: boolean; still: number };
const stridesSeen: StrideSeen[] = [];
let stridesWatchedAt = -1;
let riderWas: { x: number; y: number } | null = null;
// The stride's tick and its length are the built painter's own words (../hoof.ts, strideFallsOn, strideTicks: the scene reads the same; Dec 7, 2026, 12:36 PM MT).
// The puff's life (PICK: gone as the next is born, so the puffs beat with the horse and none is left when he has stood one stride) is one stride.
const lobTold = (now: number): boolean => { for (const k of kegsSeen.values()) if (k.attack === 'lob' && k.from <= now && now < k.liveAt) return true; return false; };
function watchStrides(st: State): void {
  const now = st.clock.tick;
  if (now < stridesWatchedAt) { stridesSeen.length = 0; riderWas = null; }
  stridesWatchedAt = now;
  const at = st.rider.pos, was = riderWas;
  riderWas = { x: at.x, y: at.y };
  const fight = st.boss;
  const own = fight ? (fight.own[HOLD_STILL_KEY] as unknown as HoldStillOwn | undefined) : undefined;
  if (!own || !was) return;
  if (!strideFallsOn(now)) return;
  let hx = at.x - was.x, hy = at.y - was.y;
  const long = Math.hypot(hx, hy);
  if (long > 0) { hx /= long; hy /= long; } else { hx = st.rider.facing < 0 ? -1 : 1; hy = 0; }
  stridesSeen.push({ tick: now, x: at.x, y: at.y, r: settingNumber('rider_body_radius_L'), hx, hy, told: lobTold(now), rode: own.still === 0, still: own.still });
}
/**
 * THE QUARRELMASTER'S CRANK ON THE PAGE (nothing of the game). The page reads the rules' own window (src/sim/boss/marksman-la1.ts: `crankSpins`, the ticks
 * left under the fight's own key) and never writes it. THE GLINT IS THE GAME'S (../crank.ts, laid by his body's hook `over` in the game's own line: the
 * giants' painter's bd602b0d, the lead's ruling of Dec 7, 2026, 4:57 PM MT, way B); the page lays no glint of its own. THE SHEET'S AND THE FILM'S DRAFT
 * (dev/crank.ts: the offers A, B, C, G) IS GONE with the page's ways that laid it (the lead's ruling of Dec 7, 2026, 6:10 PM MT: "THE OFFERS ARE CLOSED");
 * the last tree their scripts run on is named in the report. What the page keeps, for a look's measure: his body's painter wrapped (see `crankWrap`), under
 * which the page draws the game's own line (`built`), the body with the hook off (the game as it was before the wiring), or THE TWIN of a measure: the body
 * with the hook off and the handle half a turn on; where it and the hook-off picture differ is the handle's own sweep AS DRAWN, against which a look's
 * script reads the glint's place. The knuckle the page says is the game's own word (../../bodies/big/layered.ts, knuckleOf), never reckoned here.
 */
/** `hp`, `bx`, `by`: the fight's body after the step (a film's scan: the tick his health fell, a hit of the knight's landed); `rx`, `ry` the knight; `view` the rules' view (x, y, w, h). Read, never written. */
interface CrankTick { tick: number; left: number; spins: boolean; phase: string; attack: string; hp: number; bx: number; by: number; rx: number; ry: number; view: number[] }
const CRANK_TWIN_TURN = 0.5;
const crankTicks: CrankTick[] = [];
/** Every tick of the fight (see `watchCrank`): for a film's scan alone. */
const crankAll: CrankTick[] = [];
let crankWatchedAt = -1;
let crankWay: 'built' | null = null;
/**
 * The body with the hook off: his layered painter as the game's own line makes it (src/world/bodies/big/index.ts, LINES), but for his body's `over`
 * (the giants' painter's bd602b0d: the Quarrelmaster's body names the game's glint there, and the game's own line lays it). A STAND-IN OF THE PAGE: the game
 * as it was before the wiring, beside which a look's script finds the game's glint AS DRAWN. Made once for the page's book, and drawing as a body
 * of his item's form as the game's line does (src/world/bodies/big/index.ts, installBig: paintedAs; the hit of a boss is the capped pulse with Flashing on
 * too: without it the stand-in flashed him whole white on the three ticks after a hit and the game's line did not, MEASURED on the stills of this cure).
 */
let crankBare: WorldPainter | null = null;
let crankTwin = false;
let crankInner: WorldPainter | null = null;
let crankLook: { look: string; form: string } | null = null;
let crankBody: LayeredBody | null = null;
let crankSaid: Record<string, unknown> | null = null;
const crankWhole = (): number => ticksOf(settingNumber('quarrel.crank_wind_s'));
function crankNow(st: State): { left: number; spins: boolean; phase: string; attack: string } | null {
  const fight = st.boss;
  const own = fight ? (fight.own as Record<string, unknown>)[CRANK_WIND_KEY] as { left?: number } | undefined : undefined;
  if (!fight || own === undefined) return null;
  const bag = (fight.own as Record<string, unknown>)[MARKSMAN_KEY] as { phase?: unknown; attack?: unknown } | undefined;
  let spins = false;
  try { spins = crankSpins(fight); } catch { spins = false; }
  return { left: Number(own.left ?? 0), spins, phase: String(bag?.phase ?? ''), attack: String(bag?.attack ?? '') };
}
function watchCrank(st: State): void {
  const now = st.clock.tick;
  if (now < crankWatchedAt) { crankTicks.length = 0; crankAll.length = 0; }
  crankWatchedAt = now;
  const c = crankNow(st);
  // a film's scan (the lead's ruling of Dec 7, 2026, 6:53 AM MT, (f): "a real fight with the knight's hits landing on him inside the window"): from two
  // seconds before a window to two after it, every tick with his health, so that the ticks it fell are read off the log
  const body = st.boss ? st.enemies.find((e) => e.id === st.boss!.enemyId) : undefined;
  if (c && body) {
    const v = st.view;
    crankAll.push({ tick: now, ...c, hp: body.hp, bx: body.pos.x, by: body.pos.y, rx: st.rider.pos.x, ry: st.rider.pos.y, view: [v.x, v.y, v.w, v.h] });
  }
  if (c && body && (c.left > 0 || c.spins)) { const last = crankAll[crankAll.length - 1]!; crankTicks.push(last); }
}
function crankWrap(item: WorldItem, sink: WorldSink): void {
  const body = (crankBody ??= quarrelmasterBody(QUARRELMASTER_PART));
  if (crankTwin) {
    paintedAs(item.form, layeredPainter({ ...body, over: undefined, lay: (pose, at, aim, now) => { const laid = body.lay(pose, at, aim, now); return laid.bow ? { ...laid, bow: { ...laid.bow, turn: laid.bow.turn + CRANK_TWIN_TURN } } : laid; } }, frameInfo))(item, sink);
    return;
  }
  // 'built': THE GAME'S OWN LINE of his body and nothing of the page after it: that line lays the game's glint (../crank.ts) by the body's hook, once.
  // Otherwise the body with the hook off (crankBare). The page lays nothing after either.
  if (crankWay === 'built') crankInner?.(item, sink);
  else (crankBare ??= paintedAs(item.form, layeredPainter({ ...body, over: undefined }, frameInfo)))(item, sink);
  const st = need().state, fight = st.boss;
  if (!fight || fight.enemyId !== item.id) return;
  // WHAT THE PAGE SAYS OF THE PICTURE, for a look's measure (read, nothing laid by it): the pose and the weapon's picture as the bodies' painter picks them,
  // the knuckle by the game's own word (knuckleOf: undefined where the layer shown says none), the scene's word of the spin and the rules' own count.
  const c = crankNow(st), l = body.layers, now = sink.now ?? st.clock.tick;
  const at = bigMomentOf(item, FLAG.open, FLAG.stunned);
  const pose = layeredPoseAt(body, at, now);
  const plain = body.lay(pose, at, aimOf(item.angle, item.facing, aimMarginRad()), now);
  const laid = at.picture === STRONGER_PICTURE ? strongerLaid(plain, l, (name) => !!frameInfo(`${body.part}/${name}`)) : plain;
  const scale = body.radiusL > 0 && item.size > 0 ? item.size / body.radiusL : 1;
  const frame = laid.bow ? bowAt(l, laid.bow.rad, laid.bow.turn, laid.bow.of, laid.bow.strong === true).frame : null;
  const k = knuckleOf(body, item, now, frameInfo);
  const whole = crankWhole(), saidSpin = item.spin;
  crankSaid = {
    id: item.id, x: item.x, y: item.y, size: item.size, facing: item.facing, angle: item.angle, state: at.state ?? null, clip: pose.clip, key: pose.key, bodyKey: laid.body, frame, turn: laid.bow ? laid.bow.turn : null,
    rad: laid.bow ? laid.bow.rad : null, strong: laid.bow ? laid.bow.strong === true : null, scale, knuckle: k ? { x: k[0], y: k[1] } : null, spinSaid: saidSpin ?? null, rules: c, wholeTicks: whole,
    spentTicks: saidSpin !== undefined && saidSpin > 0 ? Math.max(0, whole - saidSpin) : null, way: crankWay ?? 'hook off',
  };
}
/** The ticks since the pop went off (`own.at`: the tick of the death for a Sapper the rider felled, the chain's delay later for a link; MEASURED on a ride: the page's clock after the step of a death reads the death's own tick). */
const popAgo = (p: PopSeen, now: number): number => now - p.at;
const popItem = (p: PopSeen, now: number): WorldItem => ({ id: p.id, x: p.x, y: p.y, x2: 0, y2: 0, size: p.r, angle: 0, t: popAgo(p, now) / deadFuseLifeTicks() }) as unknown as WorldItem;
/** The carriers of this picture: the id the scene's item wears, and the pop it stands for. */
const popSmokeOf = new Map<number, PopSeen>();
const popGroundOf = new Map<number, PopSeen>();
function withPops(st: State): State {
  popSmokeOf.clear(); popGroundOf.clear();
  if (!popsTold) return st;
  const now = st.clock.tick, life = deadFuseLifeTicks();
  const more: unknown[] = [];
  const r = behaviourAttackNumber(BOLT_CARD, 'shotDiameter_L') / 2;
  let n = 0;
  for (const p of [...popsSeen.values(), ...(stoodPops && stoodPops.tick === now ? stoodPops.pops : [])]) {
    const ago = popAgo(p, now);
    if (ago < 0 || ago >= life) continue;
    // the smoke: a carrier among the shots in flight (the scene lays a shot over the bodies)
    const smoke = Number.MAX_SAFE_INTEGER - 900 - n++;
    more.push({
      id: smoke, ownerId: -1, owner: 'enemies', attack: BOLT_CARD.split(',')[0]!.trim(), class: 'Hit', phase: 'live',
      shape: { kind: 'capsule', x0: p.x, y0: p.y, x1: p.x, y1: p.y, r }, liveAt: now, endAt: now + 1, once: true, raw: 0,
      prev: { x: p.x, y: p.y }, own: { hand: BOLT_HAND, vx: 0, vy: 0, group: smoke, rays: 1, stays: false, free: true, ox: p.x, oy: p.y },
    });
    popSmokeOf.set(smoke, p);
    // the ground: the rules' own neutral mark while its hazard stands; after it a copy of that hazard (the mark's own spark is not laid on the copy)
    if (st.hazards.some((h) => h.id === p.id && h.phase !== 'spent')) popGroundOf.set(p.id, p);
    else { const ground = Number.MAX_SAFE_INTEGER - 900 - n++; more.push({ ...p.hazard, id: ground, phase: 'tell', liveAt: now + life, endAt: now + life }); popGroundOf.set(ground, p); }
  }
  return more.length ? ({ ...st, hazards: [...st.hazards, ...more] } as unknown as State) : st;
}

/**
 * `popHere`: STAND-IN pops for a still alone (the lead's order of Dec 6, 2026, 8:14 AM MT: "a clean lone pop at 100 and 300 percent on the palest
 * and the darkest floor (a ride of your own making, the marks painter's dashes off), so that \"empty\" is judged on a picture"): pops no Sapper of
 * the ride died for, shown to the scene's draw on the tick they were laid on alone, by the same two carriers as a pop of the ride whose hazard is
 * spent (`withPops`), so that the marks' painter lays no spark on them. The rules' state is never written. Not of a ride: said in the still's facts.
 */
let stoodPops: { tick: number; pops: PopSeen[] } | null = null;

/** `shotsHide`: the picture without an enemy's shot in flight (a sheet's bare still of a real ride): the live missiles are left out of the copy the scene is shown, the state itself untouched. */
let shotsHidden = false;

/**
 * `dangerShown(false)`: the picture without the enemies' danger marks and shots (a twin for the marks' own screen, tools/mark-floor.mjs:
 * "the same still with the painted floor and no mark"): they are left out of the copy the scene is shown; a Dead Fuse's own pop stays, so that
 * the heap of a chain stands in both stills. The state itself is untouched.
 */
let dangerHidden = false;
/** With `dangerHidden`: the pops' own hazards are left out too (whose picture a thing at a pop is: with them gone, what stays is neither the marks' nor the pop's). */
let popsHidden = false;
function shownState(): State {
  const st00000 = shownState0();
  const st0000 = mustered && mustered.tick === st00000.clock.tick ? ({ ...st00000, hazards: [...st00000.hazards, ...mustered.hazards] } as unknown as State) : st00000;
  const st000 = withPops(dangerHidden ? ({ ...st0000, hazards: st0000.hazards.filter((h) => h.owner !== 'enemies' || (!popsHidden && h.own['hand'] === POP_HAND)) } as unknown as State) : st0000);
  const st00 = shotsHidden ? ({ ...st000, hazards: st000.hazards.filter((h) => !isShot(h)) } as unknown as State) : st000;
  const st = kegged && kegged.tick === st00.clock.tick ? ({ ...st00, hazards: [...st00.hazards, ...kegged.hazards], ...(kegged.props?.length || kegged.gold?.length ? { field: { ...st00.field, props: [...st00.field.props, ...(kegged.props ?? [])], coins: [...st00.field.coins, ...(kegged.gold ?? [])] } } : {}) } as unknown as State) : st00;
  const q = quarrelled;
  if (!q || q.tick !== st.clock.tick) return st;
  const pose = q.pose;
  const enemies = pose ? st.enemies.map((e) => {
    if (e.id !== pose.id) return e;
    const ticks = ticksOf(behaviourAttackNumber(BOLT_CARD, pose.state === TELL ? 'tell_s' : 'strike_s'));
    const since = st.clock.tick - Math.round(pose.share * ticks);
    return { ...e, act: { state: pose.state, since, until: since + ticks, card: BOLT_CARD, dir: { x: Math.cos(pose.way), y: Math.sin(pose.way) } } };
  }) : st.enemies;
  return { ...st, enemies, hazards: [...st.hazards, ...q.hazards] } as unknown as State;
}

/**
 * A STAND-IN OF THE PAGE FOR A ROW OF THE SCENE THAT IS ORDERED AND NOT YET ON A MAIN (the lead's ruling of Dec 6, 2026, 10:35 AM MT: "the Greatsword's sector
 * listed once more on the ground under the marks"; the scene builder's mail of 10:37 AM MT: the second item carries the state `reach`). Until that row stands, the
 * scene lists the cut's sector over the bodies alone and the game lays no fill. For a sheet and a film of the fill where it will lie, the page (switch `reach`,
 * below; off as the page loads) lists A TWIN of each sector of the Greatsword in a copy of the list, as a ring of the Pyre Nova's look, which the scene lists on
 * the ground under the danger marks today (kinds.ts, SHAPES_UNDER_THE_MARKS), with the sector's own ticks; a painter of the page hands the twin to THE GAME'S OWN
 * painter of the fill (../reach.ts, greatswordReach) as the item the scene will list: the sector's way and half angle, the state `reach`. NOT OF THE GAME, and
 * taken out when the scene's row is on a main. No ride of a sheet that uses it carries a Pyre Nova.
 */
const reachTwins = new Map<number, { dir: number; half: number }>();
const REACH_TWIN_BASE = Number.MAX_SAFE_INTEGER - 5000;
/** The look of the Lance's lane, as the game's line names it (weapons.ts, shapeLines). */
const LANCE_STAND_IN_LOOK = 'knight_lance';
const reachFill = greatswordReach(lightLeft);
let reachStoodIn = false;
/**
 * A SHEET'S WORDS, NOTHING OF THE GAME (the lead's row for T54 of Dec 6, 2026, 12:05 PM MT: "the Greatsword s reach on the palest paving ... today beside
 * two ways to be found on pale ground (the fill stronger up to its bound; a thin darker line at the wedge s far arc alone, no fill change) ... nothing built
 * before my word"). `stronger`: the game's own painter of the fill with the strength named in the place of REACH.alpha, for the pictures of this page alone
 * (the game's own set back by `built`). `line`: the fill as built and, laid by THE PAGE over it for the stand-in's twin, one thin arc inside the wedge's rim,
 * shorter at each side by the fill's own softening, going out with the fill. The line's three numbers are the sheet's picks, typed here and nowhere in the game.
 */
const GAME_REACH_ALPHA: number = REACH.alpha;
const REACH_LINE = { colour: 0x2e3848, alpha: 0.5, wideL: 0.035 } as const;
let reachLine = false;
function reachLineOf(item: WorldItem, sink: WorldSink, dir: number, half: number): void {
  if (!reachLine || !(item.size > 0)) return;
  const left = lightLeft({ ...item, look: 'greatsword', shape: 'sector', angle: dir, arc: half, state: REACH_STATE } as WorldItem, sink);
  if (!(left > 0)) return;
  const round = half >= Math.PI;
  sink.add('sector', item.x, item.y, item.size, item.size, dir, REACH_LINE.colour, REACH_LINE.alpha * left, round ? Math.PI : Math.max(0, half - REACH.softRad), 1 - REACH_LINE.wideL / item.size);
}
/**
 * THE TELLS BEFORE THE HIT, A SHEET'S STAND-IN, NOTHING OF THE GAME (the lead's row of Dec 6, 2026, 5:41 PM MT: "ONE sheet of each shape on the palest and the
 * darkest floor ... before any is switched on in the game"; the weapons builder's word of 5:57 PM MT, STATED and not built: a shape of its own in the phase
 * `tell`, the hit's whole shape). The rules list no such shape yet and the scene has no row for one, so the page lists a TWIN where the scene lists the ground
 * under the marks today (the Pyre Nova's ring, as `withReachTwins` did) and hands the game's own painter of the tell (reach.ts, tellFill) the item the row
 * would carry: the tell's shape, its place as the scene shows the twin's, the state `tell`. WHERE a tell lies among the bodies and the marks is the scene's row
 * to come; this shows my pick of it (under every mark and every body). Taken out when the weapons builder's shapes and the scene's row stand.
 */
type TellWords = { look: string; shape: 'sector' | 'circle' | 'box'; x: number; y: number; x2: number; y2: number; size: number; angle: number; arc: number; trial?: 'half' | 'rim'; round?: 'rim' };
const tellTwins = new Map<number, TellWords>();
const tellPainter = tellFill();
/** THE GAME'S OWN RIM (reach.ts, tellFill('rim'); the lead's ruling of Dec 6, 2026, 6:38 PM MT), for a twin whose words say `round: 'rim'`; `trial: 'rim'` stays the sheet's trial of it, so that a still proves the two alike. */
const tellRimPainter = tellFill('rim');
/** A twin painted: the place as the scene shows the twin's (between two ticks it follows him as the scene moves it), the rest the tell's own words. */
function paintTwin(item: WorldItem, sink: WorldSink, w: TellWords): void {
  (w.round === 'rim' ? tellRimPainter : tellPainter)({ ...item, look: w.look, shape: w.shape, x: item.x, y: item.y, x2: item.x + (w.x2 - w.x), y2: item.y + (w.y2 - w.y), size: w.size, size2: 0, angle: w.angle, arc: w.arc, state: TELL } as WorldItem, w.trial ? tellTrial(w.trial, sink) : sink);
}
/**
 * THE STORM LINE'S SPARKS OF A SHEET, NOTHING OF THEM IN THE GAME (dev/sparks.ts; the lead's rulings of Dec 6, 2026, 9:28 and 9:37 PM MT). `sparkFoes`: the
 * living foes whose ground point the stand-in scan of `flashHere` reached, at its tick (the scan's item carries no foe's place today). `sparkWords`: what a
 * still's job handed `sparksAs`; null: the game's own painter stands.
 */
let sparkFoes: SparkFoe[] = [];
let sparkWords: Omit<SparkWords, 'foes'> | null = null;
/**
 * THE HOLY LINE'S SWEEP UNDER THE MARKS, A SHEET'S STAND-IN, NOTHING OF THE GAME (the lead's ruling of Dec 6, 2026, 9:28 PM MT: "the sweep outside the capped
 * layer, under the marks, the bodies and the knight, at three strengths under ON and as paint alone under Reduced and Off"). The scene lists the wings' boxes in
 * the ground looks' one capped layer, over the marks (kinds.ts, GROUND_SHAPE_LOOKS); where the sweep lies is the scene's row to come. So the page lists a TWIN
 * of each box where the scene lists the ground under the marks today (the Pyre Nova's ring, as the tells' twins) and hands the game's own painter of the wings
 * (mutations.ts, wingsOf) the box the rules would lay: its place as the scene shows the twin's, its life the twin's own (a box and a ring are kept the same
 * short time, model.ts keptAfter). `wingWay`: the paint and the added light each laid at a share of what the painter lays (1 and 1: as the game's), and the
 * shape: the game's, or the sheet's one offer (dev/wings.ts). Taken out when the scene's row stands.
 */
type WingWords = { dx: number; dy: number; hx: number; hy: number; w: number; facing: number };
const wingTwins = new Map<number, WingWords>();
/** The Censer's look (weapons.ts) and the game's own painter of it, kept while an offer of `censerDrift` stands in its place. */
const CENSER_LOOK = 'censer';
let censerGame: WorldPainter | null = null;
let wingWay: { paint: number; light: number; shape: 'game' | 'offer'; paintAlone: number } = { paint: 1, light: 1, shape: 'game', paintAlone: 1 };
const wingOfferPainter = wingOffer(frameInfo, effects, settingNumber('rider_body_radius_L'));
/** What the sheet's offer of the light begun at the wing last laid (dev/wings.ts, wingRooted; `wingsRooted` below): its root on the ground in L and its longest feather. */
let wingRootedSaid: { x: number; y: number; reach: number } | null = null;
/**
 * THE STAND-IN FOR THE SCENE'S WORDS OF THE WING SWEEP (`wingsTold` below): what the page read on the first picture a sweep's box was drawn in, by the
 * box's id and the sweep's tick: the box as the scene listed it there, his facing as drawn and his way on the ground of that picture, and that picture's tick.
 */
const wingToldAt = new Map<string, { x: number; y: number; x2: number; y2: number; facing: 1 | -1; angle: number; tick: number; since: number }>();
let wingToldGame: WorldPainter | null | undefined;
/** A sink that lays the paint and the added light each at a share of what its painter lays. */
function wingSink(sink: WorldSink, paint: number, light: number): WorldSink {
  if (paint === 1 && light === 1) return sink;
  return new Proxy(sink, {
    get(target, key) {
      const v = Reflect.get(target, key) as unknown;
      if (key === 'picture') {
        return (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean, cutFoot?: number): void => {
          target.picture(frame, x, y, sx, sy, rot, tint, Math.min(1, alpha * (add ? light : paint)), ax, ay, add, cutFoot);
        };
      }
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
    },
  });
}
function paintWing(item: WorldItem, sink: WorldSink, w: WingWords): void {
  const box = { ...item, look: MUTATION_HOLY, shape: 'box', x: item.x + w.dx, y: item.y + w.dy, x2: item.x + w.dx + w.hx, y2: item.y + w.dy + w.hy, size: w.w, size2: 0 } as WorldItem;
  // under `flashing` reduced or off the paint stands alone: there its share is `paintAlone` (the light's share lays nothing)
  const paint = wingWay.paint * (flareLaid(sink) ? 1 : wingWay.paintAlone);
  if (wingWay.shape === 'offer') {
    // the share of the shown life as the game's wings read it (mutations.ts, flashT): from the item's own kept time
    const now = sink.now ?? item.endAt ?? 0;
    const t = item.keptUntil !== undefined && item.endAt !== undefined ? (now > item.keptUntil ? -1 : item.keptUntil > item.endAt ? Math.max(0, (now - item.endAt) / (item.keptUntil - item.endAt)) : 1) : 0;
    wingOfferPainter(box, wingSink(sink, paint, wingWay.light), w.facing, t, 1);
    return;
  }
  const game = lookFor('shape', MUTATION_HOLY, '');
  if (game) game(box, wingSink(sink, paint, wingWay.light));
}
/** `marksStand`: stand-in danger marks, several at once, each standing where it was laid from the tick it was laid to the tick before its end (as `markStand` one). */
let markedMore: { tick: number; hazard: MarkCopy; until: number }[] = [];
let markedMoreOn = true;
/**
 * THE TELL AHEAD OF THE PYRE NOVA'S RING, A FILM'S STAND-IN, NOTHING OF THE GAME (the lead's order of Dec 6, 2026, 6:38 PM MT: "ONE film, true speed then a
 * quarter, ... the tell and then the strike in a crowd, RIM beside HALF"). The rules list no tell yet (the weapons builder builds it), so while the ride's
 * OWN Pyre Nova winds a ring up (src/sim/weapons/pyre_nova.ts: a ring of the slot's own list `rings` whose tick `at` is reached and whose first live tick,
 * `at` and the wind-up's ticks, is not) the page lists a twin at the knight's place, the round of the ring's last radius (the row's by its rank, no Area,
 * under the weapon's cap), and the tell's painter paints it the way named: `whole` as the dive's, `half` the sheet's trial, `rim` THE GAME'S OWN RIM,
 * `rimTrial` the sheet's trial of the rim. Every other ring of the look is painted by the game's painter of the Pyre Nova (../pyre.ts), which is on no
 * line of the register yet. The wind-up's ticks are the data's with no hurry of the attack (STATED here; the film's script proves on the ride that the
 * ring's first shape begins on the tick after the last twin). Nothing of the rules' state is written.
 */
let tellAheadWay: 'whole' | 'half' | 'rim' | 'rimTrial' | null = null;
const TELL_AHEAD_BASE = Number.MAX_SAFE_INTEGER - 6000;
const tellAheadSaid: { tick: number; at: number; no: number; r: number }[] = [];
function withTellAhead(st: State): State {
  if (!tellAheadWay) return st;
  for (const id of [...tellTwins.keys()]) if (id <= TELL_AHEAD_BASE && id > TELL_AHEAD_BASE - 100) tellTwins.delete(id);
  const now = st.clock.tick, at = st.rider.pos;
  const from = ticksOf(settingNumber('w_pyre_windup_s'));
  const twins: unknown[] = [];
  for (const slot of st.build.weapons) {
    if (slot.item !== PYRE_LOOK) continue;
    const evolved = slot.form !== 'base';
    const radius = evolved ? settingNumber('w_pyre_radius_L_evolved') : settingNumbers('w_pyre_radius_L')[slot.rank - 1] ?? 0;
    const last = Math.min(radius, settingNumber('w_pyre_radius_cap_L'));
    for (const r of ((slot.own as { rings?: { at: number; no: number }[] }).rings ?? [])) {
      if (now < r.at || now >= r.at + from) continue;
      const id = TELL_AHEAD_BASE - r.no;
      tellTwins.set(id, { look: PYRE_LOOK, shape: 'circle', x: at.x, y: at.y, x2: at.x, y2: at.y, size: last, angle: 0, arc: 0, ...(tellAheadWay === 'half' ? { trial: 'half' as const } : tellAheadWay === 'rimTrial' ? { trial: 'rim' as const } : tellAheadWay === 'rim' ? { round: 'rim' as const } : {}) });
      twins.push({ id, slot: 0, weapon: PYRE_LOOK, form: slot.form, from: r.at, until: r.at + from - 1, phase: TELL, shape: { kind: 'ring', x: at.x, y: at.y, rInner: 0, rOuter: last } });
      if (!tellAheadSaid.some((x) => x.tick === now && x.no === r.no)) tellAheadSaid.push({ tick: now, at: r.at, no: r.no, r: last });
    }
  }
  return twins.length ? ({ ...st, shapes: [...(st.shapes ?? []), ...twins] } as unknown as State) : st;
}
/**
 * A TRIAL OF THE ROUND, A SHEET'S ALONE, NOTHING OF THE GAME (my pick of Dec 6, 2026, 6:27 PM MT, mailed to the lead with the first sheets: the whole round
 * at the Greatsword's 0.5 reads as fog over a sixth of the picture). Two other ways of the SAME painter's layers, made by a sink that stands between the
 * painter and the picture: `half`, every layer at `TELL_TRIAL.half` of its strength; `rim`, every layer an annulus of its own outer radius whose inner
 * share is dealt evenly from `rimFrom` to `rimTo`, so that the middle is clear and the fill stands whole from `rimTo` of the radius out to the soft rim.
 * PICKS, all three (no plan line gives a tell a look): to be judged on the sheet, none ruled.
 */
const TELL_TRIAL = { half: 0.5, rimFrom: 0.45, rimTo: 0.8 } as const;
function tellTrial(way: 'half' | 'rim', sink: WorldSink): WorldSink {
  let i = 0;
  const n = REACH.layers;
  return new Proxy(sink, {
    get(target, key) {
      if (key !== 'add') { const v = Reflect.get(target, key) as unknown; return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v; }
      return (shape: Parameters<WorldSink['add']>[0], x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number): void => {
        if (way === 'half') { target.add(shape, x, y, sx, sy, rot, colour, alpha * TELL_TRIAL.half, p0, p1); return; }
        const inner = TELL_TRIAL.rimFrom + ((TELL_TRIAL.rimTo - TELL_TRIAL.rimFrom) * (i % n)) / Math.max(1, n - 1);
        i++;
        target.add('annulus', x, y, sx, sy, 0, colour, alpha, inner);
      };
    },
  });
}

function withReachTwins(st: State): State {
  if (!reachStoodIn) return st;
  const twins: unknown[] = [];
  for (const sh of st.shapes ?? []) {
    if (sh.weapon !== 'greatsword' || sh.shape.kind !== 'sector') continue;
    const sec = sh.shape as unknown as { x: number; y: number; rOuter: number; dir: number; halfAngle: number };
    const id = REACH_TWIN_BASE - (sh.id % 1000);
    reachTwins.set(id, { dir: sec.dir, half: sec.halfAngle });
    twins.push({ ...sh, id, weapon: PYRE_LOOK, shape: { kind: 'ring', x: sec.x, y: sec.y, rInner: 0, rOuter: sec.rOuter } });
  }
  return twins.length ? ({ ...st, shapes: [...(st.shapes ?? []), ...twins] } as unknown as State) : st;
}

/**
 * A STAND-IN STEP of the Ogre's shuffle dust for a sheet of floors (the lead's order of Dec 7, 2026, 8:42 AM MT: the look "on the darkest floor and the palest
 * paving"; the page's ride of those levels reaches no Ogre, so no scene lists a ring of the look there). NOTHING OF THE GAME: one ring of the Pyre Nova's look
 * is shown to the scene's DRAW in a copy of the state on the tick it was laid alone, and on that twin the page lays THE GAME'S OWN PAINTER (../ogre.ts,
 * shuffleDust) with an item worded as the scene words its own (src/scenes/level/kinds.ts, RING_SHUFFLE_DUST). The scene lists the twin with the ground looks,
 * under the marks and the bodies. The rules' state is not written. NO BODY stands at it.
 */
const SHUFFLE_STAND_ID = Number.MAX_SAFE_INTEGER - 8000;
let shuffleStood: { at: number; x: number; y: number; r: number; angle: number; facing: -1 | 1; since: number; share: number } | null = null;
let shuffleStoodOn = true;
/** The painter the Pyre Nova's ring had before the first stand-in: the twin's own id alone is the stand-in's, every other ring of the look goes to it. */
let shuffleBefore: { painter: WorldPainter | null } | null = null;
function withShuffleStand(st: State): State {
  const s = shuffleStood;
  if (!s || s.at !== st.clock.tick) return st;
  const twin = { id: SHUFFLE_STAND_ID, slot: -1, weapon: PYRE_LOOK, form: 'base', from: s.since, until: s.at, phase: 'live', shape: { kind: 'ring', x: s.x, y: s.y, rInner: 0, rOuter: s.r } };
  return { ...st, shapes: [...(st.shapes ?? []), twin] } as unknown as State;
}

/**
 * STAND-IN CLOUDS OF THE DEATHSHEAD'S DUST for a first sheet, NOTHING OF THE GAME (the lead's sm113 of Dec 12, 2026, 11:50 PM MT: "his first take comes to me
 * on ONE sheet: the cloud alone, with the knight inside and outside it, with a danger mark inside it, on the palest and the darkest ground of that land,
 * computer and upright phone at true size"; the scene hands no item of the look yet, its row O338 comes first, and the page's ride of the Glade reaches no
 * Moth). As the shuffle dust's stand-in above: for each cloud one ring of the Pyre Nova's look is shown to the scene's DRAW in a copy of the state on the
 * tick it was laid alone, and on that twin the page lays THE GAME'S OWN PAINTER (../cloud.ts, dustCloud) with an item worded as that file says the scene
 * hands it. The scene lists the twin where it lists the Pyre Nova's ring; where the cloud itself is listed is the scene's row, not shown by this. The
 * rules' state is not written. NO BODY stands at it.
 */
const CLOUD_STAND_BASE = Number.MAX_SAFE_INTEGER - 8100;
type CloudStand = { x: number; y: number; r: number; t: number; state: string; since: number; until: number | undefined; back: number; angle: number; told: boolean; still: boolean };
let cloudStood: { at: number; on: boolean; clouds: CloudStand[] } | null = null;
let cloudBefore: { painter: WorldPainter | null } | null = null;
const dustCloudTicks = (): number => ticksOf(settingNumber('deathshead.cloud_life_s'));
function withCloudStand(st: State): State {
  const s = cloudStood;
  if (!s || s.at !== st.clock.tick) return st;
  const twins = s.clouds.map((c, i) => ({ id: CLOUD_STAND_BASE - i, slot: -1, weapon: PYRE_LOOK, form: 'base', from: c.since, until: s.at, phase: 'live', shape: { kind: 'ring', x: c.x, y: c.y, rInner: 0, rOuter: c.r } }));
  return { ...st, shapes: [...(st.shapes ?? []), ...twins] } as unknown as State;
}

/**
 * THE WILD HUNT'S MARK ON A FOE, A SHEET'S STAND-IN, NOTHING OF THE GAME (the lead's fx26 of Dec 9, 2026, 3:23 PM MT: "Step one, YES now: a SHEET laid by hand,
 * nothing built: your thin pale violet ring under a marked foe, at true size on the darkest floor and the palest paving, computer and upright phone, alone, in a
 * crowd of marked and unmarked foes, and inside a foes danger mark (held down there by l.1208)"). The rules mark a falcon's target for `f_wildhunt_mark_s` and the
 * arrows home on the marked (game-plan/BALANCE-weapons.md l.1122); they list NO shape for a mark, and the plan names no drawn form. So the page reads the marks
 * the rules hold (the slot's own `marks`, src/sim/weapons/the_wild_hunt.ts) and lists, in a COPY of the state, a twin on the ground at each marked foe: a ring of
 * the Pyre Nova's look, which the scene lists under the danger marks and the bodies today (kinds.ts, SHAPES_UNDER_THE_MARKS), as the tells' twins. A painter of
 * the page lays the mark on the twin and says the word of a held look (WorldPainter.dimInMark), so that the scene's own sink holds it down inside a mark.
 * THE RING IS BROKEN (game-plan/LEAD-RULINGS.md LR328 (1): "A harmless ring on the floor is separated segments"; LR290 (2): "no closed outline ... no glow and
 * no flat fill, and it touches the body or floor feature that makes it"): separated arcs about his ground point, each a dark edge under a pale core (LR162:
 * "neutral paired edges on floor segments"), no light added, no fill. `ring`: the mark painted; `twin`: the twin listed and painted by nothing (the sheet's
 * twin picture). The rules' state is not written. Taken out when the weapons builder's shape and the scene's row stand, or when the lead rules no.
 */
const HUNT_LOOK = 'the_wild_hunt';
const HUNT_MARK_BASE = Number.MAX_SAFE_INTEGER - 9000;
/**
 * THE SHEET'S PICKS, typed here and nowhere in the game (no plan line gives a mark a look): the arcs and each arc's half angle; the ring's radius in the
 * foe's own body radii (just outside his feet, so that it touches him); the two widths in L; the dark edge the falcon's own violet (falcons.ts, FALCON_CUT), the
 * core a pale violet. THE STRENGTH, two ways for the sheet to set side by side: `cap`, the plan's most for a ground effect (`weapon_ground_alpha_max`,
 * game-plan/BALANCE-weapons.md l.1211, read by name), and `firm`, a pick of the sheet over that cap (the ring lies UNDER the danger marks, where it hides none),
 * held under the edge of a danger mark by the sheet's own measure. The dark edge and the pale core are laid side by side, never one over the other, so that
 * no place of the ring is stronger than the strength said.
 */
const HUNT_MARK = { arcs: 4, halfRad: 0.5, over: 1.2, edgeWideL: 0.075, coreWideL: 0.035, pale: 0xd9ccff, firm: 0.55 } as const;
type HuntMarkWay = 'cap' | 'firm' | 'twin' | 'game';
let huntMarkWay: HuntMarkWay | null = null;
/**
 * THE WAY `game` (Dec 9, 2026, 10:30 PM MT; the mark's own painter is built, ../hunt.ts huntMark, and waits on the rules' word reaching a main): the twin is
 * listed as before, in the Pyre Nova's ring's layer, with the mark's own ticks and the foe's own body radius, and THE GAME'S OWN PAINTER is handed it with the
 * rules' word, at the plan's cap. `huntMarkLeft`: for a sheet of the fade, the ticks the mark has left on the tick drawn (this one counted), laid by hand on
 * every marked foe; null: the rules' own time left. Nothing of it in the game.
 * THE MOMENT DRAWN: the page draws a tick at the END of its step (scene.draw(state, 1): the sink's tick is the state's and the share past it), so the painter
 * sees less time left than the ticks laid, by that share; `huntMarkDrawn` holds what the game's painter was last handed (the sink's tick less the state's), for
 * the sheet to say the moment it shows and not the one it was laid for (found Dec 9, 2026, 10:35 PM MT: the mark laid with one tick left was on no still).
 */
let huntMarkLeft: number | null = null;
let huntMarkDrawn: number | null = null;
const huntMarkLife = (): number => ticksOf(settingNumber('f_wildhunt_mark_s'));
const gameHuntMark = huntMark(effects, settingNumber('weapon_ground_alpha_max'));
let huntMarkBefore: { painter: WorldPainter | null } | null = null;
const isHuntMark = (id: number): boolean => id <= HUNT_MARK_BASE && id > HUNT_MARK_BASE - 1000;
/** The foes the rules hold marked on this tick: each with the tick its mark ends. */
function huntMarked(st: State): { foe: State['enemies'][number]; until: number }[] {
  const out: { foe: State['enemies'][number]; until: number }[] = [];
  for (const slot of st.build.weapons) {
    if (slot.item !== HUNT_LOOK) continue;
    for (const m of ((slot.own as { marks?: [number, number][] }).marks ?? [])) {
      const foe = st.enemies.find((e) => e.id === m[0]);
      if (foe && m[1] > st.clock.tick) out.push({ foe, until: m[1] });
    }
  }
  return out;
}
function withHuntMarks(st: State): State {
  if (!huntMarkWay) return st;
  const now = st.clock.tick;
  const game = huntMarkWay === 'game', life = huntMarkLife();
  const twins = huntMarked(st).map(({ foe, until }) => {
    // the rules' `until` is the first tick the foe is marked no more (huntMarked reads `> now`): the mark's last tick is the one before
    const last = game ? (huntMarkLeft !== null ? now + huntMarkLeft - 1 : until - 1) : now;
    return { id: HUNT_MARK_BASE - (foe.id % 1000), slot: 0, weapon: PYRE_LOOK, form: 'base', from: game ? last - life + 1 : now, until: last, phase: 'live', shape: { kind: 'ring', x: foe.pos.x, y: foe.pos.y, rInner: 0, rOuter: game ? foe.radius : foe.radius * HUNT_MARK.over } };
  });
  return twins.length ? ({ ...st, shapes: [...(st.shapes ?? []), ...twins] } as unknown as State) : st;
}
/** The mark laid on a twin: the separated arcs, each a dark edge, a pale core and a dark edge side by side; as paint alone, at the strength said. */
function paintHuntMark(item: WorldItem, sink: WorldSink, alpha: number): void {
  const r = item.size;
  if (!(r > 0) || !(alpha > 0)) return;
  const quarter = (2 * Math.PI) / HUNT_MARK.arcs;
  const half = HUNT_MARK.edgeWideL / 2, core = HUNT_MARK.coreWideL / 2;
  // each band from its outer radius in to its inner: the outer edge, the core, the inner edge
  for (const [colour, out, inn] of [[FALCON_CUT.violet, r + half, r + core], [HUNT_MARK.pale, r + core, r - core], [FALCON_CUT.violet, r - core, r - half]] as const) {
    for (let i = 0; i < HUNT_MARK.arcs; i++) sink.add('sector', item.x, item.y, out, out, i * quarter, colour, alpha, HUNT_MARK.halfRad, inn / out);
  }
}

/**
 * THE WING SWEEP'S LIGHT LASTING TOWARD THE WING'S SPREAD, A SHEET'S STAND-IN, NOTHING OF THE GAME (the lead's order of Dec 7, 2026, 2:32 AM MT: "ONE SHEET,
 * nothing built: the light as built beside one or two offers that let it last toward the wings spread (a longer fade of the crescents, or a second fainter
 * pass), at the gallop and standing"). No ride of the page reaches the holy line, so the page lists the wings' two boxes as the rules lay them (src/sim/
 * weapons/mutation.ts, `holy`: out from his place across his way forward, the data's reach and width, no growth of the mount's power) at the tick `at`:
 *   `built`: on that one tick, as the rules; the scene keeps them its own short time and THE GAME'S OWN PAINTER paints them (nothing of this page in it);
 *   `fade`:  listed until the step before `out` and painted by the page: the sweep as built for the scene's kept steps, then the whole crescent stands and
 *            thins from what the built light ends at (greatsword.ts, SWING.fadeTo) to nothing at `out`;
 *   `second`: the sweep as built, then dark, then from the step `spread` a second pass of the same sweep at `WING_LAST.second` of its strength, run over
 *            the steps to `out` and thinned to nothing at its end.
 * `spread` and `out` are steps since `at`, handed in by the sheet's script (the knight's wing's beat, read from the knight painter's own files): never typed here.
 * The boxes are listed in the copy of the state the scene is TOLD at each tick and in the one it DRAWS (an offer's anew at his place every tick; the built one's
 * kept steps are the scene's own). Nothing of the rules' state is written.
 */
/**
 * PICK of the sheet: the second pass's strength as a share of the first's. A quarter and not a half: the look lies in the ground looks' one capped layer
 * (src/scenes/level/kinds.ts, GROUND_SHAPE_LOOKS; game-plan/BALANCE-weapons.md l.1211), and under that cap a pass at a half stood, MEASURED on the stills of
 * this sheet's first run, 0.79 to 0.93 of the first pass (summed over its px): not fainter to an eye.
 */
const WING_LAST = { second: 0.25 } as const;
const WING_LAST_BASE = Number.MAX_SAFE_INTEGER - 7000;
let wingLast: { way: 'built' | 'fade' | 'second'; at: number; spread: number; out: number } | null = null;
let wingLastGame: WorldPainter | null | undefined;
let riderBoxLast: { x0: number; y0: number; x1: number; y1: number } | null = null;
let wingLastKey = 0;
const wingLastCut = greatswordCut(frameInfo, effects, [wingArcDeg()], swingPaintedForL(), WINGS.tint, WINGS);
const wingLastWings = wingsOf((item, sink) => wingLastCut({ ...item, t: wingLastKey }, sink), { flashLifeTicks: 1, wingArcDeg: wingArcDeg(), riderBodyL: settingNumber('rider_body_radius_L') });
function isWingLast(id: number): boolean { return id <= WING_LAST_BASE && id > WING_LAST_BASE - 2; }
function paintWingLast(item: WorldItem, sink: WorldSink): void {
  const w = wingLast;
  if (!w) return;
  const age = (sink.now ?? need().state.clock.tick) - w.at;
  if (age < 0 || age >= w.out) return;
  const kept = ticksOf(SHAPE_KEPT_S);
  // one pass: the key's share of the sweep, and its light as a share of the whole
  let key = -1, light = 0;
  if (age <= kept) { key = kept > 0 ? age / kept : 1; light = lightAt(key); }
  else if (w.way === 'fade') { key = 1; light = SWING.fadeTo * (1 - (age - kept) / (w.out - kept)); }
  else if (age >= w.spread && w.out > w.spread) {
    key = (age - w.spread) / (w.out - w.spread);
    light = WING_LAST.second * (key <= SWING.fadeFrom ? 1 : 1 - (key - SWING.fadeFrom) / (1 - SWING.fadeFrom));
  }
  if (key < 0 || !(light > 0)) return;
  // the game's cut lays the key at lightAt(key) of its strength: the sink between lays it at `light` in its place
  wingLastKey = key;
  const share = light / lightAt(key);
  wingLastWings({ ...item, endAt: 0, keptUntil: 1 } as WorldItem, new Proxy(wingSink(sink, share, share), { get(target, k) { if (k === 'now') return 0; const v = Reflect.get(target, k) as unknown; return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v; } }));
}
function withWingLast(st: State): State {
  const w = wingLast;
  if (!w) return st;
  const now = st.clock.tick, until = w.way === 'built' ? w.at : w.at + w.out - 1;
  if (now < w.at || now > until) return st;
  const [, reach, wide] = settingNumbers('mutation_holy_wings_of_light');
  const way = wayForward(st), across = { x: -way.y, y: way.x };
  const long = settingNumber('rider_body_radius_L') + (reach ?? 0);
  const r = st.rider.pos;
  const twins = [1, -1].map((side, i) => ({ id: WING_LAST_BASE - i, slot: -1, weapon: MUTATION_HOLY, form: 'base', from: w.at, until, phase: 'live', shape: { kind: 'box', x: r.x + (across.x * side * long) / 2, y: r.y + (across.y * side * long) / 2, hx: (across.x * side * long) / 2, hy: (across.y * side * long) / 2, w: (wide ?? 0) / 2 } }));
  return { ...st, shapes: [...(st.shapes ?? []), ...twins] } as unknown as State;
}

function shownState0(): State {
  const real = withHuntMarks(withCloudStand(withShuffleStand(withWingLast(withTellAhead(withReachTwins(need().state))))));
  const st0 = stood && stood.tick === real.clock.tick ? ({ ...real, shapes: stood.shapes } as unknown as State) : real;
  // `markStand`: the stand-in mark stands where it was laid from its tell's first tick to the tick before its end, live from its own `liveAt` (a film's)
  const markNow = marked && marked.on && (marked.tick === real.clock.tick || (marked.until !== undefined && real.clock.tick > marked.tick && real.clock.tick < marked.until));
  const st1 = marked && markNow ? ({ ...st0, hazards: [...st0.hazards, marked.until !== undefined ? { ...marked.hazard, phase: real.clock.tick >= marked.hazard.liveAt ? 'live' : TELL } : marked.hazard] } as unknown as State) : st0;
  // `marksStand`: its marks, after the one of `markHere`
  const more = markedMoreOn ? markedMore.filter((m) => real.clock.tick >= m.tick && real.clock.tick < m.until) : [];
  const st1b = more.length ? ({ ...st1, hazards: [...st1.hazards, ...more.map((m) => ({ ...m.hazard, phase: real.clock.tick >= m.hazard.liveAt ? 'live' : TELL }))] } as unknown as State) : st1;
  // the Banner's stand-in is laid FIRST of the two, as the rules would have laid an outline whose tell began before the mark's
  const st = bannered && bannered.on && bannered.tick === real.clock.tick ? ({ ...st1b, hazards: [bannered.hazard as unknown as State['hazards'][number], ...st1b.hazards] } as unknown as State) : st1b;
  if (!held.length && !iced.length && !striking && !bare && !slowedShown) return st;
  const now = st.clock.tick;
  const at = st.rider.pos;
  // `bare`: the hit shape of a regular's Hook is not shown to the scene, as the scene's next rev lists none (kit/REQUESTS.md R72)
  const regular = (id: number): boolean => st.enemies.some((e) => e.id === id && e.form === SWING_FORM);
  // a hazard carries its card's heading up to the comma (as the rules write it: src/sim/enemies/, `attack: heading.split(',')[0]!.trim()`)
  const hook = HOOK_CARD.split(',')[0]!.trim();
  const hazards = bare ? st.hazards.filter((h) => !(h.owner === 'enemies' && h.attack === hook && regular(h.ownerId))) : st.hazards;
  return { ...st, hazards, enemies: st.enemies.map((e) => {
    if (iced.includes(e.id)) return { ...e, stunUntil: now + ticksOf(settingNumber('status_freeze_s')), shown: [...((e as unknown as { shown?: string[] }).shown ?? []).filter((w) => w !== FROZEN_LOOK), FROZEN_LOOK] };
    if (held.includes(e.id)) return { ...e, stunUntil: now + 1 };
    // `slowHere`: slowed as one stack of Chill slows a body (src/sim/weapons/frame.ts, `status_chill_slow_per_stack`), in the copy alone
    if (slowedShown && slowedShown.ids.includes(e.id)) return { ...e, slowMult: 1 - settingNumber('status_chill_slow_per_stack') };
    if (striking && striking.ids.includes(e.id)) {
      const dx = at.x - e.pos.x, dy = at.y - e.pos.y, d = Math.hypot(dx, dy) || 1;
      const since = now - Math.round(striking.share * striking.ticks);
      return { ...e, act: { state: STRIKE, since, until: since + striking.ticks, card: HOOK_CARD, dir: { x: dx / d, y: dy / d } } };
    }
    return e;
  }) } as State;
}
/** True: the scene is shown the state without the hit shapes of the regulars' Hooks (`bareHooks`), for a still alone. */
let bare = false;
/**
 * THE SLOWED MARK ON A BIG BODY, A SHEET'S STILLS, NOTHING OF THEM IN THE GAME (the lead's ruling of Dec 5, 2026, 6:39 AM MT on
 * the row O1445: "A SHEET FIRST, nothing built: the ring as built beside the ring as paint alone (no light) and one more
 * offer of your own that reads as a status ON him and not as a ground mark OF his"). The bodies named are shown to the
 * scene as slowed in a copy of the state (`slowHere`); the looks: `built` the game's own painter untouched; `paint` the
 * same painter, its light not laid (`was`: the build before the ruling of 7:43 AM MT, the ring at his full girth); `heels` the same painter, no light, the ring at SLOW_HEELS of its size about his
 * ground point (PICK of the sheet: a rime ring round his heels, well inside his outline); `heelslit` the same small
 * ring with its light.
 */
type SlowLook = 'built' | 'was' | 'paint' | 'heels' | 'heelslit';
const SLOW_HEELS = 0.42;
let slowedShown: { ids: number[]; look: SlowLook } | null = null;
let slowWrapped = false;
/** The big forms (../steel.ts, BIG_FORMS: giant, boss, part). */
const isBig = (form: string): boolean => BIG_FORMS.has(form);
/**
 * THE SPARK ON A BIG BODY, ONE STILL BEFORE AND AFTER (the lead's ruling of Dec 5, 2026, 2:58 AM MT). `sparkHere` hands the
 * scene one stand-in event of a hit on the body named, as the rules write it (src/sim/contract/events.ts, enemyHit), on
 * a tick more of the scene on this state; `sparkAs('main')` then shows the spark as a main without the body's form and
 * radius on the spark's item shows it (the item's `form` '' and `size2` 0: main 5c604899), `sparkAs('big')` as the scene
 * of T47 stamps them (scene_builder, Dec 5, 2026, 6:45 AM MT: `form` the struck body's form word, `size2` its radius),
 * `sparkAs('none')` not at all (the bare still of the same tick more).
 */
let sparkOn: { id: number; x: number; y: number; form: string; r: number; as: 'none' | 'main' | 'big' | 'scene' } | null = null;
let sparkWrapped = false;
let sparkSeen: { form: string; size2: number } | null = null;
/** The bodies shown to the scene as striking (`strikeHere`), for a still alone; null in a ride. */
let striking: { ids: number[]; share: number; ticks: number } | null = null;
/** The body whose regular's painter the page wrapped (`swings`), and that painter as the bodies' painter named it. */
const SWING_BODY = 'enemy_la1_boar_raider';
const SWING_FORM = 'regular';
let bodyAlone: WorldPainter | null = null;
/** The knight's painter while the page lays the swings after him (`swings`, `over`). */
let riderAlone: WorldPainter | null = null;

function need(): Sim {
  if (!run) throw new Error('No run is started: call effectsDev.startRun first');
  return run;
}

/** The deaths and the hits of the steps ridden since the last call of `deaths()`: tick, place, guarded. */
let seen: { type: string; tick: number; x: number; y: number; guarded: boolean; body?: string; form?: string }[] = [];
/** The places of the hits whose event said smite, by the tick of the hit: what `smites` reads (a sheet's tool: the scene lists the look `smite` itself, src/scenes/level/model.ts). */
const smiteAt = new Map<string, number>();
const placeKey = (x: number, y: number): string => `${x.toFixed(4)},${y.toFixed(4)}`;
/** `smites`: 'off', 'event' (the sparks of the hits whose event said smite) or 'all' (every plain spark: not the rules). */
/** How near a replay's own view must be to this window's aspect to be the window it was made in (a slack of the comparison, no number of the game). */
const ASPECT_SLACK = 1e-6;
let smiteMode: 'off' | 'event' | 'big' | 'all' = 'off';
/** A stand-in ride (`reviveAtLevel`): the scene is handed a `revived` event in the place of each `levelEarned` of the rules' report. */
let reviveAtLevel = false;
/** The forms a Smite acts on (src/sim/weapons/frame.ts, isBig: an elite, a named elite, a giant, a boss, a boss's part). */
const SMITE_FORMS: readonly string[] = ['elite', 'namedElite', 'giant', 'boss', 'part'];
/** The places of the hits no guard halved on a body of those forms, by the tick of the hit: what `smites('big')` reads. Not the rules' Smite. */
const bigHitAt = new Map<string, number>();

// ---- the strip ----
let app: Application | null = null;
const row = new Container();
const BOAR = PAINTED[0]!;
/** A key of another painter's body laid under a big body's spray: its PNG, its pixels a L and its foot in it. */
type UnderKey = { url: string; pxPerL: number; ax: number; ay: number };
/**
 * `way`: the way of the blow as a share of a turn (0: to the right of the picture, a quarter: down it), with
 * the page's own dark dot where the knight who dealt it stands; `look` and `form`: the dead body's, as the
 * scene's burst names them (kit/REQUESTS.md R15, R16); `radius`: the setting of the body's radius, where it is
 * not a regular's (a thin ring of it is drawn: the body is its own painter's).
 */
/** `bigAs`: the words a sheet's offer lays the game's spray of a big body's death under on the strips (../steel.ts, BigWords); null: the game's own painter. Nothing of it in the game. */
let bigWords: BigWords | null = null;
type StripMoment = { what: 'death' | 'hit' | 'guard' | 'big'; t: number; id: number; body?: boolean; facing?: 1 | -1; way?: number; look?: string; form?: string; radius?: SettingName };
/**
 * One figure of the Greatsword's sheet: a cut of the data's shape at a share of its life. `cut`: 1 or 2 of the
 * pair (BALANCE-weapons.md l.124), 3 the evolved cut all the way round. `rank`: 0 to 4, or -1 for the evolved
 * form. `shape`: the sector that hurts drawn as a thin line. `bodies`: painted Boar Raiders standing in it.
 */
type OpenMoment = { what: 'ball' | 'blast' | 'horn' | 'bulwark' | 'bell' | 'censer' | 'curse'; rank: number; t?: number; front?: number; now?: number; gap?: number; shape?: boolean; bodies?: boolean; alone?: boolean };
type StarterMoment = { what: 'lance' | 'flail' | 'arrow' | 'sunder'; rank: number; reach?: 'jab' | 'couch' | 'evolved'; t?: number; turn?: number; facing?: 1 | -1; shape?: boolean; bodies?: boolean; alone?: boolean };
type SwingMoment = { cut: 1 | 2 | 3; rank: number; t: number; shape?: boolean; bodies?: boolean; alone?: boolean };

/** The rings a sheet asked to see painted as another look (`ringAs`): laid again after every `installEffects()`. */
const ringsAs = new Map<RingLook, RingLook>();
/** For a sheet alone (`reduceRings`): every ring is painted from a copy of its item with the bit of Reduce Motion on it. */
let ringsReduced = false;
/** For a sheet alone (`muteRings`): the rings of these looks are painted by nothing, so that a still with and a still without tell what such a ring painted and where. */
const ringsMuted = new Set<RingLook>();
/** For a sheet alone (`stillRays`): the Smite's spark is painted from a copy of its item with the bit of Reduce Motion on it. */
let raysStill = false;
/** For a sheet alone (`noRays`): the Smite's spark is painted by nothing, so that a still with and a still without tell what the cross painted and where. */
let raysNone = false;
/** For a sheet alone (`muteShapes`): the weapons' shapes of these looks are painted by nothing, so that a still with and a still without tell what such a painter drew and where. */
const shapesMuted = new Set<string>();
/**
 * For a measure alone (`unlightShapes`; the flashes of a ride, the lead's fx95): the weapons' and mutations' shapes of these looks are painted by the game's
 * own line, handed a sink whose `flashing` reads `reduced`, so that their ADDED LIGHT is not laid (flare.ts) while every other painter lays its own. The
 * run with the word set beside the run without tells whose light a flash was. The state, the scene's list and the player's setting are not touched.
 */
const shapesUnlit = new Set<string>();
/**
 * ONE copy a sink, kept (the cure of Dec 11, 2026, 11:21 AM MT): the fire trail caps the stamps of one picture as one BY THE SINK it is handed (mutations.ts,
 * passOf), so a new copy for every item gave every stamp a picture of its own and the trail was laid uncapped. MEASURED by it: a trial's run under Flashing
 * reduced did not equal the build's own run block for block. A run made with the word before this cure drew the fire trail so; its figure is of that.
 */
/**
 * A painter of a trial SAYS WHAT THE GAME'S PAINTER SAYS (the words a painter carries for the scene, src/contracts/world.ts: `dimInMark`, `wholeOverFoes`),
 * and a form with a painter of its own is wrapped as its look is (the cure of Dec 11, 2026, 11:27 AM MT). MEASURED before it: a wrapped Censer said no
 * word, so the scene held its smoke to another cap (weapon_ground_alpha_max, not censer_smoke_alpha_max_outside_mark), and a trial's run under Flashing
 * reduced did not equal the build's own run block for block round the knight. A run made with `unlightShapes` or `dimShapes` before this cure drew so.
 */
function sayingAs(game: WorldPainter, trial: WorldPainter): WorldPainter {
  return Object.assign(trial, { ...game });
}
const unlitOf = new WeakMap<WorldSink, WorldSink>();
function unlit(sink: WorldSink): WorldSink {
  let out = unlitOf.get(sink);
  if (!out) {
    out = Object.create(sink) as WorldSink;
    Object.defineProperty(out, 'flashing', { value: FLARE_DROPPED[0], enumerable: true });
    unlitOf.set(sink, out);
  }
  return out;
}
/** As `unlit`, the word handed being `off` (calmKinds, how `off`: what a kind's own painter does with that word while all else has the player's own). */
const saidOffOf = new WeakMap<WorldSink, WorldSink>();
function saidOff(sink: WorldSink): WorldSink {
  let out = saidOffOf.get(sink);
  if (!out) {
    out = Object.create(sink) as WorldSink;
    Object.defineProperty(out, 'flashing', { value: FLARE_DROPPED[1], enumerable: true });
    saidOffOf.set(sink, out);
  }
  return out;
}
/**
 * For a trial alone (`dimShapes`; the cure of the flashes of level 5, the lead's fx115 of Dec 11, 2026, 7:27 AM MT, and fx119 of 10:42 AM MT: the weapons'
 * added light under Flashing on at about a third with the paint raised, THE SHEET FIRST, nothing built into the game before he has seen it): the weapons'
 * and mutations' shapes of these looks are painted by the game's own line, handed a sink that lays every ADDED picture at `share` of its strength, and the
 * paint laid just before it (the same frame at the same place: a painter lays a piece as paint and then as light, flare.ts) raised by `raise` of what the
 * light gave up, held at 1. Nothing else of a call is changed, no call is added, dropped or put in another order. The state, the scene's list and the
 * player's setting are not touched; no painter's file is. What the trial shows is what a painter WOULD lay: the game lays none of it.
 */
const shapesDim = new Set<string>();
const dimWay = { share: 1, raise: 0 };
type PictureCall = Parameters<WorldSink['picture']>;
const ALPHA_AT = 7, ADD_AT = 10;
const dimmedOf = new WeakMap<WorldSink, { sink: WorldSink; flush: () => void }>();
/** One copy a sink, kept, as `unlit` keeps its own and for its reason. */
function dimmed(sink: WorldSink): { sink: WorldSink; flush: () => void } {
  let made = dimmedOf.get(sink);
  if (!made) { made = dimmedNew(sink); dimmedOf.set(sink, made); }
  return made;
}
function dimmedNew(sink: WorldSink): { sink: WorldSink; flush: () => void } {
  let held: PictureCall | null = null;
  const flush = (): void => { if (held) { const h = held; held = null; sink.picture(...h); } };
  const picture = (...call: PictureCall): void => {
    if (call[ADD_AT] !== true) { flush(); held = call; return; }
    if (held && held[0] === call[0] && held[1] === call[1] && held[2] === call[2]) {
      const paint = [...held] as PictureCall;
      paint[ALPHA_AT] = Math.min(1, held[ALPHA_AT] + dimWay.raise * (1 - dimWay.share) * call[ALPHA_AT]);
      held = null;
      sink.picture(...paint);
    } else flush();
    const light = [...call] as PictureCall;
    light[ALPHA_AT] = call[ALPHA_AT] * dimWay.share;
    sink.picture(...light);
  };
  const out = new Proxy(sink, {
    get(target, key): unknown {
      if (key === 'picture') return picture;
      const v = Reflect.get(target, key) as unknown;
      return typeof v === 'function' ? (...args: unknown[]): unknown => { flush(); return (v as (...x: unknown[]) => unknown).apply(target, args); } : v;
    },
  });
  return { sink: out, flush };
}
/**
 * For a measure alone (`calmKinds`; the lead's fx115 of Dec 11, 2026, 7:27 AM MT: "If a light that carries the count lies in a file that is not yours, name
 * its owner to me"): every thing of the KINDS named that the scene lists is painted by the game's own painter of it, handed a sink whose `flashing` reads
 * `reduced` (how `reduced`: what that painter itself does with the word, all else at the player's own), or `off` (how `off`: the same of that word; the
 * search between reduced and off, the lead's (4) of Dec 11, 2026, 1:12 PM MT), or by nothing (how `mute`), or, a body, as if no
 * hit had just landed on it (how `noflash`: the bits FLAG.flash and FLAG.hitTint taken off a copy of its item). The run with a kind calmed set beside the run
 * without tells whose paint a count was.
 * A body may also be painted with the white of its hit at a share of itself (how `white@<share>`, ./white.ts: the search of the lead's fx187 of Dec 13,
 * 2026; a body of a capped form, and every body under reduced and off, as it is).
 * The state, the scene's list and the player's setting are not touched; no painter's file is.
 */
const kindsCalm = new Map<string, string>();
const CALM_HOWS: readonly string[] = ['reduced', 'off', 'mute', 'noflash'];
const calmPainters = new WeakSet<WorldPainter>();
/** The painters of the things listed for the picture last drawn, of the kinds to calm, wrapped where they are not yet: how many were wrapped now. */
function calmListed(): number {
  if (kindsCalm.size === 0) return 0;
  const out = (scene as unknown as { model: { out: WorldItem[] } }).model.out;
  let wrapped = 0;
  for (const it of out) {
    const how = kindsCalm.get(String(it.kind));
    if (!how) continue;
    const game = lookFor(it.kind, it.look, it.form);
    if (!game || calmPainters.has(game)) continue;
    const white = whiteShareOf(how);
    const calm: WorldPainter = how === 'mute' ? () => undefined
      : white !== null ? sayingAs(game, whiteAt(game, white))
      : how === 'noflash' ? sayingAs(game, (item, sink) => game({ ...item, flags: item.flags & ~(FLAG.flash | FLAG.hitTint) }, sink))
        : how === 'off' ? sayingAs(game, (item, sink) => game(item, saidOff(sink)))
          : sayingAs(game, (item, sink) => game(item, unlit(sink)));
    calmPainters.add(calm);
    register(it.kind, it.look, it.form, calm);
    wrapped += 1;
  }
  return wrapped;
}
/**
 * For a sheet alone (`hitsShownAs`; ./hits.ts): the word the foes' painters are laid by, asked at each call, and the game's own painter under each painter the
 * page has wrapped for it. Until the page is asked, no painter is wrapped.
 */
let hitsWord: HitsWord = { state: 'game', share: 1 };
let hitsStand: HitStand | undefined;
const hitsGameOf = new WeakMap<WorldPainter, WorldPainter>();
/**
 * For a sheet alone (`stonesNoCorner`): the Rune Stone is painted as if the scene told no word of its last corner (`arc` below 0 on the item it is handed: "not
 * told", src/contracts/world.ts at `shape`, T55 as kit/REQUESTS.md R228 restates it; 0 is nought there and lays no trace), by the game's own line of weaponLines;
 * the state and the scene's list are not touched. The still with the word set beside the still without tells what reading the word changed (the cure of Dec 10,
 * 2026, stones.ts, layTrace).
 */
let stonesCornerOff = false;
/** `arc` on a flown circle whose shape says no `sinceTurn`: any length below 0 (the contract at `shape`, T55). No length of the game. */
const NOT_TOLD = -1;
/**
 * For a sheet alone (`stonesEndAt`; the keeper's row O2866): A STONE'S END ON A KEEP THE SCENE DOES NOT KEEP YET. Every Rune Stone the rules list on the tick `at` is
 * painted from the next tick on as a stone the rules let go on `at` and the scene kept `kept` ticks: the game's own line is handed THE ITEM AS IT WAS ON `at` (its
 * place, its way, its trace's words) with `endAt` = `at` and `keptUntil` = `at` + `kept` (src/contracts/world.ts at `keptUntil`), and with the bit of Reduce motion
 * where `still` (the scene lays that bit on no weapon's shape). A STAND-IN for the scene's keep of a stone on the plan's time (the cue W040's length, asked of the
 * scene builder on Dec 12, 2026, 6:17 PM MT): the rules fly the stone on and the scene lists it where it flies; the state and the scene's list are not touched,
 * and what is painted is NOT what the rules hold from `at` on. A stone thrown after `at` is painted as the game paints it.
 */
let stonesEnd: { at: number; kept: number; still: boolean } | null = null;
const stonesHeld = new Map<number, { tick: number; item: WorldItem }>();
/** The tick the stand-in above last painted on: what `shapesListed` says of a held stone is of that picture. */
let stonesSeen = -1;
function reRing(): void {
  if (raysStill) {
    const rays = smiteSparkPainter(frameInfo);
    register('spark', SMITE, ANY, (item, sink) => rays({ ...item, flags: item.flags | REDUCE_MOTION }, sink));
  }
  if (raysNone) register('spark', SMITE, ANY, () => undefined);
  for (const [look, as] of ringsAs) register('ring', look, ANY, ringPainter(as, frameInfo));
  if (ringsReduced) {
    for (const look of RING_LOOKS) {
      const painter = ringPainter(ringsAs.get(look) ?? look, frameInfo);
      register('ring', look, ANY, (item, sink) => painter({ ...item, flags: item.flags | REDUCE_MOTION }, sink));
    }
  }
  for (const look of ringsMuted) register('ring', look, ANY, () => undefined);
  if (stonesCornerOff) {
    const game = weaponLines(frameInfo).find((l) => l.look === STONE_LOOK)!.painter;
    register('shape', STONE_LOOK, ANY, (item, sink) => game({ ...item, arc: NOT_TOLD }, sink));
  }
  if (stonesEnd) {
    const end = stonesEnd;
    const game = weaponLines(frameInfo).find((l) => l.look === STONE_LOOK)!.painter;
    register('shape', STONE_LOOK, ANY, (item, sink) => {
      const now = sink.now ?? 0;
      stonesSeen = Math.floor(now);
      // up to `at`: the game's picture, and the item of a stone the rules still list is held, tick by tick (the last held is the one of `at`)
      if (now <= end.at) { if (item.endAt === undefined) stonesHeld.set(item.id, { tick: Math.floor(now), item: { ...item } }); game(item, sink); return; }
      const held = stonesHeld.get(item.id);
      if (!held || held.tick !== end.at) { game(item, sink); return; }
      game({ ...held.item, endAt: end.at, keptUntil: end.at + end.kept, flags: end.still ? held.item.flags | REDUCE_MOTION : held.item.flags }, sink);
    });
  }
  if (shapesUnlit.size) {
    const lines = new Map([...weaponLines(frameInfo), ...mutationLines(frameInfo)].map((l) => [l.look, l]));
    for (const look of shapesUnlit) {
      const line = lines.get(look);
      if (!line) throw new Error(`effects dev: no line of the game paints the look ${look}`);
      const un = (game: WorldPainter): WorldPainter => sayingAs(game, (item, sink) => game(item, unlit(sink)));
      register('shape', look, ANY, un(line.painter));
      for (const [form, painter] of Object.entries(line.forms ?? {})) register('shape', look, form, un(painter));
    }
  }
  if (shapesDim.size) {
    const lines = new Map([...weaponLines(frameInfo), ...mutationLines(frameInfo)].map((l) => [l.look, l]));
    for (const look of shapesDim) {
      const line = lines.get(look);
      if (!line) throw new Error(`effects dev: no line of the game paints the look ${look}`);
      const dim = (game: WorldPainter): WorldPainter => sayingAs(game, (item, sink) => { const d = dimmed(sink); game(item, d.sink); d.flush(); });
      register('shape', look, ANY, dim(line.painter));
      for (const [form, painter] of Object.entries(line.forms ?? {})) register('shape', look, form, dim(painter));
    }
  }
  for (const look of shapesMuted) register('shape', look, ANY, () => undefined);
  if (smiteMode === 'off') return;
  const plain = hitSpark(frameInfo, effects, paintedForL());
  const rays = smiteSparkPainter(frameInfo);
  register('spark', '', ANY, (item, sink) => { (smiteMode === 'all' || (smiteMode === 'big' ? bigHitAt : smiteAt).has(placeKey(item.x, item.y)) ? rays : plain)(item, sink); });
}

/**
 * THE ROT AT A DEATH, STOOD IN BY THE PAGE (BUILD-47 2; no ride of the PAGE'S OWN rider carries the blight line's
 * third stage. A ride of the riders' rider with the Spiked Flail as his starter does: assets-src/fx-rot/RECIPE.md,
 * MEASURED Dec 11, 2026; for that ride the mode is 'none' below and nothing is stood in):
 * 'ground': at every death of the ride the scene is shown, for that tick, a copy of the list of shapes that holds
 * the circle the rules would lay about the fallen body (the Blightborn spread, the data's radius), so that the
 * ground look is painted where the scene paints it. 'whole': the death's burst at that place carries the word the
 * scene will lay itself (`state`, the blight line's id) too; a scene that already lays it is left as it is. 'ground'
 * takes the word off, so that a still of it differs from 'whole' by the burst's two pieces alone. The rules' state
 * is not written.
 * 'under' (for a sheet alone; R108 of kit/REQUESTS.md asks the scene for this order): the splash of those deaths
 * LAID BY THE PAGE UNDER THE LIVING BODIES, not where the scene lists the death's burst (after the knight). The
 * scene lists the bodies by their y, then the knight, then its own marks (src/scenes/level/model.ts, l.2 to l.4),
 * so the page keeps the rot's burst items of one picture and lays them, by the rot's own painter, before the
 * first painted body of the NEXT picture; the death's own burst is then laid without the word, as in 'ground'.
 * 'none' (the control of a measure, Dec 11, 2026): NOTHING IS STOOD IN. A ride whose starter is the Spiked Flail
 * carries the line's third stage by itself once the Flail is evolved (assets-src/fx-rot/RECIPE.md), and the scene
 * then lays the word on the burst of a death the rules spread from. 'none' takes that word off before the painter,
 * so the game's own splash is painted by nothing: a still of it differs from the game's by the splash alone.
 * A still is drawn twice at one tick and one share (`show`, then `png`), so the second picture lays the items of
 * that very tick: `stale` counts the kept items that were not the ones the scene then listed (0 wanted; said in
 * `rotSeen`). A body the scene lays as a stand-in has no painter to stand before: one listed before the first
 * painted body would lie under the splash (`show` counts the unpainted of a picture).
 */
type RotMode = 'off' | 'ground' | 'whole' | 'under' | 'none';
let rotMode: RotMode = 'off';
/**
 * WILDFIRE VOLLEY'S BURST IN A REAL FIGHT, A FILM'S STAND-IN (`burstsRide`; the lead's fx94, Dec 10, 2026). No ride of the page carries the evolved form (a ride begins at
 * the first rank of the base form: src/sim/weapons/index.ts l.43). While it is on, the page follows the ride's own hatchets in the state (the weapon's `own.hatchets`,
 * read, never written) and, on the step one of them ENDS that has hit a body, shows the scene, in a copy of the list of shapes, the rules' circle of one tick where the
 * body it hit last stood, as the evolved row's rule lays it (src/sim/weapons/cinder_hatchets.ts l.75, l.79, l.148), its radius the evolved row's by name times `area`.
 * So the bursts fall when and where the rule would burst THESE hatchets: the base row's volley, not the evolved row's wider and quicker one. A hatchet thrown and ended
 * on one step is not followed (`missed` counts the hits of such hatchets). The scene keeps and lists the circle by its own code; the burst hurts nobody.
 */
let burstRide: { area: number } | null = null;
let burstCount = 0;
const burstsLaid: { tick: number; x: number; y: number; r: number; hatchet: number; onItsLastHit: boolean; inView: boolean }[] = [];
let burstMissed = 0;
type HatchetNow = { n: number; x: number; y: number; dx: number; dy: number; left: number; step: number; radius: number; hits: number; taken: number[]; lastX: number; lastY: number };
function hatchetsNow(st: State): HatchetNow[] {
  const slot = (st.build.weapons as unknown as { item: string; own: Record<string, unknown> }[]).find((w) => w.item === HATCHET_LOOK);
  return ((slot?.own['hatchets'] as HatchetNow[] | undefined) ?? []).map((h) => ({ n: h.n, x: h.x, y: h.y, dx: h.dx, dy: h.dy, left: h.left, step: h.step, radius: h.radius, hits: h.hits, taken: [...h.taken], lastX: h.lastX, lastY: h.lastY }));
}
const rotAt = new Map<string, { tick: number; x: number; y: number; body: string; form: string; r: number }>();
/** 'under': the rot's burst items the scene listed in the picture before (kept), those laid under this picture's bodies (used), whether they are laid yet, and how many of them were not this picture's own. */
let rotKept: WorldItem[] = [];
let rotUsed: WorldItem[] = [];
let rotLaid = false;
let rotStale = 0;
/** 'under': the painters the page stood before (the bodies' lines and the knight's), to be named again. */
const rotBodies: { look: string; form: string; painter: WorldPainter }[] = [];
let rotRider: WorldPainter | null = null;
function reRot(): void {
  for (const b of rotBodies) register('enemy', b.look, b.form, b.painter);
  rotBodies.length = 0;
  if (rotRider) { register('rider', ANY, ANY, rotRider); rotRider = null; }
  rotKept = []; rotUsed = []; rotLaid = false; rotStale = 0;
  if (rotMode === 'off') { register('burst', ANY, ANY, deathPainter(frameInfo)); return; }
  const death = deathPainter(frameInfo);
  if (rotMode === 'none') {
    register('burst', ANY, ANY, (item, sink) => { death(item.state === MUTATION_BLIGHT ? ({ ...item, state: undefined } as WorldItem) : item, sink); });
    return;
  }
  if (rotMode !== 'under') {
    register('burst', ANY, ANY, (item, sink) => {
      const here = rotAt.has(placeKey(item.x, item.y));
      death(here ? ({ ...item, state: rotMode === 'whole' ? MUTATION_BLIGHT : undefined } as WorldItem) : item, sink);
    });
    return;
  }
  const splash = rotBurst(frameInfo, effects, bodyBoxOf, deathClipShare());
  const under = (sink: WorldSink): void => {
    if (rotLaid) return;
    rotLaid = true;
    rotUsed = rotKept; rotKept = []; rotStale = 0;
    for (const it of rotUsed) splash(it, sink);
  };
  for (const line of bodyLines()) {
    const painter = lookFor('enemy', line.look, line.form);
    if (!painter || rotBodies.some((b) => b.look === line.look && b.form === line.form)) continue;
    rotBodies.push({ look: line.look, form: line.form, painter });
    register('enemy', line.look, line.form, (item, sink) => { under(sink); painter(item, sink); });
  }
  const rider = lookFor('rider', '', '');
  if (rider) {
    rotRider = rider;
    // the knight is listed after every body: the splashes are laid before him at the latest, and the next picture begins after him
    register('rider', ANY, ANY, (item, sink) => { under(sink); rider(item, sink); rotLaid = false; });
  }
  register('burst', ANY, ANY, (item, sink) => {
    const here = rotAt.has(placeKey(item.x, item.y));
    if (here) {
      const own = { ...item, state: MUTATION_BLIGHT } as WorldItem;
      rotKept.push(own);
      if (!rotUsed.some((u) => u.id === own.id && u.x === own.x && u.y === own.y && u.t === own.t && u.size === own.size)) rotStale++;
    }
    death(here ? ({ ...item, state: undefined } as WorldItem) : item, sink);
  });
}

/** The game's own look of the sight's glint (../shots.ts, GLINT.look), kept to set it back after a page's word (glintAs). */
const GLINT_LOOK: string = GLINT.look;

const effectsDev = {
  width, height,
  /** See `RotMode`. Answers the mode that stands. */
  rot(mode: RotMode): RotMode { rotMode = mode; reRot(); return rotMode; },
  /** `burstsRide` (see above): on at that share of the evolved row's radius (1: no Area), or off with null. Says what it laid so far and the hits it could not follow. */
  burstsRide(area: number | null): { on: boolean; laid: typeof burstsLaid; missed: number } {
    burstRide = area === null ? null : { area };
    return { on: burstRide !== null, laid: [...burstsLaid], missed: burstMissed };
  },
  /**
   * The deaths the page stood the rot in for whose burst the scene still shows at this tick (src/scenes/level/kinds.ts, deathBurstTicks: the rot itself is laid for the death's share of it, index.ts, deathClipShare), each with its place
   * as a point of this window, the body's radius in pixels and THE BOX the burst is held in, in pixels of this
   * window: STATED by the bodies' painter's function where it answers (src/world/bodies/index.ts, deathBoxL, the
   * narrower side taken for both), the disc of the body's radius where it answers null (`by`).
   */
  rotSeen(): { tick: number; body: string; form: string; px: number; py: number; rPx: number; by: string; box: [number, number, number, number]; whole: [number, number, number, number]; under?: { laid: number; stale: number } }[] {
    // BY THE CAMERA OF THAT PICTURE (the model's own `camera` and the scene's shake, as in shapesListed below): the
    // state's view of this tick alone would place the box a tick of the camera's ride off the body as drawn
    const st = shownState();
    const cam = (scene as unknown as { model: { camera: { x: number; y: number; w: number; h: number } } }).model.camera;
    const k = Math.max(width / cam.w, height / cam.h);
    const shake = (scene as LevelView).shake();
    const cos = Math.cos(shake.roll), sin = Math.sin(shake.roll);
    const out: { tick: number; body: string; form: string; px: number; py: number; rPx: number; by: string; box: [number, number, number, number]; whole: [number, number, number, number]; under?: { laid: number; stale: number } }[] = [];
    const ticks = deathBurstTicks();
    for (const d of rotAt.values()) {
      if (st.clock.tick - d.tick >= ticks || st.clock.tick < d.tick) continue;
      const dx = (d.x - cam.x - shake.x) * k, dy = (d.y - cam.y - shake.y) * k;
      const px = width / 2 + dx * cos - dy * sin, py = height / 2 + dx * sin + dy * cos;
      const b = bodyBoxOf(d.body, d.form);
      const half = b ? Math.min(b.left, b.right) : d.r, up = b ? b.up : d.r, down = b ? b.down : d.r;
      // `whole`: the box as the bodies' painter gives it at facing 1, both its sides (take 3's splash is as wide as ROT_KEYS.wide of the two together, about the body's place)
      const left = b ? b.left : d.r, right = b ? b.right : d.r;
      const laid = rotUsed.filter((u) => placeKey(u.x, u.y) === placeKey(d.x, d.y)).length;
      out.push({ tick: d.tick, body: d.body, form: d.form, px, py, rPx: d.r * k, by: b ? 'deathBoxL' : 'the disc of the radius', box: [px - half * k, py - up * k, px + half * k, py + down * k], whole: [px - left * k, py - up * k, px + right * k, py + down * k],
        ...(rotMode === 'under' ? { under: { laid, stale: rotStale } } : {}) });
    }
    return out;
  },
  /** The app's way in (R8) and the effects beside it; the run's land entered. */
  async load(base: string): Promise<{ named: number; level: string; ready: boolean; stood: boolean; faults: string[]; effects: boolean }> {
    const level = levelId(need().state.meta.level);
    door = install(base);
    const named = installEffects();
    reRing();
    const ready = await door.ready;
    const stood = await door.enter(level);
    // the pack as this branch's sources make it (still.mjs packs assets-src/ into out/work/effects/assets/)
    if (!entered(PACK)) await enter(PACK, base);
    return { named, level, ready, stood, faults: [...door.faults()], effects: entered(PACK) && lookFor('burst', 'regular', '') !== null };
  },
  /** The effects' lines out of the register (the stand-ins show) or in again. */
  paint(on: boolean): void {
    if (on) { installEffects(); reRing(); return; }
    for (const l of [...weaponLines(() => null), ...mutationLines(() => null)]) unregister('shape', l.look, ANY);
    unregister('trace', ANY, ANY);
    unregister('burst', ANY, ANY);
    unregister('spark', '', ANY);
    unregister('spark', GUARD, ANY);
    unregister('spark', SMITE, ANY);
    for (const look of RING_LOOKS) unregister('ring', look, ANY);
    for (const look of STATUS_LOOKS) unregister(STATUS_KIND as WorldKind, look, ANY);
  },
  set(blood: boolean, brightnessPct: number, quality?: string): { blood: boolean; brightness: number; dust?: number } { setEffects(blood, brightnessPct, quality); return effects(); },
  /**
   * THE CAP ROW OF A WINDOW (the stills tool's word `--caprow window`): the row the window rule gives it (src/core/window.ts, capRow: LR515,
   * point (i)), with the rule's number as the game reads it (src/app/core.ts, capRow: src/scenes/test/plan.ts, capRule). `win`: the window in
   * device pixels, its device scale and whether it is a touch window, as the plan lays it (src/scenes/test/plan-values.json, windows). The
   * rule reads no name and no inset: the tool hands in none and the call fills the two with none. It reads no run and keeps nothing.
   */
  capRowOf(win: { width: number; height: number; deviceScale: number; touch: boolean }): CapRow {
    return capRow({ name: null, insets: { top: 0, right: 0, bottom: 0, left: 0 }, ...win }, capRule);
  },
  /**
   * `fieldAspect`: the width over the height of the window whose field the rules play in (where enemies enter
   * and leave); absent: this window's own. One run shown in several windows is played in one field, as the
   * capture's `npm run view` shows one replay in the four windows; the drawing is this window's.
   */
  startRun(rowName: string, seed: number, fieldAspect?: number, at?: { land: number; level: number }, fieldZoomStart?: number, starter?: string): { w: number; h: number } {
    if (!(CAP_ROW_NAMES as readonly string[]).includes(rowName)) throw new Error(`There is no cap row "${rowName}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
    // `at`: another level than the first ride's, with the test's switch `keptAlive` (the contract's, types.ts: a hit lands and is counted, the health never falls under 1), so that the page's own rider reaches the level's later bodies: said in the facts of every still of it
    // `starter`: the ride begins with that weapon of the data in the place of the first ride's (the start's own word `loadout.starter`, nothing written into a state): for a film of
    // a weapon no hand of the page's ride offers in time; no screen of the game starts so unless the weapon is a starter: said in the facts of every still of it
    const first = firstRideStart();
    run = createSim({ ...first, ...(starter ? { loadout: { ...first.loadout, starter: starter as typeof first.loadout.starter } } : {}), ...(at ? { level: levelId(at), keptAlive: true } : {}), ...(fieldZoomStart ? { fieldZoomStart } : {}), view: viewOf(fieldAspect ?? width / height) }, seed, rowName as CapRowName, buildModules());
    replayInputs = null;
    scene.reset();
    seen = [];
    begun = [];
    begunIds.clear();
    turns.length = 0;
    lastStamp = null;
    return { w: run.state.view.w, h: run.state.view.h };
  },
  /**
   * A committed replay's run from its start: its seed, its cap row, its inputs at their gate ticks. The rules
   * refuse by name a file of another data set or format (refuseReplay) before a step is made.
   * THE FIELD OF VIEW IS A RULE (the camera at a ring reads the view's HUD strip, `hudTop`): in the window the
   * replay was made in (the file's own view has this window's aspect) the run starts from the file's own start,
   * whole, and is the ride as it was recorded (`asRecorded`: true; `rideEnd` then says the file's own end). In
   * another window, or with `fieldAspect`, the view is that window's own without a HUD strip, as the capture's
   * `npm run view` has it for a window the replay was not made in: the file's inputs in another field, a run of
   * the real rules that is NOT the ride as recorded.
   * (Until FX 21 this page always took the second way: its stills of a stored ride made after the camera's lines
   * of T32 to T35 are of the file's inputs in a field without the HUD strip.)
   */
  startReplay(file: ReplayFile, fieldAspect?: number): { w: number; h: number; steps: number; seed: number; asRecorded: boolean } {
    const data = buildData();
    refuseReplay(file, data);
    const byTick = new Map<number, InputBody[]>();
    for (const input of file.inputs) {
      const list = byTick.get(input.tick);
      if (list) list.push(input);
      else byTick.set(input.tick, [input]);
    }
    // `fieldAspect`: the field the replay was ridden in, where the window is another (still.mjs, --field): its inputs are of that field
    const own = file.start.view;
    const asRecorded = fieldAspect === undefined && Math.abs(own.w / own.h - width / height) < ASPECT_SLACK;
    run = createSim(asRecorded ? file.start : { ...file.start, view: viewOf(fieldAspect ?? width / height) }, file.seed, file.capRow, buildModules(), { data, buildCommit: file.buildCommit });
    replayInputs = byTick;
    played = 0;
    eventsOfSteps.length = 0;
    scene.reset();
    seen = [];
    return { w: run.state.view.w, h: run.state.view.h, steps: file.steps, seed: file.seed, asRecorded };
  },
  /** The run's end as the rules hold it (null while it rides): a replay ridden as recorded ends as its file says. */
  rideEnd(): unknown {
    return need().state.run.end;
  },
  /** Ride the run to a tick of the rules' clock; the scene is ticked with every step's events, as the app ticks it. */
  /**
   * The ride played on by exactly `n` steps of the rules, wherever the world's tick stands after them: a step is a
   * tick of the gate, and while a hand of cards is open the world's tick stands still and the scene's own clock
   * runs on (src/scenes/level/model.ts, stoodFor), so on this tree (main 82bb6099) a short show of a weapon plays
   * out over a world that stands. NOT SO from the scene builder's e7bda9f3 on (STATED by him, Dec 7, 2026, 3:05 AM
   * MT; not on this tree): there a show with life left STANDS under a hand and goes on after it.
   * For a still a step after a blow began (still.mjs, --reach).
   */
  rideOn(n: number): { end: string; tick: number; step: number; hz: number; enemies: number; pxPerL: number } {
    stepStop = played + Math.max(0, Math.floor(n));
    try { return this.rideToTick(Number.MAX_SAFE_INTEGER); } finally { stepStop = -1; }
  },
  /**
   * `rideToStep`: the ride played on until so many steps of the rules are played (the count of an input of a
   * replay: tools/view.mjs, `--clock step`, its default), the steps that lack and no more (steps.ts, toTheStep).
   * The world tick stands still while a hand of cards is open, so the step asked for may lie in such a stand:
   * it is reached there (row O3486; before it the page rode on world tick by world tick and passed over the
   * stand), and the answer names the step and the world tick reached.
   */
  rideToStep(step: number): { end: string; tick: number; step: number; hz: number; enemies: number; pxPerL: number } {
    return toTheStep({ now: () => this.rideToTick(need().state.clock.tick), on: (n) => this.rideOn(n) }, step);
  },
  rideToTick(tick: number): { end: string; tick: number; step: number; hz: number; enemies: number; pxPerL: number } {
    const sim = need();
    const hz = settingNumber('sim_step_hz');
    let end = 'stepCap';
    for (let steps = 0; steps < 2 * tick + hz; steps++) {
      if (stepStop >= 0 && played >= stepStop) { end = 'reached'; break; }
      if (sim.state.clock.tick >= tick) { end = 'reached'; break; }
      if (sim.state.run.end !== null) { end = 'runOver'; break; }
      // the forms of the bodies before the step: a body a hit kills is gone after it
      const formOf = new Map<number, string>();
      const wasOf = new Map<number, { body: string; r: number }>();
      for (const e of sim.state.enemies) { formOf.set(e.id, e.form); wasOf.set(e.id, { body: String(e.body), r: e.radius }); }
      const hatchetsWere = burstRide ? hatchetsNow(sim.state) : [];
      const report = sim.step(replayInputs ? replayInputs.get(played) ?? [] : inputs(sim.state, hz));
      played += 1;
      if (report.events.length > 0) {
        const byName: Record<string, number> = {};
        for (const e of report.events) byName[e.type] = (byName[e.type] ?? 0) + 1;
        eventsOfSteps[played - 1] = byName;
      } else eventsOfSteps[played - 1] = undefined;
      watchKegs(sim.state);
      watchPops(sim.state);
      watchShots(sim.state);
      watchSteps(sim.state, report.events);
      watchCrank(sim.state);
      watchStrides(sim.state);
      const spreads: { x: number; y: number }[] = [];
      for (const e of report.events) {
        if (e.type === 'enemyKilled') {
          seen.push({ type: 'kill', tick: e.tick, x: e.pos.x, y: e.pos.y, guarded: false, body: wasOf.get(e.id)?.body ?? '', form: e.form });
          if (rotMode !== 'off' && rotMode !== 'none') { const was = wasOf.get(e.id); rotAt.set(placeKey(e.pos.x, e.pos.y), { tick: e.tick, x: e.pos.x, y: e.pos.y, body: was?.body ?? '', form: e.form, r: was?.r ?? 0 }); spreads.push({ x: e.pos.x, y: e.pos.y }); }
        }
        else if (e.type === 'enemyHit') {
          seen.push({ type: 'hit', tick: e.tick, x: e.pos.x, y: e.pos.y, guarded: e.guarded === true });
          // a Smite's hit, as the scene's rev 8 reads it (kinds.ts, SPARK_SMITE: the guard's look where a guard halved it)
          if (e.guarded !== true && SMITE_FORMS.includes(formOf.get(e.id) ?? '')) { bigHitAt.set(placeKey(e.pos.x, e.pos.y), e.tick); seen.push({ type: 'bigHit', tick: e.tick, x: e.pos.x, y: e.pos.y, guarded: false }); }
          if (e.smite === true && e.guarded !== true) { smiteAt.set(placeKey(e.pos.x, e.pos.y), e.tick); seen.push({ type: 'smite', tick: e.tick, x: e.pos.x, y: e.pos.y, guarded: false }); }
        }
        // the field's small lights: where the scene lays each ring (src/scenes/level/model.ts, onEvent)
        else if (e.type === 'pickupCollected') seen.push({ type: e.kind === 'gem' ? 'gem' : 'pickup', tick: e.tick, x: e.pos.x, y: e.pos.y, guarded: false });
        else if (e.type === 'chestDropped') seen.push({ type: 'chest', tick: e.tick, x: e.pos.x, y: e.pos.y, guarded: false });
        else if (e.type === 'riderHealed' || e.type === 'levelEarned' || e.type === 'revived') seen.push({ type: e.type === 'riderHealed' ? 'heal' : e.type === 'levelEarned' ? 'level' : 'revive', tick: e.tick, x: sim.state.rider.pos.x, y: sim.state.rider.pos.y, guarded: false });
      }
      // the ride's own danger marks on the ground, the last of each shape (for `markHere`)
      for (const h of sim.state.hazards) {
        if (!markSeen.has(h.id)) markSeen.set(h.id, sim.state.clock.tick);
        if (!rallyIds.has(h.id) && (h as unknown as { own?: { hand?: string } }).own?.hand === BANNER_HAND && h.shape.kind === 'circle') {
          rallyIds.add(h.id);
          const c = h.shape as unknown as { x: number; y: number; r: number };
          const v = sim.state.view, at = sim.state.rider.pos;
          rallies.push({ id: h.id, tick: sim.state.clock.tick, attack: h.attack, by: h.ownerId, x: c.x, y: c.y, r: c.r, liveAt: h.liveAt, awayL: Math.round(Math.hypot(c.x - at.x, c.y - at.y) * 100) / 100, inView: Math.abs(c.x - v.x) <= v.w / 2 && Math.abs(c.y - v.y) <= v.h / 2, bearers: sim.state.enemies.filter((e) => e.role === BANNER_ROLE).length });
        }
        if (h.phase === 'spent' || h.effect !== undefined || isShot(h) || isNeutralHazard(h) || !isGround(h, sim.state.clock.tick)) continue;
        lastMark.set(h.shape.kind, { hazard: JSON.parse(JSON.stringify(h)) as MarkCopy, seen: markSeen.get(h.id)! });
      }
      {
        let linked = 0, bearers = 0;
        for (const e of sim.state.enemies) { if (e.role === BANNER_ROLE) bearers++; if ((e.rallyUntil ?? 0) > sim.state.clock.tick) linked++; }
        if (linked > linkedMost.n) { linkedMost.n = linked; linkedMost.tick = sim.state.clock.tick; }
        if (bearers > linkedMost.bearersMost) { linkedMost.bearersMost = bearers; linkedMost.bearersAt = sim.state.clock.tick; }
      }
      for (const sh of sim.state.shapes ?? []) {
        if (begunIds.has(sh.id)) continue;
        begunIds.add(sh.id);
        begun.push({ tick: sim.state.clock.tick, weapon: sh.weapon, form: sh.form, kind: sh.shape.kind, phase: sh.phase, until: sh.until });
        // where the fire line's trail turns: the newest stamp against the one before it (for a still of two stamps that share a place)
        if (sh.weapon === 'mutation_fire' && sh.shape.kind === 'capsule') {
          const c = sh.shape as unknown as { x0: number; y0: number; x1: number; y1: number };
          const way = Math.hypot(c.x1 - c.x0, c.y1 - c.y0);
          if (lastStamp && way > 0 && lastStamp.way > 0 && lastStamp.x1 === c.x0 && lastStamp.y1 === c.y0) {
            const cos = ((c.x1 - c.x0) * (lastStamp.x1 - lastStamp.x0) + (c.y1 - c.y0) * (lastStamp.y1 - lastStamp.y0)) / (way * lastStamp.way);
            turns.push({ tick: sim.state.clock.tick, deg: Math.round((Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI), wayL: Math.round(way * 100) / 100 });
          }
          lastStamp = { ...c, way };
        }
      }
      // Wildfire Volley's bursts of this step (`burstsRide`): each followed hatchet that is gone and had hit a body, where the body of its last hit stood
      const bursts: { x: number; y: number; r: number }[] = [];
      if (burstRide) {
        const are = hatchetsNow(sim.state);
        const live = new Set(are.map((h) => h.n));
        const hits = report.events.filter((e): e is Extract<typeof e, { type: 'enemyHit' }> => e.type === 'enemyHit' && e.weapon === HATCHET_LOOK && e.kind !== 'status');
        const r = settingNumber(HATCHET_BURST_SETTING) * burstRide.area;
        // the hits of this step by the hatchets that fly on are theirs (what each took anew); what is left is the hits of the hatchets that ended on it
        const left = hits.map((e) => ({ e, used: false }));
        for (const h of are) {
          const before = hatchetsWere.find((w) => w.n === h.n)?.taken ?? [];
          for (const id of h.taken.filter((t) => !before.includes(t))) { const mine = left.find((l) => !l.used && l.e.id === id); if (mine) mine.used = true; }
        }
        for (const h of hatchetsWere) {
          if (live.has(h.n)) continue;
          // an ended hatchet's hits of the step, as the rule takes them (cinder_hatchets.ts l.129 to l.142): the bodies not yet taken that stood in the stretch it flew,
          // the nearest to where it was first, as many as it had hits left; a wall or a barrier may have ended the stretch sooner, so its whole step is the widest reading
          const go = Math.min(h.step, h.left);
          const near = (p: { x: number; y: number }): number => { const t = Math.max(0, Math.min(go, (p.x - h.x) * h.dx + (p.y - h.y) * h.dy)); return Math.hypot(p.x - (h.x + h.dx * t), p.y - (h.y + h.dy * t)); };
          const mine = left.filter((l) => !l.used && !h.taken.includes(l.e.id) && near(l.e.pos) <= h.radius + (wasOf.get(l.e.id)?.r ?? 0))
            .sort((p, q) => Math.hypot(p.e.pos.x - h.x, p.e.pos.y - h.y) - Math.hypot(q.e.pos.x - h.x, q.e.pos.y - h.y)).slice(0, h.hits);
          for (const m of mine) m.used = true;
          const last = mine.length ? mine[mine.length - 1]!.e.pos : h.taken.length ? { x: h.lastX, y: h.lastY } : null;
          if (!last) continue;
          bursts.push({ x: last.x, y: last.y, r });
          const v = sim.state.view;
          burstsLaid.push({ tick: sim.state.clock.tick, x: last.x, y: last.y, r, hatchet: h.n, onItsLastHit: mine.length > 0, inView: Math.abs(last.x - v.x) <= v.w / 2 - r && Math.abs(last.y - v.y) <= v.h / 2 - r });
        }
        // the hits no followed hatchet owns: those of hatchets thrown and ended on one step
        burstMissed += left.filter((l) => !l.used).length;
      }
      // the rot at these deaths (`rot`): the circles the rules would lay about the fallen bodies, in a copy of the list
      const now = sim.state.clock.tick;
      const rotR = settingNumbers('mutation_blight_blightborn')[1] ?? 0;
      const burstShapes = bursts.map((p) => ({ id: Number.MAX_SAFE_INTEGER - 20000 - burstCount++, slot: 0, weapon: HATCHET_LOOK, form: 'evolved', from: now, until: now, phase: 'live', shape: { kind: 'circle', x: p.x, y: p.y, r: p.r } }));
      // the picture of this tick is drawn from the state anew (`shownState0`): the bursts stand in it for their one tick as a stand-in of `flashHere` does
      if (burstShapes.length) stood = { tick: now, shapes: [...(sim.state.shapes ?? []), ...burstShapes] };
      const shown = spreads.length || burstShapes.length
        ? ({ ...sim.state, shapes: [...(sim.state.shapes ?? []), ...burstShapes, ...spreads.map((p, i) => ({ id: Number.MAX_SAFE_INTEGER - 1000 - (rotAt.size * 8 + i), slot: -1, weapon: MUTATION_BLIGHT, form: 'base', from: now, until: now, phase: 'live', shape: { kind: 'circle', x: p.x, y: p.y, r: rotR } }))] } as unknown as State)
        : sim.state;
      const told = reviveAtLevel ? report.events.map((e) => (e.type === 'levelEarned' ? { type: 'revived' as const, tick: e.tick } : e)) : report.events;
      // `blockOn`: the fusion's beat `block` as the rules send it (src/sim/weapons/unbroken_charge.ts, block), handed by the page on its tick: the state is not written
      const blocked = blockOnTick === sim.state.clock.tick
        ? [...told, { type: 'weaponFired' as const, tick: sim.state.clock.tick, slot: 0, weapon: CHARGE_LOOK, form: 'fusion' as const, beat: 'block' as const, pos: { ...sim.state.rider.pos } }]
        : told;
      scene.tick(withWingLast(withReachTwins(shown)), blocked as typeof report.events);
    }
    const v = sim.state.view;
    return { end, tick: sim.state.clock.tick, step: played, hz, enemies: sim.state.enemies.length, pxPerL: Math.max(width / v.w, height / v.h) };
  },
  /** The shapes of the danger marks the ride's own enemies have laid so far, each with the attack of the last one and its ticks: what `markHere` can copy. */
  marksSeen(): { kind: string; attack: string; class: string; tellTicks: number; liveTicks: number; seen: number; shape: Record<string, number | string> }[] {
    return [...lastMark.entries()].map(([kind, m]) => ({ kind, attack: m.hazard.attack, class: m.hazard.class, tellTicks: m.hazard.liveAt - (m.hazard.tellAt ?? m.seen), liveTicks: m.hazard.endAt - m.hazard.liveAt, seen: m.seen, shape: m.hazard.shape }));
  },
  /**
   * A STAND-IN danger mark for a still alone (BUILD-44 10): a copy of the last danger mark of the shape `kind`
   * that the ride's own enemies laid (its attack, its class, its size and its ticks, as the rules wrote them),
   * shown to the scene's draw on this tick, its middle `dxL`, `dyL` from the knight's place (a sector: its point
   * `dxL` back from the knight along the sector's own way and `dyL` across it), `share` of its
   * tell spent (the tick its tell began is written into the copy, Hazard.tellAt), or live where `live` is
   * true. The copy carries no walls' clip (the page lays it on open floor). Nothing of the rules' state is
   * touched; `markShown(false)` takes it out of the picture again. Not of a ride: said in the still's facts.
   */
  markHere(kind: string, dxL: number, dyL: number, share: number, live = false): { kind: string; attack: string; class: string; copiedFromTick: number; tellTicks: number; liveTicks: number; phase: string; tellAt: number; liveAt: number; endAt: number; shape: Record<string, number | string>; px: [number, number]; rPx: number } {
    const st = need().state;
    const src = lastMark.get(kind);
    if (!src) throw new Error(`The ride's enemies have laid no danger mark of the shape "${kind}" so far (seen: ${[...lastMark.keys()].join(', ') || 'none'})`);
    const now = st.clock.tick;
    const began = src.hazard.tellAt ?? src.seen;
    const tellTicks = src.hazard.liveAt - began, liveTicks = src.hazard.endAt - src.hazard.liveAt;
    const tellAt = live ? now - tellTicks - Math.round(share * liveTicks) : now - Math.round(share * tellTicks);
    const by = tellAt - began;
    const sh = { ...src.hazard.shape };
    // a sector: `dxL` back from the knight along the sector's own way and `dyL` across it, so that the knight stands inside it whatever way the copied one looked
    const way = typeof sh['dir'] === 'number' ? (sh['dir'] as number) : null;
    const to = way === null ? { x: st.rider.pos.x + dxL, y: st.rider.pos.y + dyL } : { x: st.rider.pos.x - dxL * Math.cos(way) - dyL * Math.sin(way), y: st.rider.pos.y - dxL * Math.sin(way) + dyL * Math.cos(way) };
    if (typeof sh['x0'] === 'number') {
      const mx = ((sh['x0'] as number) + (sh['x1'] as number)) / 2, my = ((sh['y0'] as number) + (sh['y1'] as number)) / 2;
      for (const key of ['x0', 'x1']) sh[key] = (sh[key] as number) - mx + to.x;
      for (const key of ['y0', 'y1']) sh[key] = (sh[key] as number) - my + to.y;
    } else { sh['x'] = to.x; sh['y'] = to.y; }
    const hazard: MarkCopy = { ...src.hazard, id: Number.MAX_SAFE_INTEGER - 77, phase: live ? 'live' : 'tell', tellAt, liveAt: src.hazard.liveAt + by, endAt: src.hazard.endAt + by, shape: sh };
    delete hazard.clip;
    if (hazard.mark) hazard.mark = { ...hazard.mark, from: hazard.mark.from + by };
    marked = { tick: now, hazard, on: true };
    const v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const r = (sh['r'] ?? sh['rOuter'] ?? 0) as number;
    return { kind, attack: hazard.attack, class: hazard.class, copiedFromTick: src.seen, tellTicks, liveTicks, phase: hazard.phase, tellAt, liveAt: hazard.liveAt, endAt: hazard.endAt, shape: sh, px: [Math.round((width / 2 + (to.x - v.x) * k) * 100) / 100, Math.round((height / 2 + (to.y - v.y) * k) * 100) / 100], rPx: Math.round(r * k * 100) / 100 };
  },
  /** The War Banner's outlines the ride laid so far (`rallies`), and the most linked bodies and bearers at once. */
  ralliesSeen(): { rallies: typeof rallies; most: typeof linkedMost } { return { rallies, most: linkedMost }; },
  /** A number of the game by its name, as src/data gives it: for the facts of a still. */
  number(name: string): number { return settingNumber(name as SettingName); },
  /**
   * THE SCENE'S OWN ANSWER, for every pixel of the picture last shown, to "does this place lie inside a drawn
   * enemy danger mark, or near a drawn enemy missile" (src/scenes/level/in-mark.ts, inMark, on the model's own
   * list: what `sink.inMark` tells a painter; BALANCE-weapons.md l.1208 to l.1210): a PNG, white where yes.
   * `share`: the share of the tick the picture was shown at (the view is the state's at 1, as `show(1)` draws it).
   */
  inMarkMask(): string {
    const st = shownState(), v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const list = (scene as unknown as { model: { out: DrawItem[] } }).model.out;
    const marks = list.filter((it) => it.kind === 'hazard' || it.kind === 'shot');
    const pad = document.createElement('canvas');
    pad.width = canvas.width; pad.height = canvas.height;
    const g = pad.getContext('2d')!;
    const data = g.createImageData(pad.width, pad.height);
    const sx = width / pad.width, sy = height / pad.height;
    for (let py = 0; py < pad.height; py++) {
      const y = v.y + ((py + 0.5) * sy - height / 2) / k;
      for (let px = 0; px < pad.width; px++) {
        const o = (py * pad.width + px) * 4;
        const yes = marks.length > 0 && inMark(marks, v.x + ((px + 0.5) * sx - width / 2) / k, y);
        data.data[o] = data.data[o + 1] = data.data[o + 2] = yes ? 255 : 0;
        data.data[o + 3] = 255;
      }
    }
    g.putImageData(data, 0, 0);
    return pad.toDataURL('image/png');
  },
  /**
   * THE SCENE'S OWN ANSWER TO `sink.markOver`, for every pixel of the picture last shown: whether a box of the
   * ground `halfPx` pixels each way about the pixel's middle touches an enemy danger mark AS PAINTED
   * (src/scenes/level/in-mark.ts, markOver, on the model's own list, as view.ts answers a painter): a PNG,
   * white where yes. 0: the place alone. For the measure of whose a gap beside a mark is.
   */
  markOverMask(halfPx = 0): string {
    const st = shownState(), v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const marks = hazardsOf((scene as unknown as { model: { out: DrawItem[] } }).model.out, []);
    const pad = document.createElement('canvas');
    pad.width = canvas.width; pad.height = canvas.height;
    const g = pad.getContext('2d')!;
    const data = g.createImageData(pad.width, pad.height);
    const sx = width / pad.width, sy = height / pad.height;
    const h = halfPx / k;
    for (let py = 0; py < pad.height; py++) {
      const y = v.y + ((py + 0.5) * sy - height / 2) / k;
      for (let px = 0; px < pad.width; px++) {
        const o = (py * pad.width + px) * 4;
        const x = v.x + ((px + 0.5) * sx - width / 2) / k;
        const yes = marks.length > 0 && markOver(marks, x - h, y - h, x + h, y + h);
        data.data[o] = data.data[o + 1] = data.data[o + 2] = yes ? 255 : 0;
        data.data[o + 3] = 255;
      }
    }
    g.putImageData(data, 0, 0);
    return pad.toDataURL('image/png');
  },
  /**
   * THE BANNER'S OUTLINE AS A STAND-IN (the lead's order of Dec 4, 2026, 9:11 PM MT, row O36: a sheet, nothing
   * built into the game). `card`: the heading of the Banner's card in the data (views, behaviourAttacks): its
   * reach `range_L` and its tell `tell_s` are read there by name. The bearer is a STAND-IN: the living enemy
   * nearest to the place `dxL`, `dyL` from the knight; the outline lies at its feet, as banner.ts lays it at
   * the bearer's. `share`: the share of the tell gone. `skin`, `bone`: the sheet's painter's words. Answers
   * what was laid and the bodies the rule would link (the card's `targets` nearest living enemies inside the
   * reach, the bearer left out: a stand-in of the rule's own choice, which this page does not run).
   */
  bannerHere(card: string, skin: 'circle' | 'octagon', dxL: number, dyL: number, share: number, as: BannerAs = 'mine', bone: BoneWord = 'warm'): { card: string; skin: string; as: string; bone: string; share: number; unfolded: number; rL: number; rPx: number; tellTicks: number; tellAt: number; liveAt: number; bearer: { id: number; body: string; px: number; py: number; rPx: number }; links: { id: number; body: string; px: number; py: number; rPx: number; awayL: number }[]; pulseTicks: number; refreshAfterTicks: number; linkTicks: number } {
    const st = need().state;
    const named = (views.behaviourAttacks.cards as Record<string, { numbers: Record<string, number | undefined> } | undefined>)[card];
    const num = (name: string): number => { const v = named?.numbers[name]; if (v === undefined) throw new Error(`The card "${card}" names no ${name}`); return v; };
    const want = { x: st.rider.pos.x + dxL, y: st.rider.pos.y + dyL };
    const living = st.enemies.filter((e) => e.owner === 'enemies' && !e.gone);
    if (!living.length) throw new Error('No living enemy stands at this tick: no stand-in bearer');
    const bearer = living.reduce((p, q) => (Math.hypot(q.pos.x - want.x, q.pos.y - want.y) < Math.hypot(p.pos.x - want.x, p.pos.y - want.y) ? q : p));
    const now = st.clock.tick;
    const r = num('range_L');
    const tellTicks = ticksOf(num('tell_s'));
    const tellAt = now - Math.round(share * tellTicks);
    const liveAt = tellAt + tellTicks;
    const hazard = {
      id: BANNER_ID, ownerId: bearer.id, owner: 'enemies', attack: card.split(',')[0]!.trim(), class: NEUTRAL_CLASS, phase: 'tell',
      shape: { kind: 'circle', x: bearer.pos.x, y: bearer.pos.y, r }, tellAt, liveAt, endAt: liveAt, once: true, raw: 0,
      effect: 'none', own: { hand: BANNER_HAND, effect: 'none' },
      ...(as === 'aura' ? { mark: { kind: 'aura', shape: { kind: 'circle', x: bearer.pos.x, y: bearer.pos.y, r }, from: tellAt } } : {}),
    } as unknown as MarkCopy;
    bannered = { tick: now, hazard, on: true, skin, bone, as };
    // the page's line for the look `neutral`: the stand-in to the sheet's painter, every other mark of the look to the marks' painter as before
    routeNeutral();
    const v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const at = (e: { id: number; body: unknown; pos: { x: number; y: number }; radius: number }): { id: number; body: string; px: number; py: number; rPx: number } => ({ id: e.id, body: String(e.body), px: Math.round((width / 2 + (e.pos.x - v.x) * k) * 100) / 100, py: Math.round((height / 2 + (e.pos.y - v.y) * k) * 100) / 100, rPx: Math.round(e.radius * k * 100) / 100 });
    const links = living.filter((e) => e.id !== bearer.id && Math.hypot(e.pos.x - bearer.pos.x, e.pos.y - bearer.pos.y) <= r)
      .sort((p, q) => Math.hypot(p.pos.x - bearer.pos.x, p.pos.y - bearer.pos.y) - Math.hypot(q.pos.x - bearer.pos.x, q.pos.y - bearer.pos.y) || p.id - q.id)
      .slice(0, num('targets'))
      .map((e) => ({ ...at(e), awayL: Math.round(Math.hypot(e.pos.x - bearer.pos.x, e.pos.y - bearer.pos.y) * 100) / 100 }));
    return { card, skin, as, bone, share, unfolded: Math.round((as === 'game' ? rallyUnfolded(share, false) : bannerUnfolded(share, false)) * 1000) / 1000, rL: r, rPx: Math.round(r * k * 100) / 100, tellTicks, tellAt, liveAt, bearer: at(bearer), links, pulseTicks: ticksOf(num('strike_s')), refreshAfterTicks: named?.numbers['refreshAfter_s'] !== undefined ? ticksOf(num('refreshAfter_s')) : -1, linkTicks: ticksOf(num('linkDuration_s')) };
  },
  /**
   * The Banner's outlines THE RIDE lays, painted by the game's painter through the stand-in of R129's seam
   * (`game`), or left as the game paints them today (`built`). `skin`: the shape word the seam would carry.
   */
  /** What the game's painter asked of `markOver` for the stand-in outline since this was last read, and the danger marks the picture last shown lists (each ask costs the scene a distance a mark at the least). The count starts anew. */
  asksSeen(): { boxes: number; places: number; yes: number; marks: number } {
    const out = { ...asked, marks: hazardsOf((scene as unknown as { model: { out: DrawItem[] } }).model.out, []).length };
    asked.boxes = asked.places = asked.yes = 0;
    return out;
  },
  ralliesAs(as: 'game' | 'flat' | 'lifted' | 'built' | 'none', skin: 'circle' | 'octagon' = 'circle'): void { ridden = { as, skin }; routeNeutral(); },
  /** The Banner's outlines of the ride standing in the state now: where, how large, how far through the tell. */
  ralliesNow(): { id: number; attack: string; by: number; body: string; phase: string; px: number; py: number; rL: number; rPx: number; share: number; unfolded: number; tellAt: number; liveAt: number; endAt: number }[] {
    const st = need().state, v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const out: { id: number; attack: string; by: number; body: string; phase: string; px: number; py: number; rL: number; rPx: number; share: number; unfolded: number; tellAt: number; liveAt: number; endAt: number }[] = [];
    for (const h of st.hazards) {
      if ((h as unknown as { own?: { hand?: string } }).own?.hand !== BANNER_HAND || h.shape.kind !== 'circle') continue;
      const c = h.shape as unknown as { x: number; y: number; r: number };
      const tellAt = h.tellAt ?? h.liveAt;
      const share = h.liveAt > tellAt ? Math.min(1, Math.max(0, (st.clock.tick - tellAt) / (h.liveAt - tellAt))) : 1;
      out.push({ id: h.id, attack: h.attack, by: h.ownerId, body: String(st.enemies.find((e) => e.id === h.ownerId)?.body ?? ''), phase: h.phase, px: Math.round((width / 2 + (c.x - v.x) * k) * 100) / 100, py: Math.round((height / 2 + (c.y - v.y) * k) * 100) / 100, rL: c.r, rPx: Math.round(c.r * k * 100) / 100, share: Math.round(share * 1000) / 1000, unfolded: Math.round(rallyUnfolded(share, h.phase === 'live') * 1000) / 1000, tellAt, liveAt: h.liveAt, endAt: h.endAt });
    }
    return out;
  },
  /** The stand-in outline of `bannerHere` shown or not, on its own tick. */
  bannerShown(on: boolean): boolean { if (bannered) bannered.on = on; return bannered !== null && bannered.on; },
  /**
   * THE PENNANT OF A LINKED BODY AS A STAND-IN: the sheet's pennant (dev/banner.ts) laid right after the picture
   * of each body named, by a line of the page before each such body's own painter; `ids` empty: the bodies a
   * rally of the ride stands on now (Enemy.rallyUntil, the contract's E5: the Captain's links carry it too).
   * `pulse`: the share of the refresh's pulse gone, -1 for none; `as`: the pulse over the body (`cloth`) or on
   * the floor at its feet (`floor`). Call it after a picture is shown (the bodies'
   * looks are read from the scene's own list). Answers the bodies it stands over that are listed in the picture.
   */
  pennantsHere(ids: number[], pulse = -1, as: PulseWord = 'cloth', bone: BoneWord = 'warm'): { id: number; look: string; form: string; px: number; py: number; rPx: number; linkedByTheRide: boolean }[] {
    const st = need().state;
    const now = st.clock.tick;
    const own = st.enemies.filter((e) => (e.rallyUntil ?? 0) > now).map((e) => e.id);
    const over = ids.length ? ids : own;
    pennants = { ids: over, pulse, on: true, bone, as };
    const facts = statusFacts();
    const sizeOf = (sink: WorldSink): number => Math.max(facts.iconL, facts.iconMinPt * (sink.pointL ?? 0));
    const v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const out: { id: number; look: string; form: string; px: number; py: number; rPx: number; linkedByTheRide: boolean }[] = [];
    for (const it of (scene as unknown as { model: { out: WorldItem[] } }).model.out) {
      if (it.kind !== 'enemy' || !over.includes(it.id)) continue;
      out.push({ id: it.id, look: it.look, form: it.form, px: Math.round((width / 2 + (it.x - v.x) * k) * 100) / 100, py: Math.round((height / 2 + (it.y - v.y) * k) * 100) / 100, rPx: Math.round(it.size * k * 100) / 100, linkedByTheRide: own.includes(it.id) });
      const key = `${it.look}|${it.form}`;
      if (pennantLines.has(key)) continue;
      const before = lookFor('enemy', it.look, it.form);
      if (!before) continue;
      pennantLines.add(key);
      register('enemy', it.look, it.form, (item, sink) => {
        before(item, sink);
        if (!pennants || !pennants.on || !pennants.ids.includes(item.id)) return;
        if (pennantsBy === 'sheet') bannerPennant(item, sink, sizeOf(sink), facts.beatTicks, pennants.pulse, pennants.bone, pennants.as);
        else if (!iced.includes(item.id)) layGamePennant(item, sink);
      });
    }
    return out;
  },
  /** A sheet's cure: from now on the game's pennant of `pennantsAs('game')` is laid under these words in place of ../status.ts PENNANT's (those not named stay the game's); null: the game's own painter again. Returns the words in force. */
  pennantsCured(words: Partial<PennantWords> | null): PennantWords {
    const all = { ...PENNANT_WORDS, ...(words ?? {}) } as PennantWords;
    curedPennant = words ? pennantWith(all, pennantFacts()) : null;
    // The ride's OWN pennants (the scene's items of the kind `status` and the look `rallied`, where a Rally stands at the still's tick) go under the
    // same words: a cure's still shows no pennant of the game's beside the cure's. null lays the game's painter again, as index.ts names it.
    register(STATUS_KIND as WorldKind, RALLIED_LOOK, ANY, curedPennant ?? gamePennant);
    return all;
  },
  /** Who paints the pennants of `pennantsHere` from now on: the sheet's painter or the game's (see `pennantsBy`). */
  pennantsAs(by: 'sheet' | 'game'): string {
    pennantsBy = by;
    if (by === 'game' && !pennantLines.has('status|frozen')) {
      const ice = lookFor(STATUS_KIND as WorldKind, FROZEN_LOOK, '');
      if (ice) {
        pennantLines.add('status|frozen');
        register(STATUS_KIND as WorldKind, FROZEN_LOOK, '', (item, sink) => {
          ice(item, sink);
          if (pennants && pennants.on && pennantsBy === 'game' && pennants.ids.includes(item.id)) layGamePennant(item, sink);
        });
      }
    }
    return pennantsBy;
  },
  /**
   * For a still of a body in its ice where no ride of the page freezes one: the bodies named are SHOWN to the
   * scene as frozen for this tick, in a copy of the state (the rules' word `frozen` in the copy's
   * Enemy.shown and its `stunUntil` the freeze's time past now, as a Freeze writes them, src/sim/weapons/frame.ts);
   * the scene is ticked once more on that copy so that it sees the hold begin; the state of the rules is not
   * written. An empty list ends it. Answers the ids.
   */
  iceHere(ids: number[]): number[] {
    iced = [...ids];
    if (iced.length) scene.tick(shownState(), []);
    return iced;
  },
  /** The pennants of `pennantsHere` shown or not. */
  pennantsShown(on: boolean): boolean { if (pennants) pennants.on = on; return pennants !== null && pennants.on; },
  /** For a film's stand-in mark laid EARLIER in a ride than its enemies lay one (see `markStand`): the copies `markHere` holds, as they are, and one of an earlier pass of the same ride given back (`markGive`). Nothing of the rules' state. */
  markCopies(): { kind: string; seen: number; hazard: unknown }[] { return [...lastMark.entries()].map(([kind, m]) => ({ kind, seen: m.seen, hazard: m.hazard })); },
  markGive(kind: string, hazard: unknown, seen: number): number { lastMark.set(kind, { hazard: JSON.parse(JSON.stringify(hazard)) as MarkCopy, seen }); return lastMark.size; },
  /**
   * A FILM'S STAND-IN MARK (the lead's order of Dec 6, 2026, 6:38 PM MT: "with a danger mark of a foe lying beside and across the round"): `markHere` with
   * its tell begun on this tick, and the copy STANDS where it was laid, in the world, from this tick to the tick before its end, live from its own
   * `liveAt`, whatever the knight does after. Nothing of the rules' state is touched: it hurts nobody.
   */
  markStand(kind: string, dxL: number, dyL: number): { kind: string; attack: string; class: string; tellAt: number; liveAt: number; endAt: number; shape: Record<string, number | string>; px: [number, number]; rPx: number } {
    const m = this.markHere(kind, dxL, dyL, 0);
    if (marked) marked.until = marked.hazard.endAt;
    return { kind: m.kind, attack: m.attack, class: m.class, tellAt: m.tellAt, liveAt: m.liveAt, endAt: m.endAt, shape: m.shape, px: m.px, rPx: m.rPx };
  },
  /**
   * A FILM'S STAND-IN (see `withTellAhead`): from now on, while the ride's own Pyre Nova winds a ring up, the tell's round is shown the way named, and
   * the ring itself is painted by the game's painter of the Pyre Nova; null: neither. Answers the way and what was said of the twins shown so far.
   */
  tellAhead(way: 'whole' | 'half' | 'rim' | 'rimTrial' | null): { way: string | null; shown: typeof tellAheadSaid } {
    tellAheadWay = way;
    if (way) {
      const built = pyreRing(frameInfo, effects, trailBandL(), settingNumber(FIREBALL_PART_SETTING), true);
      // a twin of this page is laid once, on the first listing (R192: the scene lists a ring of this look twice)
      register('shape', PYRE_LOOK, ANY, (item, sink) => { const w = tellTwins.get(item.id); if (w) { if (!isOver(item)) paintTwin(item, sink, w); } else built(item, sink); });
    } else unregister('shape', PYRE_LOOK, ANY);
    return { way, shown: tellAheadSaid };
  },
  /** The stand-in mark of `markHere` shown or not, on its own tick. */
  markShown(on: boolean): boolean { if (marked) marked.on = on; return marked !== null && marked.on; },
  /**
   * The strength the ground looks' one layer is SHOWN at by this page, in place of the scene's own (view.ts,
   * GROUND_LAYER; kinds.ts, groundShownAt): `share` brought down to a whole step of a screen's channel, as the
   * scene brings its own down. Each part inside the layer keeps its own share of the cap, as the scene lays
   * it. null: the scene's own again. For a sheet alone (BUILD-44 10): nothing of it is in the game.
   */
  groundShownAs(share: number | null): number | null { groundAs = share; return groundAs; },
  /** The strength each ground looks' layer of the picture last shown is shown at, read back from the drawn tree. */
  groundShown(): number[] {
    const out: number[] = [];
    const walk = (c: Container): void => {
      if (c.label === GROUND_LAYER && c.visible) for (const f of (c.filters ?? []) as unknown as { alpha?: number }[]) if (typeof f.alpha === 'number') out.push(f.alpha);
      // the tick's own picture: the layer is drawn into the scene's one texture and shown by one flat picture (src/scenes/level/ground-cap.ts, `shown`, CAP_SHOWN)
      if (c.label === CAP_SHOWN && c.visible) out.push(c.alpha);
      for (const child of c.children) walk(child as Container);
    };
    walk(top);
    return out;
  },
  /**
   * The strength the smoke's own picture of the picture last shown is shown at (the scene's second texture: ground-step.ts, SMOKE_SHOWN), read
   * back from the drawn tree; empty where no listed smoke stands or the scene has no such layer.
   */
  smokeShown(): number[] {
    const out: number[] = [];
    if (SMOKE_SHOWN_LABEL === null) return out;
    const walk = (c: Container): void => {
      if (c.label === SMOKE_SHOWN_LABEL && c.visible) out.push(c.alpha);
      for (const child of c.children) walk(child as Container);
    };
    walk(top);
    return out;
  },
  /**
   * The steel line's pulse, for a still alone. No ride of the page's OWN rider reaches the stage that lays it
   * (work/reports/effects_painter.md, FX 14); a ride of the riders' rider with the Greatsword as his starter does,
   * once the Greatsword is evolved (assets-src/fx-pulse/RECIPE.md, MEASURED Dec 11, 2026), and wants none of this.
   * Where it is asked, the page shows the scene a COPY of the state's list of shapes
   * with one more in it: the circle the rules lay (src/sim/weapons/mutation.ts l.265) at the knight, on this
   * tick and for this tick, its radius the data's (`mutation_steel_ironclad`, the second number) with no
   * growth of the mount's power. The state of the rules is not written: the scene keeps the shape on for its
   * own short time, as it keeps every shape that left the list. Answers the radius in L.
   */
  pulseHere(): number {
    const st = need().state;
    const r = settingNumbers('mutation_steel_ironclad')[1] ?? 0;
    const now = st.clock.tick;
    const at = st.rider.pos;
    const pulse = { id: Number.MAX_SAFE_INTEGER, slot: -1, weapon: 'mutation_steel', form: 'base', from: now, until: now, phase: 'live', shape: { kind: 'circle', x: at.x, y: at.y, r } };
    // THE PICK UNTIL R114 RIDES (the lead, Dec 4, 2026, 1:14 PM MT: "a bundle by every body inside the radius"): one capsule of the look a living body inside the radius, from the
    // knight's place to the body's, as wide as the body: what the painter lays the streaks on (mutations.ts, pushStreak). The bodies are NOT moved: the page pushes nobody.
    const inside = st.enemies.filter((e) => (e as unknown as { hp: number }).hp > 0 && Math.hypot(e.pos.x - at.x, e.pos.y - at.y) <= r);
    const pushes = inside.map((e, i) => ({ id: Number.MAX_SAFE_INTEGER - 100 - i, slot: -1, weapon: 'mutation_steel', form: 'base', from: now, until: now, phase: 'live', shape: { kind: 'capsule', x0: at.x, y0: at.y, x1: e.pos.x, y1: e.pos.y, r: e.radius } }));
    scene.tick({ ...st, shapes: [...(st.shapes ?? []), pulse, ...pushes] } as unknown as State, []);
    pulsedBodies = inside.map((e) => ({ id: e.id, x: e.pos.x, y: e.pos.y, r: e.radius }));
    return r;
  },
  /** The knight now, for a sheet's measure on the drawn still: his place in L and in the window's pixels, the way he faces (1 right, -1 left), and the pixels of one L. */
  riderNow(): { x: number; y: number; px: number; py: number; facing: number; pxPerL: number } {
    const st = need().state, v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    return { x: st.rider.pos.x, y: st.rider.pos.y, px: width / 2 + (st.rider.pos.x - v.x) * k, py: height / 2 + (st.rider.pos.y - v.y) * k, facing: st.rider.facing, pxPerL: k };
  },
  /**
   * For a sheet's measure on the drawn still: where points of the world (in L) fall in THIS picture, by the scene's own camera and
   * its shake of that picture, as `shapesListed` places an item (`riderNow` reads the rules' view and knows no shake). Read only.
   */
  pointsDrawn(points: { x: number; y: number }[]): { px: number; py: number }[] {
    const cam = (scene as unknown as { model: { camera: { x: number; y: number; w: number; h: number } } }).model.camera;
    const k = Math.max(width / cam.w, height / cam.h);
    const shake = (scene as LevelView).shake();
    const cos = Math.cos(shake.roll), sin = Math.sin(shake.roll);
    return points.map((p) => { const dx = (p.x - cam.x - shake.x) * k, dy = (p.y - cam.y - shake.y) * k; return { px: width / 2 + dx * cos - dy * sin, py: height / 2 + dx * sin + dy * cos }; });
  },
  /**
   * THE OGRE'S SHUFFLE DUST IN THE GAME, for a sheet's measure alone (the lead's order of Dec 7, 2026, 8:42 AM MT: "one still of the GAME at true size, a real
   * step of the Siege-Breaker Ogre in a ride of land 1"): the scene's own rings of the look `shuffleDust` listed in the picture just drawn (the model's list,
   * read only), each with its words, its age in ticks, and where his ground point and his stepping boot (../ogre.ts, shuffleBoot) fall in THIS picture by the
   * scene's own camera and shake (pointsDrawn). Nothing is written.
   */
  shuffleDustSaid(): { id: number; x: number; y: number; size: number; angle: number; facing: number; stateSince: number; t: number; flags: number; age: number; atPx: { px: number; py: number }; bootPx: { px: number; py: number }; radiusPx: number }[] {
    const st = need().state;
    const cam = (scene as unknown as { model: { camera: { w: number; h: number } } }).model.camera;
    const k = Math.max(width / cam.w, height / cam.h);
    return (scene as unknown as { model: { out: WorldItem[] } }).model.out.filter((it) => it.kind === 'ring' && it.look === SHUFFLE_DUST_LOOK).map((it) => {
      const boot = shuffleBoot(it.x, it.y, it.size, it.angle, it.facing);
      const [atPx, bootPx] = effectsDev.pointsDrawn([{ x: it.x, y: it.y }, { x: boot.x, y: boot.y }]);
      return { id: it.id, x: it.x, y: it.y, size: it.size, angle: it.angle, facing: it.facing, stateSince: it.stateSince ?? -1, t: it.t, flags: it.flags, age: st.clock.tick - (it.stateSince ?? st.clock.tick), atPx: atPx!, bootPx: bootPx!, radiusPx: it.size * k };
    });
  },
  /**
   * THE WILD HUNT'S MARK, A SHEET'S STAND-IN (see `withHuntMarks`): `cap` and `firm` list the twins and paint the mark on them at that strength (HUNT_MARK), `game` hands them to the game's own painter (../hunt.ts) with `left` ticks left (null: the rules' own), `twin` lists them and paints nothing,
   * null takes them away. Every other ring of the Pyre Nova's look goes to the painter it had.
   */
  /** The mark's whole time and the ticks of its fade, as the game's painter counts them (../hunt.ts, MARK.fadeLast): for a sheet's choice of the ticks left it lays. */
  huntMarkTimes(): { life: number; fade: number } {
    const life = huntMarkLife();
    return { life, fade: Math.round(life * MARK_LOOK.fadeLast) };
  },
  /** The share of a step past the state's tick at which the game's painter of the mark was last handed its sink (see `huntMarkDrawn`); null where it was handed none. */
  huntMarkDrawn(): number | null {
    return huntMarkDrawn;
  },
  huntMarks(way: HuntMarkWay | null, left: number | null = null): void {
    huntMarkWay = way;
    huntMarkLeft = way === 'game' ? left : null;
    const before = (huntMarkBefore ??= { painter: lookFor('shape', PYRE_LOOK, ANY) }).painter;
    if (!way) { if (before) register('shape', PYRE_LOOK, ANY, before); return; }
    register('shape', PYRE_LOOK, ANY, Object.assign((item: WorldItem, sink: WorldSink): void => {
      if (!isHuntMark(item.id)) { before?.(item, sink); return; }
      if (isOver(item)) return;   // a stand-in of this page is laid once, on the first listing (R192)
      if (huntMarkWay === 'cap') paintHuntMark(item, sink, settingNumber('weapon_ground_alpha_max'));
      else if (huntMarkWay === 'firm') paintHuntMark(item, sink, HUNT_MARK.firm);
      else if (huntMarkWay === 'game') { huntMarkDrawn = sink.now === undefined ? null : sink.now - need().state.clock.tick; gameHuntMark({ ...item, what: HUNT_MARK_WORD }, sink); }
    }, { dimInMark: true as const }));
  },
  /**
   * For a sheet's choice of its moments and its measure on the drawn still: the foes the rules hold marked on this tick, each with where his ground point falls
   * in the picture just drawn (the scene's own camera, `pointsDrawn`), the mark's radius and its two widths in px, whether that point lies in a foe's danger
   * mark as the scene's own sink reads it (in-mark.ts, inMark, on the list just drawn), and the bodies within `nearL` of him, the marked among them. Read only.
   */
  huntMarksSeen(nearL: number): { tick: number; pxPerL: number; foes: number; marked: { id: number; body: string; x: number; y: number; r: number; until: number; px: number; py: number; ringPx: number; edgePx: number; corePx: number; inMark: boolean; near: number; nearMarked: number }[] } {
    const st = need().state;
    const cam = (scene as unknown as { model: { camera: { w: number; h: number } } }).model.camera;
    const k = Math.max(width / cam.w, height / cam.h);
    const marks = hazardsOf((scene as unknown as { model: { out: DrawItem[] } }).model.out, []);
    const all = huntMarked(st);
    const ids = new Set(all.map((m) => m.foe.id));
    return { tick: st.clock.tick, pxPerL: k, foes: st.enemies.length, marked: all.map(({ foe, until }) => {
      const [at] = effectsDev.pointsDrawn([{ x: foe.pos.x, y: foe.pos.y }]);
      const near = st.enemies.filter((e) => e.id !== foe.id && Math.hypot(e.pos.x - foe.pos.x, e.pos.y - foe.pos.y) <= nearL);
      return { id: foe.id, body: String(foe.body), x: foe.pos.x, y: foe.pos.y, r: foe.radius, until, px: at!.px, py: at!.py, ringPx: foe.radius * HUNT_MARK.over * k, edgePx: HUNT_MARK.edgeWideL * k, corePx: HUNT_MARK.coreWideL * k, inMark: marks.length > 0 && inMark(marks, foe.pos.x, foe.pos.y), near: near.length, nearMarked: near.filter((e) => ids.has(e.id)).length };
    }) };
  },
  /**
   * A STAND-IN STEP (see `withShuffleStand`): one step laid `age` ticks ago, so far off the rider (in L), of the Ogre's own body radius as his painter of the
   * game reads it from the data (../../bodies/big/ogre.ts, ogreBody), his bearing to the rider as the scene words it, turning `way` (1 or -1), its `t` worded as the scene words a ring's
   * at the share of the tick the picture is drawn at (`share`: the age and that share, of the cue's ticks). Shown on this tick alone; null takes it away. `on` false: the twin stands and nothing is painted on it (the sheet's twin picture). What it returns says where his
   * ground point and his boot fall in the picture by the scene's own camera (pointsDrawn), for a measure on the drawn still.
   */
  shuffleStandHere(dxL: number | null, dyL = 0, age = 0, way = 1, on = true, share = 1): { tick: number; age: number; lifeTicks: number; t: number; size: number; angle: number; facing: number; atPx: { px: number; py: number }; bootPx: { px: number; py: number }; radiusPx: number } | null {
    if (dxL === null) { shuffleStood = null; return null; }
    const st = need().state, now = st.clock.tick;
    const x = st.rider.pos.x + dxL, y = st.rider.pos.y + dyL, r = ogreBody(OGRE_PART).radiusL;
    const s = shuffleStood = { at: now, x, y, r, angle: Math.atan2(st.rider.pos.y - y, st.rider.pos.x - x), facing: way < 0 ? -1 : 1, since: now - age, share };
    shuffleStoodOn = on;
    const before = (shuffleBefore ??= { painter: lookFor('shape', PYRE_LOOK, ANY) }).painter;
    const game = shuffleDust(frameInfo), life = shuffleDustTicks();
    register('shape', PYRE_LOOK, ANY, (item, sink) => {
      if (item.id !== SHUFFLE_STAND_ID) { before?.(item, sink); return; }
      if (isOver(item)) return;   // a stand-in of this page is laid once, on the first listing (R192)
      const stood = shuffleStood;
      if (!stood || !shuffleStoodOn) return;
      game({ ...item, kind: 'ring', look: SHUFFLE_DUST_LOOK, x: stood.x, y: stood.y, size: stood.r, angle: stood.angle, facing: stood.facing, stateSince: stood.since, t: (stood.at - stood.since + stood.share) / life, flags: 0 }, sink);
    });
    const cam = (scene as unknown as { model: { camera: { w: number; h: number } } }).model.camera;
    const k = Math.max(width / cam.w, height / cam.h);
    const boot = shuffleBoot(s.x, s.y, s.r, s.angle, s.facing);
    const [atPx, bootPx] = effectsDev.pointsDrawn([{ x: s.x, y: s.y }, { x: boot.x, y: boot.y }]);
    return { tick: now, age, lifeTicks: life, t: (age + share) / life, size: s.r, angle: s.angle, facing: s.facing, atPx: atPx!, bootPx: bootPx!, radiusPx: s.r * k };
  },
  /**
   * STAND-IN CLOUDS (see `withCloudStand`): each so far off the rider (in L), of the Dust Ball's own ring radius as the rules read it (kit card S2, Tell,
   * radius_L), at the share `t` of its life (or of the fan's cue where `state` is the fan's word), `state` as ../cloud.ts words it, `ago` the ticks since
   * that state began, `held` as the scene words a cloud the Moth is lost at (no `until`) with `back` the tick its search began at (0: not told), `angle` the
   * way the fan throws (none: no way told), `still` with the bit of Reduce Motion. Shown on this tick alone; null takes them away. `on` false: the
   * twins stand and nothing is painted on them (the sheet's twin picture). What it returns says where each middle falls in the picture by the scene's own
   * camera (pointsDrawn) and its radius in px, for a measure on the drawn still.
   */
  cloudStandHere(clouds: { dx: number; dy: number; t: number; state?: string; ago?: number; held?: boolean; back?: number; angle?: number; told?: boolean; still?: boolean }[] | null, on = true): { tick: number; lifeTicks: number; radiusL: number; radiusPx: number; clouds: { t: number; state: string | null; atPx: { px: number; py: number }; puffs: number }[] } | null {
    if (clouds === null) { cloudStood = null; return null; }
    const st = need().state, now = st.clock.tick;
    const r = kitCardNumber('S2', 'Tell', 'radius_L'), life = dustCloudTicks();
    const laid: CloudStand[] = clouds.map((c) => ({ x: st.rider.pos.x + c.dx, y: st.rider.pos.y + c.dy, r, t: c.t, state: c.state ?? DUST_CLOUD_HANGS, since: now - (c.ago ?? Math.round(c.t * life)), until: c.held === true || c.state === DUST_CLOUD_FANNED ? undefined : now - (c.ago ?? Math.round(c.t * life)) + life, back: c.back ?? 0, angle: c.angle ?? 0, told: c.told !== false && c.angle !== undefined, still: c.still === true }));
    cloudStood = { at: now, on, clouds: laid };
    const before = (cloudBefore ??= { painter: lookFor('shape', PYRE_LOOK, ANY) }).painter;
    const game = dustCloud(frameInfo, life);
    const asItem = (item: WorldItem, c: CloudStand): WorldItem => ({ ...item, kind: 'ring', look: DUST_CLOUD_LOOK, x: c.x, y: c.y, size: c.r, size2: c.told ? 1 : 0, angle: c.told ? c.angle : 0, facing: 1, state: c.state, stateSince: c.since, until: c.until, value: c.back, t: c.t, flags: c.still ? REDUCE_MOTION : 0 });
    register('shape', PYRE_LOOK, ANY, (item, sink) => {
      const k = CLOUD_STAND_BASE - item.id;
      if (!(k >= 0 && k < 1000)) { before?.(item, sink); return; }
      if (isOver(item)) return;   // a stand-in of this page is laid once, on the first listing (R192)
      const stood = cloudStood, c = stood?.clouds[k];
      if (!stood || !stood.on || !c) return;
      game(asItem(item, c), sink);
    });
    const cam = (scene as unknown as { model: { camera: { w: number; h: number } } }).model.camera;
    const k = Math.max(width / cam.w, height / cam.h);
    const at = effectsDev.pointsDrawn(laid.map((c) => ({ x: c.x, y: c.y })));
    const bare = { kind: 'ring', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, angle: 0, facing: 1, look: DUST_CLOUD_LOOK, t: 0, flags: 0 } as unknown as WorldItem;
    return { tick: now, lifeTicks: life, radiusL: r, radiusPx: r * k, clouds: laid.map((c, i) => ({ t: c.t, state: c.state, atPx: at[i]!, puffs: dustCloudPuffs(asItem({ ...bare, id: CLOUD_STAND_BASE - i }, c), frameInfo, life, now + 1).length })) };
  },
  /**
   * The same picture once more with the look `shuffleDust` painted by NOTHING (a sheet's twin: a still with the dust and a still without, the same tick at
   * the same share of it, tell what the painter laid and where), then the game's own painter named again and the picture drawn with it.
   */
  shuffleDustTwin(share: number): string {
    register('ring', SHUFFLE_DUST_LOOK, ANY, () => { /* nothing */ });
    const url = effectsDev.png(share);
    register('ring', SHUFFLE_DUST_LOOK, ANY, shuffleDust(frameInfo));
    effectsDev.show(share);
    return url;
  },
  /**
   * The knight's item as the scene lists it in the picture just drawn, for the question "what draws his pale outline" (the knight's painter lays the hurt's
   * outline from `hitAt` to `endAt`, src/world/rider/index.ts): the scene's tick, the tick of his last hit, the tick that hit's safety ends, the item's state and
   * flags, and the rules' own `safetyUntil` and health beside them. Read only.
   */
  riderHurt(): { tick: number; hitAt: number | null; endAt: number | null; state: string | null; flags: number | null; safetyUntil: number; hp: number; maxHp: number } {
    const st = need().state;
    const knight = (scene as unknown as { model: { out: WorldItem[] } }).model.out.find((it) => it.kind === 'rider') as (WorldItem & { hitAt?: number; endAt?: number }) | undefined;
    return { tick: st.clock.tick, hitAt: knight?.hitAt ?? null, endAt: knight?.endAt ?? null, state: knight ? String(knight.state) : null, flags: knight ? knight.flags : null, safetyUntil: st.rider.safetyUntil, hp: st.rider.hp, maxHp: st.rider.maxHp };
  },
  /** The bodies the last `pulseHere` laid a capsule by: id, place and radius in L (for a sheet's measure on the drawn still). */
  pulsed(): { id: number; x: number; y: number; r: number }[] { return pulsedBodies; },
  /**
   * For a still of a shape no ride of the page lays (the storm line's sparks, the holy line's wings, the
   * blight line's puff and spread, the Blight Curse's thread and its return): the scene is shown the shapes
   * the rules would lay now, in a copy of the list, for this tick, with the data's numbers and no growth of
   * the mount's power; the state of the rules is not written (as `pulseHere`). A thread runs from the knight
   * to the nearest body, a return and a spread lie on that body. Answers what was laid.
   */
  flashHere(whats: string[]): { what: string; weapon: string; shape: unknown }[] {
    const st = need().state;
    const now = st.clock.tick;
    const at = st.rider.pos;
    const near = [...st.enemies].filter((e) => (e as unknown as { hp: number }).hp > 0).sort((a, b) => Math.hypot(a.pos.x - at.x, a.pos.y - at.y) - Math.hypot(b.pos.x - at.x, b.pos.y - at.y))[0]?.pos ?? { x: at.x + 1, y: at.y };
    glaiveWays.clear();
    stoneWays.clear();
    const events: unknown[] = [];
    const laid: { what: string; weapon: string; shape: unknown; life?: { from: number; until: number }; form?: string; tell?: TellWords; wing?: WingWords }[] = [];
    const lay = (what: string, weapon: string, shape: unknown, life?: { from: number; until: number }, form?: string): void => { laid.push({ what, weapon, shape, ...(life ? { life } : {}), ...(form ? { form } : {}) }); };
    // a tell's twin (see `tellTwins`): the ring the scene lists on the ground at the tell's own point, as wide as the tell reaches from it
    const layTell = (what: string, w: TellWords): void => { laid.push({ what, weapon: PYRE_LOOK, shape: { kind: 'ring', x: w.x, y: w.y, rInner: 0, rOuter: w.shape === 'box' ? Math.hypot(w.x2 - w.x, w.y2 - w.y) : w.size }, tell: w }); };
    for (const what of whats) {
      // THE TELLS BEFORE THE HIT (see `tellTwins`): each the hit's whole shape as its rule lays it (src/sim/weapons: greatsword.ts l.60 to l.68, frost_horn.ts l.33,
      // pyre_nova.ts and frostfire_maelstrom.ts l.33 the last radius, saints_ray.ts l.52 and l.74, cathedral_of_dawn.ts l.60, storm_falcons.ts l.214), the first rank's
      // numbers or the evolved row's by name from the data, no Area and no growth of the mount's power, on the way the rules face him (frame.ts, facingAngle).
      // `tellCut1` `tellCut2` the Greatsword's two side cuts, `tellOath` the Crimson Oath's cut all round, `tellHorn` the Frost Horn's cone, `tellPyre` the Pyre Nova's
      // whole circle, `tellRay` the Saint's Ray's beam, `tellEye` the Eye of Dawn's two, `tellStar` the Cathedral's star of beams, `tellMaelstrom` the Frostfire
      // Maelstrom's circle, `tellDive` a dive's circle at the nearest living body.
      if (what.startsWith('tell')) {
        const face = facingAngle(st);
        const here = { x: at.x, y: at.y, x2: at.x, y2: at.y };
        const first = (name: SettingName): number => settingNumbers(name)[0] ?? 0;
        const beam = (look: string, way: number, length: number, half: number): void => layTell(what, { look, shape: 'box', x: at.x + (Math.cos(way) * length) / 2, y: at.y + (Math.sin(way) * length) / 2, x2: at.x + Math.cos(way) * length, y2: at.y + Math.sin(way) * length, size: half, angle: way, arc: 0 });
        const cut = /^tellCut([12])$/.exec(what);
        if (cut) {
          const arc = first('w_greatsword_arc_deg') * DEG, over = (settingNumber('w_greatsword_overlap_deg') * DEG) / 2;
          const grows = (cut[1] === '1' ? 1 : -1) * LEFT > 0;
          const lo = grows ? face - over : face - arc + over, hi = grows ? face + arc - over : face + over;
          layTell(what, { look: 'greatsword', shape: 'sector', ...here, size: first('w_greatsword_radius_L'), angle: (lo + hi) / 2, arc: (hi - lo) / 2 });
        }
        if (what === 'tellOath') layTell(what, { look: 'greatsword', shape: 'sector', ...here, size: settingNumber('w_greatsword_radius_L_evolved'), angle: face + TURN / 2, arc: TURN / 2 });
        if (what === 'tellHorn') layTell(what, { look: 'frost_horn', shape: 'sector', ...here, size: first('w_horn_length_L'), angle: face, arc: (first('w_horn_angle_deg') * DEG) / 2 });
        if (what === 'tellPyre') layTell(what, { look: PYRE_LOOK, shape: 'circle', ...here, size: Math.min(first('w_pyre_radius_L'), settingNumber('w_pyre_radius_cap_L')), angle: 0, arc: 0 });
        // the trial of the round (see `tellTrial`)
        if (what === 'tellPyreHalf') layTell(what, { look: PYRE_LOOK, shape: 'circle', ...here, size: Math.min(first('w_pyre_radius_L'), settingNumber('w_pyre_radius_cap_L')), angle: 0, arc: 0, trial: 'half' });
        // `tellPyreRimBuilt`: THE GAME'S OWN RIM (reach.ts, tellFill('rim')), beside the sheet's trial of it above
        if (what === 'tellPyreRimBuilt') layTell(what, { look: PYRE_LOOK, shape: 'circle', ...here, size: Math.min(first('w_pyre_radius_L'), settingNumber('w_pyre_radius_cap_L')), angle: 0, arc: 0, round: 'rim' });
        if (what === 'tellPyreRim') layTell(what, { look: PYRE_LOOK, shape: 'circle', ...here, size: Math.min(first('w_pyre_radius_L'), settingNumber('w_pyre_radius_cap_L')), angle: 0, arc: 0, trial: 'rim' });
        if (what === 'tellMaelstrom') layTell(what, { look: 'frostfire_maelstrom', shape: 'circle', ...here, size: Math.min(settingNumber('f_frostfire_radius_L'), settingNumber('w_pyre_radius_cap_L')), angle: 0, arc: 0 });
        if (what === 'tellDive') layTell(what, { look: 'storm_falcons', shape: 'circle', x: near.x, y: near.y, x2: near.x, y2: near.y, size: settingNumber('w_falcons_strike_radius_L'), angle: 0, arc: 0 });
        if (what === 'tellRay') beam('saints_ray', face, first('w_ray_length_L'), settingNumber('w_ray_width_L') / 2);
        if (what === 'tellEye') { const n = settingNumber('w_ray_beams_evolved'); for (let b = 0; b < n; b++) beam('saints_ray', face + (b * TURN) / n, settingNumber('w_ray_length_L_evolved'), settingNumber('w_ray_width_L') / 2); }
        if (what === 'tellStar') { const n = settingNumber('f_cathedral_beams'); for (let b = 0; b < n; b++) beam('cathedral_of_dawn', face + LEFT * b * settingNumber('f_cathedral_beam_step_deg') * DEG, settingNumber('f_cathedral_beam_length_L'), settingNumber('f_cathedral_beam_width_L') / 2); }
        continue;
      }
      // THE PYRE NOVA'S RING (dev/pyre.ts, a draft): `pyre1g20` the ring of the first rank on tick 20 of its growth, `pyreEg32` the evolved row's rings on tick 32 of the
      // first's growth (the second starts `w_pyre_second_ring_after_s` after it), as the rules lay them (src/sim/weapons/pyre_nova.ts: bandAt, the life of the growth),
      // the last radius the row's own with no Area, under the weapon's cap; the page's switch `pyreAs` names the painter
      // a word's last letter names another painter for it: `pyre1g20e` the embers, `pyre1g20r` none (the rule's ring as the game showed it before the build),
      // `pyre1g20b` THE BUILT ONE (src/world/effects/pyre.ts)
      const pyre = /^pyre([1-9E])g(\d+)([erb]?)$/.exec(what);
      if (pyre) {
        pyreBy(pyre[3] === 'e' ? 'embers' : pyre[3] === 'r' ? 'rule' : pyre[3] === 'b' ? 'built' : 'band');
        const evolved = pyre[1] === 'E';
        const radius = evolved ? settingNumber('w_pyre_radius_L_evolved') : settingNumbers('w_pyre_radius_L')[Number(pyre[1]) - 1] ?? 0;
        const last = Math.min(radius, settingNumber('w_pyre_radius_cap_L'));
        const span = ticksOf(settingNumber('w_pyre_hit_s'));
        const rings = evolved ? settingNumber('w_pyre_rings_evolved') : 1;
        for (let no = 0; no < rings; no++) {
          const into = Number(pyre[2]) - ticksOf(no * planWord('w_pyre_second_ring_after_s'));
          if (into < 0 || into >= span) continue;
          const { inner, outer } = pyreBandAt(last, into, span);
          lay(what, PYRE_LOOK, { kind: 'ring', x: at.x, y: at.y, rInner: inner, rOuter: outer }, { from: now - into, until: now - into + span - 1 }, evolved ? 'evolved' : 'base');
        }
      }
      // THE RUNE STONES' STONES (../stones.ts, the game's painter): `stones1t20` four stones about the knight as the rules lay one in flight (src/sim/weapons/rune_stones.ts
      // l.250: a circle of the hit radius), each 20 ticks and a few more into its life, with no Area; `stonesCt20` the same with Area at its cap (`area_mult_cap`).
      // Two stand close as the two of one throw do. PLACES OF THE PAGE, not of a ride: no ride of the page's rider reaches the weapon's card.
      const stones = /^stones([1C])t(\d+)(o?)$/.exec(what);
      if (stones) {
        // a last `o`: the same stones over A ROUND DISC of the hit circle at the second sheet's strength (the lead's words of 3:02 AM MT, withdrawn at 3:04 AM for the
        // plan's law), for the sheet that sets the two side by side; with no `o` the game's own painter stands as index.ts names it
        if (stones[3] === 'o') register('shape', STONE_LOOK, ANY, runeStone(frameInfo, settingNumber(STONE_PART_SETTING), ticksOf(1), () => ({ ...planShadow(), tall: planShadow().wide, strength: STONE_ROUND_DISC })));
        const r = settingNumber(STONE_PART_SETTING) * (stones[1] === 'C' ? settingNumber('area_mult_cap') : 1);
        const span = ticksOf(settingNumber('w_runestones_life_s'));
        STONE_PLACES.forEach(([dx, dy], i) => {
          const into = Number(stones[2]) + i * STONE_PLACES.length;
          lay(what, STONE_LOOK, { kind: 'circle', x: at.x + dx, y: at.y + dy, r }, { from: now - into, until: now - into + span - 1 });
        });
      }
      // THE RUNE STONES' BOUNCE (../stones.ts, the game's painters; a sheet's stand-in): `stoneCornerA<age>` ONE stone `age` ticks after it bounced at STONE_CORNER, flown
      // there from the knight at the first rank's speed of the data and away along STONE_CORNER_NEW_WAY; no Area. The stone is the rules' circle in a copy of the list of
      // shapes, and it stands still there, so the scene tells it no way: the page writes `angle` and `size2` (the data's step) into the item it hands the GAME'S painter, as
      // the scene tells a flown circle that moved (src/scenes/level/model.ts l.4098). THE BOUNCE is the rules' own event (weaponFired, beat bounce, at the corner, `age`
      // ticks ago) handed to the scene, which lists its ring of the look stoneBounce itself and, on main d76bc4f5, tells it no way. A last letter: `W` the page writes the
      // new way into the ring's item too (`size2` 1, as the contract words it; a STAND-IN for the scene's line, which reads no `way` of the event yet); `N` no event: the
      // stone and its trace alone; `T` no event and no way told to the stone: the stone alone, as before this build.
      const corner = /^stoneCornerA(\d+)([WNT]?)$/.exec(what);
      if (corner) {
        const age = Number(corner[1]);
        const step = (settingNumbers('w_runestones_speed_L_s')[0] ?? 0) / ticksOf(1);
        const flownIn = step > 0 ? Math.round(Math.hypot(STONE_CORNER[0], STONE_CORNER[1]) / step) : 0;
        const span = ticksOf(settingNumber('w_runestones_life_s'));
        const gameStone = runeStone(frameInfo, settingNumber(STONE_PART_SETTING), ticksOf(1), planShadow, (sink) => effects(sink).brightness);
        const gameBounce = stoneBounce(frameInfo, settingNumber(STONE_PART_SETTING), settingNumber(BELL_PART_SETTING), (sink) => effects(sink).brightness);
        if (corner[2] !== 'T') stoneWays.set(Number.MAX_SAFE_INTEGER - 1 - laid.length, STONE_CORNER_NEW_WAY);
        register('shape', STONE_LOOK, ANY, (item, sink) => { const way = stoneWays.get(item.id); if (item.shape === 'circle') gameStone(way === undefined ? item : { ...item, size2: step, angle: way }, sink); });
        register('ring', STONE_BOUNCE_LOOK, ANY, corner[2] === 'W' ? (item, sink) => gameBounce({ ...item, size2: 1, angle: STONE_CORNER_NEW_WAY }, sink) : gameBounce);
        const cx = at.x + STONE_CORNER[0], cy = at.y + STONE_CORNER[1];
        lay(what, STONE_LOOK, { kind: 'circle', x: cx + Math.cos(STONE_CORNER_NEW_WAY) * age * step, y: cy + Math.sin(STONE_CORNER_NEW_WAY) * age * step, r: settingNumber(STONE_PART_SETTING) }, { from: now - age - flownIn, until: now - age - flownIn + span - 1 });
        if (corner[2] !== 'N' && corner[2] !== 'T') events.push({ type: 'weaponFired', tick: now - age, slot: 0, weapon: STONE_LOOK, form: 'base', beat: 'bounce', pos: { x: cx, y: cy } });
      }
      // THE CINDER HATCHETS' FAN (../hatchets.ts, the game's painter): `hatchets1t12R` the fan of rank 1 (the data's count over the data's angle) 12 ticks after it was loosed,
      // thrown to the knight's right (`L`: his left), each hatchet the rules' capsule from where it was a tick ago to where it is (src/sim/weapons/cinder_hatchets.ts), at the
      // data's speed with no Fletching and no Area. Where the page's rider faces is not read: the side is the key's.
      const hatchets = /^hatchets([1-5])t(\d+)([RL])$/.exec(what);
      if (hatchets) {
        const rank = Number(hatchets[1]) - 1, age = Number(hatchets[2]);
        const count = settingNumbers('w_hatchets_count')[rank] ?? 0, deg = settingNumbers('w_hatchets_fan_deg')[rank] ?? 0;
        const step = settingNumber('w_hatchets_speed_L_s') / ticksOf(1);
        const facing = hatchets[3] === 'L' ? Math.PI : 0;
        for (let i = 0; i < count; i++) {
          const way = facing + (count > 1 ? ((-deg / 2 + (i * deg) / (count - 1)) * Math.PI) / 180 : 0);
          lay(what, HATCHET_LOOK, { kind: 'capsule', x0: at.x + Math.cos(way) * step * age, y0: at.y + Math.sin(way) * step * age, x1: at.x + Math.cos(way) * step * (age + 1), y1: at.y + Math.sin(way) * step * (age + 1), r: settingNumber(HATCHET_PART_SETTING) }, { from: now - age, until: now });
        }
      }
      // WILDFIRE VOLLEY'S BURST (../weapons.ts, hatchetsOf, the game's painter): `hatchetBurst` the rules' circle of one tick (src/sim/weapons/cinder_hatchets.ts, burst)
      // at the nearest living body, the evolved row's radius by name, no Area; `hatchetBurstWide` the same at the cap of Area. The scene lists it on by its own code.
      if (what === 'hatchetBurst' || what === 'hatchetBurstWide') {
        lay(what, HATCHET_LOOK, { kind: 'circle', x: near.x, y: near.y, r: settingNumber(HATCHET_BURST_SETTING) * (what === 'hatchetBurstWide' ? settingNumber('area_mult_cap') : 1) }, { from: now, until: now }, 'evolved');
      }
      // THE RIME GLAIVE (../glaive.ts, the game's painter): `glaiveOt12R` one glaive 12 ticks after its throw on its way OUT to the knight's right (`L`: his left), its way
      // told as the scene will tell it in T52; `glaiveBt40R` the same on its way BACK, the first rank's throw behind it; `glaiveNt12R` on its way out with NO way told, as the
      // scene of this main hands it. The rules' circle (src/sim/weapons/rime_glaive.ts), the data's speed and throw of the first rank, no Fletching and no Area.
      const glaive = /^glaive([OBN])t(\d+)([RL])$/.exec(what);
      if (glaive) {
        const age = Number(glaive[2]);
        const step = glaiveStepL();
        const out = step > 0 ? (settingNumbers('w_glaive_throw_L')[0] ?? 0) / step : 0;
        const line = glaive[3] === 'L' ? Math.PI : 0;
        const far = (glaive[1] === 'B' ? Math.max(0, 2 * out - age) : Math.min(age, out)) * step;
        if (glaive[1] !== 'N') {
          glaiveWays.set(Number.MAX_SAFE_INTEGER - 1 - laid.length, glaive[1] === 'B' ? line + Math.PI : line);
          const game = rimeGlaive(frameInfo, settingNumber(GLAIVE_PART_SETTING), ticksOf(1), glaiveStepL());
          register('shape', GLAIVE_LOOK, ANY, (item, sink) => { const way = glaiveWays.get(item.id); if (item.shape === 'circle') game(way === undefined ? item : { ...item, size2: step, angle: way }, sink); });
        }
        lay(what, GLAIVE_LOOK, { kind: 'circle', x: at.x + Math.cos(line) * far, y: at.y + Math.sin(line) * far, r: settingNumber(GLAIVE_PART_SETTING) }, { from: now - age, until: now });
      }
      if (what === 'storm') lay(what, 'mutation_storm', { kind: 'circle', x: at.x, y: at.y, r: settingNumbers('mutation_storm_static_charge')[2] ?? 0 });
      // the sheet's sparks at the foes (dev/sparks.ts): the living foes whose ground point the scan reaches, at this tick
      if (what === 'storm') {
        const r = settingNumbers('mutation_storm_static_charge')[2] ?? 0;
        sparkFoes = [...st.enemies].filter((e) => (e as unknown as { hp: number }).hp > 0 && Math.hypot(e.pos.x - at.x, e.pos.y - at.y) <= r).map((e) => ({ id: e.id, x: e.pos.x, y: e.pos.y, r: e.radius })).sort((p, q) => p.id - q.id);
      }
      // the wings' boxes as TWINS on the ground under the marks (see `wingTwins`): the boxes of `holy`, word for word
      if (what === 'holyUnder') {
        const [, reach, wide] = settingNumbers('mutation_holy_wings_of_light');
        const long = settingNumber('rider_body_radius_L') + (reach ?? 0);
        for (const side of [1, -1]) laid.push({ what, weapon: PYRE_LOOK, shape: { kind: 'ring', x: at.x, y: at.y, rInner: 0, rOuter: long }, wing: { dx: 0, dy: (side * long) / 2, hx: 0, hy: (side * long) / 2, w: (wide ?? 0) / 2, facing: st.rider.facing } });
      }
      if (what === 'holy') {
        const [, reach, wide] = settingNumbers('mutation_holy_wings_of_light');
        const long = settingNumber('rider_body_radius_L') + (reach ?? 0);
        for (const side of [1, -1]) lay(what, 'mutation_holy', { kind: 'box', x: at.x, y: at.y + (side * long) / 2, hx: 0, hy: (side * long) / 2, w: (wide ?? 0) / 2 });
        // the line's own event of the sweep's tick, as the rules tell it (src/sim/weapons/mutation.ts, holy): by it the scene lists the wing's light to the step the
        // knight's wing begins to close (src/contracts/world.ts at `shape`, THE LIGHT OF THE WING SWEEP), with Flashing on; a scene that reads no such event is told nothing more
        events.push({ type: 'weaponFired', tick: now, slot: -1, weapon: 'mutation_holy', form: 'base' });
      }
      // the frost line's breath at a stage of the data (frost1, frost2, frost3): the rules' sector at the knight (src/sim/weapons/mutation.ts l.439), its length and its
      // whole angle the data's with no growth of the mount's power; no ride of the page reaches the line, so it is AIMED BY THE PAGE where the most living bodies stand in the cone
      // `frost3clear` (and 1, 2): the same stage aimed where the FEWEST living bodies stand in the cone (the first such of the round), for a still of the breath on the bare floor
      const clear = what.endsWith('clear');
      const stage = ({ frost1: 'mutation_frost_frost_breath', frost2: 'mutation_frost_rime_horns', frost3: 'mutation_frost_winter_crown' } as const)[what.replace(/clear$/, '') as 'frost1'];
      if (stage) {
        const [, length = 0, deg = 0] = settingNumbers(stage);
        const half = (deg * Math.PI) / 360;
        // BUILD-57 ("THE BREATH FOLLOWS THE PICTURE, RIGHT OR LEFT; no up and down"): aimed as the rules aim it (src/sim/weapons/frame.ts, facingAngle): right or left, as the knight faces
        const dir = st.rider.facing === 1 ? 0 : Math.PI;
        void clear;
        lay(what, 'mutation_frost', { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: length, dir, halfAngle: half });
      }
      if (what === 'blight') lay(what, 'mutation_blight', { kind: 'circle', x: at.x, y: at.y, r: settingNumbers('mutation_blight_plague_hide')[1] ?? 0 });
      if (what === 'spread') lay(what, 'mutation_blight', { kind: 'circle', x: near.x, y: near.y, r: settingNumbers('mutation_blight_blightborn')[1] ?? 0 });
      // the Censer's circle at the radius of its first rank and of its evolved row, before what widens it (BUILD-37 4): the item the rules list while the weapon is carried
      if (what === 'censer1') lay(what, 'censer', { kind: 'circle', x: at.x, y: at.y, r: settingNumbers('w_censer_radius_L')[0] ?? 0 });
      if (what === 'censerEvolved') lay(what, 'censer', { kind: 'circle', x: at.x, y: at.y, r: settingNumber('w_censer_radius_L_evolved') });
      if (what === 'curse') lay(what, 'blight_curse', { kind: 'capsule', x0: at.x, y0: at.y, x1: near.x, y1: near.y, r: 0 });
      if (what === 'return') lay(what, 'blight_curse', { kind: 'capsule', x0: near.x, y0: near.y, x1: near.x, y1: near.y, r: 0 });
    }
    const shapes = laid.map((l, i) => ({ id: Number.MAX_SAFE_INTEGER - 1 - i, slot: l.weapon.startsWith('mutation_') ? -1 : 0, weapon: l.weapon, form: l.form ?? 'base', from: l.life?.from ?? now, until: l.life?.until ?? now, phase: 'live', shape: l.shape }));
    // a Censer laid here stands IN THE PLACE of the ride's own (its circle is taken out of the copy), so one circle of smoke is shown, at the row's radius
    // `censerNone`: the ride's own circle is taken out and none is laid: the still WITHOUT the smoke, against which a sheet's script measures where the smoke lies on the still with it
    const mine = laid.some((l) => l.weapon === 'censer') || whats.includes('censerNone');
    const kept = (st.shapes ?? []).filter((sh) => !(mine && (sh as unknown as { weapon: string }).weapon === 'censer'));
    // the tells' twins (see `tellTwins`): for this page from here on the ring's look is painted by the tell's painter for a twin, and by nothing for any other ring
    tellTwins.clear();
    laid.forEach((l, i) => { if (l.tell) tellTwins.set(shapes[i]!.id, l.tell); });
    wingTwins.clear();
    laid.forEach((l, i) => { if (l.wing) wingTwins.set(shapes[i]!.id, l.wing); });
    if (tellTwins.size > 0 || wingTwins.size > 0) {
      register('shape', PYRE_LOOK, ANY, (item, sink) => {
        const w = tellTwins.get(item.id);
        // the place as the scene shows the twin's (between two ticks it follows him as the scene moves it), the rest the tell's own words
        if (w) paintTwin(item, sink, w);
        const g = wingTwins.get(item.id);
        if (g) paintWing(item, sink, g);
      });
    }
    scene.tick({ ...st, shapes: [...kept, ...shapes] } as unknown as State, events as never);
    // the Pyre Nova's ring stands for the picture as the Censer's circle does: the scene reads the list of shapes anew at every draw
    stood = mine || laid.some((l) => l.weapon === PYRE_LOOK || l.weapon === STONE_LOOK || l.weapon === HATCHET_LOOK || l.weapon === GLAIVE_LOOK) ? { tick: now, shapes: [...kept, ...shapes] } : null;
    return laid;
  },
  /**
   * THE CROSSBOWMAN'S QUARREL IN FLIGHT AND HIS SIGHT'S GLINT, A SHEET'S STILLS, NOTHING OF THEM IN THE GAME
   * (the lead's order of Dec 5, 2026, 2:20 AM MT; the mapper's row O1398; dev/quarrel.ts). `points`: the bow's
   * front end on S1 and the sight on W3, L from his ground point as he faces right (the knight's painter's
   * release.json, read by the still's script and handed in: never typed here); null: the page's wraps are
   * taken off again. `shots`: `sheet` names the sheet's painter for the kind `shot`, `none` a painter that
   * lays nothing, `game` what the game lays today. `bodies` false: the Crossbowman's body is not laid (a
   * still to cut his pixels by). `glint` false: no glint. `pose`: the living regular Crossbowman of the
   * window nearest the knight is SHOWN (in a copy of the state) in the act `state` (`tell`, `strike`) of his
   * Single Bolt, `share` of it gone, aimed along `way`. `flights`: stand-in shots of his, each a copy of what
   * the rules lay at a release (src/sim/enemies/skirmisher.ts, release), flown `travelled` L along `way`
   * from his ground point. `by` (with `shots: 'game'`): THE PAGE'S STAND-IN FOR THE SCENE'S WORD OF WHOSE MISSILE
   * IT IS (src/contracts/world.ts, WorldItem.by): each stand-in flight's item is handed to the game's own painter
   * of the kind `shot` with that body's id, as the scene will hand the shot of a body this page's level does not
   * hold (shots.ts, THROWN: the Thorn Archer, the Elder Briar Witch, the Venom Toad); the place, the way and the
   * disk stay as the scene lists them. The state of the rules is not written. Answers who was posed and what was laid.
   */
  quarrelsHere(points: QuarrelPoints | null, opts: { shots?: 'sheet' | 'none' | 'game'; look?: QuarrelLook; bodies?: boolean; glint?: boolean; pose?: { state: string; share: number; way: number } | null; flights?: { way: number; travelled: number; at?: { dx: number; dy: number } }[]; shaft?: number; radius?: number; bolt?: BoltStandIn; by?: string } = {}): { bowman: number | null; at: { x: number; y: number } | null; flights: number; stepL: number; settleL: number; bolt?: Record<string, unknown> } {
    const was = quarrelled as Quarrelled | null;
    // `shaft` (a sheet's word, the lead's ruling of Dec 5, 2026, 9:29 AM MT: "the shaft at 0.7 to 0.8 of the disks radius, a sheet and a
    // drawn test on sixteen ways first"): the game's painter's own `shaftWide` set for the pictures of THIS page until the next call, and
    // set back at every call; the game's file is not touched and nothing of this is in the game.
    (GAME_QUARREL as { shaftWide: number }).shaftWide = opts.shaft !== undefined && opts.shaft > 0 ? opts.shaft : GAME_SHAFT_WIDE;
    if (was) {
      if (was.body) register('enemy', BOWMAN, BOWMAN_FORM, was.body);
      if (was.shot) register('shot', ANY, ANY, was.shot); else unregister('shot', ANY, ANY);
    }
    quarrelled = null;
    const stepOf = (): number => behaviourAttackNumber(BOLT_CARD, 'shotReach_L') / ticksOf(behaviourAttackNumber(BOLT_CARD, 'shotTravel_s'));
    if (!points) return { bowman: null, at: null, flights: 0, stepL: stepOf(), settleL: settingNumber('shot_settle_L') };
    const st = need().state;
    const now = st.clock.tick, at = st.rider.pos, v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const inWindow = (e: { pos: { x: number; y: number } }): boolean => Math.abs((e.pos.x - v.x) * k) < width / 2 && Math.abs((e.pos.y - v.y) * k) < height / 2;
    const man = opts.pose || opts.flights?.length ? [...st.enemies].filter((e) => (e as unknown as { hp: number }).hp > 0 && e.form === BOWMAN_FORM && String(e.body) === BOWMAN && inWindow(e))
      .sort((a, b) => Math.hypot(a.pos.x - at.x, a.pos.y - at.y) - Math.hypot(b.pos.x - at.x, b.pos.y - at.y))[0] : undefined;
    // `radius` (a sheet's word): the stand-in flights' disk as another shot's, read by the still's script from a measured ride (the
    // Quarrelmaster's bolt as the scene listed it: assets-src/fx-quarrel/proof/bolt-measured.json, radiusL); absent: the Crossbowman's card
    const r = opts.radius !== undefined && opts.radius > 0 ? opts.radius : behaviourAttackNumber(BOLT_CARD, 'shotDiameter_L') / 2;
    const ticks = ticksOf(behaviourAttackNumber(BOLT_CARD, 'shotTravel_s'));
    const step = behaviourAttackNumber(BOLT_CARD, 'shotReach_L') / ticks;
    // a flight with `at` leaves no bow: its head stands that far from the knight on the ground, flown `travelled` to there, born at the flight height (a shot over a floor, for the floor's sake)
    const flights = (opts.flights ?? []).filter((f) => f.at || man).map((f, i) => ({ id: Number.MAX_SAFE_INTEGER - 500 - i, way: f.way, travelled: f.travelled, free: f.at !== undefined, from: f.at ? { x: at.x + f.at.dx - Math.cos(f.way) * f.travelled, y: at.y + f.at.dy - Math.sin(f.way) * f.travelled } : { x: man!.pos.x, y: man!.pos.y } }));
    const hazards = flights.map((f) => {
      const dx = Math.cos(f.way), dy = Math.sin(f.way);
      const x1 = f.from.x + dx * f.travelled, y1 = f.from.y + dy * f.travelled;
      const flown = Math.max(1, Math.round(f.travelled / step));
      return {
        id: f.id, ownerId: f.free || !man ? -1 : man.id, owner: 'enemies', attack: BOLT_CARD.split(',')[0]!.trim(), class: 'Hit', phase: 'live',
        shape: { kind: 'capsule', x0: x1 - dx * step, y0: y1 - dy * step, x1, y1, r },
        liveAt: now - flown + 1, endAt: now - flown + 1 + ticks, once: true, raw: 0,
        prev: { x: x1 - dx * step, y: y1 - dy * step },
        own: { hand: BOLT_HAND, vx: dx * step, vy: dy * step, group: f.id, rays: 1, stays: false, free: f.free, ox: f.from.x, oy: f.from.y },
      };
    });
    // THE STAND-IN BOLT OF SEVERAL PIECES (BoltStandIn)
    const b0 = opts.bolt && opts.bolt.ways.length > 0 && opts.bolt.ways.length === opts.bolt.longs.length ? opts.bolt : null;
    let bolt: null | { places: { x: number; y: number }[]; head: { x: number; y: number }; way: number; piece: number; r: number; path: number[] } = null;
    if (b0) {
      const br = kitCardNumber('M1', 'Tell', 'wide_L') / 2;
      const places = [{ x: at.x + b0.at.dx, y: at.y + b0.at.dy }], starts = [0];
      b0.ways.forEach((w, i) => { places.push({ x: places[i]!.x + Math.cos(w) * b0.longs[i]!, y: places[i]!.y + Math.sin(w) * b0.longs[i]! }); starts.push(starts[i]! + b0.longs[i]!); });
      let piece = 0;
      while (piece + 1 < b0.ways.length && b0.flown >= starts[piece + 1]!) piece++;
      const way = b0.ways[piece]!, dx = Math.cos(way), dy = Math.sin(way), d = b0.flown - starts[piece]!;
      const head = { x: places[piece]!.x + dx * d, y: places[piece]!.y + dy * d };
      bolt = { places, head, way, piece, r: br, path: places.flatMap((pl) => [pl.x, pl.y]) };
      (hazards as unknown[]).push({
        id: BOLT_STAND_IN_ID, ownerId: -1, owner: 'enemies', attack: BOLT_CARD.split(',')[0]!.trim(), class: 'Hit', phase: 'live',
        shape: { kind: 'capsule', x0: head.x - dx * step, y0: head.y - dy * step, x1: head.x, y1: head.y, r: br },
        liveAt: now, endAt: now + ticks, once: true, raw: 0,
        prev: { x: head.x - dx * step, y: head.y - dy * step },
        own: { hand: BOLT_HAND, vx: dx * step, vy: dy * step, group: BOLT_STAND_IN_ID, rays: 1, stays: false, free: true, ox: places[0]!.x, oy: places[0]!.y },
      });
      const tellTicks = ticksOf(settingNumber('marksman.fan.tell_s')), spent = Math.round((b0.share ?? 0.85) * tellTicks);
      if (b0.tell !== false) for (let j = b0.tell === 'all' ? piece : piece + 1; j < b0.ways.length; j++) {
        // a piece's own capsule: its middle line ends half the breadth short of the tip (the list's outer places lie that far beyond: world.ts, boltPath)
        const cx = Math.cos(b0.ways[j]!), cy = Math.sin(b0.ways[j]!), short = j === b0.ways.length - 1 ? br : 0;
        (hazards as unknown[]).push({
          id: BOLT_STAND_IN_ID - 1 - j, ownerId: -1, owner: 'enemies', attack: kitCard('M1').name, class: 'Hit', phase: 'tell',
          shape: { kind: 'capsule', x0: places[j]!.x, y0: places[j]!.y, x1: places[j + 1]!.x - cx * short, y1: places[j + 1]!.y - cy * short, r: br },
          tellAt: now - spent, liveAt: now - spent + tellTicks, endAt: now - spent + tellTicks + ticks, once: true, raw: 0, own: {},
        });
      }
    }
    const body = lookFor('enemy', BOWMAN, BOWMAN_FORM);
    const shot = lookFor('shot', '', '');
    // the body's own clips, where this tree's bodies hold his line (src/world/bodies/index.ts, PAINTED): his pose is read as his painter reads it
    const bowLine = PAINTED.find((b) => b.id === BOWMAN);
    const bowBody = bowLine ? regularBody(bowLine.id, bowLine.part) : null;
    const q: Quarrelled = {
      tick: now, points, shots: opts.shots ?? 'sheet', look: opts.look ?? 'fitted', bodies: opts.bodies !== false, glint: opts.glint !== false,
      pose: man && opts.pose ? { id: man.id, ...opts.pose } : null, flights, hazards, body, shot, seen: { bodies: [], shots: [] },
    };
    quarrelled = q;
    const motion = codeMotionOfRegular(), table = regularClipTable();
    if (body) register('enemy', BOWMAN, BOWMAN_FORM, (item, sink) => {
      if (q.bodies) body(item, sink);
      // W3 is the tell's last key (src/world/bodies/clip.ts, tellKeys): the glint's share is the share of that key's own time that is gone
      let share = -1;
      const since = item.stateSince ?? 0, until = item.until ?? since;
      if (item.state === TELL && item.deadAt === undefined && until > since) {
        const clip = tellKeys((until - since) / stepHz(), until - since, table.tellKeys, motion);
        const last = clip.starts[clip.starts.length - 1] ?? 0;
        const t = (sink.now ?? since) - since;
        share = until - since > last ? (t - last) / (until - since - last) : -1;
      }
      // A POINT OF A KEY AS THE BODY IS DRAWN (src/world/bodies/regular.ts, regularPainter: the picture is mirrored by the
      // facing, its height alone takes the pose's squash about the feet, and it leans by the pose's tilt times the facing
      // about the feet; a regular of this line is drawn at its keys' own size). The page does the body's own sum with the
      // body's own pose (clip.ts, poseAt), as a seam of the bodies' painter would: seen on the first still of Dec 5, the
      // point laid without the lean stood 5.5 px behind the drawn bow's front end and 2.9 px over it.
      const pose = bowBody ? poseAt(bowBody.clips, momentOf(item), sink.now ?? 0) : null;
      const rot = (pose ? pose.tilt : 0) * item.facing, tall = 1 + (pose ? pose.squash : 0);
      const drawn = (pt: { forward: number; up: number }): { x: number; y: number } => {
        const lx = item.facing * pt.forward, ly = -pt.up * tall;
        return { x: item.x + lx * Math.cos(rot) - ly * Math.sin(rot), y: item.y + lx * Math.sin(rot) + ly * Math.cos(rot) };
      };
      const sight = drawn(q.points.sight), release = drawn(q.points.release);
      const on = q.glint && share >= 0 && share <= 1;
      if (on) sightGlint(sink, sight.x, sight.y, share, r);
      q.seen.bodies.push({ id: item.id, x: item.x, y: item.y, facing: item.facing, state: item.state ?? '', share, glint: on ? share : null, key: pose ? frameOf(pose) : '', tilt: pose ? pose.tilt : 0, squash: pose ? pose.squash : 0, sight, release });
    });
    const facts = (item: WorldItem): QuarrelFacts | null => {
      const h = shownState().hazards.find((x) => x.id === item.id);
      if (!h || h.own['hand'] !== BOLT_HAND || h.shape.kind !== 'capsule') return null;
      const vx = Number(h.own['vx']), vy = Number(h.own['vy']), sp = Math.hypot(vx, vy);
      if (!(sp > 0)) return null;
      const dx = vx / sp, dy = vy / sp;
      // the release's ground point: the head of the tick, back by as many steps as were flown (the first on the tick of the release)
      const flown = shownState().clock.tick - h.liveAt + 1;
      // a stand-in of the page says its own release point (its length is not a whole number of steps)
      const ox = typeof h.own['ox'] === 'number' ? (h.own['ox'] as number) : h.shape.x1 - dx * sp * flown, oy = typeof h.own['oy'] === 'number' ? (h.own['oy'] as number) : h.shape.y1 - dy * sp * flown;
      const travelled = (item.x - ox) * dx + (item.y - oy) * dy;
      const owner = q.seen.bodies.find((b) => b.id === h.ownerId);
      if (h.own['free'] === true) return { travelled, way: Math.atan2(dy, dx) };
      // the release point as drawn on the body of this picture (a stand-in: the game's would be the point drawn on the tick of the release)
      return { travelled, way: Math.atan2(dy, dx), muzzle: { forward: owner ? Math.abs(owner.release.x - owner.x) : q.points.release.forward, up: owner ? owner.y - owner.release.y : q.points.release.up } };
    };
    const sheet = quarrelPainter(facts, frameInfo, () => q.look);
    if (q.shots !== 'game') register('shot', ANY, ANY, (item, sink) => {
      const f = facts(item);
      if (f) q.seen.shots.push({ id: item.id, x: item.x, y: item.y, r: item.size, travelled: f.travelled, way: f.way, drawn: drawnAt(item.x, item.y, f) });
      if (q.shots === 'sheet') sheet(item, sink);
    });
    // the stand-in bolt: the game's own painter of the kind `shot`, handed the item the scene will list (the page's words alone are the head, the way, the mouth, `flown` and the list)
    if (bolt && b0 && q.shots === 'game' && shot) register('shot', ANY, ANY, (item, sink) => {
      if (item.id !== BOLT_STAND_IN_ID) { shot(item, sink); return; }
      const it = { ...item, x: bolt.head.x, y: bolt.head.y, angle: bolt.way, from: bolt.places[0]!, flown: b0.flown, ...(b0.list === false ? {} : { boltPath: bolt.path }) } as unknown as WorldItem;
      q.seen.shots.push({ id: item.id, x: it.x, y: it.y, r: it.size, travelled: b0.flown, way: bolt.way, drawn: drawnAt(it.x, it.y, { travelled: b0.flown, way: bolt.way }) });
      shot(it, sink);
    });
    // `by`: the stand-in flights handed to the game's own painter as the missile of the body named (the page's word alone is `by`)
    if (opts.by && !bolt && q.shots === 'game' && shot) {
      const whose = opts.by, mine = new Set(flights.map((f) => f.id));
      register('shot', ANY, ANY, (item, sink) => {
        if (!mine.has(item.id)) { shot(item, sink); return; }
        const f = facts(item);
        if (f) q.seen.shots.push({ id: item.id, x: item.x, y: item.y, r: item.size, travelled: f.travelled, way: f.way, drawn: drawnAt(item.x, item.y, f) });
        shot({ ...item, by: whose } as WorldItem, sink);
      });
    }
    const pxOf = (x: number, y: number): [number, number] => [Math.round((width / 2 + (x - v.x) * k) * 100) / 100, Math.round((height / 2 + (y - v.y) * k) * 100) / 100];
    const boltSaid = bolt && b0 ? {
      by: 'the dev page: a stand-in bolt of several pieces, the item the scene will list handed to the game\'s own painter of the kind shot; its lengths and bends are the page\'s own',
      pxPerL: k, breadthL: bolt.r * 2, flownL: b0.flown, piece: bolt.piece, list: b0.list !== false, tell: b0.tell ?? true, ways: b0.ways, longsL: b0.longs,
      placesPx: bolt.places.map((pl) => pxOf(pl.x, pl.y)), headPx: pxOf(bolt.head.x, bolt.head.y),
      liftL: settingNumber('shot_flight_height_L'), bodyL: settingNumber('shot_body_max_len_L') * GAME_QUARREL.len, tailL: settingNumber('shot_tail_len_L'), tailPieces: GAME_QUARREL.tailPieces,
      tailWideL: bolt.r * Math.max(GAME_QUARREL.headWide, GAME_QUARREL.vaneWide), tailEndWide: GAME_QUARREL.tailEndWide, tailTurnMost: GAME_QUARREL.tailTurnMost,
    } : undefined;
    return { bowman: man ? man.id : null, at: man ? { x: man.pos.x, y: man.pos.y } : null, flights: flights.length, stepL: step, settleL: settingNumber('shot_settle_L'), ...(boltSaid ? { bolt: boltSaid } : {}) };
  },
  /**
   * THE KEGS, for one still (dev/kegs.ts; nothing of the rules' state is written). Places `dx`, `dy` in L from the
   * middle of the window. `from`: where the Badger would stand (no body is painted for him: none is laid). `lobs`: a Landing ring
   * of Card Bo1 each, `share` of its tell spent, and its keg in the air. `blasts`: a blast each, `share` of its life
   * spent (its ring live while the strike lasts). `rolls`: a rolling keg each, `rolled` L along `way`. `rings`
   * false: no ring; `kegs` false: the rings alone (a still to cut the kegs' pixels by). null: taken off again.
   */
  kegsHere(opts: null | { from?: { dx: number; dy: number }; lobs?: { dx: number; dy: number; share: number }[]; sets?: { dx: number; dy: number; share?: number; ring?: boolean }[]; barrels?: { dx: number; dy: number }[]; frames?: { frame: string; dx: number; dy: number }[]; coins?: { dx: number; dy: number; way: number; share: number; id?: number }[]; trails?: { dx: number; dy: number; way: number; spent: number; id?: number }[]; gold?: { dx: number; dy: number }[]; legs?: { root: { dx: number; dy: number }; aim: number; flee: number; share: number; look?: LegLook; lanes?: boolean; knives?: boolean; piece?: string }[]; greats?: { dx: number; dy: number; share: number; barrel?: boolean }[]; bursts?: { dx: number; dy: number; share: number; ago?: number; id?: number; look?: GreatLook; ring?: boolean; only?: 'smoke'; panel?: number }[]; blasts?: { dx: number; dy: number; share: number; id?: number }[]; rolls?: { dx: number; dy: number; way: number; rolled: number }[]; rings?: boolean; kegs?: boolean; alone?: boolean }): Record<string, unknown> {
    if (kegged) { if (kegged.shotWas) register('shot', ANY, ANY, kegged.shotWas); else unregister('shot', ANY, ANY); }
    kegged = null;
    if (!opts) return {};
    const st = need().state;
    const now = st.clock.tick, v = st.view;
    // the middle of the window: the sheet's places are the page's own (in a fight each ring lies where the knight was at its throw)
    const at = { x: v.x, y: v.y };
    const k = Math.max(width / v.w, height / v.h);
    const px = (x: number, y: number): [number, number] => [Math.round((width / 2 + (x - v.x) * k) * 100) / 100, Math.round((height / 2 + (y - v.y) * k) * 100) / 100];
    const card = kitCard('Bo1');
    const ringL = kitCardNumber('Bo1', 'Tell', 'radius_L');
    const tellTicks = ticksOf(settingNumber('bombardier.lob.tell_s'));
    const strikeTicks = Math.max(1, ticksOf(kitCardNumber('Bo1', 'Strike', 'time_s')));
    const gapTicks = ticksOf(kitNumber('Bo1', 'Tell', 'gap_s'));
    const up = KEG_PAW_RADII * settingNumber('enemy_boss_body_radius_L');
    const from = { x: at.x + (opts.from?.dx ?? 0), y: at.y + (opts.from?.dy ?? 0), up };
    const q: Kegged = { tick: now, hazards: [], shotWas: lookFor('shot', '', ''), kegs: opts.kegs !== false, alone: opts.alone === true, flights: new Map(), blasts: new Map(), rolls: new Map(), game: new Map() };
    const game = kegsBy === 'game';
    const r = behaviourAttackNumber(BOLT_CARD, 'shotDiameter_L') / 2;
    const ticks = ticksOf(behaviourAttackNumber(BOLT_CARD, 'shotTravel_s'));
    const step = behaviourAttackNumber(BOLT_CARD, 'shotReach_L') / ticks;
    let n = 0;
    // a stand-in shot that carries one thing of the sheet: the scene lists an item of the kind `shot` for it, its place the thing's ground point
    const carrier = (x: number, y: number): number => {
      const id = Number.MAX_SAFE_INTEGER - 600 - n++;
      q.hazards.push({
        id, ownerId: -1, owner: 'enemies', attack: BOLT_CARD.split(',')[0]!.trim(), class: 'Hit', phase: 'live',
        shape: { kind: 'capsule', x0: x - step, y0: y, x1: x, y1: y, r }, liveAt: now, endAt: now + ticks, once: true, raw: 0,
        prev: { x: x - step, y }, own: { hand: BOLT_HAND, vx: step, vy: 0, group: id, rays: 1, stays: false, free: true, ox: x - step, oy: y },
      });
      return id;
    };
    const ring = (x: number, y: number, tellAt: number): void => {
      if (opts.rings === false) return;
      const liveAt = tellAt + tellTicks;
      if (now >= liveAt + strikeTicks) return;
      q.hazards.push({
        id: Number.MAX_SAFE_INTEGER - 600 - n++, ownerId: -1, owner: 'boss', attack: card.name, class: 'Heavy', phase: now >= liveAt ? 'live' : 'tell',
        shape: { kind: 'circle', x, y, r: ringL }, tellAt, liveAt, endAt: liveAt + strikeTicks, once: true, raw: 0, own: {},
      });
    };
    const said: Record<string, unknown>[] = [];
    for (const l of opts.lobs ?? []) {
      const to = { x: at.x + l.dx, y: at.y + l.dy };
      const spent = Math.round(l.share * tellTicks);
      ring(to.x, to.y, now - spent);
      const f: KegFlight = { id: 0, from, to, ringL, share: spent / tellTicks };
      f.id = carrier(to.x, to.y);
      if (game) q.game!.set(f.id, { look: 'keg_lob', item: kegItem({ id: f.id, x: to.x, y: to.y, x2: from.x, y2: from.y, size: ringL, t: f.share }) }); else q.flights.set(f.id, f);
      const d = game ? gameKegLobAt(f) : kegAt(f);
      said.push({ what: 'lob', share: f.share, ringPx: px(to.x, to.y), ringRPx: Math.round(ringL * k * 100) / 100, kegPx: px(d.x, d.y), heightPx: Math.round(d.height * k * 100) / 100, turn: d.rot, scale: d.scale });
    }
    // a keg set on the ground (Card Bo3), by the game's painter alone: it stands in the middle of its ring through the ring's tell
    if (game) for (const k0 of opts.sets ?? []) {
      const to = { x: at.x + k0.dx, y: at.y + k0.dy };
      // `share`: how much of its ring's tell is spent (0: the first tick the keg stands); `ring` false: the keg without its ring
      const spent = Math.round((k0.share ?? 0.5) * tellTicks);
      if (k0.ring !== false) ring(to.x, to.y, now - spent);
      const id = carrier(to.x, to.y);
      q.game!.set(id, { look: 'keg_set', item: kegItem({ id, x: to.x, y: to.y, size: ringL }) });
      said.push({ what: 'set', groundPx: px(to.x, to.y), ringRPx: Math.round(ringL * k * 100) / 100, ring: k0.ring !== false, tellSpent: k0.ring !== false ? spent / tellTicks : null });
    }
    // a frame of the pack as a picture, at the pack's own size (in L) and anchor: read back from the drawn still
    if (game) for (const f0 of opts.frames ?? []) {
      const to = { x: at.x + f0.dx, y: at.y + f0.dy };
      const info = frameInfo(f0.frame);
      const id = carrier(to.x, to.y);
      (q.frames ??= new Map()).set(id, { frame: f0.frame, x: to.x, y: to.y });
      said.push({ what: 'frame', frame: f0.frame, held: info !== undefined, groundPx: px(to.x, to.y), sizePx: info ? [Math.round(info.wL * k * 100) / 100, Math.round(info.hL * k * 100) / 100] : null, anchor: info ? [info.ax, info.ay] : null });
    }
    // THE CAMP LOOTER'S STRAY COINS (dev/strays.ts, a draft): each on a carrier at the ground point he dropped it, his radius the data's Light body's
    const lightL = settingNumber('enemy_light_body_radius_L');
    const coinSaid = (coin: { id: number; x: number; y: number; size: number; angle: number; t: number }, more: Record<string, unknown>): void => {
      const d = coinAt(coin);
      said.push({ what: 'coin', id: coin.id, share: coin.t, way: coin.angle, dropPx: px(coin.x, coin.y), groundPx: px(d.x, d.y), middlePx: px(d.x, d.y - d.height - (d.lying ? d.h / 2 : 0)), sizePx: [Math.round(d.w * k * 100) / 100, Math.round(d.h * k * 100) / 100], heightPx: Math.round(d.height * k * 100) / 100, alpha: d.alpha, lying: d.lying, radiusPx: Math.round(coin.size * k * 100) / 100, acrossL: coin.size * COIN.across, ...more });
    };
    if (game) for (const c0 of opts.coins ?? []) {
      const to = { x: at.x + c0.dx, y: at.y + c0.dy };
      const id = carrier(to.x, to.y);
      const coin = { id: c0.id ?? id, x: to.x, y: to.y, size: lightL, angle: c0.way, t: c0.share };
      (q.strays ??= new Map()).set(id, (sink: WorldSink) => coinStray(sink, coin));
      coinSaid(coin, {});
    }
    // a Looter's trail: he is at (dx, dy) now, `spent` of his Sprint burst run on the straight way `way` at the data's Sprint speed; a coin
    // on each tick of dev/strays.ts, coinDropTicks, where he then was, its share its age of coinLifeTicks
    if (game) for (const t0 of opts.trails ?? []) {
      const burst = ticksOf(settingNumber('plunderer_burst_s')), life = coinLifeTicks(burst);
      const perTick = (settingNumber('speed_sprint') * settingNumber('knight_ride_speed_L_s')) / ticksOf(1);
      const spentTicks = Math.round(t0.spent * burst);
      const head = { x: at.x + t0.dx, y: at.y + t0.dy };
      said.push({ what: 'looter', headPx: px(head.x, head.y), way: t0.way, burstTicks: burst, lifeTicks: life, spentTicks, perTickPx: Math.round(perTick * k * 100) / 100, radiusPx: Math.round(lightL * k * 100) / 100, dropTicks: coinDropTicks(burst) });
      coinDropTicks(burst).forEach((drop, i) => {
        const age = spentTicks - drop;
        if (age < 0 || age > life) return;
        const to = { x: head.x - Math.cos(t0.way) * perTick * age, y: head.y - Math.sin(t0.way) * perTick * age };
        const id = carrier(to.x, to.y);
        const coin = { id: (t0.id ?? 0) + i + 1, x: to.x, y: to.y, size: lightL, angle: t0.way, t: age / life };
        (q.strays ??= new Map()).set(id, (sink: WorldSink) => coinStray(sink, coin));
        coinSaid(coin, { ageTicks: age, trail: t0.id ?? 0 });
      });
    }
    // a stand-in coin of the rules (the least gold: the look `coin`), drawn by the scene's own painter as land 1's pickup
    for (const g0 of opts.gold ?? []) {
      const to = { x: at.x + g0.dx, y: at.y + g0.dy };
      (q.gold ??= []).push({ id: Number.MAX_SAFE_INTEGER - 600 - n++, pos: to, gold: 1, line: 'coin' });
      said.push({ what: 'gold', groundPx: px(to.x, to.y) });
    }
    // THE RUNNER'S KNIVES ON THEIR LEG (dev/strays.ts, a draft): the three lanes of kit card R2 told from the root as the rules lay them
    // (src/sim/boss/runner.ts, startFlick), `share` of the leg spent; the leg on one carrier at the root
    if (game) for (const l0 of opts.legs ?? []) {
      const root = { x: at.x + l0.root.dx, y: at.y + l0.root.dy };
      const count = kitNumber('R2', 'Tell', 'count'), fan = (kitNumber('R2', 'Tell', 'fan_deg') * Math.PI) / 180, wideL = kitCardNumber('R2', 'Tell', 'wide_L');
      const flickTell = ticksOf(kitCardNumber('R2', 'Tell', 'time_s')), flickStrike = Math.max(1, ticksOf(kitCardDurationS('R2', 'Strike')));
      const laneL = behaviourAttackNumber(BOLT_CARD, 'shotReach_L');
      // the leg ends on the release: its share 1 is the tick the lanes go live; a still shows the tell, so the release is never before the next tick
      const legTicks = flickStrike;
      // the Fox: at the lock his hurt radius behind the root against the aim (runner.ts, startFlick), then he flees at his Run speed on the way
      // `flee` off straight away; the hand today his place, kept from the leg's first tick; where he is in this picture is said for the sheet
      const hurtL = settingNumber('enemy_boss_hurt_radius_L'), runPerTick = (settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s')) / ticksOf(1);
      const start = { x: root.x - Math.cos(l0.aim) * hurtL, y: root.y - Math.sin(l0.aim) * hurtL }, fleeWay = l0.aim + Math.PI + l0.flee;
      const foxAt = (ticks: number): { x: number; y: number } => ({ x: start.x + Math.cos(fleeWay) * runPerTick * ticks, y: start.y + Math.sin(fleeWay) * runPerTick * ticks });
      const hand = foxAt(flickTell - legTicks), fox = foxAt(flickTell - legTicks + l0.share * legTicks);
      const toRelease = Math.max(1, Math.round((1 - l0.share) * legTicks));
      const lanes: number[] = [];
      for (let i = 0; i < count; i++) {
        const a = l0.aim + (count > 1 ? i / (count - 1) - 1 / 2 : 0) * fan;
        lanes.push(a);
        if (l0.lanes !== false) q.hazards.push({
          id: Number.MAX_SAFE_INTEGER - 600 - n++, ownerId: -1, owner: 'boss', attack: kitCard('R2').name, class: 'Hit', phase: 'tell',
          shape: boltTold({ x0: root.x, y0: root.y, x1: root.x + Math.cos(a) * laneL, y1: root.y + Math.sin(a) * laneL, length: laneL }, wideL),
          tellAt: now + toRelease - flickTell, liveAt: now + toRelease, endAt: now + toRelease + flickStrike, once: true, raw: 0, own: {},
        });
      }
      const id = carrier(root.x, root.y);
      const leg = { id, x: hand.x, y: hand.y, x2: root.x, y2: root.y, t: l0.share, size: wideL / 2, count, flightL: settingNumber('shot_flight_height_L') };
      if (l0.knives !== false) (q.strays ??= new Map()).set(id, (sink: WorldSink) => flickLeg(sink, frameInfo, leg, l0.look ?? 'both', l0.piece ?? legPieceOf(frameInfo)));
      const piece = frameInfo(l0.piece ?? legPieceOf(frameInfo));
      said.push({ what: 'leg', look: l0.look ?? 'both', share: l0.share, legTicks, toReleaseTicks: toRelease, tellTicks: flickTell, strikeTicks: flickStrike, count, fanDeg: kitNumber('R2', 'Tell', 'fan_deg'), wideL, widePx: Math.round(wideL * k * 100) / 100, laneL, lanes, handPx: px(hand.x, hand.y), foxPx: px(fox.x, fox.y), foxRadiusPx: Math.round(settingNumber('enemy_boss_body_radius_L') * k * 100) / 100, legPx: Math.round(Math.hypot(root.x - hand.x, root.y - hand.y) * k * 100) / 100, flee: l0.flee, aim: l0.aim, rootPx: px(root.x, root.y), flightPx: Math.round(leg.flightL * k * 100) / 100, piece: piece ? (l0.piece ?? legPieceOf(frameInfo)) : null, piecePx: piece ? [Math.round(piece.wL * k * 100) / 100, Math.round(piece.hL * k * 100) / 100] : null, knives: legAt(leg).map((d) => ({ groundPx: px(d.x, d.y), middlePx: px(d.x, d.y - leg.flightL), way: d.way, flownPx: Math.round(d.flown * k * 100) / 100 })) });
    }
    // THE GREAT BARREL (dev/great.ts, a draft): its ring of kit card Bo4 told as the rules lay it (src/sim/boss/bombardier.ts, startBarrel),
    // `share` of the tell spent; the burst on one carrier in a ring's middle, `share` of its life spent
    if (game && ((opts.greats?.length ?? 0) > 0 || (opts.bursts?.length ?? 0) > 0)) {
      const bo4 = kitCard('Bo4');
      const greatR = kitCardNumber('Bo4', 'Tell', 'radius_L');
      const greatTell = ticksOf(settingNumber('bombardier.barrel.tell_s')), greatStrike = Math.max(1, ticksOf(kitCardDurationS('Bo4', 'Strike')));
      const windUp = ticksOf(kitCardDurationS('Bo4', 'Wind-up'));
      const greatRing = (x: number, y: number, tellAt: number): void => {
        const liveAt = tellAt + greatTell;
        if (opts.rings === false || now >= liveAt + greatStrike) return;
        q.hazards.push({
          id: Number.MAX_SAFE_INTEGER - 600 - n++, ownerId: -1, owner: 'boss', attack: bo4.name, class: 'Heavy', phase: now >= liveAt ? 'live' : 'tell',
          shape: { kind: 'circle', x, y, r: greatR }, tellAt, liveAt, endAt: liveAt + greatStrike, once: true, raw: 0, own: {},
        });
      };
      // the ring alone at a share of its tell: the barrel's own picture is the giants painter's and in no pack yet (the sheet's script lays it)
      for (const g0 of opts.greats ?? []) {
        const to = { x: at.x + g0.dx, y: at.y + g0.dy };
        const spent = Math.round(g0.share * greatTell);
        greatRing(to.x, to.y, now - spent);
        // THE STANDING BARREL, the game's own (great.ts, greatBarrel), from the tick the rules let it go (the wind-up spent): the keg's
        // standing picture where the pack holds no barrel. It lies on a carrier of the page: its place in the scene's order is NOT shown here
        const stands = g0.barrel === true && spent >= windUp;
        if (stands) {
          const cid = carrier(to.x, to.y);
          const standing = { id: cid, at: to, share: spent / greatTell };
          (q.strays ??= new Map()).set(cid, (sink: WorldSink) => { greatBarrel(sink, frameInfo, standing, greatFacts().shadowAlpha); });
        }
        said.push({ what: 'great', stands, fuse: greatBarrelFuse(spent / greatTell), inPack: Boolean(frameInfo(`${GREAT_BARREL_PART}/${greatBarrelFuse(spent / greatTell)}`)), share: spent / greatTell, tellTicks: greatTell, windUpTicks: windUp, strikeTicks: greatStrike, groundPx: px(to.x, to.y), ringRPx: Math.round(greatR * k * 100) / 100 });
      }
      for (const b0 of opts.bursts ?? []) {
        const to = { x: at.x + b0.dx, y: at.y + b0.dy };
        const life = greatBurstLife(greatStrike);
        const ago = b0.ago ?? Math.round(b0.share * life);
        if (b0.ring !== false) greatRing(to.x, to.y, now - ago - greatTell);
        const cid = carrier(to.x, to.y);
        const own = b0.id ?? cid;
        const burst = { id: own, at: to, ringL: greatR, ago, strikeTicks: greatStrike, bright: effects().brightness };
        // A MEASURING STILL (`only: 'smoke'`, `panel`): a flat panel of the page's over the ring's whole box, then the game's burst with
        // every piece but its smoke held back: the smoke's cover is read from the drawn picture over a black and a white panel
        const side = greatR * PANEL_OF_RING;
        (q.strays ??= new Map()).set(cid, (sink: WorldSink) => {
          if (b0.panel !== undefined) sink.add('box', to.x, to.y, side, side, 0, b0.panel, 1);
          greatBurst(b0.only === 'smoke' ? smokeAlone(sink) : sink, frameInfo, burst, ringL, b0.look ?? 'great');
        });
        said.push({ what: 'burst', look: b0.look ?? 'great', id: own, only: b0.only ?? null, panel: b0.panel ?? null, panelPx: Math.round(side * k * 100) / 100, agoTicks: ago, lifeTicks: life, strikeTicks: greatStrike, ringPx: px(to.x, to.y), ringRPx: Math.round(greatR * k * 100) / 100, kegRingRPx: Math.round(ringL * k * 100) / 100, ring: b0.ring !== false });
      }
    }
    // a stand-in food barrel: a prop of the rules' kind `food` at the data's own radius, drawn by the scene's own painter of a prop
    for (const b0 of opts.barrels ?? []) {
      const to = { x: at.x + b0.dx, y: at.y + b0.dy };
      (q.props ??= []).push({ id: Number.MAX_SAFE_INTEGER - 600 - n++, pos: to, kind: FOOD_PROP, hp: 0, radius: settingNumber('prop_small_radius_L') });
      said.push({ what: 'barrel', groundPx: px(to.x, to.y), radiusPx: Math.round(settingNumber('prop_small_radius_L') * k * 100) / 100 });
    }
    for (const b of opts.blasts ?? []) {
      const to = { x: at.x + b.dx, y: at.y + b.dy };
      const life = game ? gameKegBlastLife(strikeTicks) : strikeTicks * KEG_LOOK.blastLives;
      const ago = Math.round(b.share * life);
      ring(to.x, to.y, now - ago - tellTicks);
      const bl: KegBlast = { id: 0, at: to, ringL, ago, strikeTicks };
      bl.id = carrier(to.x, to.y);
      // the blast's own id: the one named (as a ring's id of the rules would be), else the carrier's
      const own = b.id ?? bl.id;
      if (game) q.game!.set(bl.id, { look: 'keg_blast', item: kegItem({ id: own, x: to.x, y: to.y, size: ringL, t: ago / life }) }); else q.blasts.set(bl.id, bl);
      said.push({ what: 'blast', id: own, agoTicks: ago, lifeTicks: life, strikeTicks, ringPx: px(to.x, to.y), ringRPx: Math.round(ringL * k * 100) / 100, ...(game ? { splinters: gameBlastSplinters(own).map((sp) => [sp.piece, Math.round(sp.way * 1000) / 1000, sp.spin]) } : {}) });
    }
    for (const ro of opts.rolls ?? []) {
      const to = { x: at.x + ro.dx, y: at.y + ro.dy };
      const rk: KegRoll = { id: 0, at: to, way: ro.way, rolled: ro.rolled };
      rk.id = carrier(to.x, to.y);
      if (game) {
        // the scene's point is the FRONT of the rules' leading band; the keg lies behind it
        const facts = kegFacts();
        q.game!.set(rk.id, { look: 'keg_roll', item: kegItem({ id: rk.id, x: to.x, y: to.y, angle: ro.way, flown: ro.rolled }) });
        const d = gameKegRollAt(frameInfo, { id: rk.id, front: to, way: ro.way, rolled: ro.rolled, laneWideL: facts.laneWideL });
        said.push({ what: 'roll', way: ro.way, rolledL: ro.rolled, frontPx: px(to.x, to.y), groundPx: d ? px(d.ground.x, d.ground.y) : null, middlePx: d ? px(d.x, d.y) : null, frame: d ? d.name : null, view: d ? d.view : null, turn: d ? d.rot : null, scale: d ? d.scale : null, sizePx: d ? [Math.round(d.wL * k * 100) / 100, Math.round(d.hL * k * 100) / 100] : null, laneWideL: facts.laneWideL, laneWidePx: Math.round(facts.laneWideL * k * 100) / 100 });
      } else {
        q.rolls.set(rk.id, rk);
        said.push({ what: 'roll', way: ro.way, rolledL: ro.rolled, groundPx: px(to.x, to.y) });
      }
    }
    kegged = q;
    const shadow = settingNumber('shot_shadow_alpha');
    if (game) {
      register('shot', ANY, ANY, kegsByGame(q));
      const stand = frameInfo('fx-keg/stand-1');
      return { by: 'game', card: card.name, ringL, tellTicks, strikeTicks, gapTicks, pawUpL: kegFacts().pawUpL, pxPerL: k, fromPx: px(from.x, from.y), kegL: stand ? [stand.wL, stand.hL] : null, kegPx: stand ? [Math.round(stand.wL * k * 100) / 100, Math.round(stand.hL * k * 100) / 100] : null, things: said };
    }
    register('shot', ANY, ANY, (item, sink) => {
      const fl = q.flights.get(item.id), bl = q.blasts.get(item.id), ro = q.rolls.get(item.id);
      if (!fl && !bl && !ro) { q.shotWas?.(item, sink); return; }
      if (!q.kegs) return;
      if (fl) kegFlight(sink, frameInfo, fl, shadow);
      if (bl) kegBlast(sink, frameInfo, bl);
      if (ro) kegRoll(sink, frameInfo, ro, shadow);
    });
    const keg = frameInfo(KEG_FRAME);
    return { card: card.name, ringL, tellTicks, strikeTicks, gapTicks, pawUpL: up, pxPerL: k, fromPx: px(from.x, from.y), kegL: keg ? [keg.wL, keg.hL] : null, kegPx: keg ? [Math.round(keg.wL * k * 100) / 100, Math.round(keg.hL * k * 100) / 100] : null, things: said };
  },
  /**
   * SHEET 3 OF THE KEGS, THE VIEW AND THE FUSE (dev/kegs.ts, kegView; nothing of the rules' state is written, nothing
   * of it in the game). `things`: each at `dx`, `dy` in L from the middle of the window, on a stand-in shot shown to
   * the scene in a copy of the state. `only`: that one thing and no other; `alone`: each thing's own picture and nothing else of it (what the
   * sheet's script measures). null: taken off again. Says where and how large each picture is laid, in pixels.
   */
  kegsView(opts: null | { things: (Record<string, unknown> & { dx: number; dy: number })[]; only?: number; alone?: boolean }): Record<string, unknown> {
    if (kegged) { if (kegged.shotWas) register('shot', ANY, ANY, kegged.shotWas); else unregister('shot', ANY, ANY); }
    kegged = null;
    if (!opts) return {};
    const st = need().state;
    const now = st.clock.tick, v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const px = (x: number, y: number): [number, number] => [Math.round((width / 2 + (x - v.x) * k) * 100) / 100, Math.round((height / 2 + (y - v.y) * k) * 100) / 100];
    const q: Kegged = { tick: now, hazards: [], shotWas: lookFor('shot', '', ''), kegs: true, alone: opts.alone === true, flights: new Map(), blasts: new Map(), rolls: new Map(), views: new Map() };
    const r = behaviourAttackNumber(BOLT_CARD, 'shotDiameter_L') / 2;
    const ticks = ticksOf(behaviourAttackNumber(BOLT_CARD, 'shotTravel_s'));
    const step = behaviourAttackNumber(BOLT_CARD, 'shotReach_L') / ticks;
    const said: Record<string, unknown>[] = [];
    opts.things.forEach((t, i) => {
      const { dx, dy, ...rest } = t;
      const view = { ...rest, at: { x: v.x + dx, y: v.y + dy } } as unknown as KegView;
      const d = kegViewAt(frameInfo, view);
      said.push({ i, ...rest, groundPx: px(view.at.x, view.at.y), drawn: d ? { name: d.name, midPx: px(d.x + (0.5 - d.ax) * d.wL, d.y + (0.5 - d.ay) * d.hL), wPx: Math.round(d.wL * k * 100) / 100, hPx: Math.round(d.hL * k * 100) / 100, rot: d.rot } : null });
      if (opts.only !== undefined && opts.only !== i) return;
      const id = Number.MAX_SAFE_INTEGER - 800 - i;
      q.hazards.push({
        id, ownerId: -1, owner: 'enemies', attack: BOLT_CARD.split(',')[0]!.trim(), class: 'Hit', phase: 'live',
        shape: { kind: 'capsule', x0: view.at.x - step, y0: view.at.y, x1: view.at.x, y1: view.at.y, r }, liveAt: now, endAt: now + ticks, once: true, raw: 0,
        prev: { x: view.at.x - step, y: view.at.y }, own: { hand: BOLT_HAND, vx: step, vy: 0, group: id, rays: 1, stays: false, free: true, ox: view.at.x - step, oy: view.at.y },
      });
      q.views!.set(id, view);
    });
    kegged = q;
    const shadow = settingNumber('shot_shadow_alpha');
    register('shot', ANY, ANY, (item, sink) => {
      const view = q.views!.get(item.id);
      if (!view) { q.shotWas?.(item, sink); return; }
      kegView(sink, frameInfo, view, shadow, q.alone === true);
    });
    const size = kegSize(frameInfo);
    return { tick: now, pxPerL: k, kegL: size, kegPx: size ? [Math.round(size.girthL * k * 100) / 100, Math.round(size.lengthL * k * 100) / 100] : null, things: said };
  },
  /**
   * THE CHAIN OF THE CENSER HAULED BACK, A SHEET'S STAND-IN, NOTHING OF IT LISTED BY THE GAME YET (../haulchain.ts; the keeper's row O2857; the scene lists the
   * item when its builder builds it). Each chain is laid by the GAME's painter (haulChain, the one `installEffects()` names) on a stand-in shot shown to the scene
   * in a copy of the state: x, y the censer's ground point, x2, y2 his, in L from the middle of the window. `censer`: the game's rolling keg at the censer's end
   * (the scene's stand-in for the censer today, its keg_roll item). A stand-in shot is laid by the scene where it lays a shot, NOT where it will lay the chain.
   */
  chainView(opts: null | { chains: { dx: number; dy: number; dx2: number; dy2: number; censer?: boolean }[] }): Record<string, unknown> {
    if (kegged) { if (kegged.shotWas) register('shot', ANY, ANY, kegged.shotWas); else unregister('shot', ANY, ANY); }
    kegged = null;
    if (!opts) return {};
    const st = need().state;
    const now = st.clock.tick, v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const px = (x: number, y: number): [number, number] => [Math.round((width / 2 + (x - v.x) * k) * 100) / 100, Math.round((height / 2 + (y - v.y) * k) * 100) / 100];
    const q: Kegged = { tick: now, hazards: [], shotWas: lookFor('shot', '', ''), kegs: true, flights: new Map(), blasts: new Map(), rolls: new Map(), strays: new Map() };
    const r = behaviourAttackNumber(BOLT_CARD, 'shotDiameter_L') / 2;
    const ticks = ticksOf(behaviourAttackNumber(BOLT_CARD, 'shotTravel_s'));
    const step = behaviourAttackNumber(BOLT_CARD, 'shotReach_L') / ticks;
    const chain = haulChain(), roll = gameKegPainter('keg_roll', frameInfo, kegFacts);
    const edge = lineNumber('edge_dark_L');
    const said: Record<string, unknown>[] = [];
    opts.chains.forEach((c, i) => {
      const at = { x: v.x + c.dx, y: v.y + c.dy }, root = { x: v.x + c.dx2, y: v.y + c.dy2 };
      const id = Number.MAX_SAFE_INTEGER - 900 - i;
      q.hazards.push({
        id, ownerId: -1, owner: 'enemies', attack: BOLT_CARD.split(',')[0]!.trim(), class: 'Hit', phase: 'live',
        shape: { kind: 'capsule', x0: at.x - step, y0: at.y, x1: at.x, y1: at.y, r }, liveAt: now, endAt: now + ticks, once: true, raw: 0,
        prev: { x: at.x - step, y: at.y }, own: { hand: BOLT_HAND, vx: step, vy: 0, group: id, rays: 1, stays: false, free: true, ox: at.x - step, oy: at.y },
      });
      q.strays!.set(id, (sink) => {
        chain({ x: at.x, y: at.y, x2: root.x, y2: root.y }, sink);
        // the censer comes back toward him: its heading is from the censer to his point
        if (c.censer) roll({ id, x: at.x, y: at.y, x2: 0, y2: 0, size: 0, angle: Math.atan2(root.y - at.y, root.x - at.x), t: 0, flown: 0 }, sink);
      });
      said.push({ i, censerPx: px(at.x, at.y), rootPx: px(root.x, root.y), longPx: Math.round(Math.hypot(at.x - root.x, at.y - root.y) * k * 100) / 100, linePx: Math.round(edge * CHAIN_LOOKS.line * k * 100) / 100,
        linkPx: [Math.round(edge * CHAIN_LOOKS.linkLong * k * 100) / 100, Math.round(edge * CHAIN_LOOKS.linkWide * k * 100) / 100], linkEveryPx: Math.round(edge * CHAIN_LOOKS.linkEvery * k * 100) / 100, hole: CHAIN_LOOKS.hole, most: CHAIN_LOOKS.most, censer: c.censer === true });
    });
    kegged = q;
    register('shot', ANY, ANY, (item, sink) => {
      const f = q.strays!.get(item.id);
      if (!f) { q.shotWas?.(item, sink); return; }
      f(sink);
    });
    return { tick: now, pxPerL: k, chains: said };
  },
  /**
   * THE HART'S PALE ARROW AT THE INSIDE END OF BRAMBLE CUTOFF, A SHEET'S STAND-IN, NOTHING OF IT LISTED BY THE SCENE OF THIS MAIN (../cutoff.ts; kit/REQUESTS.md
   * R45; the scene's half is the scene builder's 784f7eb9). Each arrow is laid by the GAME's painter (cutoffArrow, the one `installEffects()` names) on a stand-in
   * shot shown to the scene in a copy of the state: dx, dy the inside end's middle, dx2, dy2 the gap's middle, in L from the middle of the window; `t` the share of
   * its life spent; `still`: the item carries the bit of Reduce Motion. The item's size is the radius the scene reads (the card of R1, Tell, radius_L).
   * `disc`: the wall's disc at the inside end, laid by the GAME's neutral cue (the marks' row `warning`, look `neutral`) on a circle of that radius: a STAND-IN of
   * the wall's inside end, whose own item no ride of this main lists. `arrow` false: the disc alone, the twin the arrow is measured against.
   * A stand-in shot is laid by the scene where it lays a shot, NOT where it will lay the arrow (the scene's 784f7eb9: over every body). Read `arrowSeen` after `show`.
   */
  arrowView(opts: null | { arrow: boolean; disc: boolean; arrows: { dx: number; dy: number; dx2: number; dy2: number; t: number; still?: boolean }[] }): Record<string, unknown> {
    if (kegged) { if (kegged.shotWas) register('shot', ANY, ANY, kegged.shotWas); else unregister('shot', ANY, ANY); }
    kegged = null; arrowSaid = [];
    if (!opts) return {};
    const st = need().state;
    const now = st.clock.tick, v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const px = (x: number, y: number): [number, number] => [Math.round((width / 2 + (x - v.x) * k) * 100) / 100, Math.round((height / 2 + (y - v.y) * k) * 100) / 100];
    const r2 = (n: number): number => Math.round(n * k * 100) / 100;
    const q: Kegged = { tick: now, hazards: [], shotWas: lookFor('shot', '', ''), kegs: true, flights: new Map(), blasts: new Map(), rolls: new Map(), strays: new Map() };
    const r = behaviourAttackNumber(BOLT_CARD, 'shotDiameter_L') / 2;
    const ticks = ticksOf(behaviourAttackNumber(BOLT_CARD, 'shotTravel_s'));
    const step = behaviourAttackNumber(BOLT_CARD, 'shotReach_L') / ticks;
    const size = kitCardNumber('R1', 'Tell', 'radius_L');
    const arrow = cutoffArrow(), disc = lookFor('warning', NEUTRAL_LOOK, '') ?? marksWarning;
    const said: Record<string, unknown>[] = [];
    opts.arrows.forEach((c, i) => {
      const at = { x: v.x + c.dx, y: v.y + c.dy }, gap = { x: v.x + c.dx2, y: v.y + c.dy2 };
      const id = Number.MAX_SAFE_INTEGER - 950 - i;
      q.hazards.push({
        id, ownerId: -1, owner: 'enemies', attack: BOLT_CARD.split(',')[0]!.trim(), class: 'Hit', phase: 'live',
        shape: { kind: 'capsule', x0: at.x - step, y0: at.y, x1: at.x, y1: at.y, r }, liveAt: now, endAt: now + ticks, once: true, raw: 0,
        prev: { x: at.x - step, y: at.y }, own: { hand: BOLT_HAND, vx: step, vy: 0, group: id, rays: 1, stays: false, free: true, ox: at.x - step, oy: at.y },
      });
      const item = { x: at.x, y: at.y, x2: gap.x, y2: gap.y, size, t: c.t, flags: c.still ? REDUCE_MOTION : 0 };
      const row: Record<string, unknown> = { i, endPx: px(at.x, at.y), gapPx: px(gap.x, gap.y), radiusPx: r2(size), t: c.t, flags: item.flags, laid: null };
      q.strays!.set(id, (sink) => {
        if (opts.disc) disc({ kind: 'warning', id, x: at.x, y: at.y, size, look: NEUTRAL_LOOK, form: 'live', shape: 'circle', t: 0, flags: 0 } as never, sink);
        if (!opts.arrow) return;
        // what the painter is asked for on THIS picture: the sheet's WANTED, to hold against what is counted on the still itself
        const dark = arrowDark(sink), a = arrowAt(item, dark);
        row['laid'] = a === null ? null : { darkPx: r2(dark), footPx: r2(a.from), paleFootPx: r2(a.from + dark), paleTipPx: r2(a.from + dark + a.long), longPx: r2(a.long), headLongPx: r2(a.headLong), headWidePx: r2(a.headWide), shaftPx: r2(a.shaft), alpha: a.alpha, way: a.way };
        arrow(item, sink);
      });
      said.push(row);
    });
    kegged = q; arrowSaid = said;
    register('shot', ANY, ANY, (item, sink) => {
      const f = q.strays!.get(item.id);
      if (!f) { q.shotWas?.(item, sink); return; }
      f(sink);
    });
    return { tick: now, pxPerL: k, radiusL: size, lifeTicks: ticksOf(settingNumber('hart.bramble.life_s')), looks: ARROW_LOOKS, arrows: said };
  },
  /** What `arrowView` asked of the game's painter on the picture last shown (read after `show`): each arrow's wanted places and sizes in px of this window. */
  arrowSeen(): Record<string, unknown>[] { return arrowSaid; },
  /** By whose painters the stills of `kegsHere` and `kegsRide` are laid from the next call on: `draft` (dev/kegs.ts, sheets 1 to 4) or `game` (src/world/effects/kegs.ts, the painters `installEffects()` names). */
  kegsAs(by: 'draft' | 'game'): string { kegsBy = by === 'game' ? 'game' : 'draft'; return kegsBy; },
  /**
   * By whose painter the Pyre Nova's ring is laid from the next call on (dev/pyre.ts, drafts): `band` the fire trail's band in chords, `embers` the Fireball's ring of
   * embers scaled, `rule` no painter named (as the game shows the ring today). `words`: picks of the look to try, over PYRE_WORDS.
   */
  pyreAs(by: 'band' | 'embers' | 'rule' | 'built', words: Partial<PyreWords> = {}): string {
    pyreWords = { ...PYRE_WORDS, ...words };
    pyreBy(by);
    return by;
  },
  /** A sheet's word: the blast's flash of the game's painter by other pieces for the stills of THIS page (kegs.ts, KEG_FLASH); '' sets the game's own again. The game's file is not touched. */
  kegFlashAs(by: string): string { GAME_KEG_FLASH.by = by === 'steel' || by === 'fire' ? by : GAME_FLASH_BY; return GAME_KEG_FLASH.by; },
  /** For a sheet alone: how the game's blast lays its flash under `flashing` reduced from the next still on: `over` (as it stood at 9af3c3ea) or `none`; anything else: the game's own (kegs.ts, KEG_FLASH.reduced). */
  kegReducedAs(how: string): string { GAME_KEG_FLASH.reduced = how === 'over' || how === 'none' ? how : GAME_FLASH_REDUCED; return GAME_KEG_FLASH.reduced; },
  /**
   * HIS BODY WRAPPED FOR A LOOK (see `crankWrap`), from the next picture on. `built`: the game's own line of his body, which lays the game's glint itself;
   * null: the body with the hook off (the game as it was before the wiring, see `crankBare`); `twin`: the measure's twin (the hook off and the handle half a
   * turn on). The page lays no glint of its own in any of them.
   */
  crankGlintAs(way: 'built' | null, twin = false): { look: string; form: string } {
    const st = need().state, e = st.boss ? st.enemies.find((x) => x.id === st.boss!.enemyId) : undefined;
    if (!crankInner) {
      if (!e) throw new Error('No body of a fight stands at this tick');
      const look = String(e.body), form = String(e.form), inner = lookFor('enemy', look, form);
      if (!inner) throw new Error(`No painter of ${look} (${form})`);
      crankInner = inner; crankLook = { look, form };
      register('enemy', look, form, crankWrap);
    }
    crankWay = way; crankTwin = twin === true; crankSaid = null;
    return crankLook ?? { look: '', form: '' };
  },
  /** The game's own painter of his body back: the game itself, by no hand of the page. */
  crankOff(): void {
    if (crankInner && crankLook) register('enemy', crankLook.look, crankLook.form, crankInner);
    crankInner = null; crankLook = null; crankWay = null; crankTwin = false; crankSaid = null;
  },
  /** What the wrap laid in the picture last shown (read after `show`): his item, his pose, the weapon's picture, the knuckle by the game's own word in L and as a point of this window, the rules' window. */
  crankSeen(): { tick: number; pxPerL: number; said: Record<string, unknown> | null; knucklePx: { px: number; py: number } | null; feetPx: { px: number; py: number } | null; rules: ReturnType<typeof crankNow> } {
    const st = need().state, v = st.view, k = Math.max(width / v.w, height / v.h);
    const px = (x: number, y: number): { px: number; py: number } => ({ px: Math.round((width / 2 + (x - v.x) * k) * 100) / 100, py: Math.round((height / 2 + (y - v.y) * k) * 100) / 100 });
    const kn = crankSaid ? (crankSaid['knuckle'] as { x: number; y: number } | null) : null;
    return { tick: st.clock.tick, pxPerL: k, said: crankSaid, knucklePx: kn ? px(kn.x, kn.y) : null, feetPx: crankSaid ? px(Number(crankSaid['x']), Number(crankSaid['y'])) : null, rules: crankNow(st) };
  },
  /** THE TICKS THE RULES' CRANK SPUN OR HAD TICKS LEFT, as the page heard them while it rode (see `watchCrank`), and the fight's card. */
  crankLog(): { tick: number; end: unknown; stoodAt: number; card: string | null; wholeTicks: number; ticks: CrankTick[]; all: CrankTick[] } {
    const st = need().state;
    return { tick: st.clock.tick, end: st.run.end, stoodAt: bossStoodAt, card: st.boss ? st.boss.card : null, wholeTicks: crankWhole(), ticks: crankTicks, all: crankAll };
  },
  /** THE STRIDES the page saw in the Badger's fight so far (see `watchStrides`), the Keg Lob's rings with the ticks of each throw's tell, and what the rules say on this tick: the ticks he has stood, whether a throw's tell is on. */
  stridesLog(): { tick: number; end: unknown; card: string | null; strideTicks: number; still: number | null; told: boolean; halt: number; strides: StrideSeen[]; lobs: { id: number; from: number; liveAt: number }[] } {
    const st = need().state;
    const own = st.boss ? (st.boss.own[HOLD_STILL_KEY] as unknown as HoldStillOwn | undefined) : undefined;
    return { tick: st.clock.tick, end: st.run.end, card: st.boss ? st.boss.card : null, strideTicks: strideTicks(), still: own ? own.still : null, told: lobTold(st.clock.tick), halt: haltFrom, strides: [...stridesSeen], lobs: [...kegsSeen.values()].filter((k) => k.attack === 'lob').map((k) => ({ id: k.id, from: k.from, liveAt: k.liveAt })) };
  },
  /** THE OGRE'S SHUFFLE STEPS the page heard so far (see `watchSteps`): the tick a fight's body first stood, the fight's card, and every step. */
  stepsLog(): { tick: number; end: unknown; stoodAt: number; card: string | null; boss: null | { id: number; x: number; y: number; r: number; state: string }; steps: StepSeen[] } {
    const st = need().state;
    const body = st.boss ? st.enemies.find((e) => e.id === st.boss!.enemyId) : undefined;
    return { tick: st.clock.tick, end: st.run.end, stoodAt: bossStoodAt, card: st.boss ? st.boss.card : null, boss: body ? { id: body.id, x: body.pos.x, y: body.pos.y, r: body.radius, state: String((body as unknown as { act?: { state?: string } }).act?.state ?? '') } : null, steps: [...stepsSeen] };
  },
  /** Every ring and every rolling keg the page saw of the Powder-Badger's bag so far (watchKegs): a sheet's way to its ticks. */
  kegsLog(): { tick: number; rings: KegSeen[]; rolls: RollSeen[]; boss: null | { card: string; id: number; x: number; y: number; state: string; actCard: string } } {
    const st = need().state;
    const body = st.boss ? st.enemies.find((e) => e.id === st.boss!.enemyId) : undefined;
    return { tick: st.clock.tick, rings: [...kegsSeen.values()], rolls: [...rollsSeen.values()], boss: st.boss ? { card: st.boss.card, id: st.boss.enemyId, x: body?.pos.x ?? 0, y: body?.pos.y ?? 0, state: body?.act?.state ?? '', actCard: String(body?.act?.card ?? '') } : null };
  },
  /**
   * THE KEGS OF A REAL FIGHT, for one still (dev/kegs.ts; nothing of the rules' state is written): at this tick, a
   * keg in the air for every Keg Lob ring that has locked and not burst (from where his body stood at the throw,
   * `share` the part of the ring's tell that is spent), a keg lying in every Powder Ring ring until it bursts, a
   * blast for every ring that burst less than a blast's life ago, and the rolling keg where the rules' leading band
   * is. The rings and the lane are the rules' own, drawn by the scene. `kegs` false: the stand-ins without their
   * pictures. null: taken off again.
   */
  kegsRide(opts: null | { kegs?: boolean; alone?: boolean }): Record<string, unknown> {
    if (kegged) { if (kegged.shotWas) register('shot', ANY, ANY, kegged.shotWas); else unregister('shot', ANY, ANY); }
    kegged = null;
    if (!opts) return {};
    const st = need().state;
    const now = st.clock.tick, v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const px = (x: number, y: number): [number, number] => [Math.round((width / 2 + (x - v.x) * k) * 100) / 100, Math.round((height / 2 + (y - v.y) * k) * 100) / 100];
    const q: Kegged = { tick: now, hazards: [], shotWas: lookFor('shot', '', ''), kegs: opts.kegs !== false, alone: opts.alone === true, flights: new Map(), blasts: new Map(), rolls: new Map(), game: new Map() };
    const game = kegsBy === 'game';
    const facts = kegFacts();
    const r = behaviourAttackNumber(BOLT_CARD, 'shotDiameter_L') / 2;
    const ticks = ticksOf(behaviourAttackNumber(BOLT_CARD, 'shotTravel_s'));
    const step = behaviourAttackNumber(BOLT_CARD, 'shotReach_L') / ticks;
    let n = 0;
    const carrier = (x: number, y: number): number => {
      const id = Number.MAX_SAFE_INTEGER - 700 - n++;
      q.hazards.push({
        id, ownerId: -1, owner: 'enemies', attack: BOLT_CARD.split(',')[0]!.trim(), class: 'Hit', phase: 'live',
        shape: { kind: 'capsule', x0: x - step, y0: y, x1: x, y1: y, r }, liveAt: now, endAt: now + ticks, once: true, raw: 0,
        prev: { x: x - step, y }, own: { hand: BOLT_HAND, vx: step, vy: 0, group: id, rays: 1, stays: false, free: true, ox: x - step, oy: y },
      });
      return id;
    };
    const size = kegSize(frameInfo);
    const said: Record<string, unknown>[] = [];
    // PICK of the sheet: one life for every blast of his kegs, counted from the Keg Lob's own strike (the end ring of a Fuse Roll is live one tick in the rules)
    const strikeTicks = Math.max(1, ticksOf(kitCardNumber('Bo1', 'Strike', 'time_s')));
    for (const b of kegsSeen.values()) {
      if (now < b.liveAt) {
        if (b.attack === 'lob') {
          const f: KegFlight = { id: 0, from: { x: b.body.x, y: b.body.y, up: KEG_PAW_RADII * b.body.r }, to: { x: b.x, y: b.y }, ringL: b.r, share: (now - b.from) / Math.max(1, b.liveAt - b.from) };
          f.id = carrier(b.x, b.y);
          // the scene's item: x, y the ring's middle, x2, y2 where his body stood at the lock, size the ring's radius, t the share of the tell spent
          if (game) q.game!.set(f.id, { look: 'keg_lob', item: kegItem({ id: b.id, x: b.x, y: b.y, x2: b.body.x, y2: b.body.y, size: b.r, t: f.share }) }); else q.flights.set(f.id, f);
          const d = game ? gameKegLobAt({ ...f, from: { ...f.from, up: facts.pawUpL } }) : kegAt(f);
          said.push({ what: 'lob', ring: b.id, share: f.share, ringPx: px(b.x, b.y), ringRPx: Math.round(b.r * k * 100) / 100, kegPx: px(d.x, d.y), heightPx: Math.round(d.height * k * 100) / 100, turn: d.rot, scale: d.scale, fromPx: px(b.body.x, b.body.y) });
        } else if (b.attack === 'ring') {
          // a keg dropped on the ground (Card Bo3): it lies in the middle of its ring, its fuse lit
          const rk: KegRoll = { id: 0, at: { x: b.x, y: b.y }, way: 0, rolled: 0 };
          rk.id = carrier(b.x, b.y);
          if (game) q.game!.set(rk.id, { look: 'keg_set', item: kegItem({ id: b.id, x: b.x, y: b.y, size: b.r }) }); else q.rolls.set(rk.id, rk);
          said.push({ what: 'dropped', ring: b.id, share: (now - b.from) / Math.max(1, b.liveAt - b.from), ringPx: px(b.x, b.y), ringRPx: Math.round(b.r * k * 100) / 100, groundPx: px(b.x, b.y) });
        }
      } else if (now - b.liveAt < (game ? gameKegBlastLife(facts.strikeTicks) : strikeTicks * KEG_LOOK.blastLives)) {
        const bl: KegBlast = { id: 0, at: { x: b.x, y: b.y }, ringL: b.r, ago: now - b.liveAt, strikeTicks };
        bl.id = carrier(b.x, b.y);
        const life = game ? gameKegBlastLife(facts.strikeTicks) : strikeTicks * KEG_LOOK.blastLives;
        // the blast's own id is the ring's of the rules
        if (game) q.game!.set(bl.id, { look: 'keg_blast', item: kegItem({ id: b.id, x: b.x, y: b.y, size: b.r, t: bl.ago / life }) }); else q.blasts.set(bl.id, bl);
        said.push({ what: 'blast', ring: b.id, of: b.attack, agoTicks: bl.ago, lifeTicks: life, strikeTicks, ringPx: px(b.x, b.y), ringRPx: Math.round(b.r * k * 100) / 100 });
      }
    }
    for (const ro of rollsSeen.values()) {
      if (now < ro.liveAt || now >= ro.endAt || !(ro.length > 0)) continue;
      // where the rules' leading band is on this tick (bombardier.ts, clocks: `front`)
      const front = ro.length * Math.min(1, (now - ro.liveAt + 1) / Math.max(1, ro.endAt - ro.liveAt));
      const ux = (ro.x1 - ro.x0) / ro.length, uy = (ro.y1 - ro.y0) / ro.length;
      // the keg lies on what hurts: the middle of the hazard's own leading part on this tick (role.ts, bandOn), read of the state; its front where none is live
      const hz = st.hazards.find((h) => h.id === ro.id && h.phase === 'live');
      const sh = hz?.shape as { kind: string; x?: number; y?: number; x0?: number; y0?: number; x1?: number; y1?: number } | undefined;
      const mid = sh && sh.kind === 'capsule' ? { x: (sh.x0! + sh.x1!) / 2, y: (sh.y0! + sh.y1!) / 2 } : sh && sh.kind === 'circle' ? { x: sh.x!, y: sh.y! } : { x: ro.x0 + ux * front, y: ro.y0 + uy * front };
      const along = (mid.x - ro.x0) * ux + (mid.y - ro.y0) * uy;
      const rk: KegRoll = { id: 0, at: mid, way: Math.atan2(uy, ux), rolled: along };
      rk.id = carrier(rk.at.x, rk.at.y);
      if (game) {
        // the scene's item (10:12 AM): x, y the FRONT point of the rules' leading band, angle the lane's heading, flown the L rolled
        const fx = ro.x0 + ux * front, fy = ro.y0 + uy * front;
        q.game!.set(rk.id, { look: 'keg_roll', item: kegItem({ id: ro.id, x: fx, y: fy, angle: rk.way, flown: front }) });
        const d = gameKegRollAt(frameInfo, { id: ro.id, front: { x: fx, y: fy }, way: rk.way, rolled: front, laneWideL: facts.laneWideL });
        said.push({ what: 'roll', lane: ro.id, way: rk.way, rolledL: front, frontL: front, frontPx: px(fx, fy), hurts: sh ? sh.kind : null, hurtsMidPx: px(mid.x, mid.y), lengthL: ro.length, groundPx: d ? px(d.ground.x, d.ground.y) : null, middlePx: d ? px(d.x, d.y) : null, frame: d ? d.name : null, view: d ? d.view : null, turn: d ? d.rot : null, scale: d ? d.scale : null, sizePx: d ? [Math.round(d.wL * k * 100) / 100, Math.round(d.hL * k * 100) / 100] : null, laneWideL: facts.laneWideL, laneWidePx: Math.round(facts.laneWideL * k * 100) / 100, lanePx: [px(ro.x0, ro.y0), px(ro.x1, ro.y1)] });
        continue;
      }
      q.rolls.set(rk.id, rk);
      said.push({ what: 'roll', lane: ro.id, way: rk.way, rolledL: along, frontL: front, hurts: sh ? sh.kind : null, lengthL: ro.length, groundPx: px(rk.at.x, rk.at.y), frame: size ? rollFrame(rk, size.girthL).frame + 1 : null, lanePx: [px(ro.x0, ro.y0), px(ro.x1, ro.y1)] });
    }
    kegged = q;
    const shadow = settingNumber('shot_shadow_alpha');
    if (game) {
      register('shot', ANY, ANY, kegsByGame(q));
      const stand = frameInfo('fx-keg/stand-1');
      return { by: 'game', tick: now, pxPerL: k, kegL: stand ? [stand.wL, stand.hL] : null, kegPx: stand ? [Math.round(stand.wL * k * 100) / 100, Math.round(stand.hL * k * 100) / 100] : null, things: said };
    }
    register('shot', ANY, ANY, (item, sink) => {
      const fl = q.flights.get(item.id), bl = q.blasts.get(item.id), ro = q.rolls.get(item.id);
      if (!fl && !bl && !ro) { q.shotWas?.(item, sink); return; }
      if (!q.kegs) return;
      if (fl) kegFlight(sink, frameInfo, fl, shadow, q.alone);
      if (bl && !q.alone) kegBlast(sink, frameInfo, bl);
      if (ro) kegRoll(sink, frameInfo, ro, shadow, q.alone);
    });
    return { tick: now, pxPerL: k, liftPx: size ? Math.round(size.girthL * KEG2_LOOK.rollLift * k * 100) / 100 : null, kegL: size, kegPx: size ? [Math.round(size.girthL * k * 100) / 100, Math.round(size.lengthL * k * 100) / 100] : null, things: said };
  },
  /** The living big bodies (giant, boss, part) in the window at this tick, nearest the knight first: their act and the share of it spent. */
  bigNow(): { tick: number; big: { id: number; body: string; form: string; state: string; card: string; share: number; px: number; py: number; rPx: number; dL: number }[]; marks: number } {
    const st = need().state;
    const at = st.rider.pos, v = st.view, now = st.clock.tick;
    const k = Math.max(width / v.w, height / v.h);
    const big = [...st.enemies].filter((e) => (e as unknown as { hp: number }).hp > 0 && isBig(e.form)).map((e) => {
      const act = e.act as unknown as { state?: string; card?: string; since?: number; until?: number } | undefined;
      const span = act && act.until !== undefined && act.since !== undefined ? act.until - act.since : 0;
      return { id: e.id, body: String(e.body), form: e.form, state: String(act?.state ?? ''), card: String(act?.card ?? ''), share: span > 0 ? Math.round(((now - act!.since!) / span) * 100) / 100 : 0,
        px: Math.round((width / 2 + (e.pos.x - v.x) * k) * 10) / 10, py: Math.round((height / 2 + (e.pos.y - v.y) * k) * 10) / 10, rPx: Math.round(e.radius * k * 10) / 10, dL: Math.round(Math.hypot(e.pos.x - at.x, e.pos.y - at.y) * 100) / 100 };
    }).filter((b) => b.px >= 0 && b.px < width && b.py >= 0 && b.py < height).sort((a, b) => a.dL - b.dL);
    return { tick: now, big, marks: st.hazards.filter((h) => h.owner === 'enemies' && big.some((b) => b.id === h.ownerId)).length };
  },
  /**
   * For a sheet alone: the bodies named are SHOWN to the scene as slowed, in a copy of the state, under the look named
   * (SlowLook above); an empty list ends it. The state of the rules is not written. Answers the ids.
   */
  slowHere(ids: number[], look: SlowLook = 'built'): number[] {
    slowedShown = ids.length ? { ids: [...ids], look } : null;
    if (!slowWrapped) {
      const before = lookFor(STATUS_KIND, 'slowed', '');
      if (before) {
        slowWrapped = true;
        register(STATUS_KIND, 'slowed', ANY, (item, sink) => {
          const s = slowedShown;
          if (!s || s.look === 'built' || !s.ids.includes(item.id)) { before(item, sink); return; }
          // the game's own painter, its light not laid (the eleventh word of `picture`: laid as light)
          const noLight = Object.create(sink) as WorldSink;
          noLight.picture = (name, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { if (add !== true) sink.picture(name, x, y, sx, sy, rot, tint, alpha, ax, ay, add); };
          // since the ruling of 7:43 AM MT the game's painter lays a big body's ring at its heels (`built`); the looks of
          // the sheet of 7:40 AM are laid as on a regular (the form word rules over the radius): `was`, the build before it
          const regular = { ...item, form: 'regular' } as typeof item;
          if (s.look === 'was') { before(regular, sink); return; }
          before(s.look === 'paint' ? regular : { ...regular, size: item.size * SLOW_HEELS }, s.look === 'heelslit' ? sink : noLight);
        });
      }
    }
    return slowedShown ? slowedShown.ids : [];
  },
  /**
   * For one still: a stand-in hit on the body named (guarded or plain), `share` of the spark's life ago, handed to the
   * scene on a tick more of this state (the state of the rules is not written). Call it ONCE a tick: each call lays one
   * spark more. Answers the body's place in the window and what the wrap will stamp. 0: ends the wrap's stamping.
   */
  sparkHere(id: number, guarded: boolean, share = 0.3): { id: number; form: string; px: number; py: number; rPx: number; lifeTicks: number; ago: number } | null {
    if (!(id > 0)) { sparkOn = null; return null; }
    const st = need().state, v = st.view;
    const e = st.enemies.find((x) => x.id === id);
    if (!e) return null;
    const life = (scene as unknown as { model: { life: { spark: number } } }).model.life.spark;
    const ago = Math.round(life * share);
    sparkOn = { id, x: e.pos.x, y: e.pos.y, form: e.form, r: e.radius, as: 'main' };
    for (const look of ['', GUARD]) {
      if (sparkWrapped) break;
      const before = lookFor('spark', look, '');
      if (!before) continue;
      register('spark', look, ANY, (item, sink) => {
        const s = sparkOn;
        if (!s || Math.hypot(item.x - s.x, item.y - s.y) > s.r / 100) { before(item, sink); return; }
        if (s.as === 'none') return;
        // `scene`: the item as THIS tree's scene made it, untouched (from T47 it stamps the struck body's form and radius itself)
        if (s.as === 'scene') { sparkSeen = { form: item.form, size2: item.size2 }; before(item, sink); return; }
        before(s.as === 'big' ? { ...item, form: s.form, size2: s.r } : { ...item, form: '', size2: 0 }, sink);
      });
    }
    sparkWrapped = true;
    const ev = { type: 'enemyHit', id, tick: st.clock.tick - ago, weapon: st.build.weapons[0]?.item ?? null, amount: 1, crit: false, pos: { x: e.pos.x, y: e.pos.y }, ...(guarded ? { guarded: true } : {}) };
    scene.tick(shownState(), [ev] as unknown as Parameters<typeof scene.tick>[1]);
    const k = Math.max(width / v.w, height / v.h);
    return { id, form: e.form, px: Math.round((width / 2 + (e.pos.x - v.x) * k) * 10) / 10, py: Math.round((height / 2 + (e.pos.y - v.y) * k) * 10) / 10, rPx: Math.round(e.radius * k * 10) / 10, lifeTicks: life, ago };
  },
  /** The stand-in spark of `sparkHere` shown as on a big body (`big`: the item says the body's form and radius), as main 5c604899 shows it (`main`) or not at all (`none`). */
  sparkAs(as: 'none' | 'main' | 'big' | 'scene'): string { if (sparkOn) sparkOn.as = as; return sparkOn ? sparkOn.as : ''; },
  /** What the scene's own item of the stand-in spark said of the struck body in the picture last shown under `sparkAs('scene')`: read after `show`. */
  sparkSeen(): { form: string; size2: number } | null { return sparkSeen; },
  /** The living regular Crossbowmen of the window at this tick, nearest the knight first, with the act each is in, and how many of their shots fly: for finding a still's tick. Reads only. */
  /** A sheet's word: the look of the sight's glint (../shots.ts, GLINT.look) for the pictures of this page until the next call; null: the game's own again. Answers the look in force. */
  glintAs(look: string | null): string {
    (GLINT as { look: string }).look = look === null ? GLINT_LOOK : look;
    return GLINT.look;
  },
  bowmenNow(): { tick: number; men: { id: number; state: string; card: string; dL: number }[]; shots: number } {
    const st = need().state;
    const at = st.rider.pos, v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const inWindow = (e: { pos: { x: number; y: number } }): boolean => Math.abs((e.pos.x - v.x) * k) < width / 2 && Math.abs((e.pos.y - v.y) * k) < height / 2;
    const men = [...st.enemies].filter((e) => (e as unknown as { hp: number }).hp > 0 && e.form === BOWMAN_FORM && String(e.body) === BOWMAN && inWindow(e))
      .map((e) => ({ id: e.id, state: String(e.act?.state ?? ''), card: String((e.act as unknown as { card?: string } | undefined)?.card ?? ''), dL: Math.round(Math.hypot(e.pos.x - at.x, e.pos.y - at.y) * 100) / 100 }))
      .sort((a, b) => a.dL - b.dL);
    return { tick: st.clock.tick, men, shots: st.hazards.filter((h) => h.own['hand'] === BOLT_HAND && h.phase === 'live').length };
  },
  /**
   * THE MUSTER LINE'S ROW (see `Mustered`): `way` the march's way in radians, `gap` the aisle's middle across the march from
   * the knight in L (to the march's left where over nought), `share` of the march run, `show` a trial's look, `today` or
   * `mark`. null: taken off again. Answers what was laid, each place also as a point of this window.
   */
  musterHere(opts: null | { way: number; gap: number; share: number; show: MusterShow }): Record<string, unknown> {
    if (mustered) for (const w of mustered.was) register(w.kind, w.look, w.form, w.painter);
    mustered = null;
    if (!opts) return {};
    const st = need().state;
    const now = st.clock.tick, v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const px = (x: number, y: number): [number, number] => [Math.round((width / 2 + (x - v.x) * k) * 100) / 100, Math.round((height / 2 + (y - v.y) * k) * 100) / 100];
    const R = settingNumber('boss_arena_radius_L'), deep = kitCardNumber('W4', 'Tell', 'deep_L'), gapL = kitCardNumber('W4', 'Tell', 'wide_L');
    const ring = { x: st.rider.pos.x, y: st.rider.pos.y };
    const ux = Math.cos(opts.way), uy = Math.sin(opts.way), lx = -uy, ly = ux;
    const at = (along: number, across: number): { x: number; y: number } => ({ x: ring.x + ux * along + lx * across, y: ring.y + uy * along + ly * across });
    const tellTicks = ticksOf(settingNumber('warlord.muster.tell_s')), marchTicks = Math.max(1, ticksOf((R + R) / settingNumber('speed_run')));
    const gone = Math.round(opts.share * marchTicks);
    const front = -R + (R + R) * opts.share;
    const hazards: unknown[] = [], items: WorldItem[] = [], sides: Record<string, unknown>[] = [];
    [1, -1].forEach((side, n) => {
      // src/sim/boss/warlord.ts, rowReach and rowOf, line for line as they stand since 822b148c (dev/muster-row.ts; its check holds the copy to the rules):
      // the side's BOX from the aisle's edge to the wall, or a point without size where the side has no floor
      const row = musterRow(R, deep, gapL, opts.gap, side, front);
      const { from, along, aisle: edge } = row;
      const boxA = at(along, side * row.near), boxB = at(along, side * row.far);
      // the band's capsule, the picture's (dev/muster-row.ts, musterBandCapsule: the scene builder's working for a box, his mail of Dec 11, 2026, 10:34 AM MT)
      const { r, near, far } = musterBandCapsule(row);
      const a = at(along, side * near), b = at(along, side * far);
      const id = MUSTER_STAND_IN_ID - n;
      const times = { tellAt: now - gone - tellTicks, liveAt: now - gone, endAt: now - gone + marchTicks, once: false, raw: 1, own: {} };
      const who = { ownerId: -1, owner: 'boss', attack: kitCard('W4').name, class: 'Hit', phase: 'live' };
      const shape = row.half > 0 ? shapeBox(boxA.x, boxA.y, boxB.x, boxB.y, row.half) : { kind: 'capsule', x0: boxA.x, y0: boxA.y, x1: boxA.x, y1: boxA.y, r: 0 };
      // the side's printed mark: the floor still to be struck, from the row's back to the far wall, from the aisle's edge to the page's wall
      const mid = at((from + R) / 2, side * (edge + R) / 2);
      const box = R > edge && R > from ? { kind: 'box', x: mid.x, y: mid.y, hx: (ux * (R - from)) / 2, hy: (uy * (R - from)) / 2, w: (R - edge) / 2 } : null;
      if (box) hazards.push({ id, ...who, shape, ...times, mark: { kind: 'stampede', shape: box, from: times.tellAt } });
      if (opts.show === 'today' && row.half > 0) hazards.push({ id: id - 10, ...who, shape, ...times });
      if (r > 0) items.push({ kind: 'burst', look: 'muster.band', form: 'live', id, x: a.x, y: a.y, x2: b.x, y2: b.y, size: r, angle: opts.way, t: opts.share, value: side } as unknown as WorldItem);
      const e0 = at(along, side * edge);
      sides.push({ side, id, r, rPx: Math.round(r * k * 100) / 100, firstPx: px(a.x, a.y), secondPx: px(b.x, b.y), aisleEdgePx: px(e0.x, e0.y), longL: far - near, rowBox: row.half > 0 ? { half: row.half, halfPx: Math.round(row.half * k * 100) / 100, firstPx: px(boxA.x, boxA.y), secondPx: px(boxB.x, boxB.y), widestL: row.widest } : null, markBox: box, markBoxMidPx: box ? px(box.x, box.y) : null });
    });
    const m: Mustered = { tick: now, hazards, items, show: opts.show, was: [] };
    mustered = m;
    // the lines the scene asks for the two marks' items: a draw of the copy, then its own list read
    scene.draw(shownState(), 1);
    const list = (scene as unknown as { model: { out: DrawItem[] } }).model.out;
    const mine = list.filter((it) => it.id === MUSTER_STAND_IN_ID || it.id === MUSTER_STAND_IN_ID - 1);
    const last = mine.length ? mine[mine.length - 1]!.id : -1;
    // `game`: the game's own line of the band as the register answers it for the scene's words (src/world/effects/muster.ts), not a trial
    const band = opts.show === 'today' || opts.show === 'mark' ? null : opts.show === 'game' ? lookFor(MUSTER_BAND_KIND as WorldKind, MUSTER_BAND_LOOK, MUSTER_BAND_FORM)
      : musterBandTrial(opts.show.charAt(0) as MusterLook, opts.show.endsWith('g'));
    const seen = new Set<string>();
    for (const it of mine) {
      const key = `${it.kind}|${it.look}|${it.form}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const kind = it.kind as WorldKind;
      const painter = lookFor(kind, it.look, it.form);
      if (!painter) continue;
      m.was.push({ kind, look: it.look, form: it.form, painter });
      if (band) register(kind, it.look, it.form, (item, sink) => { painter(item, sink); if (item.id === last) for (const b of m.items) band(b, sink); });
    }
    return {
      by: "the dev page: a stand-in row of the Muster Line on open floor (no ring's wall), the rules' own box a side (822b148c) and a printed Stampede box a side; the band is an item of the scene's words as the scene works it from that box (its first middle the half width out from the aisle's edge, its second the box's far end; no wall here, nothing cut), handed to a trial of dev/muster.ts",
      pxPerL: k, way: opts.way, gapL: opts.gap, share: opts.share, show: opts.show, frontL: front, ringL: R, deepL: deep, aisleL: gapL, ringPx: px(ring.x, ring.y), marchTicks, tellTicks,
      // what the register answers the scene for a burst (read here, in the page, where the packs are entered): the death's line answers a look no one names, in the
      // form `live` too, so `lookFor` is never null for a burst; the band's own line is a painter other than that one
      deathAnswersABurstOfNoLook: lookFor('burst' as WorldKind, 'no such look', MUSTER_BAND_FORM) !== null,
      bandsLineIsItsOwn: lookFor(MUSTER_BAND_KIND as WorldKind, MUSTER_BAND_LOOK, MUSTER_BAND_FORM) !== lookFor('burst' as WorldKind, 'no such look', MUSTER_BAND_FORM),
      sides, marksListed: mine.map((it) => ({ kind: it.kind, id: it.id, look: it.look, form: it.form, mark: (it as unknown as { mark?: string }).mark ?? null })), trial: MUSTER_TRIAL,
    };
  },
  /**
   * A SHEET'S FACTS OF THE THROWN MISSILES (shots.ts, THROWN), read by name and typed nowhere: for each body its
   * frame, whether THIS PAGE'S pack holds it and at what size, its disk's radius and how far it flies in one tick
   * of the rules. The thorn's by the Skirmisher's Single Bolt (the Thorn Archer is a Skirmisher); the hex bolt's by
   * the Elder Briar Witch's own card; the spit's disk by the Toad's own card and its step the Single Bolt's (the
   * Toad's card is "the Bolt's band, aim, cooldown and cap": src/sim/enemies/skirmisher.ts l.2 to l.3; A STAND-IN
   * where the rules fly it otherwise). The javelin's, the cinder's, the lantern bolt's and the Cantor's bolt's by the
   * Single Bolt as the thorn's (each a Skirmisher). The knife's are not said here (its own sheet: assets-src/fx-knife).
   */
  thrownFacts(): { by: string; frame: string; held: boolean; frameL: [number, number] | null; rL: number; stepL: number }[] {
    const bolt = { rL: behaviourAttackNumber(BOLT_CARD, 'shotDiameter_L') / 2, stepL: behaviourAttackNumber(BOLT_CARD, 'shotReach_L') / ticksOf(behaviourAttackNumber(BOLT_CARD, 'shotTravel_s')) };
    const of: Record<string, { rL: number; stepL: number }> = {
      [THORN]: bolt,
      [HEXBOLT]: { rL: eliteAttackNumber(HEX_CARD, 'shot_L') / 2, stepL: eliteAttackNumber(HEX_CARD, 'travel_L') / ticksOf(eliteAttackNumber(HEX_CARD, 'travel_s')) },
      [SPIT]: { rL: enemyCardNumber(ACID_CARD, 'Strike', 'wide_L') / 2, stepL: bolt.stepL },
      // the four of fx146: each a regular Skirmisher (game-plan/ENEMIES-behaviours.md l.692 to l.695), so the Single Bolt's disk and step
      [JAVELIN]: bolt, [CINDER]: bolt, [WISPBOLT]: bolt, [CHIME]: bolt,
    };
    return Object.entries(THROWN).filter(([, frame]) => of[frame]).map(([by, frame]) => {
      const f = frameInfo(frame);
      return { by, frame, held: !!f, frameL: f ? [f.wL, f.hL] : null, ...of[frame]! };
    });
  },
  /** What the quarrel's wraps laid in the picture last shown (`quarrelsHere`), each place also as a point of this window: read after `show`. */
  quarrelsSeen(): { pxPerL: number; bodies: unknown[]; shots: unknown[] } {
    const v = need().state.view;
    const k = Math.max(width / v.w, height / v.h);
    const px = (x: number, y: number): [number, number] => [Math.round((width / 2 + (x - v.x) * k) * 100) / 100, Math.round((height / 2 + (y - v.y) * k) * 100) / 100];
    const q = quarrelled;
    if (!q) return { pxPerL: k, bodies: [], shots: [] };
    return {
      pxPerL: k,
      bodies: q.seen.bodies.map((b) => ({ ...b, groundPx: px(b.x, b.y), sightPx: px(b.sight.x, b.sight.y), releasePx: px(b.release.x, b.release.y) })),
      shots: q.seen.shots.map((s) => ({ ...s, groundPx: px(s.x, s.y), drawnPx: px(s.drawn.x, s.drawn.y) })),
    };
  },
  /**
   * THE UNBROKEN CHARGE'S BLOCK, A STRIP'S STAND-IN (the keeper's row O2951): on the tick `tick` of the ride the
   * page hands the scene, beside the rules' own events of that step, the beat `block` of the fusion at the
   * knight's place, as the rules send it when the shield takes a hit. The ITEM is the scene's own
   * (src/scenes/level/kinds.ts, CHARGE_BLOCK) and its PAINTER the game's own line (unbroken.ts, unbrokenBlock):
   * the page names no painter. No ride of the page carries the fusion and takes a hit couched in time; the
   * state of the rules is not written, the knight carries what the ride gave him. Under 0: none.
   */
  blockOn(tick: number): number { blockOnTick = Number.isFinite(tick) ? tick : -1; return blockOnTick; },
  /**
   * THE UNBROKEN CHARGE, A SHEET'S STILLS, NOTHING OF THEM IN THE GAME (the mapper's row O961; dev/unbroken.ts).
   * The scene is shown, in a copy of the list for this tick, the shapes the rules lay for the fusion
   * (src/sim/weapons/unbroken_charge.ts: the lane `lane@`, the wave's circle `wave@`, their wind-ups `tell@`
   * and `waveTell@`), each `share` of its own life gone, with the data's numbers and no growth of the mount's
   * power; the state of the rules is not written. `parts`: `thrust` (the couched lane), `jab`, `wave`,
   * `tells` (both wind-ups), `shield` (a sector of phase `armed` at the knight on his facing: a shape the
   * rules do NOT lay today, the sheet's offer of a seam). `as`: `fusion` the fusion's shapes under the sheet's
   * painter; `parents` the Lance's couched lane and the Bulwark's wave as their own rules lay them (the last
   * rank's numbers; the wave's front where its rule has it at this share), under the game's own painters;
   * `rule` the fusion's shapes with no painter named, as the game shows them today. Answers what was laid.
   */
  chargeHere(parts: string[], share: number, words: Partial<ChargeWords> = {}, as: 'fusion' | 'parents' | 'rule' = 'fusion'): { what: string; weapon: string; phase: string; from: number; until: number; shape: unknown }[] {
    const st = need().state;
    const now = st.clock.tick, at = st.rider.pos, facing = st.rider.facing;
    chargeWords = { ...CHARGE_WORDS, ...words };
    if (as === 'rule') unregister('shape', CHARGE_LOOK, ANY);
    else register('shape', CHARGE_LOOK, ANY, chargePainter(frameInfo, effects, () => chargeWords, settingNumber('rider_body_radius_L'), pulseRadiusL()));
    const last = (name: SettingName): number => settingNumbers(name).at(-1) ?? 0;
    // a life of `ticks` whose share `share` is gone at the end of this tick
    const life = (ticks: number): { from: number; until: number } => { const n = Math.max(1, ticks); const into = Math.min(n - 1, Math.max(0, Math.round(share * n) - 1)); return { from: now - into, until: now - into + n - 1 }; };
    const mine = as === 'parents' ? null : CHARGE_LOOK;
    const laid: { what: string; weapon: string; phase: string; from: number; until: number; shape: unknown }[] = [];
    const lay = (what: string, weapon: string, phase: string, span: { from: number; until: number }, shape: unknown): void => { laid.push({ what, weapon, phase, ...span, shape }); };
    const half = settingNumber('w_lance_lane_width_L') / 2;
    const lane = (length: number): unknown => ({ kind: 'capsule', x0: at.x, y0: at.y, x1: at.x + facing * length, y1: at.y, r: half });
    const hitTicks = (couched: boolean): number => { const t = lanceTimes(couched); return ticksOf(t.to) - ticksOf(t.from); };
    const waveTicks = ticksOf(settingNumber('w_bulwark_hit_s'));
    for (const what of parts) {
      if (what === 'thrust') lay(what, mine ?? 'knight_lance', 'live', life(hitTicks(true)), lane(mine ? settingNumber('f_unbroken_couch_length_L') : last('w_lance_couch_length_L')));
      if (what === 'jab') lay(what, mine ?? 'knight_lance', 'live', life(hitTicks(false)), lane(last('w_lance_jab_length_L')));
      if (what === 'wave') {
        const span = life(waveTicks);
        const whole = mine ? settingNumber('f_unbroken_wave_radius_L') : last('w_bulwark_radius_L');
        // the Bulwark's own rule lists the front as it stands on the tick (iron_bulwark.ts l.74); the fusion's lists the whole circle (unbroken_charge.ts l.113)
        const start = Math.min(proseNumber('w_bulwark_wave_from_L'), whole);
        const r = mine ? whole : start + ((whole - start) * (now - span.from + 1)) / waveTicks;
        lay(what, mine ?? 'iron_bulwark', 'live', span, { kind: 'circle', x: at.x, y: at.y, r });
      }
      if (what === 'tells' && mine) {
        lay('tell', mine, 'tell', life(ticksOf(lanceTimes(true).from)), lane(settingNumber('f_unbroken_couch_length_L')));
        lay('waveTell', mine, 'tell', life(ticksOf(settingNumber('w_bulwark_windup_s'))), { kind: 'circle', x: at.x, y: at.y, r: settingNumber('f_unbroken_wave_radius_L') });
      }
      if (what === 'shield' && mine) lay(what, mine, 'armed', { from: now, until: now }, { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: settingNumber('rider_body_radius_L'), dir: facing === 1 ? 0 : Math.PI, halfAngle: Math.PI / 2 });
    }
    const shapes = laid.map((l, i) => ({ id: Number.MAX_SAFE_INTEGER - 300 - i, slot: 0, weapon: l.weapon, form: 'base', from: l.from, until: l.until, phase: l.phase, shape: l.shape }));
    const all = [...(st.shapes ?? []), ...shapes];
    scene.tick({ ...st, shapes: all } as unknown as State, []);
    stood = shapes.length ? { tick: now, shapes: all } : null;
    return laid;
  },
  /**
   * THE SEAM OF R72, STOOD IN BY THE PAGE (the scene lists no `swing` yet): true wraps the regular Boar
   * Raider's own painter, so that after the body is laid the swing's painter is called with the item the
   * agreed seam will carry: the body's own item, the kind `swing`, `angle` the locked aim of its act (read
   * off the state the scene is shown, Enemy.act.dir) and `t` the share of the strike that is spent at
   * `sink.now`. So the crescent lies right after its body, under the bodies listed later and under the
   * knight, as agreed. False names the body's own painter again. Answers whether a body's painter stood.
   * `look`: another try of the picks (depth, tone as a number, share of alpha), for the sheet's row of tries.
   * `over` true: ANOTHER ORDER than the agreed one, for the sheet alone: the swings are kept until the knight
   * is laid and drawn right after him (the scene lists the knight after every body, src/scenes/level/model.ts
   * l.4), as they would lie were they listed after the knight.
   */
  swings(on: boolean, look?: { deep: number; tint: number; body: number }, over = false): boolean {
    if (bodyAlone) register('enemy', SWING_BODY, SWING_FORM, bodyAlone);
    if (riderAlone) register('rider', ANY, ANY, riderAlone);
    const body = bodyAlone ?? lookFor('enemy', SWING_BODY, SWING_FORM);
    const rider = riderAlone ?? lookFor('rider', '', '');
    bodyAlone = null; riderAlone = null;
    if (!on) return true;
    // a scene that lists the kind `swing` itself (SCENE 29 rev 9) has the installed painter: the page lays none of its own
    if ((ITEM_KINDS as readonly string[]).includes(SWING_KIND)) return false;
    if (!body || (over && !rider)) return false;
    bodyAlone = body;
    const swing = hookSwingPainter(frameInfo, look);
    const kept: WorldItem[] = [];
    register('enemy', SWING_BODY, SWING_FORM, (item, sink) => {
      body(item, sink);
      if (item.state !== STRIKE || item.deadAt !== undefined) return;
      const dir = shownState().enemies.find((e) => e.id === item.id)?.act?.dir;
      if (!dir) return;
      const since = item.stateSince ?? 0, until = item.until ?? since;
      const it = { ...item, kind: SWING_KIND as WorldKind, angle: Math.atan2(dir.y, dir.x), t: until > since ? ((sink.now ?? since) - since) / (until - since) : 0 };
      if (over) kept.push(it); else swing(it, sink);
    });
    if (over && rider) {
      riderAlone = rider;
      register('rider', ANY, ANY, (item, sink) => { rider(item, sink); for (const it of kept) swing(it, sink); kept.length = 0; });
    }
    return true;
  },
  /**
   * For the sheet of R72: on main the scene still paints the hit shape of a regular's Hook as a danger mark
   * (a filled cone), which the scene's next rev and the enemies' take out ("a hazard of mark kind none is
   * listed as nothing at all", the lead's order of Dec 3, 2026, 12:18 PM MT). True shows the scene a copy of
   * the state without those hit shapes, so that the still shows the floor as it will be; the rules' state is
   * not written. Said in the still's facts.
   */
  bareHooks(on: boolean): boolean { bare = on; return bare; },
  /**
   * For a sheet alone: the scene's ring of one look is painted by the painter of another (`ringAs('level',
   * 'revive')`: no ride of the page revives the knight, so a level earned stands in for the place and the
   * moment of a revive). The same look twice names its own painter again. Said in the still's facts.
   */
  ringAs(look: RingLook, as: RingLook): boolean { ringsAs.set(look, as); reRing(); return true; },
  /**
   * For a sheet alone, A STAND-IN RIDE: no ride of the page reaches a revive, so from here on the scene is
   * handed, in a copy of the rules' report, a `revived` event in the place of each `levelEarned`, and lists
   * what it lists at a revive (from SCENE 29 rev 9: the floor's item under the bodies and the item over the
   * knight). The rules' state and their report are not written; the level's own light is not laid.
   */
  reviveAtLevel(on: boolean): boolean { reviveAtLevel = on; return reviveAtLevel; },
  /**
   * For a sheet alone: every ring is painted as under Reduce Motion (rings.ts, REDUCE_MOTION: the bit of
   * WorldFlags.reduceMotion). The page lays it on a copy of each ring's item, as the scene does itself while
   * the option is on (model.ts, STILLED; sceneMotion below turns the scene's own option). Nothing of the state changes.
   */
  /**
   * For a sheet alone: the rings of the looks named are painted by nothing (an empty list: all painted again).
   * A still with and a still without, at one tick of one ride, differ by that ring's paint alone: what it
   * painted and where is read from the drawn pictures. Answers the looks left out.
   */
  muteRings(looks: RingLook[]): string[] { ringsMuted.clear(); for (const l of looks) ringsMuted.add(l); installEffects(); reRing(); return [...ringsMuted]; },
  /** The weapons' shapes of these looks painted by nothing (a control of a measure: the still with them set beside the still without). */
  /** `all`: every look a line of the game paints for a weapon or a mutation (the list is the lines' own, none typed here). */
  unlightShapes(looks: string[]): string[] {
    shapesUnlit.clear();
    const every = looks.includes('all') ? [...weaponLines(frameInfo), ...mutationLines(frameInfo)].map((l) => l.look) : looks;
    for (const l of every) shapesUnlit.add(l);
    installEffects(); reRing(); return [...shapesUnlit];
  },
  /** A trial alone (dimmed above): the looks whose added light is laid at `share` of itself (0 to 1) with the paint under it raised by `raise` (0 to 1) of what the light gave up. `all` as in unlightShapes; an empty list: all as the game lays them. */
  dimShapes(looks: string[], share: number, raise: number): { looks: string[]; share: number; raise: number } {
    if (!(share >= 0 && share <= 1) || !(raise >= 0 && raise <= 1)) throw new Error('effects dev: dimShapes wants a share and a raise of 0 to 1');
    shapesDim.clear();
    const every = looks.includes('all') ? [...weaponLines(frameInfo), ...mutationLines(frameInfo)].map((l) => l.look) : looks;
    for (const l of every) shapesDim.add(l);
    dimWay.share = share; dimWay.raise = raise;
    installEffects(); reRing(); return { looks: [...shapesDim], share, raise };
  },
  /** The kinds to calm and how, as `kind:how` (calmListed above; how: reduced, off, mute, noflash, white@<share>). Said once, before the stretch is drawn: a run is of one saying. */
  calmKinds(list: string[]): string[] {
    for (const word of list) {
      const [kind, how] = word.split(':');
      if (!kind || !how || (!CALM_HOWS.includes(how) && whiteShareOf(how) === null)) throw new Error(`effects dev: calmKinds wants kind:how, how one of ${CALM_HOWS.join(', ')} or white@<share>; got ${word}`);
      kindsCalm.set(kind, how);
    }
    return [...kindsCalm].map(([k, h]) => `${k}:${h}`);
  },
  /**
   * FOR A SHEET OF A HIT FOE IN ITS STATES (./hits.ts; the lead's fx187 of Dec 13, 2026, 11:03 AM MT, (4)(d)): from now the foes are laid by the state named
   * (`game`: as the game lays them; `none`: as if not just hit; `share`: the white of the hit at `share` of itself), asked at each call of their painters, so
   * one step is cut in every state. The game's own painters of the foes listed for the picture LAST DRAWN are wrapped where they are not yet: call it after a
   * `show` of the step, then draw. Not in a run that calms the foes (calmKinds): the two would wrap one painter twice. The state, the scene's list and the
   * player's setting are not touched; no painter's file is.
   */
  hitsShownAs(state: string, share = 1): HitsWord {
    if (kindsCalm.has('enemy')) throw new Error('effects dev: hitsShownAs wants a run that calms no enemy (calmKinds)');
    if (!(HIT_STATES as readonly string[]).includes(state) || !(share > 0 && share <= 1)) throw new Error(`effects dev: hitsShownAs wants a state of ${HIT_STATES.join(', ')} and a share over 0 and up to 1; got ${state}, ${share}`);
    hitsWord = { state: state as HitState, share, ...(hitsStand ? { stand: hitsStand } : {}) };
    for (const it of (scene as unknown as { model: { out: WorldItem[] } }).model.out) {
      if (it.kind !== 'enemy') continue;
      const game = lookFor(it.kind, it.look, it.form);
      if (!game || hitsGameOf.has(game)) continue;
      const laid = sayingAs(game, hitsAs(game, () => hitsWord));
      hitsGameOf.set(laid, game);
      register(it.kind, it.look, it.form, laid);
    }
    return hitsWord;
  },
  /**
   * A STAND-IN BODY FOR ONE PANEL OF THAT SHEET, NOT THE RULES (the lead's fx188 of Dec 13, 2026, 11:17 AM MT: "If no stored ride brings a captain to a hit, do
   * not ride a new one for it: lay him by your tool word, say so on the sheet in plain words, and name the panel as laid by a tool"): from the next
   * `hitsShownAs` on, the foe of the id `id` is laid by the game's own painter of the body `look` as `form`, handed a copy of the foe's item with that look and
   * form, the size `sizeL` (the caller's, read from a ride that holds that body) and the hit's bit on. The rules' state and the scene's list are not touched:
   * no such body stands there, its bar and its mark are the foe's own. `id` 0: no stand-in.
   */
  hitStandAt(id: number, look: string, form: string, sizeL: number): { id: number; look: string; form: string; sizeL: number } | null {
    if (!(id > 0)) { hitsStand = undefined; return null; }
    const listed = lookFor('enemy', look, form);
    if (!listed) throw new Error(`effects dev: hitStandAt: the register holds no painter of ${look} as ${form}`);
    if (!(sizeL > 0)) throw new Error('effects dev: hitStandAt wants a size over 0');
    hitsStand = { id, paint: hitsGameOf.get(listed) ?? listed, shown: (item) => ({ ...item, look, form, size: sizeL, flags: item.flags | FLAG.flash }) };
    return { id, look, form, sizeL };
  },
  /**
   * The foes of the picture LAST DRAWN, for that sheet's search (./hits.ts, foesOf: the scene's own list, read): each with where it stands in that picture by
   * the scene's own camera and shake (pointsDrawn), its radius in px, the hit's bit, and how many other foes stand within `nearL` L of it. Read only.
   */
  foesDrawn(nearL: number): { tick: number; pxPerL: number; foes: (FoeDrawn & { px: number; py: number; rPx: number })[] } {
    const model = (scene as unknown as { model: { out: WorldItem[]; camera: { w: number; h: number } } }).model;
    const k = Math.max(width / model.camera.w, height / model.camera.h);
    const foes = foesOf(model.out, nearL);
    const at = effectsDev.pointsDrawn(foes.map((f) => ({ x: f.x, y: f.y })));
    return { tick: need().state.clock.tick, pxPerL: k, foes: foes.map((f, i) => ({ ...f, px: at[i]!.px, py: at[i]!.py, rPx: f.size * k })) };
  },
  /** Of the picture LAST DRAWN, the lone foe at a hit to cut next (./hits.ts, nextLone), with its place in the picture, or null. Read only. */
  loneHitDrawn(nearL: number, want: Record<string, number>, taken: Record<string, string[]>): (FoeDrawn & { px: number; py: number; rPx: number }) | null {
    const seen = effectsDev.foesDrawn(nearL);
    const lone = nextLone(seen.foes, want, taken);
    return lone === null ? null : seen.foes.find((f) => f.id === lone.id) ?? null;
  },
  muteShapes(looks: string[]): string[] { shapesMuted.clear(); for (const l of looks) shapesMuted.add(l); installEffects(); reRing(); return [...shapesMuted]; },
  /** The Rune Stone painted as with no word of its last corner (a control of a measure; `stonesCornerOff` above). */
  stonesNoCorner(on: boolean): boolean { stonesCornerOff = on; installEffects(); reRing(); return stonesCornerOff; },
  /** Every Rune Stone the rules list on tick `at` painted from the next tick on as let go on it and kept `kept` ticks, with the bit of Reduce motion where `still` (a stand-in for the scene's keep; `stonesEnd` above). `kept` 0: off. */
  stonesEndAt(at: number, kept: number, still: boolean): { at: number; kept: number; still: boolean } | null { stonesEnd = kept > 0 ? { at, kept, still } : null; stonesHeld.clear(); stonesSeen = -1; installEffects(); reRing(); return stonesEnd; },
  reduceRings(on: boolean): boolean { ringsReduced = on; if (on) reRing(); else { installEffects(); reRing(); } return ringsReduced; },
  /**
   * For a sheet alone: the Smite's rays where the scene lists a plain spark. 'event': the sparks of
   * the hits whose event said smite and that no guard halved (what the scene lists itself with the look
   * `smite`, so this mode changes no picture of a scene that does; kept for a tree whose scene does not); 'big': the sparks of the hits no guard halved on an elite, a giant, a boss or a part,
   * the bodies a Smite acts on (not the rules: for a ride whose knight holds no weapon of the Smite's rank);
   * 'all': every plain spark (not the rules: to see many at once); 'off': the scene as it is.
   */
  /**
   * For a sheet alone: the Smite's spark painted as under Reduce Motion (the bit of WorldFlags.reduceMotion on a
   * copy of its item, as the scene lays it on every spark while the option is on: model.ts, STILLED). A painter
   * that does not read the bit lays the same picture. Nothing of the state changes.
   */
  stillRays(on: boolean): boolean { raysStill = on; if (!on) installEffects(); reRing(); return raysStill; },
  /**
   * For a sheet alone: the spark of the look smite painted by nothing (the control of a measure: the still with the
   * cross against the still without it tells what the cross painted and where). Nothing of the state changes.
   */
  noRays(on: boolean): boolean { raysNone = on; if (!on) installEffects(); reRing(); return raysNone; },
  /**
   * For a sheet alone: the scene's own side of the player's Reduce Motion and the word of his `flashing`, as
   * the app hands them (src/scenes/level/view.ts, setReduceMotion, setFlashing; null: the setting's start).
   */
  sceneMotion(reduce: boolean, flashing: string | null): { reduce: boolean; flashing: string | null } { scene.setReduceMotion(reduce); if (!scene.setFlashing) throw new Error('This scene takes no word of flashing'); scene.setFlashing(flashing); return { reduce, flashing }; },
  /**
   * For a measure alone (the lead's scene238 (3) of Dec 13, 2026, 4:06 AM MT): the player's Screen shake handed to the scene as the setting writes it
   * (src/scenes/level/view.ts, setScreenShake: a percent of the setting's range; 0: the whole shake out; null: the setting's start). The scene throws on a
   * percent outside its range. Nothing of the state changes.
   */
  sceneShake(pct: number | null): number | null { if (!scene.setScreenShake) throw new Error('This scene takes no Screen shake'); scene.setScreenShake(pct); return pct; },
  /**
   * For a measure alone: the shake of the last picture as the scene says it (src/scenes/level/view.ts, shake): its most move in L, and what it moved
   * and rolled the picture by. Read only.
   */
  shakeNow(): { x: number; y: number; roll: number; amplitudeL: number } { return (scene as LevelView).shake(); },
  /**
   * For a sheet alone: the word of the player's `danger_mark_palette` handed to the scene as the app would hand it
   * (src/scenes/level/view.ts, setMarkPalette; null: the setting's start). Nothing of the state changes.
   */
  markPalette(word: string | null): string | null { (scene as LevelView).setMarkPalette(word); return word; },
  smites(mode: 'off' | 'event' | 'big' | 'all'): string { smiteMode = mode; if (mode === 'off') installEffects(); reRing(); return smiteMode; },
  /**
   * MEASURED off the rules' state at this tick: the living bodies whose own act is in `strike`, all of them
   * and those of form regular that play the Hook, and of these the ones in the window, each with its id, the
   * ticks of its strike, its place as a point of this window and how far it stands from the knight in L.
   */
  strikes(): { tick: number; striking: number; hooks: number; telling: number; inWindow: { id: number; body: string; since: number; until: number; x: number; y: number; awayL: number; aimDeg: number }[] } {
    const st = need().state, v = st.view, at = st.rider.pos;
    const k = Math.max(width / v.w, height / v.h);
    const live = st.enemies.filter((e) => (e as unknown as { hp: number }).hp > 0 && e.act);
    const hooks = live.filter((e) => e.act!.state === STRIKE && e.form === SWING_FORM && e.act!.card === HOOK_CARD);
    const inWindow = hooks.filter((e) => Math.abs((e.pos.x - v.x) * k) < width / 2 && Math.abs((e.pos.y - v.y) * k) < height / 2)
      .map((e) => ({ id: e.id, body: String(e.body), since: e.act!.since, until: e.act!.until, x: Math.round(width / 2 + (e.pos.x - v.x) * k), y: Math.round(height / 2 + (e.pos.y - v.y) * k), awayL: Math.hypot(e.pos.x - at.x, e.pos.y - at.y), aimDeg: (Math.atan2(e.act!.dir.y, e.act!.dir.x) * 180) / Math.PI }));
    return { tick: st.clock.tick, striking: live.filter((e) => e.act!.state === STRIKE).length, hooks: hooks.length, telling: live.filter((e) => e.act!.state === 'tell' && e.form === SWING_FORM && e.act!.card === HOOK_CARD).length, inWindow };
  },
  /**
   * MEASURED over a ride: every tick from the one the run stands at to `to` is ridden and `strikes()` read.
   * Answers the most regular Hooks in their strike at one tick and the most in tell or strike at one tick
   * (each with its tick), how many strikes began, and those that began in the window within `nearL` of the
   * knight (the tick the strike began, its last tick, the body, how far, the aim).
   */
  strikeScan(to: number, nearL = 1): { end: string; from: number; to: number; most: number; mostAt: number; mostBusy: number; mostBusyAt: number; began: number; near: { tick: number; until: number; id: number; awayL: number; aimDeg: number; x: number; y: number }[] } {
    const from = need().state.clock.tick;
    let most = 0, mostAt = 0, mostBusy = 0, mostBusyAt = 0, began = 0, end = 'reached';
    const known = new Set<string>();
    const near: { tick: number; until: number; id: number; awayL: number; aimDeg: number; x: number; y: number }[] = [];
    for (let t = from + 1; t <= to; t++) {
      end = this.rideToTick(t).end;
      if (end !== 'reached') break;
      const s = this.strikes();
      if (s.hooks > most) { most = s.hooks; mostAt = s.tick; }
      if (s.hooks + s.telling > mostBusy) { mostBusy = s.hooks + s.telling; mostBusyAt = s.tick; }
      const st = need().state;
      for (const e of st.enemies) {
        if (!e.act || e.act.state !== STRIKE || e.form !== SWING_FORM || e.act.card !== HOOK_CARD) continue;
        const key = `${e.id}:${e.act.since}`;
        if (known.has(key)) continue;
        known.add(key); began += 1;
        const w = s.inWindow.find((x) => x.id === e.id);
        if (w && w.awayL <= nearL) near.push({ tick: s.tick, until: w.until, id: w.id, awayL: w.awayL, aimDeg: w.aimDeg, x: w.x, y: w.y });
      }
    }
    return { end, from, to: need().state.clock.tick, most, mostAt, mostBusy, mostBusyAt, began, near };
  },
  /**
   * For a still of a crowd that strikes at once, which the rules never lay (the plan caps the Hooks in
   * progress, game-plan/ENEMIES-behaviours.md l.80): the `n` living regular Boar Raiders of the window
   * nearest the knight are SHOWN to the scene as in the strike of a Hook aimed at him, `share` of the strike
   * spent, in a copy of the state; the state of the rules is not written. `show` then draws that copy; 0
   * ends it. Answers the ids.
   */
  strikeHere(n: number, share = 0.5): number[] {
    if (!(n > 0)) { striking = null; return []; }
    const st = need().state, v = st.view, at = st.rider.pos;
    const k = Math.max(width / v.w, height / v.h);
    const inWindow = (e: { pos: { x: number; y: number } }): boolean => Math.abs((e.pos.x - v.x) * k) < width / 2 && Math.abs((e.pos.y - v.y) * k) < height / 2;
    const ids = [...st.enemies].filter((e) => (e as unknown as { hp: number }).hp > 0 && e.form === SWING_FORM && String(e.body) === SWING_BODY && inWindow(e))
      .sort((a, b) => Math.hypot(a.pos.x - at.x, a.pos.y - at.y) - Math.hypot(b.pos.x - at.x, b.pos.y - at.y)).slice(0, n).map((e) => e.id);
    striking = { ids, share, ticks: ticksOf(enemyAttackNumber(HOOK_CARD, 'strike_s')) };
    return ids;
  },
  /**
   * For a still of the mark of a stunned body where no ride of the page freezes one: the `n` living bodies
   * in the window nearest the knight are SHOWN to the scene as held for this tick, in a copy of the state
   * (the rules' `stunUntil` set past now in the copy alone, as a Freeze writes it, src/sim/weapons/frame.ts
   * l.964); the state of the rules is not written. `show` then draws that copy; 0 ends it. Answers the ids.
   */
  stunHere(n: number): number[] {
    const st = need().state, v = st.view, at = st.rider.pos;
    const k = Math.max(width / v.w, height / v.h);
    const inWindow = (e: { pos: { x: number; y: number } }): boolean => Math.abs((e.pos.x - v.x) * k) < width / 2 && Math.abs((e.pos.y - v.y) * k) < height / 2;
    held = [...st.enemies].filter((e) => (e as unknown as { hp: number }).hp > 0 && inWindow(e))
      .sort((a, b) => Math.hypot(a.pos.x - at.x, a.pos.y - at.y) - Math.hypot(b.pos.x - at.x, b.pos.y - at.y)).slice(0, n).map((e) => e.id);
    return held;
  },
  /** From this tick the page's rider weaves across his own way (`inputs`); -1: never. Said before the run is ridden. */
  weave(fromTick: number): number { weaveFrom = fromTick; return weaveFrom; },
  /** From this tick the page's rider rides straight legs, each turned `deg` degrees from the leg before, a new leg every `legStamps` stamps of the fire line's trail (`inputs`); -1: never. Said before the run is ridden. */
  veer(fromTick: number, deg: number, legStamps: number): number { veerFrom = fromTick; veerDeg = deg; veerLegStamps = Math.max(1, Math.floor(legStamps)); return veerFrom; },
  /** From this tick the page's rider stands still (`inputs`); -1: never. Said before the run is ridden. */
  halt(fromTick: number): number { haltFrom = fromTick; return haltFrom; },
  /** From this tick the page's rider rides at the bodies nearest him (`inputs`); -1: never. Said before the run is ridden. */
  meet(fromTick: number): number { meetFrom = fromTick; return meetFrom; },
  /**
   * THE CONTROL of the trail's cap, for a still alone: true names for the fire line's shapes the same painter
   * with every stamp laid whole, as if alone (mutations.ts, `trailFire`, `asOne` false: what the game never
   * asks); false names the game's own lines again.
   */
  trailWhole(on: boolean): void {
    if (!on) { installEffects(); reRing(); return; }
    const whole = trailFire(frameInfo, effects, settingNumber('weapon_ground_alpha_max'), trailStampTicks(), trailBandL(), false);
    register('shape', MUTATION_FIRE, ANY, (item, sink) => { if (item.shape === 'capsule') whole(item, sink); });
  },
  /**
   * MEASURED for a still: the stamps of the fire line's trail in the picture last shown (the model's own
   * list, read only), laid once as the game lays them and once whole (the control) into a sink that only
   * keeps what is laid, and the opacity drawn read on a grid of `per` places a width of the band: at a place,
   * every length whose picture holds it, each at its fullest, the paints over each other and the lights
   * added (the reading of tests/world/effects/mutations.test.ts). Answers the stamps, the lengths laid, the
   * cap of the data, the most drawn the game's way and the control's way, the places of the grid where the
   * control is over the cap (the places stamps share), and the most the game draws at those.
   */
  trailRead(per = 16): { stamps: number; lengths: number; cap: number; most: number; wholeMost: number; sharedPlaces: number; mostAtShared: number; places: number } {
    const cap = settingNumber('weapon_ground_alpha_max');
    const listed = (scene as unknown as { model: { out: WorldItem[] } }).model.out.filter((it) => it.kind === 'shape' && it.look === MUTATION_FIRE && it.shape === 'capsule' && it.endAt === undefined);
    type Laid = { x: number; y: number; sx: number; sy: number; rot: number; alpha: number; add: boolean; ax: number; ay: number };
    const lay = (asOne: boolean): Laid[] => {
      const laid: Laid[] = [];
      const sink = { now: need().state.clock.tick, add: () => undefined, picture: (_f: string, x: number, y: number, sx: number, sy: number, rot: number, _t: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { laid.push({ x, y, sx, sy, rot, alpha, add: add === true, ax: ax ?? 0.5, ay: ay ?? 0.5 }); } } as unknown as WorldSink;
      const paint = trailFire(frameInfo, effects, cap, trailStampTicks(), trailBandL(), asOne);
      for (const it of listed) paint(it, sink);
      return laid;
    };
    const at = (laid: Laid[], px: number, py: number): number => {
      let clear = 1, light = 0;
      for (const p of laid) {
        const c = Math.cos(p.rot), sn = Math.sin(p.rot);
        const u = (px - p.x) * c + (py - p.y) * sn, v = -(px - p.x) * sn + (py - p.y) * c;
        const len = Math.abs(p.sx), u0 = p.sx > 0 ? -p.ax * len : -(1 - p.ax) * len;
        if (!(u > u0 && u < u0 + len && v > -p.ay * p.sy && v < (1 - p.ay) * p.sy)) continue;
        if (p.add) light += p.alpha; else clear *= 1 - p.alpha;
      }
      return 1 - clear + light;
    };
    const game = lay(true), whole = lay(false);
    const out = { stamps: listed.length, lengths: game.length / 2, cap, most: 0, wholeMost: 0, sharedPlaces: 0, mostAtShared: 0, places: 0 };
    if (!whole.length) return out;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of whole) { const r = Math.abs(p.sx) + p.sy; x0 = Math.min(x0, p.x - r); x1 = Math.max(x1, p.x + r); y0 = Math.min(y0, p.y - r); y1 = Math.max(y1, p.y + r); }
    const step = (2 * (listed[0]?.size ?? 0)) / per;
    if (!(step > 0)) return out;
    for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) {
      const g = at(game, x + step / 3, y + step / 7), w = at(whole, x + step / 3, y + step / 7);
      if (w > 0) out.places++;
      out.most = Math.max(out.most, g);
      out.wholeMost = Math.max(out.wholeMost, w);
      if (w > cap + 1e-9) { out.sharedPlaces++; out.mostAtShared = Math.max(out.mostAtShared, g); }
    }
    return out;
  },
  /**
   * MEASURED for the ground's cap (game-plan/BALANCE-weapons.md l.1211; the lead's Q2 of Dec 3, 2026, 9:51 AM
   * MT): what the painters of this folder lay for the ground effects of the picture last shown, kind by
   * kind, into a sink that only keeps what is laid: the Censer's smoke, the fire line's trail, and the
   * Fireball's blast (the plan's "Fireball scorch": the rules lay no scorch, the blast's dying ring of flame
   * is the nearest thing a painter of this folder draws). The model's own list, read only, in its order;
   * places in L. The opacity is read from these and the pack's own pictures by assets-src/fx-trail/ground_read.py.
   */
  groundLaid(): { tick: number; rider: { x: number; y: number }; listed: Record<string, number>; laid: { kind: string; frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; add: boolean; ax: number; ay: number }[] } {
    const st = need().state;
    const kinds: Record<string, string> = { censer: 'smoke', [MUTATION_FIRE]: 'trail', fireball: 'blast' };
    const lines = new Map([...weaponLines(frameInfo), ...mutationLines(frameInfo)].map((l) => [l.look, l.painter]));
    const out = { tick: st.clock.tick, rider: { x: st.rider.pos.x, y: st.rider.pos.y }, listed: {} as Record<string, number>, laid: [] as { kind: string; frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; add: boolean; ax: number; ay: number }[] };
    let kind = '';
    const sink = { now: st.clock.tick, add: () => undefined, picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _t: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { out.laid.push({ kind, frame, x, y, sx, sy, rot, alpha, add: add === true, ax: ax ?? 0.5, ay: ay ?? 0.5 }); } } as unknown as WorldSink;
    for (const it of (scene as unknown as { model: { out: WorldItem[] } }).model.out) {
      if (it.kind !== 'shape' || !(it.look in kinds)) continue;
      kind = kinds[it.look]!;
      // a blast in its tell is the ball in the air, no thing of the ground
      if (kind === 'blast' && it.state === 'tell' && it.endAt === undefined) continue;
      out.listed[kind] = (out.listed[kind] ?? 0) + 1;
      lines.get(it.look)?.(it, sink);
    }
    return out;
  },
  /** The things of one kind in the picture last shown that lie in this window, counted by look (the model's own list, read only): where a still of a mark is to be taken. */
  /** The things of a kind the scene lists in this picture and that lie in the window, each with its look, its place as a point of this window, its share `t` and the knight's place: for a sheet's cut. */
  placesOf(kind: string): { look: string; px: number; py: number; t: number }[] {
    const v = need().state.view;
    const k = Math.max(width / v.w, height / v.h);
    const out: { look: string; px: number; py: number; t: number }[] = [];
    for (const it of (scene as unknown as { model: { out: WorldItem[] } }).model.out) {
      if (it.kind !== kind) continue;
      const px = Math.round(width / 2 + (it.x - v.x) * k), py = Math.round(height / 2 + (it.y - v.y) * k);
      if (px >= 0 && px < width && py >= 0 && py < height) out.push({ look: it.look, px, py, t: it.t });
    }
    return out;
  },
  /**
   * The weapon shapes the scene listed for the last picture, each with its look, its size in L as the painter
   * is handed it and its place in the window's pixels, unrounded, BY THE CAMERA OF THAT PICTURE (the model's
   * own `camera`: between two ticks it lies between the view before and the view now, so the state's view of
   * this tick alone would place a thing a tick of the camera's ride off); and the knight's place the same way.
   * The camera's shake of that picture is in the place (the build team's: read, not written). A circle's place
   * is the rules' own of the tick; the knight's picture is laid between his last place and this one, so the
   * two may lie up to a tick's ride apart. Read only.
   */
  shapesListed(): { look: string; shape: string; sizeL: number; px: number; py: number; p2x: number; p2y: number; muzzlePx?: number; muzzlePy?: number; endAt?: number; keptUntil?: number; stepL?: number; wayRad?: number; sinceTurnL?: number; heldPx?: number; heldPy?: number; heldEndAt?: number; heldKeptUntil?: number }[] {
    const model = (scene as unknown as { model: { out: WorldItem[]; camera: { x: number; y: number; w: number; h: number } } }).model;
    const cam = model.camera;
    const k = Math.max(width / cam.w, height / cam.h);
    // the shake of that picture as the scene's view lays it (src/scenes/level/view.ts: the world is pivoted at the camera's place plus the shake and rolled about it)
    const shake = (scene as LevelView).shake();
    const cos = Math.cos(shake.roll), sin = Math.sin(shake.roll);
    const place = (it: WorldItem): { px: number; py: number } => {
      const dx = (it.x - cam.x - shake.x) * k, dy = (it.y - cam.y - shake.y) * k;
      return { px: width / 2 + dx * cos - dy * sin, py: height / 2 + dx * sin + dy * cos };
    };
    // the second place of the item too (a sector's muzzle where the scene names one, a capsule's far end), and what a kept shape says of its kept time (R94): a sheet's script counts the life as the painter does
    const second = (it: WorldItem): { p2x: number; p2y: number } => { const q = place({ ...it, x: it.x2, y: it.y2 } as WorldItem); return { p2x: q.px, p2y: q.py }; };
    // where the scene says the muzzle is DRAWN (src/contracts/world.ts, WorldItem.muzzle; row O3849), on the item that carries it: its place in this picture by the same camera
    // and shake, for a sheet's script that sets the drawn paint of the breath's fall beside it (row O3839). An item without the word says neither key.
    const muzzled = (it: WorldItem): { muzzlePx?: number; muzzlePy?: number } => { if (!it.muzzle) return {}; const q = place({ ...it, x: it.muzzle.x, y: it.muzzle.y } as WorldItem); return { muzzlePx: q.px, muzzlePy: q.py }; };
    // a flown circle's words as the scene hands them to its painter (src/contracts/world.ts at `shape`): the length of its last step, its way, and how far it
    // has flown since its way last turned (`arc`, T55; 0: not told or nought), so that a sheet's script can set what was drawn beside what the rules said
    const flown = (it: WorldItem): { stepL?: number; wayRad?: number; sinceTurnL?: number } => (it.kind === 'shape' && it.shape === 'circle' && it.size2 > 0 ? { stepL: it.size2, wayRad: it.angle, sinceTurnL: it.arc } : {});
    // a Rune Stone the page paints as let go (`stonesEndAt`): where the page laid its stand-in, by the same camera, beside the place of the stone the scene lists in its stead; a sheet's
    // script sets this beside what it reads on the DRAWN picture and never takes it for it
    const held = (it: WorldItem): { heldPx?: number; heldPy?: number; heldEndAt?: number; heldKeptUntil?: number } => {
      const h = stonesEnd && it.kind === 'shape' && it.look === STONE_LOOK ? stonesHeld.get(it.id) : undefined;
      if (!stonesEnd || !h || h.tick !== stonesEnd.at || stonesSeen <= stonesEnd.at) return {};
      const q = place(h.item);
      return { heldPx: q.px, heldPy: q.py, heldEndAt: stonesEnd.at, heldKeptUntil: stonesEnd.at + stonesEnd.kept };
    };
    return model.out.filter((it) => it.kind === 'shape' || it.kind === 'rider').map((it) => ({ look: it.kind === 'rider' ? 'the knight' : it.look, shape: String(it.shape), sizeL: it.size, ...place(it), ...second(it), ...muzzled(it), ...(it.endAt !== undefined ? { endAt: it.endAt } : {}), ...(it.keptUntil !== undefined ? { keptUntil: it.keptUntil } : {}), ...flown(it), ...held(it) }));
  },
  /**
   * FOR THE ONE METHOD OF MEASURING FLASHES (the lead's fx99 of Dec 11, 2026, 12:27 AM MT): the drawn picture read back and brought to blocks of `blockPx`
   * device px, for assets-src/fx-flare/flash_guide.py, whose terms are the web guide's (WCAG 2.2, "relative luminance", "general flash and red flash
   * thresholds"; the tool names each with its source). By block, four numbers: the means of R, G and B made linear as the guide's "relative luminance"
   * defines them (a byte over 255; at or under 0.04045 divided by 12.92, else ((c + 0.055) / 1.055) to the power 2.4), and the count of its px whose
   * R / (R + G + B) is 0.8 or more (the guide's saturated red, its Note 3). Blocks that would hang over the right or the lower edge are left out, as the
   * tool leaves them out. The tool proves this reading equal to its own reading of the same picture stored as a PNG (its stage `control`). Read only.
   */
  guideBlocks(alpha: number, blockPx: number, png = false): { rows: number; cols: number; b64: string; url: string | null } {
    effectsDev.show(alpha);
    // a kind to calm (calmKinds) whose painter was first listed for this very picture: wrapped now, and the picture drawn once more
    if (calmListed() > 0) effectsDev.show(alpha);
    if (!guidePad) { guidePad = document.createElement('canvas'); guidePad.width = width; guidePad.height = height; }
    if (!guideLinear) {
      guideLinear = new Float64Array(256);
      for (let i = 0; i < 256; i++) { const c = i / 255; guideLinear[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    }
    const to = guidePad.getContext('2d', { willReadFrequently: true });
    if (!to) throw new Error('effects dev: no pad to read the picture back through');
    to.clearRect(0, 0, width, height);
    to.drawImage(canvas, 0, 0);
    const px = to.getImageData(0, 0, width, height).data;
    const lin = guideLinear;
    const rows = Math.floor(height / blockPx), cols = Math.floor(width / blockPx);
    const out = new Float32Array(rows * cols * 4);
    const sums = new Float64Array(cols * 4);
    for (let r = 0; r < rows; r++) {
      sums.fill(0);
      for (let y = r * blockPx; y < (r + 1) * blockPx; y++) {
        let at = y * width * 4;
        for (let c = 0; c < cols; c++) {
          let sr = 0, sg = 0, sb = 0, red = 0;
          for (let x = 0; x < blockPx; x++, at += 4) {
            const R = lin[px[at]!]!, G = lin[px[at + 1]!]!, B = lin[px[at + 2]!]!;
            sr += R; sg += G; sb += B;
            if (R >= 0.8 * (R + G + B) && R > 0) red += 1;
          }
          const k = c * 4;
          sums[k] = sums[k]! + sr; sums[k + 1] = sums[k + 1]! + sg; sums[k + 2] = sums[k + 2]! + sb; sums[k + 3] = sums[k + 3]! + red;
        }
      }
      const n = blockPx * blockPx;
      for (let c = 0; c < cols; c++) {
        const k = c * 4, o = (r * cols + c) * 4;
        out[o] = sums[k]! / n; out[o + 1] = sums[k + 1]! / n; out[o + 2] = sums[k + 2]! / n; out[o + 3] = sums[k + 3]!;
      }
    }
    const bytes = new Uint8Array(out.buffer);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    // `png`: the same drawn picture, not drawn again, as a PNG: the tool's control reads it by its own way and wants these very numbers
    return { rows, cols, b64: btoa(bin), url: png ? canvas.toDataURL('image/png') : null };
  },
  /**
   * FOR THE SAME MEASURE: of the steps played so far, the first step of the `span` steps in a row on which the rules reported the most events (hits,
   * deaths and the rest of `report.events`), the earliest where two tie: the stretch of a ride is so chosen by the ride and by no eye. Read only.
   * `by`: the ONE event counted, by the rules' own name for it (`riderHit`: a hit on the knight); '' or left out, every event (busiest.ts).
   */
  busiest(span: number, by = ''): { first: number; events: number; played: number; eventsOfTheRide: number; by: string } {
    return { ...busiestOf(eventsOfSteps, span, by), played };
  },
  /**
   * FOR A MEASURE OF THE FLASHES OF A RIDE (the lead's fx95 of Dec 10, 2026, 11:11 PM MT): every item the scene lists for the picture last drawn, by its kind
   * and look, where it stands on the picture (px) and its size in px, a second place where the scene names one. Read only: a script lays what flashed on the
   * drawn picture beside what stood there. The ground's own items are left out (they fill the view and tell nothing).
   */
  allListed(): { kind: string; look: string; shape: string; px: number; py: number; sizePx: number; p2x: number; p2y: number; id: number; t: number; arc: number; angle: number; facing: number }[] {
    const model = (scene as unknown as { model: { out: WorldItem[]; camera: { x: number; y: number; w: number; h: number } } }).model;
    const cam = model.camera;
    const k = Math.max(width / cam.w, height / cam.h);
    const shake = (scene as LevelView).shake();
    const cos = Math.cos(shake.roll), sin = Math.sin(shake.roll);
    const place = (x: number, y: number): { px: number; py: number } => {
      const dx = (x - cam.x - shake.x) * k, dy = (y - cam.y - shake.y) * k;
      return { px: Math.round(width / 2 + dx * cos - dy * sin), py: Math.round(height / 2 + dx * sin + dy * cos) };
    };
    return model.out.filter((it) => it.kind !== 'ground').map((it) => {
      const q = place(it.x2, it.y2);
      return { kind: String(it.kind), look: String(it.look), shape: String(it.shape), ...place(it.x, it.y), sizePx: Math.round(it.size * k), p2x: q.px, p2y: q.py, id: it.id, t: it.t, arc: it.arc, angle: it.angle, facing: it.facing };
    });
  },
  /**
   * FOR A SHEET OF WHERE A WEAPON OF HIS STRIKES (the lead's order of Dec 6, 2026, 9:28 AM MT): the shapes of that weapon the RULES list on this tick (the state's
   * own, read only), by id, with the tick each is listed from, its phase and its kind; the living bodies within `nearL` of the knight, and those of them the blow is aimed at (`ahead`). A still's script calls it
   * every tick and takes a blow by the first tick an id is listed.
   */
  blowNow(look: string, nearL: number): { tick: number; ids: number[]; shapes: { id: number; kind: string; phase: string; from: number; until: number }[]; near: number; ahead: number; aimed: number; bodies: number; named: string[]; namedOff: number[] } {
    const st = need().state, at = st.rider.pos;
    const shapes = (st.shapes ?? []).filter((sh) => sh.weapon === look).map((sh) => ({ id: sh.id, kind: String(sh.shape.kind), phase: String((sh as unknown as { phase?: string }).phase ?? ''), from: sh.from, until: sh.until }));
    const living = st.enemies.filter((e) => (e as unknown as { hp: number }).hp > 0);
    // the bodies the blow is aimed at: in a sector as the rules lay it, in a capsule's lane (a capsule in flight: its lane carried on to `nearL` from him), each by
    // its own radius; `ahead` of the living, `aimed` of the bodies AS THEY STOOD AT THE LAST CALL (a blow of the rules strikes on the tick it is listed: who it
    // kills is gone from the living by now)
    const geo = (st.shapes ?? []).filter((sh) => sh.weapon === look).map((sh) => ({ g: sh.shape as unknown as { kind: string; x?: number; y?: number; rOuter?: number; dir?: number; halfAngle?: number; x0?: number; y0?: number; x1?: number; y1?: number; r?: number }, flight: (sh as unknown as { flight?: boolean }).flight === true }));
    const off = (p: number, q: number): number => Math.abs(Math.atan2(Math.sin(p - q), Math.cos(p - q)));
    const inBlow = (e: { x: number; y: number; r: number }): boolean => geo.some(({ g, flight }) => {
      if (g.kind === 'sector') return Math.hypot(e.x - (g.x ?? 0), e.y - (g.y ?? 0)) <= (g.rOuter ?? 0) + e.r && off(Math.atan2(e.y - (g.y ?? 0), e.x - (g.x ?? 0)), g.dir ?? 0) <= (g.halfAngle ?? 0);
      if (g.kind !== 'capsule') return false;
      const x0 = g.x0 ?? 0, y0 = g.y0 ?? 0;
      let dx = (g.x1 ?? 0) - x0, dy = (g.y1 ?? 0) - y0;
      const long = Math.hypot(dx, dy);
      if (!(long > 0)) return false;
      if (flight) { dx = (dx / long) * nearL; dy = (dy / long) * nearL; }
      const u = Math.max(0, Math.min(1, ((e.x - x0) * dx + (e.y - y0) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(e.x - (x0 + dx * u), e.y - (y0 + dy * u)) <= (g.r ?? 0) + e.r;
    });
    const stand = living.map((e) => ({ x: e.pos.x, y: e.pos.y, r: e.radius, body: String(e.body) }));
    const near = stand.filter((e) => Math.hypot(e.x - at.x, e.y - at.y) <= nearL);
    const struck = near.filter(inBlow);
    const ahead = struck.length;
    const aimed = blowStood.filter(inBlow).length;
    blowStood = stand;
    // `named`: the bodies' names of the living in the blow (a sheet's way to a blow that crosses a boss: still.mjs, --reachbody)
    // `namedOff`: how far each of them stands off the middle of a sector of the blow, in radians (a capsule: 0)
    const offOf = (e: { x: number; y: number }): number => Math.min(...geo.map(({ g }) => (g.kind === 'sector' ? off(Math.atan2(e.y - (g.y ?? 0), e.x - (g.x ?? 0)), g.dir ?? 0) : 0)), Math.PI);
    return { tick: st.clock.tick, ids: shapes.map((x) => x.id), shapes, near: near.length, ahead, aimed, bodies: living.length, named: struck.map((e) => e.body), namedOff: struck.map(offOf) };
  },
  /**
   * The items of the kind `shape` with one of those looks in the picture just drawn (the scene's own list, read only), each with its two places as points of this
   * picture (the shake in them, as `shapesListed`), its lengths in px, its way, its half angle and its ticks; and the knight's point and the px a L. A sheet's script
   * reads the DRAWN paint against these.
   */
  blowsDrawn(looks: string[]): { pxPerL: number; knight: { px: number; py: number } | null; items: { id: number; look: string; shape: string; state: string; t: number; px: number; py: number; p2x: number; p2y: number; sizePx: number; size2Px: number; angle: number; arc: number; facing: number; stateSince?: number; until?: number; endAt?: number; keptUntil?: number }[] } {
    const model = (scene as unknown as { model: { out: WorldItem[]; camera: { x: number; y: number; w: number; h: number } } }).model;
    const cam = model.camera;
    const k = Math.max(width / cam.w, height / cam.h);
    const shake = (scene as LevelView).shake();
    const cos = Math.cos(shake.roll), sin = Math.sin(shake.roll);
    const place = (x: number, y: number): { px: number; py: number } => {
      const dx = (x - cam.x - shake.x) * k, dy = (y - cam.y - shake.y) * k;
      return { px: width / 2 + dx * cos - dy * sin, py: height / 2 + dx * sin + dy * cos };
    };
    const knight = model.out.find((it) => it.kind === 'rider');
    return {
      pxPerL: k,
      knight: knight ? place(knight.x, knight.y) : null,
      items: model.out.filter((it) => it.kind === 'shape' && looks.includes(it.look)).map((it) => {
        const q = place(it.x2, it.y2);
        return { id: it.id, look: it.look, shape: String(it.shape), state: String(it.state ?? ''), t: it.t, ...place(it.x, it.y), p2x: q.px, p2y: q.py, sizePx: it.size * k, size2Px: (it.size2 ?? 0) * k, angle: it.angle + shake.roll, arc: it.arc, facing: it.facing, ...(it.stateSince !== undefined ? { stateSince: it.stateSince } : {}), ...(it.until !== undefined ? { until: it.until } : {}), ...(it.endAt !== undefined ? { endAt: it.endAt } : {}), ...(it.keptUntil !== undefined ? { keptUntil: it.keptUntil } : {}) };
      }),
    };
  },
  /** For a sheet's bare twin: a painter that lays NOTHING is named for the shapes of that look (the scene's stand-in is not drawn either). The page is loaded anew to have the game's again. */
  /**
   * The page's stand-in for the scene's row of the Greatsword's reach (see `withReachTwins`): `ground` lists the twin on the ground under the marks and hands it
   * to the game's own painter of the fill; `today` is the game as this tree draws it (no item of the state `reach` is listed until the scene's row stands, so no
   * fill). THE LANCE (from Dec 6, 2026, 1:15 PM MT the game's line lays the band for the item of the state `reach` alone, which the scene's row e4a4f23a lists
   * and this tree does not): under `ground` the page hands the lane's own item to THE GAME'S OWN line twice, first with the state `reach` and every other word
   * its own (the band alone), then as it is (the thrust alone). So the band lies at the lane's own item, where the build of 12:03 PM laid it; WHERE it lies among
   * the bodies and the marks is the scene's and is not shown by this stand-in. Taken out with `withReachTwins`.
   */
  reach(mode: 'today' | 'ground'): { stoodIn: boolean } {
    reachStoodIn = mode === 'ground';
    if (reachStoodIn) {
      const lance = weaponLines(frameInfo).find((l) => l.look === LANCE_STAND_IN_LOOK)?.painter;
      if (lance) register('shape', LANCE_STAND_IN_LOOK, ANY, (item, sink) => { lance({ ...item, state: REACH_STATE } as WorldItem, sink); lance(item, sink); });
    }
    if (reachStoodIn) register('shape', PYRE_LOOK, ANY, (item, sink) => { const w = reachTwins.get(item.id); if (w) { reachFill({ ...item, look: 'greatsword', shape: 'sector', angle: w.dir, arc: w.half, state: REACH_STATE } as WorldItem, sink); reachLineOf(item, sink, w.dir, w.half); } });
    return { stoodIn: reachStoodIn };
  },
  /** A sheet's word (see REACH_LINE): `built`, the game's own; `stronger`, the fill at the strength named; `line`, the page's thin arc over the fill as built. */
  reachWay(way: 'built' | 'stronger' | 'line' | 'glow', strength?: number): { alpha: number; line: boolean; lineOf: typeof REACH_LINE; glow?: number } {
    // `glow` (A SHEET'S TRIAL OF THE PLAYER'S `flashing`, my pick mailed to the lead on Dec 6, 2026, 6:41 PM MT; nothing of the game): the Greatsword's and the
    // Lance's own lines of the game, handed a sink that lays every picture of ADDED LIGHT at the share named (0: not at all) and every other call as it is.
    if (way === 'glow') {
      const share = strength !== undefined && strength >= 0 && strength <= 1 ? strength : 1;
      for (const look of ['greatsword', 'knight_lance']) {
        const line = weaponLines(frameInfo).find((l) => l.look === look)?.painter;
        if (line) register('shape', look, ANY, (item, sink) => line(item, glowAt(share, sink)));
      }
      return { alpha: REACH.alpha, line: reachLine, lineOf: REACH_LINE, glow: share };
    }
    (REACH as { alpha: number }).alpha = way === 'stronger' && strength !== undefined && strength > 0 && strength <= 1 ? strength : GAME_REACH_ALPHA;
    reachLine = way === 'line';
    return { alpha: REACH.alpha, line: reachLine, lineOf: REACH_LINE };
  },
  blowHidden(look: string): void { register('shape', look, ANY, () => { /* nothing */ }); },
  /**
   * For a measure alone (the scene builder's ask of Dec 7, 2026, 3:05 AM MT: how wide the knight's box is against his body): from here on, where a danger mark's
   * `edges` are painted, the box the scene answers a painter for the knight (WorldSink.riderBox) is read and kept; the marks' painter paints as before.
   */
  riderBoxWatch(): void {
    const game = lookFor('hazard', '', '');
    register('hazard', ANY, ANY, (item, sink) => {
      if (item.edges) { const b = sink.riderBox?.(); riderBoxLast = b ? { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 } : null; }
      if (game) game(item, sink);
    });
  },
  /** The box last read by `riderBoxWatch`, on the ground in L, or null. */
  riderBoxSeen(): { x0: number; y0: number; x1: number; y1: number } | null { return riderBoxLast; },
  /**
   * THE CENSER'S CURLS LAID ONE BY ONE, THE OFFERS OF A SHEET (dev/drift.ts), nothing of it in the game: from here on the Censer's circle the SCENE lists is
   * painted by the offer in the place of the game's own painter (0: the eight pieces as the game lays its one frame, the proof of the pieces); `null`: the
   * game's own painter again. `curls`: what assets-src/fx-censer/drift_pack.py measured on the pack's frame (the copy of the pack holds the eight frames).
   * It reads what the game's painter is handed, by name. Answers what it laid by and whether every frame is in the pack.
   */
  censerDrift(offer: DriftOffer | null, curls: readonly DriftCurl[] = []): { offer: DriftOffer | null; frames: number; turnTicks: number; tickTicks: number; most: number } {
    censerGame ??= lookFor('shape', CENSER_LOOK, '');
    const turnTicks = censerTurnTicks(), tickTicks = ticksOf(Math.max(...settingNumbers('w_censer_tick_s'))), most = settingNumber(CENSER_MOST_SETTING);
    if (offer === null) {
      if (censerGame) register('shape', CENSER_LOOK, ANY, censerGame);
      return { offer, frames: 0, turnTicks, tickTicks, most };
    }
    const drift = censerDriftPainter(frameInfo, effects, settingNumber(CENSER_PART_SETTING), turnTicks, tickTicks, most, curls, offer);
    // as the game's line (weapons.ts): the circle alone, and only while the rules list it; and SAYING WHAT THE GAME'S PAINTER SAYS (WorldPainter.dimInMark,
    // the word of a listed look): the scene lays a smoke in its own layer, at the Censer's own setting, only where its painter says that word (view.ts,
    // SMOKE_LAYER), and without it the offers would stand in the ground looks' layer, under the other cap, weaker than the game's smoke beside them.
    const laid: WorldPainter = (item, sink) => { if (item.shape === 'circle' && item.endAt === undefined) drift(item, sink); };
    register('shape', CENSER_LOOK, ANY, censerGame ? Object.assign(laid, censerGame) : laid);
    return { offer, frames: curls.filter((c) => frameInfo(c.frame) !== null).length, turnTicks, tickTicks, most };
  },
  /** For a sheet's measure alone: the knight's picture painted by nothing from here on, so that a still with him and a still without tell which pixels are his. */
  riderHidden(): void { register('rider', ANY, ANY, () => { /* nothing */ }); },
  /**
   * THE STORM LINE'S SPARKS OF A SHEET (dev/sparks.ts), nothing of them in the game: from here on the look `mutation_storm` is painted by the sheet's offer
   * `small` or `foes`. `keep`: the box of the knight's picture and of his bar about his ground point, in L, as the still's job measured them on a drawn still
   * (never typed here). `paint`: the paint's share where the added light is not laid.
   */
  sparksAs(way: 'small' | 'foes', keep: number[], paint: number): { way: string; keep: number[]; paint: number } {
    sparkWords = { way, keep, paint };
    // wrapped as the game's own is (mutations.ts, mutationShapeLines): the share of the shown life read from the item's kept time, and LISTED (dimmed in a mark)
    const trial = sparkTrial(frameInfo, effects, () => ({ ...sparkWords!, foes: sparkFoes }));
    register('shape', MUTATION_STORM, ANY, listed(flashOf(trial, { flashLifeTicks: sunderLifeTicks() })));
    return { way, keep, paint };
  },
  /** The foes the last stand-in scan of `flashHere` reached: id, place in L and px, radius (for the still's facts). */
  sparkFoesSaid(): { id: number; x: number; y: number; r: number; px: number; py: number; rPx: number }[] {
    const v = need().state.view;
    const k = Math.max(width / v.w, height / v.h);
    return sparkFoes.map((f) => ({ ...f, px: Math.round((width / 2 + (f.x - v.x) * k) * 100) / 100, py: Math.round((height / 2 + (f.y - v.y) * k) * 100) / 100, rPx: Math.round(f.r * k * 100) / 100 }));
  },
  /** THE WINGS' TWINS OF A SHEET (see `wingTwins`): the paint's and the added light's share of what the painter lays, the shape (`game`, or the sheet's `offer`), and the paint's further share where the light is not laid. */
  wingsAs(paint: number, light: number, shape: 'game' | 'offer' = 'game', paintAlone = 1): typeof wingWay { wingWay = { paint, light, shape, paintAlone }; return wingWay; },
  /** THE WING SWEEP'S LIGHT, AS BUILT OR ONE OF A SHEET'S TWO OFFERS (see `wingLast`): laid at the tick `at`; `spread` and `out` in steps since it. Answers what it holds and the scene's kept steps. */
  wingsLast(way: 'built' | 'fade' | 'second', at: number, spread: number, out: number): { way: string; at: number; spread: number; out: number; keptSteps: number; second: number; wayForward: { x: number; y: number } } {
    wingLast = { way, at, spread, out };
    if (wingLastGame === undefined) wingLastGame = lookFor('shape', MUTATION_HOLY, '');
    const game = wingLastGame;
    register('shape', MUTATION_HOLY, ANY, (item, sink) => {
      if (wingLast && wingLast.way !== 'built' && isWingLast(item.id)) paintWingLast(item, sink);
      else if (game) game(item, sink);
    });
    const f = wayForward(need().state);
    return { way, at, spread, out, keptSteps: ticksOf(SHAPE_KEPT_S), second: WING_LAST.second, wayForward: { x: f.x, y: f.y } };
  },
  /**
   * THE LIGHT BEGUN AT THE WING, ONE OFFER OF A SHEET (dev/wings.ts, wingRooted), nothing of it in the game: from here on the look of the Holy line's sweep is
   * painted by the offer in the place of the game's own painter, on the very item the SCENE lists (its box, its `t`). The way he faces is read from the state
   * (the item of a box says none: a build would ask it of the scene). `openShare`: the share of the listing's life at which his wing is spread, read from the
   * knight painter's rig (`wing.beat`: the first part's share of the first two, the listing ending where the third begins). Answers what it holds and reads.
   * `atReach`: the same offer grown out to the blow's own reach in the shape of a spread wing (dev/wings.ts, WING_AT_REACH: a film's third pane).
   */
  wingsRooted(atReach = false): { openShare: number; wingFrame: string; horseFrame: string; root: { x: number; y: number } | null; reachL: number | null; facing: number; atReach: boolean } {
    const beat = (riderRigOfWing as unknown as { wing: { beat: [string, number][] } }).wing.beat;
    const openShare = (beat[0]?.[1] ?? 0) / Math.max(1e-9, (beat[0]?.[1] ?? 0) + (beat[1]?.[1] ?? 0));
    const rooted = wingRooted(frameInfo, effects);
    register('shape', MUTATION_HOLY, ANY, (item, sink) => {
      const said = rooted(item, sink, need().state.rider.facing, item.t, openShare, 1, atReach);
      if (said) wingRootedSaid = { x: said.rootX, y: said.rootY, reach: said.reach };
    });
    return { openShare, wingFrame: WING_ROOTED_FRAMES.wingFrame, horseFrame: WING_ROOTED_FRAMES.horseFrame, root: null, reachL: null, facing: need().state.rider.facing, atReach };
  },
  /**
   * THE GAME'S OWN PAINTER OF THE WING SWEEP'S LIGHT ON THE WORDS THE SCENE IS TO TELL, A STAND-IN OF THE PAGE ALONE (row O2121; the lead's fx174 of Dec 13,
   * 2026, 6:16 AM MT, (1): "(a) with Flashing on the two boxes of the look mutation_holy are listed through their life WHERE THE RULES LAID THEM ON THE SWEEPS
   * TICK, from the knights place and way of that tick, the same on every picture of that life"; "(b) TWO WORDS MORE on the sweeps boxes in both listings ...:
   * his facing as drawn and his way on the ground, both of the sweeps tick"; "THE WORDS ARE THE SCENE BUILDERS TO TURN"). Until his head stands the scene lists
   * a box anew at the knight's place on every step and tells neither word, and the game's painter lays the look as it was built. From here on the page hands the
   * game's painter each box of the look WITH the two words (`sweepFacing`, `sweepAngle`: the lead's scene242 of 6:45 AM MT) and AT the place of the first picture it was drawn in: read from the state on that picture (his
   * `facing`; his way forward, frame.ts `wayForward`) and from the item the scene listed there. Nothing of the state or of the scene is touched; nothing of it
   * is in the game. A STAND-IN: what it shows is read back from the drawn stills by the sheet's script, never from here. Answers what it holds.
   */
  wingsTold(): { by: string; wingFrame: string; painter: boolean } {
    if (wingToldGame === undefined) wingToldGame = lookFor('shape', MUTATION_HOLY, '');
    const game = wingToldGame;
    wingToldAt.clear();
    register('shape', MUTATION_HOLY, ANY, (item, sink) => {
      if (!game) return;
      const since = item.stateSince ?? item.endAt;
      if (item.shape !== 'box' || since === undefined) { game(item, sink); return; }
      const key = `${item.id}:${since}`;
      let at = wingToldAt.get(key);
      if (!at) {
        const st = need().state, f = wayForward(st);
        at = { x: item.x, y: item.y, x2: item.x2, y2: item.y2, facing: st.rider.facing < 0 ? -1 : 1, angle: Math.atan2(f.y, f.x), tick: st.clock.tick, since };
        wingToldAt.set(key, at);
      }
      game({ ...item, x: at.x, y: at.y, x2: at.x2, y2: at.y2, sweepFacing: at.facing, sweepAngle: at.angle } as WorldItem, sink);
    });
    return { by: 'the dev page: the game\'s own painter of the look on the scene\'s item, with the two words and the place of the first picture the box was drawn in', wingFrame: WING_LIGHT.wingFrame, painter: game !== null };
  },
  /** What the stand-in of `wingsTold` holds: each box it has handed on, with the tick of the picture it was first drawn in and the sweep's tick the item names (the two are equal where the place is the sweep's own). */
  wingsToldSeen(): { key: string; tick: number; since: number; facing: number; angle: number; x: number; y: number; x2: number; y2: number }[] {
    return [...wingToldAt.entries()].map(([key, at]) => ({ key, ...at }));
  },
  /** What the offer of `wingsRooted` last laid: its root in px of the drawn window and in L from his place, and the longest feather in L and px; or null. */
  wingsRootedSeen(): { px: number; py: number; dxL: number; dyL: number; reachL: number; reachPx: number; facing: number } | null {
    if (!wingRootedSaid) return null;
    const st = need().state, v = st.view, k = Math.max(width / v.w, height / v.h);
    return { px: width / 2 + (wingRootedSaid.x - v.x) * k, py: height / 2 + (wingRootedSaid.y - v.y) * k, dxL: wingRootedSaid.x - st.rider.pos.x, dyL: wingRootedSaid.y - st.rider.pos.y, reachL: wingRootedSaid.reach, reachPx: wingRootedSaid.reach * k, facing: st.rider.facing };
  },
  /**
   * THE KNIGHT'S WING PLAYING ITS BEAT, FOR A SCRATCH FILM ALONE (the lead's order of Dec 7, 2026, 3:45 AM MT), nothing of it in the game: the rider's
   * painter (src/world/rider/, the knight painter's) is named anew with a proof page's hand that writes the Holy line's word and `stage` into the look of the
   * item it is given (as the scene writes it: the line's name without its kind, then the stage) and tells the tick `at` of the sweep from that tick on. On a
   * tree whose rider cuts no wing (this one) it paints nothing more; laid over the knight painter's tree of the wing it plays his beat. The state is not touched.
   */
  wingBeat(stage: number, at: number): { word: string; at: number } {
    const line = MUTATION_HOLY.slice(MUTATION_HOLY.indexOf('_') + 1);
    const word = `${line}${stage}`;
    const proof = {
      alter: (item: WorldItem): WorldItem => ({ ...item, look: [...item.look.split(' ').filter((w) => w !== '' && !w.startsWith(line)), word].sort().join(' ') }),
      sweepAt: (now: number): number | undefined => (now >= at ? at : undefined),
    };
    installRider(undefined, undefined, undefined, undefined, proof);
    return { word, at };
  },
  /**
   * A SHEET'S STAND-IN MARKS, SEVERAL AT ONCE, nothing of them in the game: each a copy of the last danger mark of the shape `kind` the ride's own enemies
   * laid (or one given by `markGive`), its middle `dxL`, `dyL` from the knight's place (a mark that carries a lane: the LANE's middle), `share` of its tell
   * spent at this tick, turned a quarter where `quarter` says so; it stands where it was laid, in the world, to the tick before its end. Nothing of the rules'
   * state is touched: it hurts nobody. `marksShown(false)` takes them out of the picture and `true` puts them back.
   */
  marksStand(list: { kind: string; dxL: number; dyL: number; share: number; quarter?: boolean }[]): { kind: string; attack: string; class: string; tellAt: number; liveAt: number; endAt: number; px: [number, number]; shape: Record<string, number | string>; lane: Record<string, number | string> | null; pxPerL: number }[] {
    const st = need().state;
    const now = st.clock.tick;
    const v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    markedMore = [];
    markedMoreOn = true;
    return list.map((l, i) => {
      const src = lastMark.get(l.kind);
      if (!src) throw new Error(`No danger mark of the shape "${l.kind}" is held (held: ${[...lastMark.keys()].join(', ') || 'none'})`);
      const h = JSON.parse(JSON.stringify(src.hazard)) as MarkCopy & { mark?: { kind: string; from: number; shape?: Record<string, number | string> } };
      const began = h.tellAt ?? src.seen;
      const tellAt = now - Math.round(l.share * (h.liveAt - began));
      const by = tellAt - began;
      const sh = h.shape;
      const lane = h.mark?.shape ?? null;
      const num = (o: Record<string, number | string>, key: string): number => Number(o[key] ?? 0);
      const mid = lane ? { x: num(lane, 'x'), y: num(lane, 'y') } : typeof sh['x0'] === 'number' ? { x: (num(sh, 'x0') + num(sh, 'x1')) / 2, y: (num(sh, 'y0') + num(sh, 'y1')) / 2 } : { x: num(sh, 'x'), y: num(sh, 'y') };
      const to = { x: st.rider.pos.x + l.dxL, y: st.rider.pos.y + l.dyL };
      const c = l.quarter ? 0 : 1, sn = l.quarter ? 1 : 0;
      const move = (x: number, y: number): [number, number] => [to.x + (x - mid.x) * c - (y - mid.y) * sn, to.y + (x - mid.x) * sn + (y - mid.y) * c];
      const turn = (x: number, y: number): [number, number] => [x * c - y * sn, x * sn + y * c];
      if (typeof sh['x0'] === 'number') { [sh['x0'], sh['y0']] = move(num(sh, 'x0'), num(sh, 'y0')); [sh['x1'], sh['y1']] = move(num(sh, 'x1'), num(sh, 'y1')); }
      else { [sh['x'], sh['y']] = move(num(sh, 'x'), num(sh, 'y')); }
      if (typeof sh['dir'] === 'number' && l.quarter) sh['dir'] = num(sh, 'dir') + Math.PI / 2;
      if (lane) { [lane['x'], lane['y']] = move(num(lane, 'x'), num(lane, 'y')); [lane['hx'], lane['hy']] = turn(num(lane, 'hx'), num(lane, 'hy')); }
      const hazard = { ...h, id: Number.MAX_SAFE_INTEGER - 78 - i, phase: 'tell', tellAt, liveAt: h.liveAt + by, endAt: h.endAt + by, shape: sh } as MarkCopy;
      delete hazard.clip;
      if (hazard.mark) hazard.mark = { ...hazard.mark, from: hazard.mark.from + by };
      markedMore.push({ tick: now, hazard, until: hazard.endAt });
      return { kind: l.kind, attack: hazard.attack, class: hazard.class, tellAt, liveAt: hazard.liveAt, endAt: hazard.endAt, px: [Math.round((width / 2 + (to.x - v.x) * k) * 100) / 100, Math.round((height / 2 + (to.y - v.y) * k) * 100) / 100] as [number, number], shape: sh, lane, pxPerL: k };
    });
  },
  marksShown(on: boolean): boolean { markedMoreOn = on; return markedMore.length > 0 && on; },
  /**
   * A sheet's red control of the hold inside a danger mark (src/scenes/level/view.ts, setInMarkDim; dim.ts; kit/REQUESTS.md R88):
   * false draws every listed look once, whole, as before the hold; true is the game's. The page's own picture only: nothing of the game calls it.
   */
  dimShown(on: boolean): boolean { setInMarkDim(on); return on; },
  /** The picture without the missiles in flight (true) or with them again (false): see `shotsHidden`. */
  shotsHide(on: boolean): void { shotsHidden = on; },
  /** A sheet's word (`quarrelsHere`, `shaft`): the game's painter's shaft for the pictures of this page from here on; 0 sets the game's own back. Nothing of it in the game. */
  shaftAs(shaft: number): number { (GAME_QUARREL as { shaftWide: number }).shaftWide = shaft > 0 ? shaft : GAME_SHAFT_WIDE; return GAME_QUARREL.shaftWide; },
  /**
   * The missiles the scene listed in the picture just drawn (its own items of kind `shot`, read only): the ground
   * place of each head and the place it was, in px of the picture, its radius in L and its way. A sheet's script
   * reads the DRAWN shot against these places.
   */
  shotsListed(): { id: number; groundPx: [number, number]; wasPx: [number, number]; lineEndPx?: [number, number]; r: number; way: number | null; by: string | null; angle: number; flown: number | null }[] {
    const model = (scene as unknown as { model: { out: WorldItem[]; camera: { x: number; y: number; w: number; h: number } } }).model;
    const cam = model.camera;
    const k = Math.max(width / cam.w, height / cam.h);
    const shake = (scene as LevelView).shake();
    const cos = Math.cos(shake.roll), sin = Math.sin(shake.roll);
    const place = (x: number, y: number): [number, number] => {
      const dx = (x - cam.x - shake.x) * k, dy = (y - cam.y - shake.y) * k;
      return [width / 2 + dx * cos - dy * sin, height / 2 + dx * sin + dy * cos];
    };
    return model.out.filter((it) => it.kind === 'shot').map((it) => ({
      id: it.id, groundPx: place(it.x, it.y), wasPx: place(it.x2, it.y2), r: it.size,
      way: it.x !== it.x2 || it.y !== it.y2 ? Math.atan2(it.y - it.y2, it.x - it.x2) + shake.roll : null,
      // whose missile the scene says it is (WorldItem.by), its way as the scene says it (with the picture's roll) and the way it has flown, in L
      by: it.by ?? null, angle: it.angle + shake.roll, flown: it.flown ?? null,
      // where the scene says its printed line ends (src/contracts/world.ts, WorldItem.lineEnd; row O3844), on the item that carries it: its place in this
      // picture by the same camera and shake, for a sheet's script that sets the drawn point of a thrown piece beside it (row O2569). An item without the word says no key.
      ...(it.lineEnd ? { lineEndPx: place(it.lineEnd.x, it.lineEnd.y) } : {}),
    }));
  },
  /** The missiles the page saw begin while it rode (watchShots): each one's first live tick, its shooter's body of the data, its disk's radius in L; and its last live tick with its printed line's length and what was left of it then (row O2569). Read only. */
  shotsBegun(): { id: number; tick: number; body: string; r: number; last: number; laneL: number | null; leftL: number | null }[] {
    return [...shotsSeen.values()];
  },
  listed(kind: string): Record<string, number> {
    const v = need().state.view;
    const k = Math.max(width / v.w, height / v.h);
    const out: Record<string, number> = {};
    for (const it of (scene as unknown as { model: { out: WorldItem[] } }).model.out) {
      if (it.kind !== kind) continue;
      const px = width / 2 + (it.x - v.x) * k, py = height / 2 + (it.y - v.y) * k;
      if (px >= 0 && px < width && py >= 0 && py < height) out[it.look] = (out[it.look] ?? 0) + 1;
    }
    return out;
  },
  /**
   * A MEASURE, not a picture (the manager's BUILD-33 11 (b), game-plan/BALANCE-weapons.md l.1211: the cap of
   * `weapon_ground_alpha_max` is on what all the ground effects together lay on one place). The picture of
   * this tick is drawn four times: on a floor of flat white and of flat black, each with the knight's ground
   * shapes (the scene's GROUND_SHAPE_LOOKS) and without them. Only where the floor is BARE without the
   * shapes (the white floor at full white and the black floor at no light, in every channel: nothing else
   * lies on it, no body, no shadow, no other light) the share of the floor the shapes take away is their
   * opacity there: 1 - (white less black with them) / (the whole), a channel at a time; light laid added
   * counts by what it adds over black. A place another light lies on is no measure: there the white floor
   * is at full white with the shapes and without, and the shapes' share cannot be told from it (the first
   * rule of this tool, half the floor showing, read 0.574 where the shapes laid 0.345). Nothing of the state changes; the lines of the register are
   * put back as they stood. Gives the greatest opacity, by the mean of the three channels and by the
   * strongest channel, each with its pixel, the count of floor pixels over `cap`, and the ground shapes
   * listed in this picture by look.
   * `more`: looks measured WITH the ground's, for a shape the scene lays outside its ground layer that paints
   * the floor all the same (the blight line's puff, BUILD-41A (b)): the share then is what the ground looks and
   * those lay together. `share`: the share of the tick the four pictures are drawn at (1 for a stand-in of
   * `flashHere` on its own tick, as its still is: `standsNow`).
   */
  groundSum(more: string[] = [], share = 0): { tick: number; cap: number; mean: number; meanAt: [number, number]; most: number; mostAt: [number, number]; over: number; floor: number; pixels: number; listed: Record<string, number>; rider: [number, number]; pxPerL: number } {
    const cap = settingNumber('weapon_ground_alpha_max');
    const lands = [...LANDS];
    const flat = (colour: number): WorldPainter => (item, sink) => { sink.add('box', item.x, item.y, item.x2 * 2, item.y2 * 2, 0, colour, 1); };
    const looks = [...GROUND_SHAPE_LOOKS, ...more];
    const cases = shapeCases().filter(([look]) => looks.includes(look));
    const none: WorldPainter = () => {};
    const pad = document.createElement('canvas');
    pad.width = canvas.width; pad.height = canvas.height;
    const g = pad.getContext('2d', { willReadFrequently: true })!;
    const read = (colour: number, shapes: boolean): Uint8ClampedArray => {
      for (const land of lands) register('ground', land, '', flat(colour));
      for (const [look, form] of cases) { if (shapes) unregister('shape', look, form); else register('shape', look, form, none); }
      effectsDev.show(share);
      g.clearRect(0, 0, pad.width, pad.height);
      g.drawImage(canvas, 0, 0);
      return g.getImageData(0, 0, pad.width, pad.height).data;
    };
    const WHITE_FLOOR = 0xffffff, BLACK_FLOOR = 0x000000;
    const bw = read(WHITE_FLOOR, true), bb = read(BLACK_FLOOR, true), nw = read(WHITE_FLOOR, false), nb = read(BLACK_FLOOR, false);
    for (const land of lands) unregister('ground', land, '');
    for (const [look, form] of cases) unregister('shape', look, form);
    let mean = 0, meanAt = 0, most = 0, mostAt = 0, over = 0, floor = 0;
    const n = pad.width * pad.height;
    for (let i = 0; i < n; i++) {
      const o = i * 4;
      let sum = 0, top = 0, shows = true;
      for (let c = 0; c < 3; c++) {
        const a = laidOnBareFloor(bw[o + c]!, bb[o + c]!, nw[o + c]!, nb[o + c]!);
        if (a === null) { shows = false; break; }
        sum += a;
        if (a > top) top = a;
      }
      if (!shows) continue;
      floor++;
      const m = sum / 3;
      if (m > mean) { mean = m; meanAt = i; }
      if (top > most) { most = top; mostAt = i; }
      if (m > cap) over++;
    }
    effectsDev.show(share);
    const st = shownState(), v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const listed: Record<string, number> = {};
    for (const it of (scene as unknown as { model: { out: { kind: string; look: string }[] } }).model.out) if (it.kind === 'shape' && looks.includes(it.look)) listed[it.look] = (listed[it.look] ?? 0) + 1;
    const at = (i: number): [number, number] => [i % pad.width, Math.floor(i / pad.width)];
    return { tick: st.clock.tick, cap, mean, meanAt: at(meanAt), most, mostAt: at(mostAt), over, floor, pixels: n, listed, rider: [Math.round(width / 2 + (st.rider.pos.x - v.x) * k), Math.round(height / 2 + (st.rider.pos.y - v.y) * k)], pxPerL: k };
  },
  /** The four pictures of `groundSum` at this tick as PNGs, for the proof: white and black floor, with the ground shapes and without. */
  groundFour(): string[] {
    const lands = [...LANDS];
    const flat = (colour: number): WorldPainter => (item, sink) => { sink.add('box', item.x, item.y, item.x2 * 2, item.y2 * 2, 0, colour, 1); };
    const cases = shapeCases().filter(([look]) => GROUND_SHAPE_LOOKS.includes(look));
    const none: WorldPainter = () => {};
    const out: string[] = [];
    for (const [colour, shapes] of [[0xffffff, true], [0x000000, true], [0xffffff, false], [0x000000, false]] as const) {
      for (const land of lands) register('ground', land, '', flat(colour));
      for (const [look, form] of cases) { if (shapes) unregister('shape', look, form); else register('shape', look, form, none); }
      effectsDev.show(0);
      out.push(canvas.toDataURL('image/png'));
    }
    for (const land of lands) unregister('ground', land, '');
    for (const [look, form] of cases) unregister('shape', look, form);
    return out;
  },
  /**
   * FOR A FILM OF THE PAGE (one picture a tick, every picture at the same share of its tick): the page tells the GAME'S painter of the Rime Glaive the way of
   * every glaive OF THE RIDE as the scene's T52 rev will (agent/scene-line-wall, src/scenes/level/model.ts: "it.angle = Math.atan2(seen.dx, ...); it.size2 =
   * Math.hypot(seen.dx, seen.dy)", the move from the tick before to this one; none on its first tick), reckoned from where the item stood in the picture
   * before. The scene of this main tells none. Where two pictures are not one tick apart the way is not told for that picture. Called after `paint(true)`.
   */
  tellGlaiveWays(): void {
    const game = rimeGlaive(frameInfo, settingNumber(GLAIVE_PART_SETTING), ticksOf(1), glaiveStepL());
    const seen = new Map<number, { now: number; x: number; y: number; dx: number; dy: number }>();
    register('shape', GLAIVE_LOOK, ANY, (item, sink) => {
      if (item.shape !== 'circle') return;
      const now = sink.now ?? 0;
      const m = seen.get(item.id);
      let dx = 0, dy = 0;
      if (m && m.now === now) { dx = m.dx; dy = m.dy; }
      else {
        if (m && Math.abs(now - m.now - 1) < 1e-6) { dx = item.x - m.x; dy = item.y - m.y; }
        seen.set(item.id, { now, x: item.x, y: item.y, dx, dy });
      }
      game(dx !== 0 || dy !== 0 ? { ...item, size2: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) } : item, sink);
    });
  },
  /**
   * FOR A FILM OF THE PAGE: the page shows the scene the Dead Fuse's pops OF THE RIDE as the scene will list them when it has its row (two items of
   * the kind burst a pop, looks `dead_fuse` under the bodies and `dead_fuse_smoke` over them; see `withPops`), each painted by the GAME'S painter
   * (deadfuse.ts). Called once, before the pictures.
   */
  tellDeadFuses(): void {
    popsTold = true;
    const ground = deadFusePainter('dead_fuse', frameInfo, deadFuseFacts, effects), smoke = deadFusePainter('dead_fuse_smoke', frameInfo, deadFuseFacts, effects);
    const markWas = lookFor('warning', NEUTRAL_LOOK, ''), shotWas = lookFor('shot', '', '');
    register('warning', NEUTRAL_LOOK, ANY, (it, sink) => {
      const p = popGroundOf.get(it.id);
      if (!p || p.id === it.id) (markWas ?? marksWarning)(it, sink);
      if (p) ground(popItem(p, need().state.clock.tick) as never, sink);
    });
    register('shot', ANY, ANY, (it, sink) => {
      const p = popSmokeOf.get(it.id);
      if (p) smoke(popItem(p, need().state.clock.tick) as never, sink); else shotWas?.(it, sink);
    });
  },
  /**
   * A STAND-IN POP for a still alone (see `stoodPops`): a Dead Fuse's pop of the card's own radius (`elite`: the elite's), its middle `dxL`, `dyL`
   * from the knight's place, gone off `ago` ticks before this tick, `id` its own count (which deals its puffs and its grit). Its hazard is written
   * as the rules write a pop's (src/sim/enemies/sapper.ts, `died`) but for the neutral mark, which a stand-in has none of. Called after
   * `tellDeadFuses`, on the tick of the still; `more` true lays it beside the stand-ins already laid on this tick. Returns its place as a point of
   * this window and its radius in pixels.
   */
  popHere(dxL: number, dyL: number, ago: number, id = 0, elite = false, more = false): { id: number; ago: number; px: number; py: number; rPx: number; radiusL: number; lifeTicks: number } {
    const st = need().state, now = st.clock.tick, life = deadFuseLifeTicks();
    const r = behaviourAttackNumber(DEAD_FUSE_CARD, elite ? 'eliteRadius_L' : 'radius_L');
    const x = st.rider.pos.x + dxL, y = st.rider.pos.y + dyL, at = now - ago;
    const hazard = {
      id, ownerId: -1, owner: 'enemies', attack: DEAD_FUSE_CARD.split(',')[0]!.trim(), class: 'Hit', phase: 'spent',
      shape: { kind: 'circle', x, y, r }, liveAt: at, endAt: at, once: true, raw: 0, effect: 'none',
      own: { hand: POP_HAND, stays: true, effect: 'none', at, waits: false },
    } as unknown as State['hazards'][number];
    const pop: PopSeen = { id, x, y, r, at, link: false, seen: now, hazard, view: { x: st.view.x, y: st.view.y, w: st.view.w, h: st.view.h } };
    stoodPops = { tick: now, pops: more && stoodPops && stoodPops.tick === now ? [...stoodPops.pops, pop] : [pop] };
    const k = Math.max(width / st.view.w, height / st.view.h);
    return { id, ago, px: Math.round((width / 2 + (x - st.view.x) * k) * 100) / 100, py: Math.round((height / 2 + (y - st.view.y) * k) * 100) / 100, rPx: Math.round(r * k * 100) / 100, radiusL: r, lifeTicks: life };
  },
  /** Takes the stand-in pops out of the picture again. */
  popsCleared(): void { stoodPops = null; },
  /** After `tellDeadFuses`: false shows the scene the state without the pops' items again (the twin of a still of the heap), true with them. */
  fusesShown(on: boolean): boolean { popsTold = on; return popsTold; },
  /** False: the scene is shown the state without the enemies' danger marks and shots, the pops' own kept (`dangerHidden`) or, with `popsToo`, left out as well; true: as it is. */
  dangerShown(on: boolean, popsToo = false): boolean { dangerHidden = !on; popsHidden = !on && popsToo; return on; },
  /** The pops going on this tick (from the tick each goes off to the end of its life), each with its place as a point of this window NOW and its age in ticks. */
  popsNow(): { id: number; ago: number; link: boolean; px: number; py: number; rPx: number }[] {
    const st = need().state, now = st.clock.tick, life = deadFuseLifeTicks();
    const k = Math.max(width / st.view.w, height / st.view.h);
    return [...popsSeen.values()].filter((p) => popAgo(p, now) >= 0 && popAgo(p, now) < life).map((p) => ({ id: p.id, ago: popAgo(p, now), link: p.link, px: Math.round(width / 2 + (p.x - st.view.x) * k), py: Math.round(height / 2 + (p.y - st.view.y) * k), rPx: Math.round(p.r * k) }));
  },
  /** Every pop of a Dead Fuse the page saw of the ride so far (watchPops), each with its place as a point of this window ON THE TICK OF ITS DEATH (the view as it stood then). */
  pops(): { id: number; at: number; seen: number; link: boolean; r: number; px: number; py: number; inView: boolean }[] {
    return [...popsSeen.values()].map((p) => {
      const k = Math.max(width / p.view.w, height / p.view.h);
      const px = width / 2 + (p.x - p.view.x) * k, py = height / 2 + (p.y - p.view.y) * k;
      return { id: p.id, at: p.at, seen: p.seen, link: p.link, r: p.r, px: Math.round(px), py: Math.round(py), inView: px >= 0 && px < width && py >= 0 && py < height };
    });
  },
  /** The weapons the page's rider takes where a hand offers one, the first named first; none: the first card of every hand. Said before the run is ridden. */
  want(list: string[]): string[] { wants = [...list]; return wants; },
  /** The weapons' shapes that began since the run's start, and what the knight carries now: weapon, form, rank. */
  shapes(): { begun: typeof begun; turns: typeof turns; build: { weapon: string; form: string; rank: number }[]; mutation: Record<string, number> } {
    return { begun, turns, mutation: { ...need().state.build.mutation }, build: need().state.build.weapons.map((w) => ({ weapon: String(w.item), form: String(w.form), rank: w.rank })) };
  },
  /** What was seen since the last call, with each place as a point of this window. */
  deaths(): { type: string; tick: number; px: number; py: number; guarded: boolean; inView: boolean; body?: string; form?: string }[] {
    const v = need().state.view;
    const k = Math.max(width / v.w, height / v.h);
    const out = seen.map((s) => {
      const px = width / 2 + (s.x - v.x) * k, py = height / 2 + (s.y - v.y) * k;
      return { type: s.type, tick: s.tick, px: Math.round(px), py: Math.round(py), guarded: s.guarded, inView: px >= 0 && px < width && py >= 0 && py < height, ...(s.body !== undefined ? { body: s.body, form: s.form ?? '' } : {}) };
    });
    seen = [];
    return out;
  },
  /**
   * The bodies in this window now, each with its place as a point of the window, its radius in pixels and the
   * statuses the rules say it shows (Enemy.shown of Contract 3): for the status marks' reference and proof.
   */
  bodies(): { id: number; body: string; form: string; px: number; py: number; rPx: number; shown: string[]; marks: string[] }[] {
    const st = shownState(), v = st.view;
    const k = Math.max(width / v.w, height / v.h);
    const out: { id: number; body: string; form: string; px: number; py: number; rPx: number; shown: string[]; marks: string[] }[] = [];
    for (const e of st.enemies) {
      const px = width / 2 + (e.pos.x - v.x) * k, py = height / 2 + (e.pos.y - v.y) * k;
      if (px < 0 || px >= width || py < 0 || py >= height) continue;
      out.push({ id: e.id, body: String(e.body), form: e.form, px: Math.round(px), py: Math.round(py), rPx: Math.round(e.radius * k * 10) / 10, shown: [...(e.shown ?? [])], marks: [...(e.slowMult < 1 ? ['slowed'] : []), ...(e.stunUntil > st.clock.tick ? ['stunned'] : []), ...(e.carriesGold ? ['gold'] : [])] });
    }
    return out;
  },
  /**
   * WHO STANDS ABOUT THE KNIGHT ON THIS STEP, for the search of a ride (the stills tool's `--crowd`; ./crowd.ts; the knight painter's row
   * kp131, Dec 13, 2026): the foes whose middle lies within `reachL` of his, by quarter, and those whose round overlaps his, by the STATE's
   * own places and radii (his round: `rider_body_radius_L`); the view's zoom as the state holds it; and the enemy danger marks of the
   * picture LAST SHOWN (the scene's own list, as `inMarkMask` reads it) whose shape holds his ground point. Reads; changes nothing.
   */
  crowdNow(reachL: number): CrowdNow {
    const st = need().state, at = st.rider.pos;
    const list = (scene as unknown as { model: { out: DrawItem[] } }).model.out;
    const marks = list.filter((it) => it.kind === 'hazard' && it.line !== true);
    const crowd = crowdAbout({ x: at.x, y: at.y, r: settingNumber('rider_body_radius_L') }, st.enemies.map((e) => ({ x: e.pos.x, y: e.pos.y, r: e.radius })), reachL);
    const marksUnder = marks.filter((it) => inHazardItem(it, at.x, at.y)).map((it) => it.look);
    return { ...crowd, tick: st.clock.tick, viewZoom: st.view.zoom, marksListed: marks.length, marksUnder, inMark: inMark(list.filter((it) => it.kind === 'hazard' || it.kind === 'shot'), at.x, at.y) };
  },
  /**
   * Whether a stand-in of `flashHere` stands at this tick. A still of it is drawn at the END of its tick (the
   * share 1), not at its start: the stand-in is laid at the knight's place of this tick under a fresh id, and
   * at the share 0 the scene lays the knight at his LAST place (he is eased from it) while a shape it sees for
   * the first time has no last place: one tick's ride apart, in a still alone (the scene's builder, Dec 4, 2026,
   * 12:26 AM MT: "after flashHere, draw the still with show(1) in place of show(0)"; in the game's own draw the
   * two are at one place).
   */
  standsNow(): boolean { return stood !== null && stood.tick === need().state.clock.tick; },
  show(alpha: number): { parts: number; pool: number; dynamicShapes: number; pictures: number; standIns: number; left: string[]; unpainted: Record<string, number>; painted: Record<string, number> } {
    scene.setDiagnostic('none');
    if (quarrelled) quarrelled.seen = { bodies: [], shots: [] };
    scene.draw(shownState(), alpha);
    // `groundShownAs`: the ground looks' layer shown at the page's strength, or at the scene's own again
    const shownAt = groundAs === null ? groundShownAt() : Math.floor(groundAs * CHANNEL_WHOLE) / CHANNEL_WHOLE;
    const lay = (c: Container): void => {
      if (c.label === GROUND_LAYER) for (const f of (c.filters ?? []) as unknown as { alpha?: number }[]) if (typeof f.alpha === 'number') f.alpha = shownAt;
      // since the scene's own texture (ground-cap.ts, Dec 5): the flat picture that shows it carries the strength; the page lays its own there for a sheet alone,
      // and only where it was asked (`groundShownAs`): with none asked the scene's own strength is left as the scene laid it
      if (c.label === CAP_SHOWN && groundAs !== null) c.alpha = shownAt;
      // where the scene shows the Censer's smoke by a second texture (the ground looks' texture is drawn INTO it: view.ts, SMOKE_LAYER), NO ground look at all
      // (`groundShownAs(0)`) is that picture at nothing too; any other strength asked leaves the smoke's picture as the scene laid it
      if (SMOKE_SHOWN_LABEL !== null && c.label === SMOKE_SHOWN_LABEL && groundAs === 0) c.alpha = 0;
      for (const child of c.children) lay(child as Container);
    };
    lay(top);
    stage.renderer.render(top);
    finish(stage);
    // The scene's own list of the stand-ins it can still lay (table.ts, standInIdsLeft), by id; and, of the
    // things this very picture listed (the model's list, read only), each kind, look and form for which the
    // register answers no painter: the scene's own test (table.ts, layItem), so what was laid by a stand-in.
    const listed = (scene as unknown as { model: { out: { kind: string; look: string; form: string }[] } }).model.out;
    const unpainted: Record<string, number> = {};
    const painted: Record<string, number> = {};
    for (const it of listed) {
      const into = lookFor(it.kind as never, it.look, it.form) ? painted : unpainted;
      const key = `${it.kind}|${it.look}|${it.form}`;
      into[key] = (into[key] ?? 0) + 1;
    }
    return { ...(scene as LevelView).counts(), standIns: scene.standIns().length, left: scene.standIns().map((x) => x.id), unpainted, painted };
  },
  /**
   * THE SCENE'S LIST OF THIS STEP, NO PICTURE (the search of `--hits` over many steps of a ride; `foesDrawn`, `loneHitDrawn` and `pointsDrawn` read what it
   * leaves): the scene's own draw of the state, as `show` calls it, and no more: the picture on the page stays the one drawn last. MEASURED Dec 13, 2026,
   * 12:33 to 12:39 PM MT (tree 23b5678e…): with `show` at every look, 1,471 looks of the wide window cost 387 s. Gives the tick listed.
   */
  listedNow(alpha: number): number {
    scene.setDiagnostic('none');
    if (quarrelled) quarrelled.seen = { bodies: [], shots: [] };
    scene.draw(shownState(), alpha);
    return need().state.clock.tick;
  },
  png(alpha: number): string {
    effectsDev.show(alpha);
    return canvas.toDataURL('image/png');
  },
  /** The picture's cut `w` by `h` px from (`x`, `y`), at its own size: for a film's stills, whose whole pictures would fill the disk (still.mjs proves a cut equal to the whole picture's own px before a film is made of cuts). */
  pngCut(alpha: number, x: number, y: number, w: number, h: number): string {
    effectsDev.show(alpha);
    const cut = document.createElement('canvas');
    cut.width = w; cut.height = h;
    const to = cut.getContext('2d');
    if (!to) return '';
    to.drawImage(canvas, -x, -y);
    return cut.toDataURL('image/png');
  },
  /**
   * Draw the moments in a row at `px` pixels a L, enlarged `zoom` times (nearest pixel, so the game's own
   * pixels show), on a ground of one colour. `body`: the painted Boar Raider under a death, dying by its own
   * painter at the same share of the death. Gives the PNG's data address and its size.
   */
  /** A sheet's offer: from now on the strips lay a big body's spray under these words in place of ../steel.ts BIG's (those not named stay the game's); null: the game's own painter again. Returns the words in force. */
  bigAs(words: Partial<BigWords> | null): BigWords {
    bigWords = words === null ? null : { ...BIG, ...words };
    return bigWords ?? BIG;
  },
  async strip(moments: StripMoment[], px: number, zoom: number, ground: number, under?: UnderKey): Promise<{ url: string; width: number; height: number; laid: string[][]; riseL: number }> {
    /** The page's own: the room a figure gets, in L, and where its feet stand in it; a big body gets more. */
    const roomy = moments.some((m) => m.what === 'big' || m.radius !== undefined);
    const CELL_W = roomy ? 2.4 : 1.6, CELL_H = roomy ? 2.0 : 1.5, FOOT = roomy ? 0.8 : 0.72;
    // the key of another painter's body under a big body's spray (a file of its branch, given by the caller):
    // its texture, and how far over its foot the middle of what is painted lies
    let key: Texture | null = null, riseL = 0;
    if (under) {
      const img = new Image();
      img.src = under.url;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let top = c.height, bottom = 0;
      for (let yy = 0; yy < c.height; yy++) for (let xx = 0; xx < c.width; xx++) if (d[(yy * c.width + xx) * 4 + 3]! > 0) { if (yy < top) top = yy; if (yy > bottom) bottom = yy; }
      riseL = (under.ay - (top + bottom) / 2) / under.pxPerL;
      key = Texture.from(c);
    }
    const w = Math.ceil(moments.length * CELL_W * px), h = Math.ceil(CELL_H * px);
    const alone = document.getElementById('strip') as HTMLCanvasElement;
    if (!app) { app = new Application(); await app.init({ canvas: alone, width: w, height: h, background: ground, antialias: false, preference: 'webgl', preserveDrawingBuffer: true }); app.stage.addChild(row); }
    app.renderer.resize(w, h);
    app.renderer.background.color = ground;
    row.removeChildren().forEach((c) => c.destroy());
    const r = paintedForL();
    const hz = settingNumber('sim_step_hz');
    const boar = regularBody(BOAR.id, BOAR.part);
    const boarPainter = regularPainter(boar, frameInfo);
    const painters: Record<StripMoment['what'], WorldPainter> = {
      death: steelDeath(frameInfo, effects, r, deathFacts()), hit: hitSpark(frameInfo, effects, r), guard: guardSpark(frameInfo, effects, r),
      big: bigWords ? bigDeathSprayWith(bigWords, frameInfo) : bigDeathSpray(frameInfo),
    };
    const laid: string[][] = [];
    moments.forEach((m, i) => {
      const names: string[] = [];
      const sink: WorldSink = {
        now: 0,
        add: () => { /* an effect lays no shape */ },
        picture: (name, x, y, sx, sy, rot, tint, alpha, ax = 0.5, ay = 0.5, add = false) => {
          const t = frame(name);
          if (!t) return;
          const s = new Sprite(t);
          s.anchor.set(ax, ay);
          s.position.set(x * px, y * px);
          s.scale.set((sx * px) / t.width, (sy * px) / t.height);
          s.rotation = rot;
          s.tint = tint;
          s.alpha = alpha;
          if (add) s.blendMode = 'add';
          row.addChild(s);
          names.push(name);
        },
      };
      const x = (i + 0.5) * CELL_W, y = FOOT * CELL_H;
      const way = (m.way ?? 0) * Math.PI * 2;
      const base = { id: m.id, x, y, x2: 0, y2: 0, size2: 0, angle: way, arc: 0, facing: 1, value: 1, flags: 0 } as const;
      const bodyL = m.radius ? settingNumber(m.radius) : r;
      if (m.way !== undefined) {
        // the page's own mark of where the knight stands: the blow goes from him to the body
        const far = bodyL + r * 2;
        row.addChild(new Graphics().circle((x - Math.cos(way) * far) * px, (y - Math.sin(way) * far) * px, r * 0.35 * px).fill({ color: 0x1a1a1a, alpha: 0.8 }));
      }
      if (m.what === 'death' && m.radius) row.addChild(new Graphics().circle(x * px, y * px, bodyL * px).stroke({ width: 1, color: 0x000000, alpha: 0.35 }));
      if (m.body) {
        // the body under the effect: dying by its own painter at the SAME TICK as the burst over it, or standing
        // where the moment is a hit. The scene shows a death's burst for the plan's Steel fade (deathBurstTicks),
        // longer than the body's death: from the death's end the body is gone and the burst is not, as in the game
        // (before Dec 10, 2026 this strip drew the body at the burst's share of the body's OWN death, so a body
        // stood under a burst that had outlived it).
        const lifeTicks = Math.min(boar.clips.death.ticks, hz);
        const burstTick = m.t * deathBurstTicks();
        if (m.what !== 'death') boarPainter({ ...base, kind: 'enemy', size: r, look: BOAR.id, form: 'regular', t: 0 } as WorldItem, { ...sink, now: 0 });
        else if (burstTick < lifeTicks) boarPainter({ ...base, kind: 'enemy', size: r, look: BOAR.id, form: 'regular', t: 0, deadAt: 0 } as WorldItem, { ...sink, now: burstTick });
      }
      if (m.what === 'big' && key && under) {
        // the giants' last death key under the spray, fading over the spray's life as its painter fades it
        // (src/world/bodies/big/big.ts of agent/world-giants: 1 - easeInOut of the share)
        const b = new Sprite(key);
        b.anchor.set(under.ax / key.width, under.ay / key.height);
        b.position.set(x * px, y * px);
        b.scale.set(((m.facing ?? 1) * px) / under.pxPerL, px / under.pxPerL);
        b.alpha = 1 - (m.t < 0.5 ? 2 * m.t * m.t : 1 - 2 * (1 - m.t) * (1 - m.t));
        row.addChild(b);
      } else if (m.what === 'big') {
        // the big body's size, a thin ring of its radius where it lies: the body is the giants' painter's
        const ring = new Graphics().circle(x * px, y * px, settingNumber('enemy_giant_body_radius_L') * px).stroke({ width: 1, color: 0x000000, alpha: 0.35 });
        row.addChild(ring);
      }
      // a big body's spray: the item its painter would hand over, the body's radius the giant's of the data
      const item = m.what === 'big'
        ? { ...base, y: y - riseL, kind: 'enemy', look: 'enemy_la1_giant_boar_raider', form: 'giant', size: settingNumber('enemy_giant_body_radius_L'), t: m.t, facing: m.facing ?? 1 }
        : m.what === 'death'
        ? { ...base, kind: 'burst', look: m.look ?? BOAR.id, form: m.form ?? 'regular', size: bodyL, t: m.t }
        : { ...base, kind: 'spark', look: m.what === 'guard' ? GUARD : '', form: '', size: settingNumber('pickup_collect_radius_L'), t: m.t };
      painters[m.what](item as WorldItem, sink);
      laid.push(names);
    });
    app.renderer.render(app.stage);
    if (zoom === 1) return { url: alone.toDataURL('image/png'), width: w, height: h, laid, riseL };
    const big = document.createElement('canvas');
    big.width = w * zoom; big.height = h * zoom;
    const c = big.getContext('2d')!;
    c.imageSmoothingEnabled = false;
    c.drawImage(alone, 0, 0, w * zoom, h * zoom);
    return { url: big.toDataURL('image/png'), width: w * zoom, height: h * zoom, laid, riseL };
  },
  /**
   * The Greatsword's cut on a flat ground at `px` pixels a L: a figure a moment, the rider facing the right of
   * the picture at the figure's middle (a disc of `rider_body_radius_L`, the page's own mark: the knight is
   * the rider's painter's). The sector is the data's: radius and arc of the rank, the middle of cut 1 to the
   * knight's left of the facing by half the arc less half of `w_greatsword_overlap_deg`, cut 2 mirrored, the
   * evolved third a whole circle from the facing, clockwise (game-plan/BALANCE-weapons.md l.124).
   */
  async swing(moments: SwingMoment[], px: number, ground: number): Promise<{ url: string; width: number; height: number; laid: string[][]; sectors: { r: number; arcDeg: number; midDeg: number; sense: number }[] }> {
    const DEG = Math.PI / 180;
    const reach = Math.max(...settingNumbers('w_greatsword_radius_L'), settingNumber('w_greatsword_radius_L_evolved'));
    /** The page's own: the room of a figure, a share more than the widest reach each way. */
    const ROOM = 1.18;
    const cell = 2 * reach * ROOM;
    const w = Math.ceil(moments.length * cell * px), h = Math.ceil(cell * px);
    const alone = document.getElementById('strip') as HTMLCanvasElement;
    if (!app) { app = new Application(); await app.init({ canvas: alone, width: w, height: h, background: ground, antialias: false, preference: 'webgl', preserveDrawingBuffer: true }); app.stage.addChild(row); }
    app.renderer.resize(w, h);
    app.renderer.background.color = ground;
    row.removeChildren().forEach((c) => c.destroy());
    const cutPainter = greatswordPainter(frameInfo);
    const boar = regularBody(BOAR.id, BOAR.part);
    const boarPainter = regularPainter(boar, frameInfo);
    const laid: string[][] = [];
    const sectors: { r: number; arcDeg: number; midDeg: number; sense: number }[] = [];
    moments.forEach((m, i) => {
      const names: string[] = [];
      const sink: WorldSink = {
        now: 0,
        add: () => { /* an effect lays no shape */ },
        picture: (name, x, y, sx, sy, rot, tint, alpha, ax = 0.5, ay = 0.5, add = false) => {
          const t = frame(name);
          if (!t) return;
          const sp = new Sprite(t);
          sp.anchor.set(ax, ay);
          sp.position.set(x * px, y * px);
          sp.scale.set((sx * px) / t.width, (sy * px) / t.height);
          sp.rotation = rot;
          sp.tint = tint;
          sp.alpha = alpha;
          if (add) sp.blendMode = 'add';
          row.addChild(sp);
          names.push(name);
        },
      };
      const x = (i + 0.5) * cell, y = cell / 2;
      const evolved = m.rank < 0;
      const r = evolved ? settingNumber('w_greatsword_radius_L_evolved') : settingNumbers('w_greatsword_radius_L')[m.rank]!;
      const arcDeg = evolved ? settingNumber('w_greatsword_arc_deg_evolved') : settingNumbers('w_greatsword_arc_deg')[m.rank]!;
      const lean = (arcDeg - settingNumber('w_greatsword_overlap_deg')) / 2;
      // the rider faces the right of the picture (the direction 0); his left is the top of the picture (y down)
      const round = m.cut === 3;
      const sense = m.cut === 2 ? -1 : 1;
      const mid = round ? 0 : m.cut === 1 ? -lean * DEG : lean * DEG;
      const half = round ? Math.PI : (arcDeg * DEG) / 2;
      sectors.push({ r, arcDeg: round ? 360 : arcDeg, midDeg: mid / DEG, sense });
      if (!m.alone) {
        const mark = new Graphics();
        mark.circle(x * px, y * px, settingNumber('rider_body_radius_L') * px).fill({ color: 0x2a2a30, alpha: 0.9 });
        mark.moveTo(x * px, y * px).lineTo((x + settingNumber('rider_body_radius_L') * 1.6) * px, y * px).stroke({ color: 0x2a2a30, width: 2, alpha: 0.9 });
        row.addChild(mark);
      }
      if (m.bodies) {
        // the page's own: where the bodies stand in the sector, as shares of the reach and of the half angle
        const size = paintedForL();
        for (const [rr, aa] of [[0.55, -0.6], [0.8, 0.1], [0.62, 0.7], [0.92, -0.35]] as const) {
          const at = mid + aa * (round ? 1 : half);
          boarPainter({ id: 40 + i, kind: 'enemy', x: x + Math.cos(at) * r * rr, y: y + Math.sin(at) * r * rr, x2: 0, y2: 0, size, size2: 0, angle: 0, arc: 0, facing: -1, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: 0 } as WorldItem, sink);
        }
      }
      if (m.shape) {
        const line = new Graphics();
        if (round) line.circle(x * px, y * px, r * px);
        else line.moveTo(x * px, y * px).arc(x * px, y * px, r * px, mid - half, mid + half).lineTo(x * px, y * px);
        line.stroke({ color: 0x101014, width: 1, alpha: 0.9 });
        row.addChild(line);
      }
      cutPainter({ id: i + 1, kind: 'trace', x, y, x2: 0, y2: 0, size: r, size2: 0, angle: mid, arc: half, facing: sense, look: 'greatsword', form: '', t: m.t, value: 0, flags: 0 } as WorldItem, sink);
      laid.push(names);
    });
    app.renderer.render(app.stage);
    return { url: alone.toDataURL('image/png'), width: w, height: h, laid, sectors };
  },
  /**
   * The other three starters on a flat ground at `px` pixels a L, a figure a moment, the rider a disc of
   * `rider_body_radius_L` (the page's own mark). Every size is the data's, read by name:
   *   lance: the lane from the rider along his facing (`facing` 1 right, -1 left), `reach` the jab's, the
   *          couched thrust's or the evolved couched thrust's length of the rank, the lane's width;
   *   flail: the ball at `turn` (a share of a turn, clockwise from the right) on the chain of the rank;
   *   arrow: the arrow flying at `turn`, a few rider's widths ahead of him;
   *   sunder: the burst the evolved Lance's line ends in, alone at the figure's middle (the rider is a whole
   *          line away and is not drawn), its radius the data's, `t` the share of its life.
   * `shape`: the outline of what hurts. `bodies`: boars in the way, for the size.
   */
  async starters(moments: StarterMoment[], px: number, ground: number): Promise<{ url: string; width: number; height: number; laid: string[][]; shapes: Record<string, number>[] }> {
    const riderR = settingNumber('rider_body_radius_L');
    /** The page's own: the room about a figure, in rider's radii. */
    const ROOM = 1.5;
    const span = (m: StarterMoment): { w: number; h: number; lengthL: number } => {
      if (m.what === 'lance') {
        const lengthL = m.reach === 'jab' ? settingNumbers('w_lance_jab_length_L')[m.rank]! : m.reach === 'couch' ? settingNumbers('w_lance_couch_length_L')[m.rank]! : settingNumber('w_lance_couch_length_L_evolved');
        return { w: lengthL + settingNumber('w_lance_lane_width_L') / 2 + riderR, h: settingNumber('w_lance_lane_width_L') * 4, lengthL };
      }
      if (m.what === 'flail') {
        const lengthL = m.rank < 0 ? settingNumber('w_flail_chain_L_evolved') : settingNumbers('w_flail_chain_L')[m.rank]!;
        const d = 2 * (lengthL + settingNumber('w_flail_ball_radius_L'));
        return { w: d, h: d, lengthL };
      }
      if (m.what === 'sunder') {
        const d = 2 * settingNumber('w_lance_burst_radius_L_evolved');
        return { w: d, h: d, lengthL: 0 };
      }
      return { w: riderR * 14, h: riderR * 14, lengthL: riderR * 5 };
    };
    const spans = moments.map(span);
    const cellW = Math.max(...spans.map((s) => s.w)) + 2 * ROOM * riderR, cellH = Math.max(...spans.map((s) => s.h)) + 2 * ROOM * riderR;
    const w = Math.ceil(moments.length * cellW * px), h = Math.ceil(cellH * px);
    const alone = document.getElementById('strip') as HTMLCanvasElement;
    if (!app) { app = new Application(); await app.init({ canvas: alone, width: w, height: h, background: ground, antialias: false, preference: 'webgl', preserveDrawingBuffer: true }); app.stage.addChild(row); }
    app.renderer.resize(w, h);
    app.renderer.background.color = ground;
    row.removeChildren().forEach((c) => c.destroy());
    const painters = { lance: lancePainter(frameInfo), flail: flailPainter(frameInfo), arrow: arrowPainter(frameInfo), sunder: sunderPainter(frameInfo) };
    const boar = regularBody(BOAR.id, BOAR.part);
    const boarPainter = regularPainter(boar, frameInfo);
    const laid: string[][] = [];
    const shapes: Record<string, number>[] = [];
    const LINE = { color: 0x101014, width: 1, alpha: 0.9 };
    moments.forEach((m, i) => {
      const names: string[] = [];
      const sink: WorldSink = {
        now: 0,
        add: () => { /* an effect lays no shape */ },
        picture: (name, x, y, sx, sy, rot, tint, alpha, ax = 0.5, ay = 0.5, add = false) => {
          const t = frame(name);
          if (!t) return;
          const sp = new Sprite(t);
          sp.anchor.set(ax, ay);
          sp.position.set(x * px, y * px);
          sp.scale.set((sx * px) / t.width, (sy * px) / t.height);
          sp.rotation = rot;
          sp.tint = tint;
          sp.alpha = alpha;
          if (add) sp.blendMode = 'add';
          row.addChild(sp);
          names.push(name);
        },
      };
      const s = spans[i]!;
      const facing = m.facing ?? 1;
      const turn = (m.turn ?? 0) * 2 * Math.PI;
      // the lance's rider stands at the lane's near end, the others at the figure's middle
      const x = m.what === 'lance' ? i * cellW + (facing > 0 ? ROOM * riderR + riderR : cellW - ROOM * riderR - riderR) : (i + 0.5) * cellW;
      const y = cellH / 2;
      const body = (bx: number, by: number, id: number): void => boarPainter({ id, kind: 'enemy', x: bx, y: by, x2: 0, y2: 0, size: paintedForL(), size2: 0, angle: 0, arc: 0, facing: -facing, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: 0 } as WorldItem, sink);
      const line = new Graphics();
      const item = { id: i + 1, kind: 'trace', x, y, x2: x, y2: y, size: 0, size2: 0, angle: turn, arc: 0, facing, look: m.what, form: '', t: m.t ?? 0, value: 0, flags: 0 };
      if (m.what === 'lance') {
        const half = settingNumber('w_lance_lane_width_L') / 2;
        const endX = x + facing * s.lengthL;
        if (m.bodies) { body(x + facing * s.lengthL * 0.55, y + half * 0.5, 60 + i); body(x + facing * s.lengthL * 0.95, y - half * 0.4, 80 + i); }
        // the rules' capsule: the lane's two sides and its two round ends
        line.moveTo(x, y - half).lineTo(endX, y - half).arc(endX, y, half, -Math.PI / 2, Math.PI / 2, facing < 0).lineTo(x, y + half).arc(x, y, half, Math.PI / 2, -Math.PI / 2, facing < 0);
        Object.assign(item, { x2: endX, size: half });
        shapes.push({ lengthL: s.lengthL, halfWidthL: half });
      } else if (m.what === 'flail') {
        const r = settingNumber('w_flail_ball_radius_L');
        const bx = x + Math.cos(turn) * s.lengthL, by = y + Math.sin(turn) * s.lengthL;
        if (m.bodies) { body(x + Math.cos(turn + 0.5) * s.lengthL, y + Math.sin(turn + 0.5) * s.lengthL, 60 + i); }
        line.circle(bx, by, r).circle(x, y, s.lengthL);
        Object.assign(item, { x: bx, y: by, x2: x, y2: y, size: r });
        shapes.push({ chainL: s.lengthL, ballRadiusL: r });
      } else if (m.what === 'sunder') {
        const r = settingNumber('w_lance_burst_radius_L_evolved');
        // boars in the burst, on its rim and out of it
        if (m.bodies) { body(x - r * 0.45, y + r * 0.2, 60 + i); body(x + r * 0.95, y - r * 0.3, 80 + i); body(x + r * 0.2, y - r * 1.25, 90 + i); }
        line.circle(x, y, r);
        Object.assign(item, { size: r, angle: 0 });
        shapes.push({ burstRadiusL: r, lifeTicks: sunderLifeTicks() });
      } else {
        const r = settingNumber('w_longbow_arrow_radius_L');
        const ax = x + Math.cos(turn) * s.lengthL, ay = y + Math.sin(turn) * s.lengthL;
        if (m.bodies) body(x + Math.cos(turn) * s.lengthL * 1.35, y + Math.sin(turn) * s.lengthL * 1.35, 60 + i);
        line.circle(ax, ay, r);
        Object.assign(item, { x: ax, y: ay, x2: ax - Math.cos(turn) * r, y2: ay - Math.sin(turn) * r, size: r });
        shapes.push({ arrowRadiusL: r });
      }
      if (!m.alone && m.what !== 'sunder') {
        const mark = new Graphics();
        mark.circle(x * px, y * px, riderR * px).fill({ color: 0x2a2a30, alpha: 0.9 });
        row.addChild(mark);
      }
      painters[m.what](item as WorldItem, sink);
      if (m.shape) { line.scale.set(px); line.stroke({ ...LINE, width: 1 / px }); row.addChild(line); } else line.destroy();
      laid.push(names);
    });
    app.renderer.render(app.stage);
    return { url: alone.toDataURL('image/png'), width: w, height: h, laid, shapes };
  },
  /**
   * The six weapons a run opens on a flat ground at `px` pixels a L, a figure a moment, the rider a disc of
   * `rider_body_radius_L` (the page's own mark). Every size is the data's, read by name (`rank` from 0, -1 the
   * evolved weapon):
   *   ball:    the Fireball's ball on its lob from the rider to a place ahead of him, `t` the share of the lob;
   *   blast:   its blast, radius of the rank; evolved: the middle blast and four more a child's offset away;
   *   horn:    the cone from the rider along the right of the picture, length and angle of the rank;
   *   bulwark: the wave round the rider, its front at `front` of the rank's radius (the rules grow it);
   *   bell:    a bolt on each of three bodies, the strike's radius;
   *   censer:  the circle round the rider, radius of the rank, at the tick `now`;
   *   curse:   the vine from the rider to a body and on to two more, each jump begun `gap` of a life after
   *            the one before, every jump within the range.
   * `shape`: the outline of what hurts. `bodies`: boars in the way, for the size.
   */
  async open(moments: OpenMoment[], px: number, ground: number): Promise<{ url: string; width: number; height: number; laid: string[][]; shapes: Record<string, number>[] }> {
    const riderR = settingNumber('rider_body_radius_L');
    const DEG = Math.PI / 180;
    /** The page's own: the room about a figure, in rider's radii. */
    const ROOM = 1.5;
    type Ranked = 'w_fireball_radius_L' | 'w_horn_length_L' | 'w_horn_angle_deg' | 'w_bulwark_radius_L' | 'w_censer_radius_L';
    const of = (name: Ranked, rank: number): number => (rank < 0 ? settingNumber(`${name}_evolved`) : settingNumbers(name)[rank]!);
    const span = (m: OpenMoment): { w: number; h: number; r: number } => {
      if (m.what === 'ball') { const r = of('w_fireball_radius_L', m.rank); return { w: r * 5, h: r * 2.4, r }; }
      if (m.what === 'blast') { const r = of('w_fireball_radius_L', m.rank); const d = 2 * (r + (m.rank < 0 ? settingNumber('w_fireball_child_offset_L') : 0)); return { w: d, h: d, r }; }
      if (m.what === 'horn') { const r = of('w_horn_length_L', m.rank); return { w: r + riderR, h: 2 * r * Math.sin((of('w_horn_angle_deg', m.rank) * DEG) / 2), r }; }
      if (m.what === 'bulwark') { const r = of('w_bulwark_radius_L', m.rank); return { w: 2 * r, h: 2 * r, r }; }
      if (m.what === 'bell') { const r = settingNumber('w_bell_strike_radius_L'); return { w: riderR * 14, h: riderR * 14, r }; }
      if (m.what === 'censer') { const r = of('w_censer_radius_L', m.rank); return { w: 2 * r, h: 2 * r, r }; }
      const r = settingNumber('w_curse_jump_range_L');
      return { w: r * 2.3, h: r * 1.3, r };
    };
    const spans = moments.map(span);
    const cellW = Math.max(...spans.map((s) => s.w)) + 2 * ROOM * riderR, cellH = Math.max(...spans.map((s) => s.h)) + 2 * ROOM * riderR;
    const w = Math.ceil(moments.length * cellW * px), h = Math.ceil(cellH * px);
    const alone = document.getElementById('strip') as HTMLCanvasElement;
    if (!app) { app = new Application(); await app.init({ canvas: alone, width: w, height: h, background: ground, antialias: false, preference: 'webgl', preserveDrawingBuffer: true }); app.stage.addChild(row); }
    app.renderer.resize(w, h);
    app.renderer.background.color = ground;
    row.removeChildren().forEach((c) => c.destroy());
    const painters = { ball: fireballFlightPainter(frameInfo), blast: fireballBlastPainter(frameInfo), horn: hornPainter(frameInfo), bulwark: bulwarkPainter(frameInfo), bell: bellPainter(frameInfo), censer: censerPainter(frameInfo), curse: cursePainter(frameInfo) };
    const boar = regularBody(BOAR.id, BOAR.part);
    const boarPainter = regularPainter(boar, frameInfo);
    const laid: string[][] = [];
    const shapes: Record<string, number>[] = [];
    moments.forEach((m, i) => {
      const names: string[] = [];
      const sink: WorldSink = {
        now: m.now ?? 0,
        add: () => { /* an effect lays no shape */ },
        picture: (name, x, y, sx, sy, rot, tint, alpha, ax = 0.5, ay = 0.5, add = false) => {
          const t = frame(name);
          if (!t) return;
          const sp = new Sprite(t);
          sp.anchor.set(ax, ay);
          sp.position.set(x * px, y * px);
          sp.scale.set((sx * px) / t.width, (sy * px) / t.height);
          sp.rotation = rot;
          sp.tint = tint;
          sp.alpha = alpha;
          if (add) sp.blendMode = 'add';
          row.addChild(sp);
          names.push(name);
        },
      };
      const s = spans[i]!;
      const t = m.t ?? 0;
      const y = cellH / 2;
      // the rider at the figure's middle, but at its left where the weapon goes out to the right
      const x = m.what === 'ball' || m.what === 'horn' || m.what === 'curse' ? i * cellW + ROOM * riderR + riderR : (i + 0.5) * cellW;
      const body = (bx: number, by: number, id: number, facing: 1 | -1 = -1): void => boarPainter({ id, kind: 'enemy', x: bx, y: by, x2: 0, y2: 0, size: paintedForL(), size2: 0, angle: 0, arc: 0, facing, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: 0 } as WorldItem, sink);
      const line = new Graphics();
      const item = (over: Partial<WorldItem>): WorldItem => ({ id: i + 1, kind: 'trace', x, y, x2: x, y2: y, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: m.what, form: '', t, value: 0, flags: 0, ...over } as WorldItem);
      const mark = (): void => {
        if (m.alone) return;
        const g = new Graphics();
        g.circle(x * px, y * px, riderR * px).fill({ color: 0x2a2a30, alpha: 0.9 });
        row.addChild(g);
      };
      const later: (() => void)[] = [];
      if (m.what === 'ball') {
        const far = s.r * 3.4;
        const bx = x + far * t;
        if (m.bodies) body(x + far, y, 60 + i);
        mark();
        line.circle(x + far, y, s.r);
        later.push(() => painters.ball(item({ x: bx, y, x2: bx - s.r / 10, y2: y, size: s.r }), sink));
        shapes.push({ radiusL: s.r, lobL: far });
      } else if (m.what === 'blast') {
        const off = m.rank < 0 ? settingNumber('w_fireball_child_offset_L') : 0;
        const at: [number, number][] = m.rank < 0 ? [[x, y], [x + off, y], [x, y + off], [x - off, y], [x, y - off]] : [[x, y]];
        if (m.bodies) { body(x - s.r * 0.5, y + s.r * 0.3, 60 + i, 1); body(x + s.r * 0.55, y - s.r * 0.2, 80 + i); body(x + s.r * 0.1, y + s.r * 0.8, 90 + i); }
        at.forEach(([bx, by], n) => { line.circle(bx, by, s.r); later.push(() => painters.blast(item({ id: i * 10 + n, x: bx, y: by, size: s.r }), sink)); });
        shapes.push({ radiusL: s.r, blasts: at.length, childOffsetL: off });
      } else if (m.what === 'horn') {
        const half = (of('w_horn_angle_deg', m.rank) * DEG) / 2;
        if (m.bodies) { body(x + s.r * 0.45, y - s.r * 0.12, 60 + i); body(x + s.r * 0.7, y + s.r * 0.22, 80 + i); body(x + s.r * 0.9, y - s.r * 0.3, 90 + i); }
        mark();
        line.moveTo(x, y).arc(x, y, s.r, -half, half).lineTo(x, y);
        later.push(() => painters.horn(item({ size: s.r, angle: 0, arc: half }), sink));
        shapes.push({ lengthL: s.r, angleDeg: (half * 2) / DEG });
      } else if (m.what === 'bulwark') {
        const front = s.r * (m.front ?? 1);
        if (m.bodies) { body(x + s.r * 0.75, y - s.r * 0.2, 60 + i); body(x - s.r * 0.6, y + s.r * 0.5, 80 + i, 1); body(x + s.r * 0.2, y + s.r * 0.85, 90 + i); }
        mark();
        line.circle(x, y, front);
        later.push(() => painters.bulwark(item({ size: front }), sink));
        shapes.push({ radiusL: s.r, frontL: front });
      } else if (m.what === 'bell') {
        const at: [number, number][] = [[x + riderR * 4, y + riderR * 3], [x - riderR * 3.5, y + riderR * 4.5], [x + riderR * 0.5, y + riderR * 5.5]];
        mark();
        at.forEach(([bx, by], n) => { if (m.bodies) body(bx, by, 60 + i * 10 + n, bx > x ? -1 : 1); line.circle(bx, by, s.r); later.push(() => painters.bell(item({ id: i * 10 + n, x: bx, y: by, size: s.r }), sink)); });
        shapes.push({ strikeRadiusL: s.r, bolts: at.length });
      } else if (m.what === 'censer') {
        later.push(() => painters.censer(item({ size: s.r }), sink));
        if (m.bodies) { later.push(() => { body(x + s.r * 0.7, y - s.r * 0.3, 60 + i); body(x - s.r * 0.5, y + s.r * 0.6, 80 + i, 1); body(x + s.r * 1.3, y + s.r * 0.5, 90 + i); }); }
        later.push(mark);
        line.circle(x, y, s.r);
        shapes.push({ radiusL: s.r });
      } else {
        const gap = m.gap ?? 0.5;
        const at: [number, number][] = [[x, y], [x + s.r * 0.8, y - s.r * 0.3], [x + s.r * 1.5, y + s.r * 0.25], [x + s.r * 2.05, y - s.r * 0.2]];
        mark();
        for (let n = 1; n < at.length; n++) {
          const [fx, fy] = at[n - 1]!, [tx, ty] = at[n]!;
          if (m.bodies) body(tx, ty, 60 + i * 10 + n);
          line.moveTo(fx, fy).lineTo(tx, ty);
          // the life of the n-th jump began (n - 1) gaps after the first
          const own = t - (n - 1) * gap;
          if (own >= 0 && own <= 1) later.push(() => painters.curse(item({ id: i * 10 + n, x: fx, y: fy, x2: tx, y2: ty, t: own }), sink));
        }
        shapes.push({ rangeL: s.r, jumps: at.length - 1 });
      }
      for (const lay of later) lay();
      if (m.shape) { line.scale.set(px); line.stroke({ color: 0x101014, width: 1 / px, alpha: 0.9 }); row.addChild(line); } else line.destroy();
      laid.push(names);
    });
    app.renderer.render(app.stage);
    return { url: alone.toDataURL('image/png'), width: w, height: h, laid, shapes };
  },
  /**
   * The field's small lights on a ground of one colour at `px` pixels a L: a row a look, a figure a share of
   * its life. The sizes are the scene's own (the rider's radius, the reach a pickup is taken at, a chest's by
   * `chestRatio`, which the caller reads of the scene's stand-in style). The dark disc: the rider, where the
   * ring follows him; the small dark dot: the place of the thing taken.
   */
  async rings(looks: RingLook[], shares: number[], px: number, ground: number, chestRatio: number): Promise<{ url: string; width: number; height: number; laid: string[][]; sizes: Record<string, number> }> {
    const riderR = settingNumber('rider_body_radius_L'), loose = settingNumber('pickup_collect_radius_L');
    /** The page's own: the room of a figure, in rider's radii. */
    const CELL = 9 * riderR;
    const w = Math.ceil(shares.length * CELL * px), h = Math.ceil(looks.length * CELL * px);
    const alone = document.getElementById('strip') as HTMLCanvasElement;
    if (!app) { app = new Application(); await app.init({ canvas: alone, width: w, height: h, background: ground, antialias: false, preference: 'webgl', preserveDrawingBuffer: true }); app.stage.addChild(row); }
    app.renderer.resize(w, h);
    app.renderer.background.color = ground;
    row.removeChildren().forEach((c) => c.destroy());
    const laid: string[][] = [];
    const sizes: Record<string, number> = {};
    looks.forEach((look, j) => {
      const painter = ringPainter(look, frameInfo);
      const follows = look === 'heal' || look === 'level' || look === 'revive';
      const size = follows ? riderR : look === 'chest' ? loose * chestRatio : loose;
      sizes[look] = size;
      shares.forEach((t, i) => {
        const names: string[] = [];
        const x = (i + 0.5) * CELL, y = (j + 0.5) * CELL;
        const g = new Graphics();
        g.circle(x * px, y * px, (follows ? riderR : riderR / 6) * px).fill({ color: 0x2a2a30, alpha: 0.9 });
        row.addChild(g);
        const sink: WorldSink = {
          now: 0,
          add: () => { /* an effect lays no shape */ },
          picture: (name, sx0, sy0, sx, sy, rot, tint, alpha, ax = 0.5, ay = 0.5, add = false) => {
            const tex = frame(name);
            if (!tex) return;
            const sp = new Sprite(tex);
            sp.anchor.set(ax, ay);
            sp.position.set(sx0 * px, sy0 * px);
            sp.scale.set((sx * px) / tex.width, (sy * px) / tex.height);
            sp.rotation = rot;
            sp.tint = tint;
            sp.alpha = alpha;
            if (add) sp.blendMode = 'add';
            row.addChild(sp);
            names.push(name);
          },
        };
        painter({ id: j * 100 + i + 1, kind: 'ring', x, y, x2: x, y2: y, size, size2: 0, angle: 0, arc: 0, facing: 1, look, form: '', t, value: 0, flags: 0 } as WorldItem, sink);
        laid.push(names);
      });
    });
    app.renderer.render(app.stage);
    return { url: alone.toDataURL('image/png'), width: w, height: h, laid, sizes };
  },
};
declare global { interface Window { effectsDev: typeof effectsDev } }
window.effectsDev = effectsDev;
