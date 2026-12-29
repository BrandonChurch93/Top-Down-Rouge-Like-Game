// The Steel effects of a hit and of a death (P12 of work/SAMPLE-MAP.md, section 3.2): painted pieces of
// assets-src/fx-steel/ moved, scaled, turned and faded by code. Every painter is a function of its item and
// of nothing else: the share of life the scene gives (`item.t`, counted in ticks of the rules) says the
// moment, and the item's id says which of the pieces and which way, so two pictures of one tick are one
// picture. No clock of the wall, no random number, no memory.
//
// Made after the approved pictures FX4-2 (Steel death, blood off), FX4-3 (blood on) and FX4-1 (Steel attack):
// a white-hot heart with orange streaks at the hit, steel splinters flying, dust at the feet, and with blood
// on a short dark spray of drops that flies apart and is gone (game-plan/GAME-PLAN-systems.md l.59: "blood is
// a short fading spray, never pools").
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';

/** The part of assets-src/ and of the pack (part.json). */
export const PART = 'fx-steel';
const SPARK_1 = `${PART}/spark-1`, SPARK_2 = `${PART}/spark-2`, EMBERS = `${PART}/embers`;

/** What the pack says of a frame (src/world/sheets/pack.ts, frameInfo). */
export interface FrameFacts { readonly wL: number; readonly hL: number; readonly ax: number; readonly ay: number }
export type FrameBook = (name: string) => FrameFacts | null | undefined;

/** The player's two settings an effect answers to, read by whoever names the painters. */
export interface EffectSettings {
  /** `blood_effects`: off lays dark dust and sparks in the place of the spray (game-plan/GAME-PLAN-settings.md l.33). */
  readonly blood: boolean;
  /** `vfx_brightness_pct` as a share from 0 to 1: dims the glow of the player's effects (l.34). */
  readonly brightness: number;
  /**
   * `graphics_quality` as the share of the cosmetic dust and the loose embers that is kept (l.41: the word
   * "scales cosmetic dust, ambient particles and ground decals"); absent keeps all. The spray, the grit, the
   * splinters and the flash's heart are the blow's own read and are never thinned by it.
   */
  readonly dust?: number;
}
/**
 * Who says the two settings. The painter hands its sink over: the seam's sink carries the player's `blood`
 * and `brightnessPct` once the one who shows the scene hands them (kit/REQUESTS.md R14, src/contracts/world.ts
 * l.179 to l.184), and the reader takes them from there before anything else.
 */
export type SettingsOf = (sink?: WorldSink) => EffectSettings;

/** What the one who names a death's painter knows of the bodies (kit/REQUESTS.md R16: a burst names its body and its form). */
export interface DeathFacts {
  /** The looks (ids of the data) whose body is stone and throws grit, never blood, whatever the setting. */
  readonly dry?: ReadonlySet<string>;
  /** The largest radius the pack keeps the pieces' pixels for: no piece is drawn larger than for a body of it. */
  readonly upToL?: number;
  /**
   * The share of the burst's shown life the death itself takes, where the scene shows the burst longer than the
   * death (the plan's Steel fade, `steel_blood_fade_s`, game-plan/ENEMIES-behaviours.md l.63, against the Death
   * row of its Clip table, l.629): the dust, the splinters, the flash and the embers run over that share and are
   * gone at its end, as they ran when the burst lived the death alone; the spray flies and parts by it and fades
   * over the whole life. Not said, or 1: the burst lives the death alone.
   */
  readonly clipShare?: number;
}
/** The share of a burst's life the death takes, of what its namer said: 1 where nothing or nothing usable is said. */
export const clipShareOf = (said: number | undefined): number => (said !== undefined && said > 0 && said < 1 ? said : 1);

const WHITE = 0xffffff;
const TURN = Math.PI * 2;

// PICKS of the look, every one a share (of the piece's painted size, of the effect's life, of a turn): no
// length, speed or time of the game stands here. The sizes come from the pack (part.json: the pieces are
// painted for a body of enemy_fodder_body_radius_L) and from the item's own size; the times from the item's
// share of life. Each rests on the approved pictures named: FX4-2_m1 to _m3 and FX4-3_m1 to _m3.
export const LOOK = {
  /** A hit's spark and a guard's glint, beside the pieces as painted for a death (FX7-1: a hit's flash covers the chest). */
  hitScale: 0.8,
  guardScale: 1.1,
  /** A hit's spark stands this far above the hit's place, in painted body radii: on the chest, not at the feet. */
  hitLift: 1.1,
  /**
   * ON A BIG BODY (the lead's ruling of Dec 5, 2026, 2:58 AM MT on the giants' painter's finding, "a pale blue
   * dome round the giant's feet with a spark at its middle": "on a body of a big form (giant, lord, a lord's
   * part) a guarded hit lays THE GLINT ALONE, no ring, at the body's mid height on the side the blow came from,
   * its size kept; the hit's spark is lifted the same way"). The scene's item says the struck body's form and,
   * as `size2`, its radius (the scene's T47; before it both are empty and nothing here answers).
   * PICK B1 (the item says the radius alone, no height): the mid height is `bigMid` of the body's radius above
   * its ground point (a big body is painted about two of its radii tall: the Ogre's top.json over his radius).
   * PICK B2 ("on the side the blow came from"): `bigSide` of the radius back along the blow's way from the
   * body's ground point, so the spark stands on his flank towards the knight and inside his outline. A hit
   * no blow of the knight's made is given the way 0 by the scene (src/scenes/level/kinds.ts, NO_BLOW_ANGLE)
   * and so stands as a blow from his left; a way that is no number stands on his middle line.
   */
  bigMid: 1,
  bigSide: 0.6,
  /**
   * PICK B4 (seen on the still of Dec 5, 2026, upright phone, a blow from below him: the glint sat between his
   * knees): the side step counts in full across the picture and by this share up and down it, since he stands UP
   * from his ground point and a blow from the near side meets his front, not his feet. So the spark stays on his
   * trunk: between (bigMid - bigSide * bigSideUp) and (bigMid + bigSide * bigSideUp) of his radius above the ground.
   */
  bigSideUp: 0.5,
  /** The second, smaller spray to the other side (FX4-3_m1: two and three arcs a body). */
  secondSpray: 0.7,
  /** The heart of a death's flash is gone by this share of the death (FX4-2_m1 has it, _m2 has none). */
  flashEnds: 0.3,
  /** The spray holds whole until this share, then flies apart (FX4-3_m1 against _m2). */
  sprayParts: 0.3,
  /** From this share on, what is left fades out (FX4-3_m3: a few specks, no pool). */
  fadeFrom: 0.55,
  /** How far a piece grows over its life: from, to. */
  /** A death's flash is held inside the drawn body (agreed with the bodies' painter, Dec 3: the body falls under it and is seen). */
  flashGrow: [0.34, 0.5],
  /** A death's flash is a spark at the wound, not a blaze over the body: in a crowd five of them fall on one tick (FX4-3_m1). */
  flashAlpha: 0.85,
  /** A death's embers are thin: they are laid added, and five deaths' embers lie over one another. */
  emberAlpha: 0.75,
  /** The share of the regular deaths that carry the flash and its embers, chosen by the body's own id: where
   *  several fall on one tick in one place, every flash on every body made one white-orange patch over the
   *  falling bodies (the lead's fault 7; approved FX4-2 moment 2 has no flash, FX4-3 shows each body whole).
   *  The spray, the grit, the splinters and the dust are on every death. An elite's and a big body's blow is
   *  always lit. */
  flashShare: 0.5,
  /**
   * Under `flashing` reduced (game-plan/GAME-PLAN-settings.md l.36: "caps luminance pulses and drops bright
   * strike flares"; l.96: with Reduce Motion active the word is `reduced` unless the player chose `off`): the
   * heart of a death's flash, of a hit's spark and of a guarded hit's glint is laid as paint, with no light,
   * at or under this opacity. The rot burst's own cap (mutations.ts, ROT_BURST.reducedCap): the two parts of
   * one death are held alike (tests/world/effects/steel-flashing.test.ts keeps the two numbers together).
   */
  reducedCap: 0.5,
  hitGrow: [0.75, 1.15],
  ringGrow: [0.7, 1.25],
  /** A death's embers: thin streaks that fly far and are seen through (FX4-2_m1 and _m2: they reach a body's height beyond the body). */
  farGrow: [0.6, 1.9],
  /** The spray, the splinters and the dust stay about the body: a body that falls under them is seen, and five
   *  deaths in one place do not make one mass (FX4-3_m1: each spurt is shorter than its body). */
  sprayGrow: [0.45, 0.85],
  shardGrow: [0.25, 0.7],
  dustGrow: [0.45, 0.8],
  guardGrow: [0.7, 1.15],
  /** A death's embers fade from this share on: the light is gone before the body's last key ends; the dust and
   *  the grit may stay to the end (agreed with the bodies' painter, Dec 3). */
  emberFade: 0.35,
  emberGone: 0.8,
  /** The splinters fade from this share on: they are gone before the spray. */
  shardFade: 0.35,
  /** The spray's foot: above the body's place, in body radii (the chest of FX4-3_m1). */
  sprayLift: 1.1,
  /** The dust's place: at the feet, in body radii under the body's place. */
  dustDrop: 0.25,
  /** The spray as painted flies to the upper right; it is turned this share of a turn toward straight up (FX4-3_m1). */
  sprayUp: 0.05,
  /** The spray leans within this share of a turn about that line, to either side, by the body's own id. */
  sprayLean: 0.05,
  /** The blow's way (R15) leans the spray by up to this share of a turn: a blow up the screen stands it upright,
   *  a blow down the screen lays it flat; a blow to the left throws it to the left (FX4-3_m1: every spurt flies
   *  away from the knight's blade). */
  blowLean: 0.07,
  /** How far the blow throws what flies, in body radii by the end of the life: the splinters and the embers
   *  leave the body on the far side of the knight, so a body that falls is seen and the knight's side stays clear. */
  throwBy: 1,
  /** The spray's foot is carried the same way by this much. */
  sprayThrow: 0.2,
  /**
   * THE SPRAY FALLS AND LANDS (Dec 10 and Dec 12, 2026; tests/world/effects/spray-fall.test.ts and
   * spray-lands.test.ts, each red first). The burst outlives the body (the plan's Steel fade, game-plan/
   * ENEMIES-behaviours.md l.63). First fault: the specks that stood where the death's end left them read as crumbs,
   * tufts or flies hung in the air over bare ground. Second (the keeper's row O2814): falling by the burst's WHOLE
   * life, the spray was still a fan of specks in the air for the first ticks after the body was gone.
   * So: once the spray has flown apart (`sprayParts` of the death) its drops come down, slow at first and faster
   * to the end (`fallen`), and AT THE DEATH'S END they have landed: the foot stands at the feet, where the dust
   * lies (`sprayLift` and `dustDrop` down from the chest), whichever way the blow threw it (`sprayThrow`). On the
   * way down the piece is laid flatter and more level, and landed it lies level at this share of its painted
   * height: a thing that lies on the ground, as the rot's stain is laid on it (PUFF.stainFlat of mutations.ts;
   * tests/world/effects/spray-lands.test.ts holds this word at or under that one). From the death's end it lies
   * still and thins to nothing with the burst's life: no pool, no stain (l.63). The whole spray of FX4-3 moment 1
   * stands at the chest as approved: nothing of this begins before it has flown apart. No piece is moved across.
   */
  sprayFlat: 0.55,
  /** A hit's embers are thrown the blow's way by this share of a painted body radius. */
  hitThrow: 1,
  /** The share of a turn the splinters turn while they fly. */
  shardTurn: 0.08,
  dustAlpha: 0.55,
  /** The splinters are small things beside the body, never as bright as it. */
  shardAlpha: 0.85,
} as const;

/** A share from 0 to 1 out of an id: the same for the same id, spread for near ids. */
export function shareOf(id: number, salt: number): number {
  let h = (Math.imul(id | 0, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0;
  h ^= h >>> 12; h = Math.imul(h, 0x297a2d39) >>> 0;
  h ^= h >>> 15;
  return (h >>> 0) / 0x100000000;
}

/** Whether the thing of this id keeps a piece of which only `share` is kept: the same things every time. */
const kept = (id: number, salt: number, share: number | undefined): boolean => share === undefined || share >= 1 || shareOf(id, salt) < share;

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Fast at first, slow at the end: a thing thrown. */
const thrown = (t: number): number => 1 - (1 - t) * (1 - t);
const mix = (pair: readonly [number, number], t: number): number => pair[0] + (pair[1] - pair[0]) * t;
/** Slow at first, fast at the end: a thing that falls. The share fallen at `t` of a fall that begins at `from` and ends at 1. */
const fallen = (t: number, from: number): number => {
  if (!(t > from) || !(from < 1)) return 0;
  const u = clamp01((t - from) / (1 - from));
  return u * u;
};
/** The way of the blow as a unit step on the screen (x to the right, y down); no way where the item names none. */
function wayOf(item: WorldItem): readonly [number, number] {
  const a = item.angle;
  return Number.isFinite(a) ? [Math.cos(a), Math.sin(a)] : [0, 0];
}
/**
 * Where the spark of a hit stands: over the hit's place by `hitLift` of a painted body's radius (the chest of
 * a regular); on a big body (LOOK.bigMid, bigSide; `big`) at its mid height on the side the blow came from.
 */
export function sparkAt(item: WorldItem, unitL: number): { x: number; y: number; big: boolean } {
  const r = item.size2;
  if (!BIG_FORMS.has(item.form) || !(r > 0)) return { x: item.x, y: item.y - unitL * LOOK.hitLift, big: false };
  const [ux, uy] = wayOf(item);
  return { x: item.x - ux * r * LOOK.bigSide, y: item.y - uy * r * LOOK.bigSide * LOOK.bigSideUp - r * LOOK.bigMid, big: true };
}
/** A blow this near to straight up or down the screen names no side: the body's id says it. */
const NO_SIDE = 1e-6;
/** The forms whose body is an elite's (src/sim/contract/types.ts l.457). */
const ELITES: ReadonlySet<string> = new Set(['elite', 'namedElite']);
/**
 * The forms of a big body (src/scenes/level/kinds.ts, FORMS_OF_KIND: a giant; a boss or lord; a part of one):
 * its body plays a long death of its own and has its spray at the end of it (bigDeathSpray), and a hit's spark
 * stands at its mid height (sparkAt).
 */
export const BIG_FORMS: ReadonlySet<string> = new Set(['giant', 'boss', 'part']);
/**
 * The clean glint: the star of `guard-1` without its small arcs and shards (assets-src/fx-steel/clean_glint.py;
 * the lead's ruling of Dec 5, 2026, 7:43 AM MT: "The clean glint as a new cut of the kept take, no take: YES").
 * A guarded hit on a big body lays it alone.
 */
export const GLINT = 'glint';
/** 1 until `from`, then down to 0 at `to`. */
const fadeBetween = (t: number, from: number, to: number): number => (t <= from ? 1 : clamp01((to - t) / (to - from)));
/** 1 until `from`, then down to 0 at 1. */
const fadeAfter = (t: number, from: number): number => (t <= from ? 1 : clamp01((1 - t) / (1 - from)));

function put(
  sink: WorldSink, book: FrameBook, piece: string, x: number, y: number, scale: number, mirror: boolean,
  rot: number, alpha: number, glow: boolean, tall = 1,
): void {
  if (alpha <= 0 || scale <= 0) return;
  // Reuse the common hit keys across the whole pack, not the frame
  // records: the latter change when the sheet is dropped and held again.
  const name = piece === 'spark-1' ? SPARK_1 : piece === 'spark-2' ? SPARK_2
    : piece === 'embers' ? EMBERS : `${PART}/${piece}`;
  const f = book(name);
  if (!f) return;
  // `tall`: the share of its painted height a piece is laid at (1 where none is said: as painted)
  sink.picture(name, x, y, (mirror ? -f.wL : f.wL) * scale, f.hL * scale * tall, rot, WHITE, alpha > 1 ? 1 : alpha, f.ax, f.ay, glow);
}

/** The words of the player's `flashing` (game-plan/GAME-PLAN-settings.md l.36), as `WorldSink.flashing` hands them. Words of a setting, not numbers. */
const FLASHING_REDUCED = 'reduced', FLASHING_OFF = 'off';

/**
 * THE HEART of a flash: the one bright burst of a death, of a hit or of a guarded hit, by the word of the
 * player's `flashing` on the sink (O234; game-plan/GAME-PLAN-settings.md l.36 and l.96; GAME-PLAN-systems.md
 * l.608: "with flashing Off no cue is a bright flash"):
 *   no word, or `on`: light, as painted;
 *   `reduced`: paint and no light, at or under LOOK.reducedCap ("caps luminance pulses and drops bright strike flares");
 *   `off`: not laid ("removes all flashes").
 * What flies off the blow after the heart (the embers, the broken ring of a guarded hit) is laid under every
 * word, so a hit and a guarded hit keep a sign with `off`: see `debris` below for how.
 * Reduce Motion is not read here: the one who shows the scene hands `reduced` while it is active (l.96;
 * src/scenes/level/model.ts, setFlashing), and nothing of a death's pieces is on the plan's list of what
 * Reduce Motion changes (l.93 to l.106).
 */
function heart(
  sink: WorldSink, book: FrameBook, piece: string, x: number, y: number, scale: number, mirror: boolean,
  rot: number, alpha: number,
): void {
  const word = sink.flashing;
  if (word === FLASHING_OFF) return;
  if (word === FLASHING_REDUCED) put(sink, book, piece, x, y, scale, mirror, rot, Math.min(alpha, LOOK.reducedCap), false);
  else put(sink, book, piece, x, y, scale, mirror, rot, alpha, true);
}

/**
 * WHAT FLIES OFF THE BLOW after the heart: a death's and a hit's embers, the far sparks of a death's flash, the
 * broken ring of a guarded hit. THE LEAD'S RULING of Dec 5, 2026, 4:33 AM MT on the sheet of O234 ("under off
 * the embers are held to the reduced cap (no light added, at or under half) ... a field of small bright points
 * lit at once is a flash to the player who said off. They stay as debris, so a blow keeps its sign; the broken
 * ring of a guarded hit stands"; the plan's line, GAME-PLAN-settings.md l.36: "`off` removes all flashes and
 * uses steady outlines"):
 *   no word, `on` or `reduced`: light, as painted;
 *   `off`: paint and no light, at or under LOOK.reducedCap. No piece of this file adds light under `off`.
 */
function debris(
  sink: WorldSink, book: FrameBook, piece: string, x: number, y: number, scale: number, mirror: boolean,
  rot: number, alpha: number,
): void {
  if (sink.flashing === FLASHING_OFF) put(sink, book, piece, x, y, scale, mirror, rot, Math.min(alpha, LOOK.reducedCap), false);
  else put(sink, book, piece, x, y, scale, mirror, rot, alpha, true);
}

/**
 * The spark of a weapon's hit: the heart and its streaks, then the embers it leaves. `unitL` is the radius the
 * pieces were painted for (the pack's part). The scene gives a spark the size of a loose thing, the same for
 * every hit, and the body's place on the ground: one hit is as large as another, and stands on the chest of a
 * regular body.
 */
export function hitSpark(book: FrameBook, settings: SettingsOf, unitL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const t = clamp01(item.t);
    const set = settings(sink);
    const bright = set.brightness;
    const k = LOOK.hitScale;
    const { x, y } = sparkAt(item, unitL);
    const rot = shareOf(item.id, 1) * TURN;
    const piece = shareOf(item.id, 2) < 0.5 ? 'spark-1' : 'spark-2';
    const fly = thrown(t);
    heart(sink, book, piece, x, y, k * mix(LOOK.hitGrow, fly), false, rot, (1 - t * t) * bright);
    // the embers fly on the way the blow went (R15: `angle`, the scene's reading of the blow)
    const alpha = fadeAfter(t, LOOK.fadeFrom) * fly * bright;
    if (alpha <= 0 || !kept(item.id, 7, set.dust)) return;
    const [ux, uy] = wayOf(item);
    const far = unitL * LOOK.hitThrow * fly;
    debris(sink, book, 'embers', x + ux * far, y + uy * far, k * mix(LOOK.ringGrow, fly), shareOf(item.id, 3) < 0.5, rot, alpha);
  };
}

/** The spark of a hit a guard halved: a cold white glint and its broken ring, no orange (the shield's steel). */
export function guardSpark(book: FrameBook, settings: SettingsOf, unitL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const t = clamp01(item.t);
    const bright = settings(sink).brightness;
    const k = LOOK.guardScale * mix(LOOK.guardGrow, thrown(t));
    const { x, y, big } = sparkAt(item, unitL);
    const flip = shareOf(item.id, 1) < 0.5;
    // PICK B3 (seen on the still of a giant's tell, Dec 5, 2026: a third of its life in, the glint alone was all but
    // gone): on a big body no ring takes the glint's place, so the glint fades over the spark's WHOLE life; on a
    // regular it is out at `fadeFrom`, where the ring is at its strongest.
    const first = big ? 1 - t : 1 - clamp01(t / LOOK.fadeFrom);
    // the star alone on a big body (GLINT); a pack cut before it holds none: the regular's piece then, never nothing
    const piece = big && book(`${PART}/${GLINT}`) ? GLINT : 'guard-1';
    // PICK B5 (O234's ruling, "a blow keeps its sign; the broken ring of a guarded hit stands"): a big body has no
    // ring, so under `off` its glint is that sign: paint, no light, at or under the reduced cap (debris)
    if (big && sink.flashing === FLASHING_OFF) debris(sink, book, piece, x, y, k, flip, 0, first * bright);
    else heart(sink, book, piece, x, y, k, flip, 0, first * bright);
    // the broken ring lies round a regular's body; round a big body's feet it read as a dome: the glint alone (LOOK.bigMid)
    if (big) return;
    debris(sink, book, 'guard-2', x, y, k, flip, 0, (1 - first) * fadeAfter(t, LOOK.fadeFrom) * bright);
  };
}

/**
 * The death of a body by Steel, over whatever the body's own painter plays: dust at the feet, the spray (or,
 * with blood off or on a body of stone, dark grit and embers in its place), the splinters, and the flash of
 * the blow. `unitL`: the radius the pieces were painted for; a larger body's death is larger by the same share,
 * up to the largest the pack keeps pixels for.
 *
 * What it reads of its item beside the place, the size and the share of life (kit/REQUESTS.md R15 and R16):
 * `angle`, the way of the blow: the spray flies to that side and leans by it, and what flies is thrown that
 *   way, off the body and away from the knight;
 * `look`, the dead body's id of the data: a body of `facts.dry` throws grit, never blood;
 * `form`: an elite's death is larger by its radius and lays no second spray towards the knight
 *   (game-plan/ENEMIES-behaviours.md l.629: "Effects read larger, but keep the space near the rider clear");
 *   a giant's, a lord's and a part's lays the flash, the dust and the splinters of the blow only: their spray
 *   comes at the end of their own death (bigDeathSpray, called by the body's painter).
 */
export function steelDeath(book: FrameBook, settings: SettingsOf, unitL: number, facts: DeathFacts = {}): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    // `life`: the share of the burst's shown life; `t`: the share of the death inside it (facts.clipShare)
    const life = clamp01(item.t);
    const share = clipShareOf(facts.clipShare);
    const t = clamp01(life / share);
    const set = settings(sink);
    const brightness = set.brightness;
    const blood = set.blood && !(facts.dry?.has(item.look) ?? false);
    const r = item.size > 0 ? item.size : unitL;
    const most = facts.upToL !== undefined && facts.upToL > 0 ? facts.upToL : r;
    const k = unitL > 0 ? Math.min(r, most) / unitL : 1;
    const fly = thrown(t);
    const [ux, uy] = wayOf(item);
    const left = Math.abs(ux) > NO_SIDE ? ux < 0 : shareOf(item.id, 1) < 0.5;
    const lean = (shareOf(item.id, 2) * 2 - 1) * LOOK.sprayLean * TURN;
    const fade = fadeAfter(t, LOOK.fadeFrom);
    // the spray thins from the same moment of the death as the rest, and to nothing at the end of the WHOLE life
    // (the plan's `steel_blood_fade_s`, "no pools, stains or limbs", game-plan/ENEMIES-behaviours.md l.63)
    const sprayFade = fadeAfter(life, LOOK.fadeFrom * share);
    const elite = ELITES.has(item.form);
    const long = BIG_FORMS.has(item.form);
    const lit = elite || long || shareOf(item.id, 5) < LOOK.flashShare;
    // what the blow throws: off the body, on the far side of the knight
    const tx = ux * r * LOOK.throwBy * fly, ty = uy * r * LOOK.throwBy * fly;

    // 1. the dust at the feet, under everything: thick at first, then wider and thinner
    const dy = item.y + r * LOOK.dustDrop;
    const thick = 1 - clamp01(t / LOOK.fadeFrom);
    if (kept(item.id, 6, set.dust)) {
      put(sink, book, 'dust-1', item.x, dy, k * mix(LOOK.dustGrow, fly), left, 0, thick * LOOK.dustAlpha, false);
      put(sink, book, 'dust-2', item.x, dy, k * mix(LOOK.dustGrow, fly), left, 0, (1 - thick) * fade * LOOK.dustAlpha, false);
    }

    // 2. the splinters, thrown the blow's way and turning a little
    put(sink, book, 'shards', item.x + tx, item.y - r * LOOK.sprayLift * 0.5 + ty, k * mix(LOOK.shardGrow, fly), left,
      (left ? -1 : 1) * LOOK.shardTurn * TURN * fly + lean, fadeAfter(t, LOOK.shardFade) * LOOK.shardAlpha, false);

    // 3. the spray from the chest, up and to the side the blow went: whole, then flown apart, then gone. Blood
    //    off, or a body of stone: dark grit and embers carry the same signal in the same place
    //    (GAME-PLAN-settings.md l.33).
    //    Once flown apart it falls and by the death's end it has landed at the feet, flat and level (LOOK.sprayFlat);
    //    from then it lies and thins. The flash and the embers do not fall: they stand and fly from the chest as they did.
    const chest = item.y - r * LOOK.sprayLift;
    // `land`: how far down the loose spray has come: 0 until it has flown apart, 1 at the death's end and after it
    const land = fallen(t, LOOK.sprayParts);
    const sy = chest + r * (LOOK.sprayLift + LOOK.dustDrop) * land;
    // the loose piece on its way down: less tall and less turned, by the same share
    const flat = 1 + (LOOK.sprayFlat - 1) * land, level = 1 - land;
    const px = item.x + ux * r * LOOK.sprayThrow * fly, py = sy + uy * r * LOOK.sprayThrow * fly;
    const grow = k * mix(LOOK.sprayGrow, fly);
    // a mirrored piece flies to the upper left, so "toward straight up" turns the other way; a blow up the
    // screen stands the spray up, a blow down the screen lays it flat
    const up = (LOOK.sprayUp - uy * LOOK.blowLean) * TURN;
    const rot = (left ? up : -up) + lean;
    if (!long) {
      if (blood) {
        const whole = 1 - clamp01((t - LOOK.sprayParts * 0.5) / (LOOK.sprayParts * 0.5));
        if (!elite) {
          // the second, smaller spray to the other side, where it began: the side the knight stands on
          const lean2 = (shareOf(item.id, 4) * 2 - 1) * LOOK.sprayLean * TURN;
          const rot2 = (left ? -up : up) + lean2;
          put(sink, book, 'blood-1', item.x, sy, grow * LOOK.secondSpray, !left, rot2, whole, false);
          put(sink, book, 'blood-2', item.x, sy, grow * LOOK.secondSpray, !left, rot2 * level, (1 - whole) * sprayFade, false, flat);
        }
        put(sink, book, 'blood-1', px, py, grow, left, rot, whole, false);
        put(sink, book, 'blood-2', px, py, grow, left, rot * level, (1 - whole) * sprayFade, false, flat);
      } else {
        put(sink, book, 'grit', px, py, grow, left, rot * level, sprayFade, false, flat);
        debris(sink, book, 'embers', item.x + tx, chest + ty, k * mix(LOOK.farGrow, fly), left, lean, fadeBetween(t, LOOK.emberFade, LOOK.emberGone) * LOOK.emberAlpha * brightness);
      }
    }

    // 4. the flash of the blow, on top: the heart for the first part of the death, then its embers flying the
    //    blow's way. Of the regular deaths a share only, by the body's id (LOOK.flashShare); and where grit and
    //    its embers stand in the spray's place the flash's own embers are not laid over them.
    if (!lit) return;
    const flash = 1 - clamp01(t / LOOK.flashEnds);
    heart(sink, book, 'spark-1', item.x, chest, k * mix(LOOK.flashGrow, clamp01(t / LOOK.flashEnds)), left, lean, flash * LOOK.flashAlpha * brightness);
    if ((blood || long) && kept(item.id, 7, set.dust)) debris(sink, book, 'spark-3', item.x + tx, chest + ty, k * mix(LOOK.farGrow, fly), left, lean, (1 - flash) * fadeBetween(t, LOOK.emberFade, LOOK.emberGone) * LOOK.emberAlpha * brightness);
  };
}

// PICKS of a big body's death spray, shares and counts as in LOOK. The Giant Boar Raider's last death key is
// "it crumbles into a short dark-red spray and dust that fades" (game-plan/boss-cards/LA1-borderland-keep.md
// l.27; the giants' painter plays the keys and calls this after the last one): several spurts of the regular
// size over the lying body, one after another, a puff of dust under each, and no piece drawn larger than the
// pack holds pixels for (the spray of FX4-3 is the same size on every body).
// THE DUST LIES LOW AND LATE, THE BLOOD READS FIRST (PICKS of Dec 10, 2026, on the giants painter's fault: "over a big body the dust reads before the
// blood does, and by the middle of the fade the dust hides most of the wreck"; the card's order of words, l.27 above: the spray, then "dust that fades";
// the sheet of offers and the measures: assets-src/fx-steel/RECIPE.md, "The big body's dust"). The puffs were as large as the pack holds, a seventh of the
// radius under the body's middle, as thick as a regular death's and there from the spurt's first moment: a pale cloud over the whole wreck.
export const BIG = {
  /** This many spurts for each painted body radius of the big body's radius, between these two. */
  each: 2,
  fewest: 2,
  most: 6,
  /** The spurts rise within this share of the body's radius to either side of the place given: a lying body is wider than its circle. */
  spread: 1.1,
  /** The last spurt begins at this share of the spray's life; each lasts to the end. */
  stagger: 0.45,
  /** A spurt's foot above the place, in body radii, from and to: the body lies. */
  lift: [0.1, 0.45],
  /** A spurt beside the regular death's spray. */
  spurt: 1.1,
  /** A puff of dust under each spurt, beside the largest the piece is packed for; its middle this share of the body's radius under the place: at the body's foot. */
  puff: 0.6,
  puffDrop: 0.6,
  /** A spurt leans within this share of a turn to either side of its line: a lying body's spurts stand every way. */
  lean: 0.11,
  /** A puff begins this share of its spurt's own life after the spurt, comes in from nothing over this share of its own life, and is this thin beside the regular death's dust. */
  puffAfter: 0.35,
  puffRise: 0.25,
  puffAlpha: 0.8,
} as const;

/** The words of a big body's spray: BIG's own, each a number or a pair of them. A sheet's offer lays the game's painter under other words (dev); the game lays it under BIG. */
export type BigWords = { readonly [K in keyof typeof BIG]: (typeof BIG)[K] extends readonly unknown[] ? readonly [number, number] : number };

/**
 * The spray at the end of a big body's death. The caller (the big bodies' painter) gives the body's own item
 * with x, y = where the spray rises, size = the body's radius, t = the share of the spray's life, facing = the
 * side the body faces; `facing` -1 is the same picture mirrored about the place. `unitL`: the radius the
 * pieces were painted for; `upToL`: the largest radius the pack keeps their pixels for (part.json `upTo`), so
 * no piece is drawn larger than that. Blood off, or a body whose look is among `dry` (stone): dark grit in the
 * spray's place.
 */
export function bigDeathSpray(book: FrameBook, settings: SettingsOf, unitL: number, upToL: number, dry?: ReadonlySet<string>): WorldPainter {
  return bigDeathSprayWith(BIG, book, settings, unitL, upToL, dry);
}

/** bigDeathSpray under the words given: the game's own painter at BIG (tests/world/effects/big-spray.test.ts holds the two equal there). */
export function bigDeathSprayWith(BIG: BigWords, book: FrameBook, settings: SettingsOf, unitL: number, upToL: number, dry?: ReadonlySet<string>): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(unitL > 0) || !(upToL > 0)) return;
    const t = clamp01(item.t);
    // a body of stone (its look among `dry`) throws grit, never blood
    const set = settings(sink);
    const blood = set.blood && !(dry?.has(item.look) ?? false);
    const side = item.facing === -1 ? -1 : 1;
    const k = item.size / unitL;
    const n = Math.min(BIG.most, Math.max(BIG.fewest, Math.round(k * BIG.each)));
    const puff = BIG.puff * Math.min(k, upToL / unitL);
    // the dust of the crumbling body first, under every spurt: a puff where each rises, none stretched past
    // what the pack holds, thinning to nothing
    for (let i = 0; i < n; i++) {
      const spurtFrom = (i / (n - 1)) * BIG.stagger;
      const start = spurtFrom + (1 - spurtFrom) * BIG.puffAfter;
      if (t < start || !(start < 1) || !kept(item.id, 50 + i, set.dust)) continue;
      const own = (t - start) / (1 - start);
      const rise = BIG.puffRise > 0 ? clamp01(own / BIG.puffRise) : 1;
      const dx = (shareOf(item.id, 20 + i) * 2 - 1) * item.size * BIG.spread;
      put(sink, book, 'dust-2', item.x + side * dx, item.y + item.size * BIG.puffDrop, puff * mix(LOOK.dustGrow, thrown(own)), (i % 2 === 1) !== (side === -1), 0, rise * fadeAfter(own, LOOK.fadeFrom) * LOOK.dustAlpha * BIG.puffAlpha, false);
    }
    for (let i = 0; i < n; i++) {
      const start = (i / (n - 1)) * BIG.stagger;
      if (t < start) continue;
      const own = (t - start) / (1 - start);
      const fly = thrown(own);
      const dx = (shareOf(item.id, 20 + i) * 2 - 1) * item.size * BIG.spread;
      // it rises within the body and, once flown apart, falls to the body's foot, where its dust lies: none hangs
      // over the wreck as it pales (tests/world/effects/spray-fall.test.ts)
      const rose = item.y - item.size * mix(BIG.lift, shareOf(item.id, 30 + i));
      const y = rose + (item.y + item.size * BIG.puffDrop - rose) * fallen(own, LOOK.sprayParts);
      // the spurts lean to either side by turns, as painted (upper right) and mirrored
      const left = i % 2 === 1;
      const up = LOOK.sprayUp * TURN;
      const lean = (shareOf(item.id, 40 + i) * 2 - 1) * BIG.lean * TURN;
      const rot = ((left ? up : -up) + lean) * side;
      const mirror = left !== (side === -1);
      const grow = BIG.spurt * mix(LOOK.sprayGrow, fly);
      // every spurt thins with the WHOLE spray, not by its own life: the last begins at BIG.stagger and was whole
      // and dark over a wreck that had nearly paled away (tests/world/effects/spray-fall.test.ts). The first
      // spurt's own life is the spray's: it thins as it did.
      const fade = fadeAfter(t, LOOK.fadeFrom);
      if (blood) {
        const whole = 1 - clamp01((own - LOOK.sprayParts * 0.5) / (LOOK.sprayParts * 0.5));
        put(sink, book, 'blood-1', item.x + side * dx, y, grow, mirror, rot, whole * fade, false);
        put(sink, book, 'blood-2', item.x + side * dx, y, grow, mirror, rot, (1 - whole) * fade, false);
      } else {
        put(sink, book, 'grit', item.x + side * dx, y, grow, mirror, rot, fade, false);
      }
    }
  };
}
