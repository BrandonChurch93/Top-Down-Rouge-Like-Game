// The effects of the field. `installEffects()` names their painters in the register of src/world/ for the
// pack that holds their frames (`common`: a hit looks the same in every land), so that a spark or a death is
// painted only while that pack's textures stand; before, and where the pack is not on disk, the scene lays
// its stand-ins (`level.weapon.spark`, `level.guard.spark`, `level.burst`, `level.ring`).
//
// The rows of the seam they answer (src/scenes/level/model.ts, onEvent): kind `spark`, look '' for a weapon's
// hit, 'guard' for a hit a guard halved and 'smite' for a hit that took the Smite bonus (R76); kind `burst`, the look being the dead body's form; kind `ring`,
// the look one of rings.ts' RING_LOOKS (a hit on the rider is the marks' painter's).
import * as world from '../index';
import * as bodies from '../bodies/index';
import type { WorldKind, WorldPainter, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber, enemyAttackNumber, enemyCardNumber, kitCardDurationS, kitCardNumber, kitNumber, proseNumber, settingFlag, settingNumber, settingNumbers } from '../../data/index';
import type { BehaviourAttackCard, EnemyAttackCard } from '../../data/index';
import { settingWord } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { KEEP } from '../floors/look';
import { eliteClipTable, regularClipTable } from '../bodies/plan';
import { greatswordCut } from './greatsword';
import { BELL_PART_SETTING, BULWARK_PART_SETTING, CENSER, CENSER_PART_SETTING, CURSE_PART_SETTING, FIREBALL_PART_SETTING, HORN_PART_SETTING, bellBolt, bulwarkWave, censerSmoke, curseVine, fireballBlast, fireballFlight, hornGust } from './open';
import type { DeathFacts, EffectSettings, FrameBook } from './steel';
import { RINGS_PART_SETTING, RING_LOOKS, ringLight } from './rings';
import type { RingLook } from './rings';
import { SMITE, smiteSpark } from './smite';
import { ARROW_PART_SETTING, FLAIL_PART_SETTING, LANCE_FRAMES, LANCE_PART_SETTING, SUNDER_PART_SETTING, arrowFlight, flailBall, lanceThrust, sunderBurst } from './starters';
import { MUSTER_BAND_FORM, MUSTER_BAND_KIND, MUSTER_BAND_LOOK, musterBand } from './muster';
import { greatswordReach, lanceBand } from './reach';
import { bigDeathSpray as steelBigSpray, bigDeathSprayWith as steelBigSprayWith, guardSpark, hitSpark, PART, steelDeath } from './steel';
import type { BigWords } from './steel';
import { WINGS, frostBreath, mutationShapeLines, pushStreak, rotBurst, sporePuff, steelPulse, stormSparks, trailFire } from './mutations';
import type { BodyBox, BodyBoxOf, FrostStage } from './mutations';
import { RALLIED_LOOK, STATUS_KIND, STATUS_LOOKS, rallyPennant, statusMark } from './status';
import type { PennantFacts } from './status';
import type { StatusFacts, StatusLook } from './status';
import { SWING_KIND, hookSwing } from './swing';
import type { HookLook, SwingFacts } from './swing';
import { RALLY_LOOK, rallyAura } from './banner';
import { KEGS, KEG_KIND, KEG_LOOKS, kegBlastLife, kegPainter } from './kegs';
import { DEAD_FUSE_CARD, DEAD_FUSE_KIND, DEAD_FUSE_LOOKS, deadFuseLife, deadFusePainter } from './deadfuse';
import type { DeadFuseFacts } from './deadfuse';
import { STRAY_KIND, STRAY_LOOKS, coinDropTicks, coinLifeTicks, strayPainter } from './strays';
import { GREAT_KIND, GREAT_LOOKS, greatBurstLife, greatPainter } from './great';
import type { GreatFacts } from './great';
import type { StrayFacts } from './strays';
import type { KegFacts } from './kegs';
import { shotPainter } from './shots';
import { pyreRing } from './pyre';
import { EAGLE_BOLT_SETTING, FALCON_PART_SETTING, stormFalcon } from './falcons';
import { GLAIVE_PART_SETTING, glaiveStepL, rimeGlaive } from './glaive';
import { HATCHET_PART_SETTING, cinderHatchet } from './hatchets';
import { HOOF_DUST_LOOK, hoofDust } from './hoof';
import { huntArrow, huntMark } from './hunt';
import { iceRing, iceShatter } from './maelstrom';
import { SHUFFLE_DUST_LOOK, shuffleDust } from './ogre';
import { saintsRay } from './ray';
import { CATHEDRAL, CATHEDRAL_AREA_CAP_SETTING, CATHEDRAL_MOST_SETTING, CATHEDRAL_PART_SETTING, CATHEDRAL_TICK_SETTING, cathedralSmoke, cathedralStar } from './cathedral';
import { COMET_AREA_CAP_SETTING, COMET_BLAST_SETTING, COMET_PART_SETTING, cometFlail } from './comet';
import { MIRE_AREA_CAP_SETTING, MIRE_PART_SETTING, MIRE_SPREAD_SETTING, plagueMire } from './mire';
import { MAW_PART_SETTING, SNARE_PART_SETTING, ironSnare } from './snares';
import { STONE_BOUNCE_LOOK, STONE_PART_SETTING, planShadow, runeStone, stoneBounce } from './stones';
import { unbrokenWave } from './unbroken';
import { lightLeft, shapeLines } from './weapons';
import type { ShapeFacts, ShapeLine } from './weapons';

/** The pack the effects' frames lie in (assets-src/fx-steel/part.json). */
export const PACK = 'common';
/** The look of a spark of a hit a guard halved (src/scenes/level/kinds.ts, SPARK_GUARD). */
export const GUARD = 'guard';
/** Whole hundredths in one: a unit of share, not a number of the game. */
const PER_CENT = 100;

/** The radius the pieces were painted for: the setting part.json names as the part's size. */
export function paintedForL(): number {
  return settingNumber('enemy_fodder_body_radius_L');
}

/** The largest radius the pack keeps the pieces' pixels for: the setting part.json names as `upTo`. */
export function packedUpToL(): number {
  return settingNumber('enemy_elite_body_radius_L');
}

/** The two settings at their start, as the plan gives them (src/data/settings.json). */
export function settingsAtStart(): EffectSettings {
  return { blood: settingFlag('blood_effects'), brightness: settingNumber('vfx_brightness_pct') / PER_CENT, dust: dustKept(settingWord('graphics_quality')) };
}

/** The radius the Greatsword's pieces were bent for: the setting assets-src/fx-greatsword/part.json names. */
export function swingPaintedForL(): number {
  return settingNumber('w_greatsword_radius_L_evolved');
}

/** The arcs of the Greatsword the data names, each once, rising: the pieces are bent for these (cut.py reads the same two settings). */
export function arcsOfTheData(): number[] {
  return [...new Set([...settingNumbers('w_greatsword_arc_deg'), settingNumber('w_greatsword_arc_deg_evolved')])].sort((a, b) => a - b);
}

/**
 * The spray at the end of a big body's death (the Giant Boar Raider's), for the big bodies' painter to call
 * after its last death key: with the body's own item, x and y = where the spray rises, size = the body's
 * radius, t = the share of the spray's life, facing = the body's. It is no row of the seam (the scene lists a
 * burst at the tick of the death and for its own short life; a giant's spray comes after the hitstop and the
 * keys, which only the body's painter knows). Lays nothing until the pack `common` is entered.
 */
export function bigDeathSpray(book?: FrameBook): WorldPainter {
  const pack = book ?? (world as Sheets).frameInfo;
  return steelBigSpray(pack ?? (() => null), effects, paintedForL(), packedUpToL(), STONE);
}

/** bigDeathSpray under the words given (steel.ts, BigWords): a sheet's offer on the dev page; the game calls bigDeathSpray. */
export function bigDeathSprayWith(words: BigWords, book?: FrameBook): WorldPainter {
  const pack = book ?? (world as Sheets).frameInfo;
  return steelBigSprayWith(words, pack ?? (() => null), effects, paintedForL(), packedUpToL(), STONE);
}

/**
 * The painters of the other three starters over a frame book (the pack's `frameInfo`), each with the size its
 * part.json names, read by name. As the Greatsword's cut, they answer no row of the seam yet.
 */
export function lancePainter(book: FrameBook): WorldPainter {
  return lanceThrust(book, effects, settingNumber(LANCE_PART_SETTING));
}
/**
 * The ticks the Sunder's burst is shown, for the fit of weapons.ts. PICK (game-plan/BALANCE-weapons.md l.219, the couched thrust "ends
 * in a light burst"; `w_lance_hit_s`, the time the thrust hurts): the burst is the end of the thrust and is
 * seen as long as a thrust hurts. The rules give the burst itself one tick, which no eye sees.
 */
export function sunderLifeTicks(): number {
  return ticksOf(settingNumber('w_lance_hit_s'));
}
export function sunderPainter(book: FrameBook): WorldPainter {
  return sunderBurst(book, effects, settingNumber(SUNDER_PART_SETTING));
}
export function flailPainter(book: FrameBook): WorldPainter {
  return flailBall(book, effects, settingNumber(FLAIL_PART_SETTING));
}
export function arrowPainter(book: FrameBook): WorldPainter {
  return arrowFlight(book, settingNumber(ARROW_PART_SETTING));
}

/** The whole angles of the Frost Horn's cone the data names, in degrees, each once, rising: the pieces are bent for these (assets-src/fx-horn/cut.py reads the same two settings). */
export function hornAnglesOfTheData(): number[] {
  return [...new Set([...settingNumbers('w_horn_angle_deg'), settingNumber('w_horn_angle_deg_evolved')])].sort((a, b) => a - b);
}
/** The ticks of the rules in which the Censer's smoke turns once: so many of its slowest gap between two ticks of damage (open.ts, CENSER.ticksATurn). */
export function censerTurnTicks(): number {
  return ticksOf(Math.max(...settingNumbers('w_censer_tick_s'))) * CENSER.ticksATurn;
}

/**
 * The painters of the six weapons a run opens over a frame book (the pack's `frameInfo`), each with the size
 * its part.json names, read by name. As the Greatsword's cut, they answer no row of the seam yet.
 */
export function fireballBlastPainter(book: FrameBook): WorldPainter {
  return fireballBlast(book, effects, settingNumber(FIREBALL_PART_SETTING));
}
export function fireballFlightPainter(book: FrameBook): WorldPainter {
  return fireballFlight(book, effects, settingNumber(FIREBALL_PART_SETTING));
}
export function hornPainter(book: FrameBook): WorldPainter {
  return hornGust(book, effects, hornAnglesOfTheData(), settingNumber(HORN_PART_SETTING));
}
export function bulwarkPainter(book: FrameBook): WorldPainter {
  return bulwarkWave(book, effects, settingNumber(BULWARK_PART_SETTING));
}
export function bellPainter(book: FrameBook): WorldPainter {
  return bellBolt(book, effects, settingNumber(BELL_PART_SETTING));
}
/**
 * The most the Censer's smoke is laid at where no danger mark lies under it: its own setting, by name
 * (kit/addenda/049, rule 5: "the smoke's painter is handed this setting by name"; rule 1: base and evolved).
 * Every other ground effect of this folder is handed `weapon_ground_alpha_max` (rule 3). What the scene shows
 * of it, and how it holds the smoke down inside a mark, is the scene's (rules 2 and 5).
 */
export const CENSER_MOST_SETTING = 'censer_smoke_alpha_max_outside_mark';
export function censerPainter(book: FrameBook): WorldPainter {
  return censerSmoke(book, effects, settingNumber(CENSER_PART_SETTING), censerTurnTicks(), settingNumber(CENSER_MOST_SETTING));
}
/**
 * The ticks one strike of the Blight Curse is shown, for the fit of weapons.ts. PICK (the rules give a
 * thread one tick; game-plan/BALANCE-weapons.md l.102 names the time BETWEEN two, `w_curse_jump_gap_s`, and
 * none for how long one is seen): as long as every other shape of one tick, `sunderLifeTicks`.
 */
export function curseLifeTicks(): number {
  return sunderLifeTicks();
}
export function cursePainter(book: FrameBook): WorldPainter {
  return curseVine(book, effects, settingNumber(CURSE_PART_SETTING));
}

/** The painter of the spark of a hit that took the Smite bonus (the scene's look `smite`), over a frame book. */
export function smiteSparkPainter(book: FrameBook): WorldPainter {
  return smiteSpark(book, effects, paintedForL());
}

/** The painter of one of the field's small lights (a gem or a pickup taken, a chest dropped, a heal, a level, a revive) over a frame book. */
export function ringPainter(look: RingLook, book: FrameBook): WorldPainter {
  return ringLight(look, book, effects, settingNumber(RINGS_PART_SETTING));
}

/**
 * The painter of a Greatsword's cut over a frame book (the pack's `frameInfo`). It answers no row of the seam
 * yet: the scene lists no item for a weapon's shape (CONTRACT 3's `state.shapes`) until that is asked and
 * built, so `installEffects()` does not name it and the dev page lays it itself.
 */
export function greatswordPainter(book: FrameBook): WorldPainter {
  return greatswordCut(book, effects, arcsOfTheData(), swingPaintedForL());
}

let current: EffectSettings = settingsAtStart();
const shareOfPct = (pct: number): number => { const share = pct / PER_CENT; return share < 0 ? 0 : share > 1 ? 1 : share; };
/**
 * The player's choice of `blood_effects` and `vfx_brightness_pct` (in hundredths, as the setting is written),
 * said here by whoever holds the player's settings while the seam's sink does not carry them. Since
 * kit/REQUESTS.md R14 the sink does (`sink.blood`, `sink.brightnessPct`, src/contracts/world.ts l.179 to
 * l.184): what the sink says is read first, and this is what stands where the sink says nothing.
 */
export function setEffects(blood: boolean, brightnessPct: number, quality?: string): void {
  // The setting's own range (GAME-PLAN-settings.md l.34) is kept where the player sets it; here only a share.
  // The word of `graphics_quality` is the sink's (`sink.quality`); said here it stands where the sink has none.
  current = { blood, brightness: shareOfPct(brightnessPct), dust: quality !== undefined ? dustKept(quality) : current.dust };
}
/**
 * The settings a painter reads for the picture it lays into `sink`: the sink's own word of each (R14), each
 * for itself; where the sink has none, what `setEffects` said last; where nobody said anything, the plan's
 * start (src/data/settings.json).
 */
export function effects(sink?: Pick<WorldSink, 'blood' | 'brightnessPct' | 'quality'>): EffectSettings {
  if (!sink || (sink.blood === undefined && sink.brightnessPct === undefined && sink.quality === undefined)) return current;
  return {
    blood: sink.blood ?? current.blood,
    brightness: sink.brightnessPct !== undefined ? shareOfPct(sink.brightnessPct) : current.brightness,
    dust: sink.quality !== undefined ? dustKept(sink.quality) : current.dust,
  };
}

/**
 * The share of the cosmetic dust and the loose embers a word of `graphics_quality` keeps
 * (game-plan/GAME-PLAN-settings.md l.41; the plan names no share). PICK: the shares the floors' painter
 * picked for the ground's decals (`KEEP`, src/world/floors/look.ts l.50), read from there and typed nowhere
 * else, so that one word thins the ground and the dust alike; a word nobody knows keeps all.
 */
export function dustKept(quality: string): number {
  return KEEP[quality] ?? 1;
}

/**
 * The bodies of stone: they throw grit, never blood, whatever the setting (kit/REQUESTS.md R16 gives a burst
 * its body's id of the data).
 * PICK (game-plan/ENEMIES-rosters.md l.52 "grey carved-stone hound", l.38 the Giant Gargoyle Hound's "mossy
 * stone body", l.100 the Rookery Gargoyle's "grey stone winged beast"; game-plan/ENEMIES-bosses.md l.695 the
 * Battlement Gargoyle, "a winged moss-stone gargoyle"; the plan names no field for what a body
 * is made of, and the bodies' painter asked grit for the hound, Dec 3, 2026, 3:08 AM MT): the gargoyles of the
 * land of the look sample, by their ids of the data.
 */
export const STONE: ReadonlySet<string> = new Set([
  'enemy_la1_gargoyle_hound', 'enemy_la1_giant_gargoyle_hound', 'enemy_la1_rookery_gargoyle', 'enemy_la1_battlement_gargoyle',
]);
/**
 * The share of a death's shown burst the death itself takes: the shortest death of the plan's Clip table
 * (game-plan/ENEMIES-behaviours.md l.629, the row Death: a regular's and an elite's) against the life the scene
 * shows a death's burst for, the plan's Steel fade (`steel_blood_fade_s`, l.63; src/scenes/level/kinds.ts,
 * deathBurstTicks). Each read by its name; 1 where the fade is no longer than the death.
 * PICK (src/scenes/level/kinds.ts l.2073, deathBurstTicks; game-plan/ENEMIES-behaviours.md l.63): the setting is
 * read here by the name the scene reads, not imported from the scene, which itself builds on this folder; a test
 * holds the two equal (tests/world/effects/flashes.test.ts). To undo: this function.
 * PICK (game-plan/ENEMIES-behaviours.md l.629; O1056, "last no longer than the death"): the SHORTEST death for
 * every form, as the burst lived before Dec 7, 2026 (one life for every death, the scene's word), so that the
 * cut, the fan and the rot stand tick for tick as they were approved. To undo: read the form's own row.
 */
export function deathClipShare(): number {
  const life = ticksOf(settingNumber('steel_blood_fade_s'));
  const death = Math.min(ticksOf(regularClipTable().deathS), ticksOf(eliteClipTable().deathS));
  return life > death && death > 0 ? death / life : 1;
}
/** What a death's painter is told of the bodies, and of the life the scene shows the burst for. */
export function deathFacts(): DeathFacts {
  return { dry: STONE, upToL: packedUpToL(), clipShare: deathClipShare() };
}

/**
 * The box of a dying body's picture, asked of the bodies' painter where its answer stands (src/world/bodies/index.ts,
 * `deathBoxL`: the seam of BUILD-47 2, agreed by mail on the morning of Dec 4, 2026; one owner a file, the
 * function is the bodies'). Read where it stands, so that this file builds on a tree that has it and on one that has
 * not: null there, and for a body that folder does not paint, and the burst keeps to the disc of the body's radius.
 */
export const bodyBoxOf: BodyBoxOf = (look, form) => {
  const ask = (bodies as { deathBoxL?: (look: string, form: string) => BodyBox | null }).deathBoxL;
  return ask ? ask(look, form) : null;
};

/**
 * What the register is given for a `burst`: the death's own pieces (steel.ts), and over them, on a body the
 * blight's spread burst from, the rot's flash and its splash inside that body's picture (mutations.ts, rotBurst).
 */
export function deathPainter(book: FrameBook, boxOf: BodyBoxOf = bodyBoxOf): WorldPainter {
  const death = steelDeath(book, effects, paintedForL(), deathFacts());
  const rot = rotBurst(book, effects, boxOf, deathClipShare());
  return (item, sink): void => { death(item, sink); rot(item, sink); };
}

/** The numbers of the data the weapons' fit reads (weapons.ts, ShapeFacts), each by its name. */
export function shapeFacts(): ShapeFacts {
  const lob = settingNumber('w_fireball_lob_s'), windup = settingNumber('w_fireball_windup_s');
  return { fireballHitTicks: ticksOf(settingNumber('w_fireball_hit_s')), fireballLobShare: lob + windup > 0 ? lob / (lob + windup) : 1, sunderLifeTicks: sunderLifeTicks(), curseLifeTicks: curseLifeTicks() };
}
/**
 * The painters of the knight's weapons for the scene's kind `shape` (kit/REQUESTS.md R24), a line a weapon:
 * look = the weapon's id of the data, in every form.
 */
/**
 * THE LOOKS THAT WAIT ON THE LEAD'S LOOK: built and tested (their lines stand in `weaponLines`, their tests run
 * on them, the dev page draws them for a sheet), and NOT handed to the game's register, by the lead's words of
 * Dec 6, 2026: 2:27 AM MT, the Pyre Nova, "No hand-in before a look of mine at the sheets"; 3:29 AM MT, "A thing
 * I said waits on a look of mine does not ride before that look". A name leaves this list when the lead has
 * looked; until then the game draws that look as it did before the painter was written.
 * AND THE STORM FALCONS, since Dec 9, 2026 (the lead, 3:57 AM MT, of the looks of the weapons that had no line:
 * "Each new look goes on the list of looks that wait on my look and rides in no round before it").
 * AND THE SAINT'S RAY, by the same order, since the same day (ray.ts).
 * AND THE IRON SNARES, by the same order, since the same day (snares.ts).
 * AND THE PLAGUE MIRE, since the same day (mire.ts; the lead, 9:11 AM MT: "plague_mire goes on the list of looks
 * that wait, so the game draws as today").
 * AND THE COMET FLAIL, by the order of 3:57 AM, since the same day (comet.ts).
 * AND THE CATHEDRAL OF DAWN, by the same order, since the same day (cathedral.ts).
 * THE STORM FALCONS HAVE LEFT IT, base and evolved together (the lead's ruling of Dec 9, 2026, 9:05 AM MT, row
 * O2275: "storm_falcons leaves the list base and evolved TOGETHER, in ONE sha of yours over the packers C, with
 * the test that holds it, and never before the pictures of the evolved bird stand in the common pack"): over
 * the packer's head 179327d9a7dac1ce9a6aa2e32ebc666600573517, whose common pack holds the Eagles' five frames
 * (tests/world/effects/falcons.test.ts holds both). His word on the look is given on the sheet of that sha.
 * THE SAINT'S RAY HAS LEFT IT, base and evolved together, by the lead's RULE 24 of Dec 9, 2026, 1:08 PM MT ("(1)
 * YOU DECIDE INSIDE YOUR OWN PIECE by the kit and the plan: looks inside your files"; "(4) ... A question of
 * yours still open with me that lies inside your piece: your own pick stands, build on it"): MY PICK, written in
 * work/reports/effects_painter.md. It lays no frame of a pack (tests/world/effects/ray.test.ts holds it).
 * THE PYRE NOVA HAS LEFT IT, base and evolved together, as built (the lead's fx20 of Dec 9, 2026, 1:51 PM MT:
 * "THE PYRE NOVA: my hold is lifted; your pick stands (it leaves the list as built, one sha with its test and a
 * sheet from the pack, after the Ray)"). Its two pictures, the one-sided flame and the Fireball's embers, stand
 * in the common pack (tests/world/effects/pyre.test.ts holds both). A working look, as every look of this list
 * that has left it: none is called finished before Brandon has approved the look sample (the same mail's guard).
 * THE WILD HUNT NEVER STOOD ON IT (RULE 24 (1), MY PICK, written in work/reports/effects_painter.md): every
 * picture it lays stood in the common pack before its painter was named (the falcon and its edge, the Thunder
 * Bell's crackle, the Longbow's arrow; tests/world/effects/hunt.test.ts holds it). A working look as the others.
 * THE IRON SNARES HAVE LEFT IT, base and the Maw of the Pit together (RULE 24 (1) and (4), MY PICK, written in
 * work/reports/effects_painter.md; my record of Dec 9, 1:41 PM (5): "Each look leaves the list in one sha with its
 * test and a sheet from the pack, as the Falcons did"): its two pictures, the trap and the Maw's jaws, stand in
 * the shared pack since the sheets builder's f7e6cb2c (tests/world/effects/snares.test.ts holds both), and the
 * scene lists its circles on the ground (src/scenes/level/kinds.ts, GROUND_SHAPE_LOOKS). The iron stays at the
 * plan's cap (game-plan/BALANCE-weapons.md l.1211 names the snares). A working look, as the others.
 * THE PLAGUE MIRE HAS LEFT IT, base and the Drowned Fen together (RULE 24 (1) and (4), MY PICK, written in
 * work/reports/effects_painter.md, as the Iron Snares left): its two pictures, the pool and the Fen's surface,
 * stand in the shared pack since the sheets builder's f7e6cb2c, and the scene lists its circles among the ground
 * looks, in the one capped layer (tests/world/effects/mire.test.ts holds both). The pool stays at the plan's cap
 * (game-plan/BALANCE-weapons.md l.1211 names the Plague Mire's pools). A working look, as the others.
 * THE COMET FLAIL HAS LEFT IT (RULE 24 (1) and (4), MY PICK, written in work/reports/effects_painter.md, as the
 * Plague Mire left): its ten pictures (the ball, its wreath and the tail's eight pieces) stand in the shared pack
 * since the sheets builder's f7e6cb2c, with the Flail's chain and the Fireball's own that it lays
 * (tests/world/effects/comet.test.ts holds both). The comet is no ground look (game-plan/BALANCE-weapons.md
 * l.1211 does not name it); inside a danger mark it is held down by the painter's word (l.1208). A working look,
 * as the others.
 * THE CATHEDRAL OF DAWN HAS LEFT IT (RULE 24 (1) and (4), MY PICK, written in work/reports/effects_painter.md, as
 * the Comet Flail left): its one picture, the smoke, stands in the shared pack since the sheets builder's
 * f7e6cb2c, and its beams are code alone (tests/world/effects/cathedral.test.ts holds both). The scene lists the
 * smoke's circle on the ground, in the one capped layer, and the beams' boxes over the bodies. The smoke stays at
 * the plan's cap (game-plan/BALANCE-weapons.md l.1211). A working look, as the others.
 * THE STORMWARD SNARES HAVE JOINED IT (RULE 24 (1), MY PICK, written in work/reports/effects_painter.md): its
 * bolt is told from a sprung snare by the rules' word `bolt` alone (WeaponShape.what, the contract builder's
 * 25420c13), which no shape says before the weapons builder's sha, and its snares lie on the ground by the
 * scene's row to come: until both stand, a bolt would be drawn as a sprung snare. The trap's frame stands in
 * the shared pack since the sheets builder's f7e6cb2c. It leaves in one sha with its test and a sheet
 * (tests/world/effects/stormward.test.ts holds the wait).
 * THE FROSTFIRE MAELSTROM HAS JOINED IT (RULE 24 (1), MY PICK, written in work/reports/effects_painter.md): its
 * two rings are one kind of shape on the same steps and are told apart by the rules' words `ice` and `fire`
 * alone (WeaponShape.what), which no shape says before the weapons builder's sha is main: until then its painter
 * would lay nothing and the scene's stand-in would be gone with it. And the ice ring's two frames
 * (`fx-horn/front-a`, `front-b`) stand in no pack before the sheets builder's next packing. It leaves in one
 * sha with its test and a sheet of the game's own rings (tests/world/effects/maelstrom.test.ts holds the wait).
 * THE STORMWARD SNARES HAVE LEFT IT (RULE 24 (1), MY PICK, written in work/reports/effects_painter.md; the
 * keeper's row O2557): both things it waited on stand on main since the landing of round B2 (817cc4b7, merged
 * under this tree): the rules write `bolt` on the bolt's circle (src/sim/weapons/stormward_snares.ts) and the
 * scene hands the word on the item and lays a snare that says none on the ground while it waits, over the
 * bodies once sprung (src/scenes/level/kinds.ts, GROUND_LOOKS_WHERE_NO_WORD, SNARES_SPRUNG_OVER_THE_BODIES).
 * Every picture it lays, the trap's and the Thunder Bell's, stands in the common pack
 * (tests/world/effects/stormward.test.ts holds the three). The Maelstrom's words `ice` and `fire` stand on main
 * with it; its ice ring's two frames do not, so it stays. A working look, as the others.
 * THE FROSTFIRE MAELSTROM HAS LEFT IT (RULE 24 (1), MY PICK, written in work/reports/effects_painter.md): both
 * things it waited on stand on main 57b00891, merged under this tree: the rules write `ice` and `fire` on its
 * two rings (src/sim/weapons/frostfire_maelstrom.ts) and the ice ring's two frames stand in the common pack
 * (public/assets/common/pack.json, `fx-horn/front-a` and `front-b`; tests/world/effects/maelstrom.test.ts holds
 * both). The scene lists the shatter's item where a painter answers the look, which is from this line on. The
 * list is empty; it stays for the next look that must wait. A working look, as the others.
 */
export const WAITS_ON_A_LOOK: readonly string[] = [];
/**
 * The radius the Plague Mire's part is cut for, in L (assets-src/fx-mire/part.json, `size.setting` by
 * `size.times`, written by its cut from the same three rows; held to this by tests/world/effects/mire.test.ts):
 * the largest pool the rules can lay, the Fen's radius and its growth by the cap of Area.
 */
export function mirePartRadiusL(): number {
  return (settingNumber(MIRE_PART_SETTING) + settingNumber(MIRE_SPREAD_SETTING)) * settingNumber(MIRE_AREA_CAP_SETTING);
}
/**
 * The radius the Comet Flail's part is cut for, in L (assets-src/fx-comet/part.json, `size.setting` by
 * `size.times`, written by its cut from the same two rows; held to this by tests/world/effects/comet.test.ts):
 * the largest ball the rules can lay, the comet's radius by the cap of Area.
 */
export function cometPartRadiusL(): number {
  return settingNumber(COMET_PART_SETTING) * settingNumber(COMET_AREA_CAP_SETTING);
}
/**
 * The radius the Cathedral of Dawn's part is sized for, in L (assets-src/fx-cathedral/part.json, `size.setting` by
 * `size.times`, written by its cut from the same two rows; held to this by tests/world/effects/cathedral.test.ts):
 * the largest smoke the rules can lay, the smoke's radius by the cap of Area.
 */
export function cathedralPartRadiusL(): number {
  return settingNumber(CATHEDRAL_PART_SETTING) * settingNumber(CATHEDRAL_AREA_CAP_SETTING);
}
/** The ticks of the rules in which the Cathedral's smoke turns once: so many of its own ticks of damage (cathedral.ts, CATHEDRAL.ticksATurn). */
export function cathedralTurnTicks(): number {
  return ticksOf(settingNumber(CATHEDRAL_TICK_SETTING)) * CATHEDRAL.ticksATurn;
}
export function weaponLines(book: FrameBook): ShapeLine[] {
  return shapeLines({
    greatsword: (s) => greatswordCut(book, s, arcsOfTheData(), swingPaintedForL()),
    lance: (s) => lanceThrust(book, s, settingNumber(LANCE_PART_SETTING)),
    greatswordReach: () => greatswordReach(lightLeft),
    lanceBand: () => lanceBand(() => LANCE_FRAMES.every((name) => book(name) !== null)),
    sunder: (s) => sunderBurst(book, s, settingNumber(SUNDER_PART_SETTING)),
    flail: (s) => flailBall(book, s, settingNumber(FLAIL_PART_SETTING)),
    arrow: () => arrowFlight(book, settingNumber(ARROW_PART_SETTING)),
    fireballBlast: (s) => fireballBlast(book, s, settingNumber(FIREBALL_PART_SETTING)),
    fireballFlight: (s) => fireballFlight(book, s, settingNumber(FIREBALL_PART_SETTING)),
    horn: (s) => hornGust(book, s, hornAnglesOfTheData(), settingNumber(HORN_PART_SETTING)),
    bulwark: (s) => bulwarkWave(book, s, settingNumber(BULWARK_PART_SETTING)),
    bell: (s) => bellBolt(book, s, settingNumber(BELL_PART_SETTING)),
    censer: (s) => censerSmoke(book, s, settingNumber(CENSER_PART_SETTING), censerTurnTicks(), settingNumber(CENSER_MOST_SETTING)),
    curse: (s) => curseVine(book, s, settingNumber(CURSE_PART_SETTING)),
    unbrokenWave: (s) => unbrokenWave(book, s, settingNumber(BULWARK_PART_SETTING), proseNumber('w_bulwark_wave_from_L')),
    pyre: (s) => pyreRing(book, s, trailBandL(), settingNumber(FIREBALL_PART_SETTING)),
    stone: () => runeStone(book, settingNumber(STONE_PART_SETTING), ticksOf(1), planShadow, (sink) => effects(sink).brightness),
    hatchet: () => cinderHatchet(book, settingNumber(HATCHET_PART_SETTING), ticksOf(1), settingNumber('w_hatchets_speed_L_s') / ticksOf(1)),
    glaive: () => rimeGlaive(book, settingNumber(GLAIVE_PART_SETTING), ticksOf(1), glaiveStepL()),
    falcon: (s) => stormFalcon(book, s, {
      partRadiusL: settingNumber(FALCON_PART_SETTING), hitTicks: ticksOf(settingNumber('w_falcons_hit_s')), bellRadiusL: settingNumber(BELL_PART_SETTING),
      sky: bellBolt(book, s, settingNumber(BELL_PART_SETTING)), crown: stormSparks(book, s), boltRadiusL: settingNumber(EAGLE_BOLT_SETTING),
    }),
    ray: (s) => saintsRay(s),
    snare: (s) => ironSnare(book, s, {
      most: settingNumber('weapon_ground_alpha_max'), trapRadiusL: settingNumber(SNARE_PART_SETTING), mawRadiusL: settingNumber(MAW_PART_SETTING),
      armTicks: ticksOf(proseNumber('w_snares_armed_after_s')), hitTicks: ticksOf(settingNumber('w_snares_hit_s')),
      bites: settingNumber('w_snares_bites_evolved'), biteGapTicks: ticksOf(settingNumber('w_snares_bite_gap_s_evolved')),
      pullTicks: ticksOf(proseNumber('w_snares_pull_s_evolved')), pullRadiusL: settingNumber('w_snares_pull_radius_L_evolved'),
    }),
    mire: (s) => plagueMire(book, s, {
      most: settingNumber('weapon_ground_alpha_max'), partRadiusL: mirePartRadiusL(),
      windupTicks: ticksOf(settingNumber('w_mire_windup_s')), tickTicks: ticksOf(settingNumber('w_mire_tick_s')),
    }),
    comet: (s, blast) => cometFlail(book, s, { partRadiusL: cometPartRadiusL(), ballRadiusL: settingNumber(COMET_PART_SETTING), blastRadiusL: settingNumber(COMET_BLAST_SETTING) }, blast),
    cathedralSmoke: (s) => cathedralSmoke(book, s, cathedralPartRadiusL(), cathedralTurnTicks(), settingNumber(CATHEDRAL_MOST_SETTING)),
    cathedralStar: (s) => cathedralStar(book, s),
    huntArrow: (s) => huntArrow(book, s, settingNumber(ARROW_PART_SETTING)),
    huntMark: (s) => huntMark(s, settingNumber('weapon_ground_alpha_max')),
    ice: (s) => iceRing(book, s),
    shatter: (s) => iceShatter(book, s, proseNumber('status_icon_L')),
  }, effects, shapeFacts());
}

/** The ticks between two stamps of the fire line's trail (`mutation_fire_trail_cadence`, its first number: the stamp's seconds). */
export function trailStampTicks(): number {
  return ticksOf(settingNumbers('mutation_fire_trail_cadence')[0] ?? 0);
}
/**
 * The width of the band of fire in the trail's picture as the pack holds it, in L: the part's size
 * (assets-src/fx-trail/part.json, `size.L`, held to this by tests/world/effects/mutations.test.ts), the
 * widest trail of the plan, the first number of `mutation_fire_scorched_earth`.
 */
export function trailBandL(): number {
  return settingNumbers('mutation_fire_scorched_earth')[0] ?? 0;
}
/** The arc of the Greatsword's piece the holy line's wings are laid from: the least arc the data names (the narrowest blade). */
export function wingArcDeg(): number {
  return arcsOfTheData()[0] ?? 0;
}
/**
 * The stages of the frost line's breath as the data names them, each by its setting: the second number its
 * length in L, the third its whole angle in degrees (game-plan/BALANCE-build.md l.155 to l.157). The keys of
 * the part fx-frost are cut for these (assets-src/fx-frost/cut.py reads the same three settings).
 */
export function frostStagesOfTheData(): FrostStage[] {
  return (['mutation_frost_frost_breath', 'mutation_frost_rime_horns', 'mutation_frost_winter_crown'] as const).map((name) => {
    const row = settingNumbers(name);
    return { lengthL: row[1] ?? 0, deg: row[2] ?? 0 };
  });
}
/**
 * The radius of the steel line's pulse: the second number of `mutation_steel_ironclad`
 * (game-plan/BALANCE-build.md l.148), which the crescents' brightest round stands for
 * (assets-src/fx-pulse/part.json, `size.L`, held to this by tests/world/effects/keys.test.ts).
 */
export function pulseRadiusL(): number {
  return settingNumbers('mutation_steel_ironclad')[1] ?? 0;
}
/** The steel line's requested push in L: the third number of `mutation_steel_ironclad` (game-plan/BALANCE-build.md l.148: "reactive pulse radius, requested push L and cooldown s"). */
export function pulsePushL(): number {
  return settingNumbers('mutation_steel_ironclad')[2] ?? 0;
}
/** The painter of the fire line's trail over a frame book. */
export function trailPainter(book: FrameBook): WorldPainter {
  return trailFire(book, effects, settingNumber('weapon_ground_alpha_max'), trailStampTicks(), trailBandL());
}
/**
 * The painters of what the knight's mutations lay (mutations.ts): the fire line's trail on its capsules, the
 * frost line's breath on its sector with the Frost Horn's gust, the steel line's pulse on its circle with
 * the Iron Bulwark's wave, the storm line's sparks with the Thunder Bell's strike, the holy line's wings with
 * the Greatsword's cut in gold, the blight line's puff with the Censer's smoke in green and the Blight
 * Curse's strike; look = the mutation's id of the data, in every form.
 */
export function mutationLines(book: FrameBook): ShapeLine[] {
  return mutationShapeLines({
    trail: (s) => trailFire(book, s, settingNumber('weapon_ground_alpha_max'), trailStampTicks(), trailBandL()),
    gust: (s) => frostBreath(book, s, frostStagesOfTheData()),
    wave: (s) => steelPulse(book, s, pulseRadiusL(), bulwarkWave(book, s, settingNumber(BULWARK_PART_SETTING))),
    sparks: (s) => stormSparks(book, s),
    wing: (s) => greatswordCut(book, s, [wingArcDeg()], swingPaintedForL(), WINGS.tint, WINGS),
    puff: (s) => sporePuff(book, s, settingNumber(CENSER_PART_SETTING), settingNumber('weapon_ground_alpha_max')),
    streak: (s) => pushStreak(book, s, pulsePushL()),
  }, effects, { flashLifeTicks: sunderLifeTicks(), wingArcDeg: wingArcDeg(), riderBodyL: settingNumber(RINGS_PART_SETTING) });
}

/**
 * The numbers of the data the three marks of a body need (status.ts): the size of an overhead status mark
 * and its floor (game-plan/BALANCE-feel.md l.161: "Overhead enemy status icon | 0.40 L (min 14.0 pt)"), and
 * the marks' beat. PICK (the plan names no time for a mark's own motion): the beat is the time a frozen body
 * stands still, `status_freeze_s`, by name: the stars over it go round once while it lasts.
 */
export function statusFacts(): StatusFacts {
  return { iconL: proseNumber('status_icon_L'), iconMinPt: settingNumber('status_icon_min_pt'), beatTicks: ticksOf(settingNumber('status_freeze_s')), waveRadiusL: settingNumber(BULWARK_PART_SETTING), bigRadiusL: Math.min(settingNumber('enemy_giant_body_radius_L'), settingNumber('enemy_boss_body_radius_L')), untargetableShare: settingNumber('edge_contour_alpha_pct') / PER_CENT };
}
/** The elite Banner's card: the refresh's pulse is its alone (game-plan/ENEMIES-behaviours.md l.428, l.430). */
export const MARCH_CARD: BehaviourAttackCard = 'Marching Rally, elite War Banner';
/**
 * The numbers of the data the pennant needs (status.ts, rallyPennant): the marks' own, and the ticks the
 * refresh's pulse is shown for. PICK (l.428 "one harmless bone pulse" names no length): the card's own
 * `strike_s`, the time its release takes: the one short time the card holds. To undo: the name below.
 */
export function pennantFacts(): PennantFacts {
  return { ...statusFacts(), pulseTicks: ticksOf(behaviourAttackNumber(MARCH_CARD, 'strike_s')) };
}
/** The painter of one of the three marks of a body (the scene's kind `status`, kit/REQUESTS.md R62). */
export function statusPainter(look: StatusLook, book: FrameBook): WorldPainter {
  return statusMark(look, book, statusFacts());
}

/** The card whose strike `hookSwing` draws: the heading the rules write in a body's act (src/data/views.ts, EnemyAttackCard). */
export const HOOK_CARD: EnemyAttackCard = 'Hook, Swarmer';
/** Half a turn in degrees: a unit of angle, not a number of the game. */
const HALF_TURN_DEG = 180;

/**
 * The numbers of the data a regular's swing needs (swing.ts): the Hook's reach and its cone by the card's
 * own measures (game-plan/ENEMIES-behaviours.md l.84: "0.75 L reach, 55-degree full Cone"; `reach_L` and
 * `cone_deg` of the view enemyAttacks, read by name), the arc and the radius the Greatsword's piece was bent
 * for, and the share a body the rider cannot hit now is drawn at.
 */
export function swingFacts(): SwingFacts {
  const hook = { reachL: enemyAttackNumber(HOOK_CARD, 'reach_L'), halfAngle: (enemyAttackNumber(HOOK_CARD, 'cone_deg') * Math.PI) / HALF_TURN_DEG / 2 };
  return { card: (heading) => (heading === HOOK_CARD ? hook : null), pieceArcDeg: wingArcDeg(), pieceRadiusL: swingPaintedForL(), untargetableShare: statusFacts().untargetableShare };
}
/**
 * The painter of a regular's Hook over a frame book (kit/REQUESTS.md R72). `installEffects()` names it for the
 * scene's kind `swing` (SCENE 29 rev 9); the dev page lays it itself on a tree whose scene lists none.
 */
export function hookSwingPainter(book: FrameBook, look?: HookLook): WorldPainter {
  return look ? hookSwing(book, swingFacts(), look) : hookSwing(book, swingFacts());
}

/** The painter of the scene's `trace`: nothing (see `installEffects`). */
export const noTrace: WorldPainter = () => undefined;

/**
 * What the kegs' painters need of the game's numbers (kegs.ts, KegFacts), each read by name: the plan's shadow of a
 * shot; the paw over the Powder-Badger's ground point (a boss's body radius, by the look's pick K0); the ticks of the
 * Keg Lob's strike (game-plan/ENEMIES-bosses.md l.377, Card Bo1 Strike, "0.15 s"); the breadth of the Fuse Roll's
 * lane (l.386, Card Bo2 Tell), which is the breadth the rules hurt with on the keg's way (src/sim/boss/bombardier.ts).
 */
export function kegFacts(): KegFacts {
  return {
    shadowAlpha: settingNumber('shot_shadow_alpha'),
    pawUpL: KEGS.pawRadii * settingNumber('enemy_boss_body_radius_L'),
    strikeTicks: Math.max(1, ticksOf(kitCardNumber('Bo1', 'Strike', 'time_s'))),
    laneWideL: kitCardNumber('Bo2', 'Tell', 'wide_L'),
  };
}

/** The ticks the scene lists a keg's blast for (the look `keg_blast`; its `t` is the share of them that is spent). */
export function kegBlastLifeTicks(): number {
  return kegBlastLife(kegFacts().strikeTicks);
}

/**
 * What the Dead Fuse's pop needs of the game's numbers (deadfuse.ts, DeadFuseFacts), each read by name from the card
 * (game-plan/ENEMIES-behaviours.md l.305, Strike, and l.307, Recovery: "0.35 s visual only").
 */
export function deadFuseFacts(): DeadFuseFacts {
  return {
    strikeTicks: Math.max(1, ticksOf(behaviourAttackNumber(DEAD_FUSE_CARD as BehaviourAttackCard, 'strike_s'))),
    recoverTicks: Math.max(1, ticksOf(enemyCardNumber(DEAD_FUSE_CARD, 'Recovery', 'time_s'))),
  };
}

/** The ticks the scene lists a Dead Fuse's pop for, on both of its looks (their `t` is the share of them that is spent, counted from the tick the pop goes off). */
export function deadFuseLifeTicks(): number {
  return deadFuseLife(deadFuseFacts());
}

/**
 * What the Great Barrel's painters need of the game's numbers (great.ts, GreatFacts), each read by name: the plan's
 * shadow of a shot; the ticks of the Great Barrel's strike (game-plan/ENEMIES-bosses.md l.411, Card Bo4 Strike).
 */
export function greatFacts(): GreatFacts {
  return { shadowAlpha: settingNumber('shot_shadow_alpha'), strikeTicks: Math.max(1, ticksOf(kitCardDurationS('Bo4', 'Strike'))) };
}

/** The ticks the scene lists the Great Barrel's burst for (the look `great_burst`; its `t` is the share of them that is spent). */
export function greatBurstLifeTicks(): number {
  return greatBurstLife(greatFacts().strikeTicks);
}

/**
 * What the leg of the Runner's knives reads by name: how many knives a flick throws (kit card R2, Tell, count), the
 * height a shot flies at (the data's `shot_flight_height_L`).
 */
export function strayFacts(): StrayFacts {
  return { knives: kitNumber('R2', 'Tell', 'count'), flightL: settingNumber('shot_flight_height_L') };
}

/**
 * The ticks the scene lists the leg of the Runner's knives for, the last ticks of the tell (the look `flick_leg`;
 * its `t` is the share of them that is spent, 1 on the release tick): the Strike time of kit card R2 (the lead's
 * ruling of Dec 5, 2026, 3:14 PM MT: "the legs length is the cards Strike time, 15 ticks").
 */
export function flickLegTicks(): number {
  return Math.max(1, ticksOf(kitCardDurationS('R2', 'Strike')));
}

/** The ticks of a Camp Looter's Sprint burst (the data's `plunderer_burst_s`). */
const looterBurstTicks = (): number => ticksOf(settingNumber('plunderer_burst_s'));

/** The ticks of a Sprint burst (0 its first) on which the scene drops a stray coin (the look `coin_stray`). */
export function strayCoinDropTicks(): number[] {
  return coinDropTicks(looterBurstTicks());
}

/** The ticks the scene lists a stray coin for (its `t` is the share of them that is spent). */
export function strayCoinLifeTicks(): number {
  return coinLifeTicks(looterBurstTicks());
}

/** What the sheets give (src/world/index.ts): read where it stands, so this file builds before and after. */
interface Sheets {
  paint?(pack: string, kind: WorldKind, look: string, form: string, painter: WorldPainter): void;
  frameInfo?: FrameBook;
  ANY?: string;
}

/** The lines of a death and of the three sparks (a hit, a hit a guard halved, a hit that took the Smite bonus). */
export const DEATH_AND_HIT_LINES = 4;

/**
 * Name the painters. Answers how many lines were named: 0 while the register has no `paint`, and nothing is
 * registered then, so no effect is left undrawn.
 */
export function installEffects(register: Sheets = world as Sheets): number {
  const { paint, frameInfo } = register;
  if (!paint || !frameInfo) return 0;
  const any = register.ANY ?? '*';
  paint(PACK, 'burst', any, any, deathPainter(frameInfo));
  paint(PACK, 'spark', '', any, hitSpark(frameInfo, effects, paintedForL()));
  paint(PACK, 'spark', GUARD, any, guardSpark(frameInfo, effects, paintedForL()));
  // The spark of a hit that took the Smite bonus (kit/REQUESTS.md R76; game-plan/GAME-PLAN-systems.md l.177
  // "a short burst of rays at the hit"): in place of the plain spark, by the lead's ruling of Dec 3, 2026,
  // 1:52 PM MT. The look is the scene's from SCENE 29 rev 8 on; on a tree before it no spark carries it and
  // the line answers nothing.
  paint(PACK, 'spark', SMITE, any, smiteSpark(frameInfo, effects, paintedForL()));
  // The knight's weapons, each on the shapes the rules lay for it (R24): in every form.
  // and what his mutations leave on the ground and in the air (kit/03-METHOD.md l.103), on their shapes.
  // A look that waits on the lead's look is not handed over (WAITS_ON_A_LOOK).
  const lines = [...weaponLines(frameInfo), ...mutationLines(frameInfo)].filter((l) => !WAITS_ON_A_LOOK.includes(l.look));
  for (const l of lines) {
    paint(PACK, 'shape', l.look, any, l.painter);
    // a form with a painter of its own (ShapeLine.forms): the register finds it before the look's
    for (const [form, painter] of Object.entries(l.forms ?? {})) paint(PACK, 'shape', l.look, form, painter);
  }
  // The scene's line from the knight to each hit stood "for every weapon's swing, shot and area, which the
  // frozen contract gives the scene no way to see" (src/scenes/level/STAND-INS.md l.25). The scene sees them
  // now and each is painted on its shape, so the line is laid no more.
  paint(PACK, 'trace', any, any, noTrace);
  // The field's small lights.
  for (const look of RING_LOOKS) paint(PACK, 'ring', look, any, ringPainter(look, frameInfo));
  // The flash of a Rune Stone's bounce and the tick of its new way (stones.ts, stoneBounce): the scene's ring of a look of
  // its own, none of RING_LOOKS (src/scenes/level/kinds.ts l.1034 to l.1037: "a painter is named for it by ('ring',
  // RING_STONE_BOUNCE)"). The bell's own frames of the shared pack, cut for the bell's radius.
  paint(PACK, 'ring', STONE_BOUNCE_LOOK, any, stoneBounce(frameInfo, settingNumber(STONE_PART_SETTING), settingNumber(BELL_PART_SETTING), (sink) => effects(sink).brightness));
  // The dust of one shuffle step of the Ogre (ogre.ts, shuffleDust; the lead's orders of Dec 7, 2026, 8:42 AM MT and 12:39 PM MT: the kick with the dark edge thrown to the near side):
  // the scene's ring of a look of its own, none of RING_LOOKS (src/scenes/level/kinds.ts, RING_SHUFFLE_DUST: "a painter is named for it by
  // ('ring', RING_SHUFFLE_DUST)"), from the scene's DUST rev 1 on; on a tree before it no item carries the look and the line answers nothing.
  // The steel part's two kept dust pieces of the shared pack: no new frame.
  paint(PACK, 'ring', SHUFFLE_DUST_LOOK, any, shuffleDust(frameInfo));
  // The Powder-Badger's kegs (kegs.ts; the lead's rulings of Dec 5, 2026, 8:21, 9:10 and 9:29 AM MT; the kind and the
  // four looks are the scene builder's words of 10:12 AM, from the scene's T49 on: on a tree before it no item carries
  // them and the lines answer nothing). PICK: the lines are named for the pack every land shares although the kegs'
  // frames lie in land 1's (assets-src/fx-keg/part.json): a line of a look outranks the death's line of every look
  // above, so a keg is never painted as a death where its frames do not stand; there each painter finds no frame
  // and lays nothing, and the rules' own ring and lane stand as the scene draws them. The blast alone reads the
  // player's Effect brightness (kegs.ts, PICK K10); every keg reads the word of `flashing` off the sink itself.
  for (const look of KEG_LOOKS) paint(PACK, KEG_KIND, look, any, kegPainter(look, frameInfo, kegFacts, false, effects) as WorldPainter);
  // The Badger's hoof-dust, the kick of one stride (hoof.ts; the lead's rulings of Dec 7, 2026, 10:43 and 11:53 AM MT: the kick H, built). The
  // ring's look is a word PROPOSED to the scene (kit/REQUESTS.md): on a tree before it no item carries the look and the line answers nothing.
  // Named for the pack every land shares, as the kegs' lines are and for the same reason, although the frames lie in land 1's
  // (assets-src/fx-hoof/part.json): where a pack holds no frame of it the painter lays nothing.
  paint(PACK, 'ring', HOOF_DUST_LOOK, any, hoofDust(frameInfo));
  // The Dead Fuse's pop (deadfuse.ts; the lead's ruling of Dec 6, 2026, 5:39 AM MT: the flash and the grit under the
  // bodies' feet, the puffs over the bodies). The two looks are the scene's when it lists them (kit/REQUESTS.md): on a
  // tree before it no item carries them and the lines answer nothing. Named for the pack every land shares, as the
  // kegs' lines are and for the same reason: the grit is the shared pack's, and where a land's pack holds no puff
  // (lands 2 to 8 on this main) the smoke's painter lays nothing and the flash and the grit stand alone.
  for (const look of DEAD_FUSE_LOOKS) paint(PACK, DEAD_FUSE_KIND, look, any, deadFusePainter(look, frameInfo, deadFuseFacts, effects) as WorldPainter);
  // The Camp Looter's stray coins and the leg of the Runner's knives from the hand to the root (strays.ts; the
  // lead's rulings of Dec 5, 2026, 3:14 PM and 3:36 PM MT). The two looks are the scene's from its T50 on: on a
  // tree before it no item carries them and the lines answer nothing. Named for the pack every land shares: the
  // coin is the code's own paint, the knife the shared pack's own (fx-knife) and, where a pack holds none, its quarrel.
  for (const look of STRAY_LOOKS) paint(PACK, STRAY_KIND, look, any, strayPainter(look, frameInfo, strayFacts) as WorldPainter);
  // The Great Barrel standing on its spot and its burst (great.ts; the lead's rulings of Dec 5, 2026, 4:07 PM MT).
  // The two looks are the scene's when it lists them (kit/REQUESTS.md): on a tree before it no item carries them
  // and the lines answer nothing. Named for the pack every land shares, as the kegs' lines are and for the same
  // reason; where a land's pack holds no puff the burst lays nothing, where it holds no barrel the keg stands in.
  for (const look of GREAT_LOOKS) paint(PACK, GREAT_KIND, look, any, greatPainter(look, frameInfo, greatFacts, effects) as WorldPainter);
  // The pale band of the Muster Line (muster.ts; the lead's ruling of Dec 6, 2026, 4:51 PM MT: look B, grown). The kind, the look and the form
  // are the scene builder's words of 4:15 PM MT: on a tree before the scene lists the row no item carries them and the line answers nothing.
  // Named in the form `live` alone, the form the scene lists. NOTE for the scene: the death's line of every look above answers this look too, so
  // `lookFor` is never null for it; the band's own line is known by these exported words, or by a painter other than that of a look no one names.
  // It stands at the end of the run of lines on the kind `burst` (tests/world/effects/steel.test.ts holds the order of the lines).
  paint(PACK, MUSTER_BAND_KIND as WorldKind, MUSTER_BAND_LOOK, MUSTER_BAND_FORM, musterBand());
  // The three marks of a body the scene laid by its own code (R62). The kind is a word of the contract from
  // SCENE 29 on; on a tree before it no item of the kind is listed and the lines answer nothing.
  for (const look of STATUS_LOOKS) paint(PACK, STATUS_KIND as WorldKind, look, any, statusPainter(look, frameInfo));
  // The swing of a regular's close strike (kit/REQUESTS.md R72; the lead's ruling of Dec 3, 2026, 1:52 PM MT:
  // it lands as a working picture, under the knight). The kind is a word of the contract from SCENE 29 rev 9
  // on; on a tree before it no item of the kind is listed and the line answers nothing.
  paint(PACK, SWING_KIND as WorldKind, any, any, hookSwing(frameInfo, swingFacts()));
  // The War Banner's outline (banner.ts; the lead's rulings of Dec 4, 2026, 9:58 PM MT on the sheet of the
  // mapper's row O36). The look is the scene's from kit/REQUESTS.md R129 on; on a tree before it the Banner's
  // hazard is listed under the look `neutral`, no item carries this look and the line answers nothing.
  paint(PACK, 'warning', RALLY_LOOK, any, rallyAura());
  // The pennant of a body the Rally stands on (status.ts; RULED 5 and 6 of the same mail). The look is the
  // scene's when it lists it; on a tree before it no item carries this look and the line answers nothing.
  paint(PACK, STATUS_KIND as WorldKind, RALLIED_LOOK, any, rallyPennant(pennantFacts()));
  // An enemy's shot in flight (shots.ts; the lead's ruling of Dec 5, 2026, 6:15 AM MT: "YES, build arrowed ...
  // Built in your own part with what the scene hands a shot today"): the scene's bright head and tail stood in
  // for it (src/scenes/level/STAND-INS.md), and are laid no more for a shot this line answers.
  paint(PACK, 'shot', any, any, shotPainter(frameInfo));
  // a line is one painter for every form and one more for each form it names a painter of its own for (the
  // Storm Falcons' evolved form, the first such line the register is handed: until it left the list of looks
  // that wait, `lines.length` answered the same)
  const shapeLines = lines.reduce((n, l) => n + 1 + Object.keys(l.forms ?? {}).length, 0);
  return DEATH_AND_HIT_LINES + shapeLines + 1 + RING_LOOKS.length + 1 + 1 + KEG_LOOKS.length + 1 + DEAD_FUSE_LOOKS.length + STRAY_LOOKS.length + GREAT_LOOKS.length + STATUS_LOOKS.length + 1 + 1 + 1 + 1 + 1;
}

export { PART };
export { MUSTER_BAND_FORM, MUSTER_BAND_KIND, MUSTER_BAND_LOOK };
