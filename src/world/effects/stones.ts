/**
 * THE RUNE STONES' STONE IN FLIGHT (game-plan/GAME-PLAN-catalogue.md l.22: "Chipped stones with bright storm
 * runes."; game-plan/BALANCE-weapons.md l.699 to l.749; l.716: "stone hit radius; Area scales it"; the lead's
 * order of Dec 6, 2026, 12:30 AM MT, and his rulings of 2:48 AM MT on the sheet's words).
 *
 * The item the scene hands (src/scenes/level/model.ts, shapes: the rules' circle `stone<n>` with `flight`):
 * x, y = the stone's ground point, the middle of the hit; size = the hit radius, Area in it; id = the shape's
 * own; stateSince = the tick the scene first listed it; endAt, keptUntil = a shape the rules have let go.
 * It carries no word of the stone's way and none of a bounce (asked of the scene builder and the contract
 * builder for kit/REQUESTS.md, Dec 6, 2026, 2:47 AM MT: the look `stoneBounce`, and `angle` with `size2` on a
 * circle in flight). Both are in the contract and on main d76bc4f5 (src/contracts/world.ts l.106 to l.118, l.152
 * to l.162; src/scenes/level/kinds.ts l.1026 to l.1045): THE TRACE is laid behind a stone whose way is told
 * (`size2` over 0), and THE FLASH of a bounce with THE TICK of the new way by `stoneBounce` below.
 *
 * THE PICTURE is one take, a working picture (assets-src/fx-stone, RECIPE.md): the same two stones seen from
 * straight above, so that the stone can turn whole as it flies. THE SHADOW is the plan's own law of a shot in
 * flight (game-plan/BALANCE-feel.md l.198 to l.200): on the middle of the hit, as wide as the hit and the
 * plan's share as tall, the contact shadow's colour; "Side to side, the shadow is what can hit." So the stone
 * may be drawn smaller than the hit and the hit is still told, by the shadow.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { proseNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { edgeAndShadow } from '../bodies/plan';
import { flareShare, paintUnder } from './flare';
import { BELL_PART } from './open';
import { ringLeft } from './pyre';
import { REDUCE_MOTION } from './rings';
import { LOOK, PART as STEEL_PART } from './steel';
import type { FrameBook, FrameFacts } from './steel';

export const STONE_LOOK = 'rune_stones';
export const STONE_PART = 'fx-stone';
/** The radius the part is cut for (assets-src/fx-stone/part.json, size.setting). */
export const STONE_PART_SETTING = 'w_runestones_radius_L';
/** The two stones of the take, each a frame; neighbouring stones of a throw take one each. */
export const STONE_FRAMES: readonly string[] = [`${STONE_PART}/above-a`, `${STONE_PART}/above-b`];

/**
 * THE PICKS of the look, each the painter's and each one line (none is a number of the game: the hit, the
 * height a shot flies at, the shadow and the tick are read by name).
 */
export const STONES = {
  /**
   * PICK, AWAITING THE LEAD'S RULING on the sheet of Dec 6, 2026, 2:54 AM MT (assets-src/fx-stone/proof, "at the
   * hit circle beside two thirds with the rim"): the share of the hit radius the stone's own round is drawn
   * at. At 1 the stone stands as large as a small foe (the lead, 2:51 AM MT: "reads as a slab as large as a
   * body"); the shadow below keeps the whole hit.
   */
  share: 2 / 3,
  /**
   * PICK: the share of the height a shot flies at (`shot_flight_height_L`, BALANCE-feel.md l.198) the stone is
   * lifted by. A stone that skips off the ground (BALANCE-weapons.md l.703, "bounce") flies lower than a bolt.
   */
  low: 0.5,
  /** PICK: whole turns a second of the rules' ticks. Slower reads as a sliding coin, faster smears the runes at this size (the sheets of 2:47 and 2:54 AM MT). */
  turnsASecond: 1.5,
  /** PICK: the turn between two neighbouring stones at one tick, in turns: the golden share, so that no two of a throw stand alike. */
  apart: 0.381966,
  /** PICK: the stands a stone may be thrown at; a shape's id is folded to one of them (an id may be any whole number: its share of a turn is not reckoned on the id itself). */
  stands: 64,
  /** PICK: the discs the shadow's soft edge is made of (as the bolts', shots.ts). */
  shadowDiscs: 3,
} as const;

/** The scene's word for the ring of a bounce (src/scenes/level/kinds.ts l.1045, RING_STONE_BOUNCE; tests/world/effects/stone-bounce.test.ts holds the two equal). */
export const STONE_BOUNCE_LOOK = 'stoneBounce';
/**
 * THE LIGHT of the trace, the flash and the tick: the Thunder Bell's two kept pieces (the lead, Dec 6, 2026,
 * 2:37 AM MT: "the bell's kept pieces for the flash"; assets-src/fx-stone/RECIPE.md l.18 and l.33). No new
 * frame for a pack and no take.
 */
export const STONE_LIGHT_FRAMES = { bolt: `${BELL_PART}/bolt`, strike: `${BELL_PART}/strike` } as const;

/**
 * THE PICKS of the trace behind a stone (the plan's words on its picture WE3-4, assets-src/fx-stone/sheet.py
 * l.45: "Keep the connecting traces short and broken"; the draft the lead looked at, sheet_take.py l.32 to
 * l.36 and l.155 to l.165). Each a share or a count; the lengths are shares of the stone's hit radius, so
 * that Area scales them with the hit and no length in L is typed.
 */
export const STONE_TRACE = {
  /** l.32: the lengths the trace is broken into. PICK, not the draft's: each is the bell's WHOLE bolt drawn small, not a third of it (a sink cuts a picture from its foot alone, src/contracts/world.ts, the word `cutFoot` of WorldSink.picture). */
  bits: 3,
  /**
   * One length, as a share of the hit radius. PICK CHANGED Dec 10, 2026, 3:33 PM MT (the keeper's row O2742, "the Rune Stone
   * reads as a gem at the horse's feet"; tests/world/effects/stone-reads.test.ts, red first): the hit radius
   * itself (was 0.8, the draft's 0.2 L of l.33), so that the bolt at its own shape is a quarter of the drawn
   * stone wide or more: a trace that is seen beside the stone at the game's size.
   */
  bitOfHit: 1,
  /** The gap between two, as a share of the hit radius (was 0.48, the draft's 0.12 L of l.34): shorter, so that the whole trace stays as short as the plan's words ask with the longer lengths. */
  gapOfHit: 0.4,
  /** l.157: the first length begins this share of the DRAWN stone's radius behind its middle, under the stone's own edge. */
  fromStone: 0.85,
  /** The strength of each length, the stone's first: whole at the stone, falling behind it (were 0.85, 0.6, 0.35, the draft's of l.35). */
  fall: [1, 0.75, 0.5],
  /** The bolt's width, as a share of its own shape at that length: its own shape (was 0.6, the draft's of l.162: a squeezed bolt is a line at this size). */
  thin: 1,
  /** Each length is laid as paint and then as light, at these strengths (were 0.8 and 0.4, the draft's of l.163). */
  body: 1,
  glow: 0.6,
  /** l.36 (176, 150, 255): the trace's tint, toward violet; the bell's own bolt is white-blue. */
  tint: 0xb096ff,
} as const;

/**
 * THE PICKS of the flash of a bounce and of the tick of the new way (sheet.py l.45: "A white-blue flash marks
 * the corner of each bounce, with a fine violet-indigo tick showing the new way"; sheet_take.py l.167 to
 * l.180; sheet.py l.55 to l.57).
 */
export const STONE_FLASH = {
  /** THE LEAD, Dec 6, 2026, 3:02 AM MT: "THE FLASH at two thirds of the drawn stone: stands" (the stone shows through its first tick). */
  ofStone: 2 / 3,
  /** sheet.py l.55; RECIPE.md l.33, "gone in 6 ticks": the rules' ticks a flash stands. The scene lists the ring for longer (a spark's life). */
  ticks: 6,
  /** sheet_take.py l.38: the flash draws in by this share of its size over its life, and keeps its colour. */
  drawsIn: 0.65,
  /** l.177: the paint's strength on the first tick, the share of it left on the last, and the light's on the first (to nothing). */
  body: 0.9,
  bodyLast: 0.6,
  glow: 0.6,
  /** l.178: a turn of the bounce's own tick, so that two flashes do not stand the same way up: this many radians a tick, over this many stands. */
  turn: 0.6,
  turns: 7,
  /** sheet.py l.56 (0.7 L at the data's radius): the tick's length, as a share of the stone's hit radius. */
  tickOfHit: 2.8,
  /** sheet_take.py l.180: the bolt's width, as a share of its own shape at that length; and its strength on the first tick. */
  tickThin: 0.45,
  tickAlpha: 0.95,
  /** sheet.py l.57 (150, 96, 255): violet-indigo, by eye from the ticks of the plan's picture. */
  tickTint: 0x9660ff,
} as const;

/**
 * THE FRAMES of a spent stone's grit: NO TAKE AND NO NEW FRAME. They are the steel part's kept pieces (the
 * common pack, in every land; assets-src/fx-steel/part.json): its ring of shards, tinted to the stone's own
 * rim, for the chips, and its two dusts for the sand (as the giant's shuffle takes them, ogre.ts).
 */
export const STONE_GRIT_FRAMES = { chips: `${STEEL_PART}/shards`, sandThick: `${STEEL_PART}/dust-1`, sandThin: `${STEEL_PART}/dust-2` } as const;

/**
 * THE PICKS of the grit of a stone the rules have let go (the keeper's row O2866, Dec 12, 2026: "A RUNE STONE
 * LET GO FADES WHERE IT STANDS WITH NO TRACE"; tests/world/effects/stone-grit.test.ts, red first). THE PLAN'S
 * WORD for a stone's end is its sound, the cue W040 (game-plan/sound/cues.tsv l.63; game-plan/SOUND.md l.314):
 * "A small stone crumbling to grit: a soft dry crunch and a short sift of sand. Low and brief." Each pick is a
 * share, a count or a colour: the lengths are shares of the stone's hit radius, so that Area scales them; the
 * times are shares of the kept time the item tells (`keptUntil` less `endAt`: no length of the scene's is
 * read here and none is typed). A working look under the lead's guard (fx20), seen in motion on the strip of
 * the row. THE FIRST LOOK, said in the record: pieces of the stone's own two frames drawn small read as blue
 * berries with runes on them, not as crumbs, and the stone going out evenly stood as a ghost over them.
 */
export const STONE_GRIT = {
  /**
   * The pieces of one stone, in the order laid (the sand under the chips). `across`: a piece's width where it
   * lies, as a share of the reach's whole width; `body`: its strength at the most (paint, not light: the
   * player's Effect brightness does not dim it, as the stone and its shadow). The two rings of chips are of
   * two widths, so that they do not lie spoke on spoke.
   */
  pieces: [
    { frame: STONE_GRIT_FRAMES.sandThick, across: 0.7, body: 0.8 },
    { frame: STONE_GRIT_FRAMES.chips, across: 1, body: 0.9 },
    { frame: STONE_GRIT_FRAMES.sandThin, across: 0.9, body: 0.65 },
    { frame: STONE_GRIT_FRAMES.chips, across: 0.6, body: 0.9 },
  ],
  /** The share of its lying width a piece begins at: inside the stone's own round, so that the grit comes out from under it. */
  from: 0.4,
  /** How far the grit reaches where it lies, from the ground point, as a share of the HIT radius: inside what the stone could hit, on its shadow's own shape (the plan's, BALANCE-feel.md l.200). */
  reach: 0.9,
  /** The share of the kept time in which the grit falls from the height the stone flew at to the ground and flies out to its lying width; it lies from then. */
  falls: 0.5,
  /** The share of the kept time over which a piece comes, and the share from which it thins evenly to nothing (kit/FAULTS.md, flicker or pop: none stands whole on its first tick, none is cut off whole). */
  comes: 0.15,
  thinsFrom: 0.5,
  /** The tint laid on the chips: the steel's bright shards greyed to the stone's rim. By eye. */
  tint: 0xd0cedc,
  /**
   * How the stone itself goes: its share left, raised to this. 1 would be the even fall of every other kept
   * shape (ringLeft), as it stood until this row: the stone then stands half seen at half the time, a ghost
   * over its own grit. 2: it has gone to a quarter by then, and still falls on every tick.
   */
  stoneGoes: 2,
} as const;

/** The words of the player's `flashing` (game-plan/GAME-PLAN-settings.md l.36), as `WorldSink.flashing` hands them. */
const FLASHING_REDUCED = 'reduced', FLASHING_OFF = 'off';
/** The player's Effect brightness as a share (game-plan/BALANCE-weapons.md l.1209: "every weapon effect's opacity is multiplied by the player's slider"). */
export type BrightnessOf = (sink: WorldSink) => number;
const WHOLE: BrightnessOf = () => 1;

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const QUARTER = Math.PI / 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** A shadow's shape and strength: its width and its height as shares of the hit radius, and how dark it stands. */
export interface StoneShadow { wide: number; tall: number; strength: number }
/**
 * THE PLAN'S SHADOW OF A SHOT, by its names (BALANCE-feel.md l.200; the lead, Dec 6, 2026, 3:04 AM MT: "the plan
 * settles it ... the plan's shadow by its names, no number of yours typed").
 */
export function planShadow(): StoneShadow {
  return { wide: settingNumber('shot_shadow_w_share'), tall: settingNumber('shot_shadow_h_share'), strength: settingNumber('shot_shadow_alpha') };
}

/** THE SHADOW of the stone on its ground point: what can hit, side to side (BALANCE-feel.md l.200). `left`: what is left of a stone let go. */
function layShadow(item: WorldItem, sink: WorldSink, left: number, shadow: StoneShadow): void {
  const r = item.size;
  const sw = r * shadow.wide, sh = r * shadow.tall;
  const feather = settingNumber('shot_shadow_feather_L');
  const each = 1 - Math.pow(1 - clamp01(shadow.strength * left), 1 / STONES.shadowDiscs);
  const rgb = edgeAndShadow().shadowRgb;
  for (let i = 0; i < STONES.shadowDiscs; i++) {
    const g = feather * (0.5 - i / (STONES.shadowDiscs - 1));
    sink.add('disc', item.x, item.y, Math.max(0, sw + g), Math.max(0, sh + g), 0, rgb, each);
  }
}

/**
 * One length of the bell's bolt, its foot (the frame's own anchor) on x, y and its head `long` L from it along
 * `way`, `thin` of its own shape wide. A bolt stands upright in its frame, so its turn is the way's less a
 * quarter turn.
 */
function layBolt(sink: WorldSink, f: FrameFacts, x: number, y: number, way: number, long: number, thin: number, tint: number, alpha: number, add: boolean): void {
  const up = f.hL * f.ay;
  if (!(alpha > 0) || !(up > 0) || !(long > 0)) return;
  const k = long / up;
  sink.picture(STONE_LIGHT_FRAMES.bolt, x, y, f.wL * k * thin, f.hL * k, way + QUARTER, tint, alpha > 1 ? 1 : alpha, f.ax, f.ay, add);
}

/**
 * THE TRACE behind a stone whose way the scene tells (`size2` over 0: the length of its last step; `angle`
 * its way; src/contracts/world.ts l.152 to l.162): STONE_TRACE.bits short lengths of the bell's bolt against
 * the way, at the stone's own height, under the stone. It reaches no farther back than the stone has flown
 * since the scene first listed it, by the step told (a faster stone has it sooner; no speed is read here).
 * THE CORNER (T55, src/contracts/world.ts at `shape`: on a flown circle `arc` is how far it has flown since
 * its way last turned, in L; the rules say it on every tick a stone is listed, src/sim/weapons/rune_stones.ts,
 * and the scene hands it on): where `arc` is over 0 the trace reaches no farther back than that either, so no
 * length lies on the line of the NEW way behind the stone, where it did not fly. HELD ONE STEP SHORTER than
 * the word (`size2`, the step the scene tells): the scene lists the stone "back by the share of its last move
 * not yet shown" (src/scenes/level/model.ts, at the shapes), up to a whole step behind its place, the word is
 * to its place ON the tick, and no share is told here; so in no picture of the tick does a length pass the
 * corner, and in the tick's last picture it ends up to a step short of it. THE WORD RESTATED (kit/REQUESTS.md
 * R228, Dec 10, 2026; the contract at `shape`, T55): `arc` 0 is NOUGHT, the tick of a turn or of the release,
 * and NO trace is laid behind the stone on that tick; `arc` BELOW 0 is NOT TOLD (its shape says no
 * `sinceTurn`) and the trace is laid as before the word, by the ticks since the scene first listed it alone.
 * (Until R228 one value stood for both, "not told or nought", and the trace was laid as before the word on
 * both; so on the tick an edge SETS the stone on itself, where the rules say nought, src/sim/weapons/
 * rune_stones.ts, and the stone's last move is the set itself, the whole trace lay against that move, on no
 * way the stone flew. That tick now lays none.) CURED Dec 10, 2026: the word stood in the contract since
 * Dec 6 and this painter did not read it (seen on the strip of the stones in motion: the trace swung whole
 * to the new way a tick after a bounce). What is NOT cured by it: the trace of the way before the corner is
 * gone at once, now on the tick of the turn itself (this painter is told no way but the last), and comes back growing. EACH LENGTH GROWS IN (Dec 10, 2026; kit/FAULTS.md, flicker or pop:
 * a length stood whole on the tick it first fitted and was not there the tick before): from its near end on it is laid as long as the ground
 * flown gives it, the bolt's own shape at that length (layBolt: its breadth with its length), its foot where the whole length's foot lies and
 * its far end on that ground's end; whole, it is the length it was. Under `flashing` reduced and off no light is added: the paint of each
 * length alone, at its strength (GAME-PLAN-settings.md l.36; the lead's rulings of Dec 6, 2026, 6:44 and
 * 7:09 PM MT, "The rule covers every knight weapon that lays an added light"; flare.ts).
 */
function layTrace(item: WorldItem, sink: WorldSink, bolt: FrameFacts | null | undefined, strength: number): void {
  if (!bolt || !(item.size2 > 0) || !(strength > 0) || item.stateSince === undefined || sink.now === undefined) return;
  const listed = (sink.now - item.stateSince) * item.size2;
  // one step short of the word: the scene draws the stone up to a step behind its place between two ticks, and the word is to its place ON the tick
  // R228: nought (the tick of a turn or of the release) lays no trace; below 0 is not told, the trace as before the word
  if (item.arc === 0) return;
  const told = item.arc > 0 ? Math.max(0, item.arc - item.size2) : listed;
  const flown = told < listed ? told : listed;
  const cos = Math.cos(item.angle), sin = Math.sin(item.angle);
  const y = item.y - settingNumber('shot_flight_height_L') * STONES.low;
  const long = STONE_TRACE.bitOfHit * item.size;
  let d = item.size * STONES.share * STONE_TRACE.fromStone;
  for (let j = 0; j < STONE_TRACE.bits; j++) {
    // what the ground flown gives this length: none, a part of it (the length grows in), or the whole
    const room = flown - d;
    if (!(room > 0)) break;
    const part = room < long ? room : long;
    const a = STONE_TRACE.fall[j]! * strength;
    // against the way: the foot toward the stone, the head behind it
    // the light at its share with `on`, the paint under it raised by what the light gave up (flare.ts, FLARE); not laid under `reduced` and `off`
    const share = flareShare(sink);
    layBolt(sink, bolt, item.x - cos * d, y - sin * d, item.angle + Math.PI, part, STONE_TRACE.thin, STONE_TRACE.tint, paintUnder(a * STONE_TRACE.body, a * STONE_TRACE.glow, share), false);
    if (share > 0) layBolt(sink, bolt, item.x - cos * d, y - sin * d, item.angle + Math.PI, part, STONE_TRACE.thin, STONE_TRACE.tint, a * STONE_TRACE.glow * share, true);
    d += long + STONE_TRACE.gapOfHit * item.size;
  }
}

const returnTicks = ticksOf(proseNumber('rune_stone_jump_gap_s'));

// One confirmed return, not another flying shape. Turn out and back in
// depth at the hit point itself. No shadow, onward trace or inferred
// target: a vanished foe never emits the next return. The stone is paint
// even with flashes off, and the quiet version stays over the contact.
function layReturn(item: WorldItem, sink: WorldSink, book: FrameBook): void {
  if (item.stateSince === undefined || sink.now === undefined) return;
  const t = (sink.now-item.stateSince)/returnTicks;
  if (!(t >= 0 && t < 1)) return;
  const name = STONE_FRAMES[Math.abs(item.id) % STONE_FRAMES.length]!;
  const f = book(name);
  if (!f) return;
  const up = (item.flags & REDUCE_MOTION) ? 0 : 4*t*(1-t);
  const scale = STONES.share*(.7+.3*up);
  sink.picture(name, item.x, item.y, f.wL*scale, f.hL*scale,
    up*QUARTER, WHITE, 1-t*t, f.ax, f.ay, false);
}

/**
 * THE FLASH OF A BOUNCE AND THE TICK OF THE NEW WAY: the painter of the scene's ring of the look
 * `stoneBounce`. It reads: x, y = the bounce's place on the ground; stateSince = the bounce's tick, and where
 * the ring tells none `t`, the share of its own life (MEASURED Dec 6, 2026 on the dev page's stills over main
 * d76bc4f5: the scene's ring carries no `stateSince`, src/scenes/level/model.ts l.4709 to l.4726, though the
 * contract words one, l.160; the flash then lives the scene's life of a spark, not STONE_FLASH.ticks); `size2`
 * first, whether `angle` tells the stone's new way (src/contracts/world.ts l.106 to l.118; NOT told on main
 * d76bc4f5, src/scenes/level/model.ts l.1648 to l.1652, and then no tick is laid); the bit REDUCE_MOTION of
 * `flags`. NOT read: `size` (the scene's loose length, a spark's, kinds.ts l.1041). The ring names no stone, so the flash is laid for the stone's hit radius of the data
 * (`stoneRadiusL`), with no Area: PICK, a knight with Area has a flash a little small for his stone.
 * `lightRadiusL`: the radius the bell's strike is cut for (its part.json's setting).
 *
 * THE FLASH is the bell's strike at STONE_FLASH.ofStone of the DRAWN stone, at the height the stone flies
 * at, drawing in and going out over STONE_FLASH.ticks of the rules' ticks. By the word of the player's
 * `flashing` (GAME-PLAN-settings.md l.36; the law of a death's heart, steel.ts): none or `on`, paint under
 * light; `reduced`, paint alone at or under LOOK.reducedCap; `off`, not laid. Under Reduce Motion it does
 * not draw in (rings.ts, REDUCE_MOTION: "nothing of these lights grows; all of it fades as it does").
 * THE TICK is the bell's bolt once, thin and violet-indigo, paint and not light, from the corner along the
 * new way, over the flash and gone with it; under `off` it alone is laid, at or under LOOK.reducedCap, so
 * that a bounce keeps a sign (the law of what flies off a blow, steel.ts).
 */
export function stoneBounce(book: FrameBook, stoneRadiusL: number, lightRadiusL: number, brightness: BrightnessOf = WHOLE): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(stoneRadiusL > 0) || !(lightRadiusL > 0)) return;
    if (item.state === 'return' && item.size2 === 0) layReturn(item, sink, book);
    const strike = book(STONE_LIGHT_FRAMES.strike), bolt = book(STONE_LIGHT_FRAMES.bolt);
    if (!strike || !bolt) return;
    // how much of the flash is spent: by the rules' ticks from the bounce's tick where the ring tells one; where it tells none, by the share of its own life the scene tells
    const told = item.stateSince !== undefined && sink.now !== undefined;
    const spent = told ? (sink.now! - item.stateSince!) / STONE_FLASH.ticks : item.t;
    if (!(spent >= 0) || spent >= 1) return;
    const left = 1 - spent;
    const bright = brightness(sink);
    const y = item.y - settingNumber('shot_flight_height_L') * STONES.low;
    const word = sink.flashing;
    if (word !== FLASHING_OFF) {
      const still = ((item.flags ?? 0) & REDUCE_MOTION) !== 0;
      const k = ((stoneRadiusL * STONES.share * STONE_FLASH.ofStone) / lightRadiusL) * (still ? 1 : 1 - STONE_FLASH.drawsIn * (1 - left));
      // the stand is the bounce's own: of its tick where one is told, else of its place (the numbers are a hash's, not the game's)
      const rot = STONE_FLASH.turn * (Math.abs(Math.trunc(told ? item.stateSince! : item.x * 97 + item.y * 61)) % STONE_FLASH.turns);
      const paint = clamp01(STONE_FLASH.body * (STONE_FLASH.bodyLast + (1 - STONE_FLASH.bodyLast) * left) * bright);
      if (word === FLASHING_REDUCED) {
        sink.picture(STONE_LIGHT_FRAMES.strike, item.x, y, strike.wL * k, strike.hL * k, rot, WHITE, Math.min(paint, LOOK.reducedCap), strike.ax, strike.ay, false);
      } else {
        if (paint > 0) sink.picture(STONE_LIGHT_FRAMES.strike, item.x, y, strike.wL * k, strike.hL * k, rot, WHITE, paint, strike.ax, strike.ay, false);
        const light = clamp01(STONE_FLASH.glow * left * bright);
        if (light > 0) sink.picture(STONE_LIGHT_FRAMES.strike, item.x, y, strike.wL * k, strike.hL * k, rot, WHITE, light, strike.ax, strike.ay, true);
      }
    }
    if (!(item.size2 > 0)) return;
    const long = STONE_FLASH.tickOfHit * stoneRadiusL;
    const alpha = STONE_FLASH.tickAlpha * Math.sqrt(left) * bright;
    // the bolt's foot at the far end, its head back on the corner (sheet_take.py l.180)
    layBolt(sink, bolt, item.x + Math.cos(item.angle) * long, y + Math.sin(item.angle) * long, item.angle + Math.PI, long, STONE_FLASH.tickThin, STONE_FLASH.tickTint, word === FLASHING_OFF ? Math.min(alpha, LOOK.reducedCap) : alpha, false);
  };
}

/**
 * THE GRIT of a stone the rules have let go (STONE_GRIT; the row O2866), laid UNDER the stone as it goes out.
 * `spent`: the share of the kept time gone, by the even fall of a kept shape (ringLeft: over 0 on the first
 * kept tick, under 1 on the last). Every piece begins small inside the stone's round at the height the stone
 * flew at, falls to the ground (faster as it falls) while it flies out to its lying width (slower as it
 * comes to lie), lies there, and thins to nothing with the kept time. A piece is laid as painted or turned
 * half round, by the stone's id and its place in the row (no other turn: the ground's squash below is the
 * picture's own height, and a piece turned otherwise would lie on a slanted oval): the same stone on the
 * same tick is laid the same, and nothing here is random or reads a clock.
 * `flat`: the ground's own squash, the shadow's height over its width (the plan's, by the painter's
 * `shadow`): a piece stands upright while it falls and lies at that squash, so that the grit lies on the
 * shape of what the stone could hit. Under Reduce motion (the bit of `flags`; rings.ts, REDUCE_MOTION:
 * "nothing of these lights grows; all of it fades as it does") no piece falls or flies out: each
 * stands as it would come to lie and comes and thins as it does moving. NOT TOLD ON MAIN c8fa7029
 * (src/scenes/level/model.ts, at the shapes: a weapon's shape carries no bit of Reduce motion): until the
 * scene says it, the grit falls under Reduce motion too (a fall of the stone's own height, over the kept time).
 */
function layGrit(item: WorldItem, sink: WorldSink, book: FrameBook, spent: number, flat: number): void {
  if (item.endAt === undefined || !(spent > 0)) return;
  const g = STONE_GRIT;
  const shown = clamp01(spent / g.comes) * clamp01((1 - spent) / (1 - g.thinsFrom));
  if (!(shown > 0)) return;
  const still = ((item.flags ?? 0) & REDUCE_MOTION) !== 0;
  const fallen = still ? 1 : clamp01(spent / g.falls);
  const out = 1 - (1 - fallen) * (1 - fallen);
  const y = item.y - settingNumber('shot_flight_height_L') * STONES.low * (1 - fallen * fallen);
  const lie = 1 + (flat - 1) * fallen;
  const id = Math.abs(Math.trunc(item.id));
  g.pieces.forEach((piece, i) => {
    const f = book(piece.frame);
    if (!f || !(f.wL > 0)) return;
    const wide = 2 * item.size * g.reach * piece.across * (g.from + (1 - g.from) * out);
    const rot = (((id >> 1) + i) & 1) * 0.5 * TURN;
    sink.picture(piece.frame, item.x, y, wide, wide * (f.hL / f.wL) * lie, rot, piece.frame === STONE_GRIT_FRAMES.chips ? g.tint : WHITE, piece.body * shown, f.ax, f.ay, false);
  });
}

/**
 * The painter of one stone. `partRadiusL`: the radius the part is cut for (STONE_PART_SETTING).
 * `ticksASecond`: the rules' ticks in a second (index.ts hands it; this file reads no clock).
 * `shadow`: the game names none and the plan's stands; a sheet's page may set another beside it (dev/dev.ts).
 * `brightness`: the player's Effect brightness, for the trace alone (the stone and its shadow are not light).
 */
export function runeStone(book: FrameBook, partRadiusL: number, ticksASecond: number, shadow: () => StoneShadow = planShadow, brightness: BrightnessOf = WHOLE): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.shape !== 'circle' || !(item.size > 0) || !(partRadiusL > 0)) return;
    const name = STONE_FRAMES[Math.abs(Math.trunc(item.id)) % STONE_FRAMES.length]!;
    const f = book(name);
    // The common sheet can return before the optional stone pair.
    // Never leave just a trace and a shadow without a projectile.
    const chip = 'body-ice/chunk';
    if (!f && !book(chip)) return;
    const left = ringLeft(item, sink);
    if (!(left > 0)) return;
    const shade = shadow();
    // a stone let go goes out sooner than evenly (STONE_GRIT.stoneGoes), its shadow with it; one the rules list is whole
    const whole = item.endAt === undefined ? left : Math.pow(left, STONE_GRIT.stoneGoes);
    layShadow(item, sink, whole, shade);
    // the trace goes out with its stone, by the stone's own share (tests/world/effects/stone-bounce.test.ts holds it)
    layTrace(item, sink, book(STONE_LIGHT_FRAMES.bolt), whole * brightness(sink));
    const k = (item.size / partRadiusL) * STONES.share;
    const flown = item.stateSince !== undefined && sink.now !== undefined && ticksASecond > 0 ? (sink.now - item.stateSince) / ticksASecond : 0;
    const stand = (Math.abs(Math.trunc(item.id)) % STONES.stands) * STONES.apart;
    // a stone let go: its grit under it (the row O2866); none while the rules list it
    layGrit(item, sink, book, 1 - left, shade.wide > 0 ? shade.tall / shade.wide : 1);
    const rot = ((flown * STONES.turnsASecond + stand) % 1) * TURN;
    const y = item.y - settingNumber('shot_flight_height_L') * STONES.low;
    if (f) {
      sink.picture(name, item.x, y, f.wL * k, f.hL * k, rot, WHITE, whole, f.ax, f.ay, false);
      return;
    }
    // Match the three split storm strokes on the shipped overhead cuts.
    // They are paint, not a flash, and turn with the chipped slate.
    const r = item.size * STONES.share;
    sink.add('disc', item.x, y, r, r, 0, 0x19191e, whole);
    sink.picture(chip, item.x, y, 1.94*r, 1.88*r, rot, 0x67615d, whole, .5, .5, false);
    const axis = rot - TURN/8;
    const rootX = item.x - .44*r*Math.cos(axis), rootY = y - .44*r*Math.sin(axis);
    for (let i = -1; i <= 1; i++) {
      const a = axis + i*.51;
      const x = rootX + .52*r*Math.cos(a), cy = rootY + .52*r*Math.sin(a);
      sink.add('diamond', x, cy, 1.6*r, .4*r, a, 0x1655ac, whole);
      sink.add('diamond', x, cy, 1.26*r, .21*r, a, 0xd5f8ff, whole);
    }
  };
}
