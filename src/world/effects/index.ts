// The effects of the field. `installEffects()` names their painters in the register of src/world/ for the
// pack that holds their frames (`common`: a hit looks the same in every land), so that a spark or a death is
// painted only while that pack's textures stand; before, and where the pack is not on disk, the scene lays
// its stand-ins (`level.weapon.spark`, `level.guard.spark`, `level.burst`).
//
// The rows of the seam they answer (src/scenes/level/model.ts, onEvent): kind `spark`, look '' for a weapon's
// hit and 'guard' for a hit a guard halved; kind `burst`, the look being the dead body's form.
import * as world from '../index';
import type { WorldKind, WorldPainter } from '../../contracts/world';
import { settingFlag, settingNumber, settingNumbers } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { greatswordCut } from './greatsword';
import { BELL_PART_SETTING, BULWARK_PART_SETTING, CENSER, CENSER_PART_SETTING, CURSE_PART_SETTING, FIREBALL_PART_SETTING, HORN_PART_SETTING, bellBolt, bulwarkWave, censerSmoke, curseVine, fireballBlast, fireballFlight, hornGust } from './open';
import type { EffectSettings, FrameBook } from './steel';
import { ARROW_PART_SETTING, FLAIL_PART_SETTING, LANCE_PART_SETTING, arrowFlight, flailBall, lanceThrust } from './starters';
import { bigDeathSpray as steelBigSpray, guardSpark, hitSpark, PART, steelDeath } from './steel';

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
  return { blood: settingFlag('blood_effects'), brightness: settingNumber('vfx_brightness_pct') / PER_CENT };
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
  return steelBigSpray(pack ?? (() => null), effects, paintedForL(), packedUpToL());
}

/**
 * The painters of the other three starters over a frame book (the pack's `frameInfo`), each with the size its
 * part.json names, read by name. As the Greatsword's cut, they answer no row of the seam yet.
 */
export function lancePainter(book: FrameBook): WorldPainter {
  return lanceThrust(book, effects, settingNumber(LANCE_PART_SETTING));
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
export function censerPainter(book: FrameBook): WorldPainter {
  return censerSmoke(book, effects, settingNumber(CENSER_PART_SETTING), censerTurnTicks());
}
export function cursePainter(book: FrameBook): WorldPainter {
  return curseVine(book, effects, settingNumber(CURSE_PART_SETTING));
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
/**
 * The player's choice of `blood_effects` and `vfx_brightness_pct` (in hundredths, as the setting is written).
 * The seam's sink hands a painter the graphics quality only, so whoever holds the player's settings says them
 * here until the sink carries them (asked for kit/REQUESTS.md). A picture drawn after the call shows them.
 */
export function setEffects(blood: boolean, brightnessPct: number): void {
  // The setting's own range (GAME-PLAN-settings.md l.34) is kept where the player sets it; here only a share.
  const share = brightnessPct / PER_CENT;
  current = { blood, brightness: share < 0 ? 0 : share > 1 ? 1 : share };
}
/** The settings the painters read now. */
export function effects(): EffectSettings {
  return current;
}

/** What the sheets give (src/world/index.ts): read where it stands, so this file builds before and after. */
interface Sheets {
  paint?(pack: string, kind: WorldKind, look: string, form: string, painter: WorldPainter): void;
  frameInfo?: FrameBook;
  ANY?: string;
}

/**
 * Name the painters. Answers how many lines were named: 0 while the register has no `paint`, and nothing is
 * registered then, so no effect is left undrawn.
 */
export function installEffects(register: Sheets = world as Sheets): number {
  const { paint, frameInfo } = register;
  if (!paint || !frameInfo) return 0;
  const any = register.ANY ?? '*';
  paint(PACK, 'burst', any, any, steelDeath(frameInfo, effects, paintedForL()));
  paint(PACK, 'spark', '', any, hitSpark(frameInfo, effects, paintedForL()));
  paint(PACK, 'spark', GUARD, any, guardSpark(frameInfo, effects, paintedForL()));
  return 3;
}

export { PART };
