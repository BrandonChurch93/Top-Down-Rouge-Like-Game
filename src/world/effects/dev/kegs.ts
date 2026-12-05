// THE POWDER-BADGER'S KEGS, A SHEET'S DRAFT, NOTHING OF IT IN THE GAME (the lead's order of Dec 5, 2026,
// 3:56 AM MT: "AN ENEMY'S SHOT IS YOURS ... then Badger's kegs ... A sheet each to me first, on land 1's
// floor, wide and upright phone at 100 and 300 percent ... No takes without my word; say what you would
// need"; again 5:45 AM MT: "the arrow sheet, the kegs sheet, the Quarrelmaster's bolt").
//
// THE PLAN (game-plan/ENEMIES-bosses.md):
//   l.375 (Card Bo1, Keg Lob, Tell): "three Landing rings (FX6-6, FX6-7) of radius 1.4 L, each where the rider
//     is at the moment of its throw; throws are 0.4 s apart. Each fill closes inward as the keg's shadow grows
//     in the ring, over 1.0 s."
//   l.377 (Strike): "each keg lands at the end of its fill and bursts; the whole ring hurts at once, 0.15 s.
//     Heavy. Black smoke and splinters, no fire left behind."
//   l.379: "Also to be drawn: the keg in flight, tumbling, and the blast (with the effects)."
//   l.388 (Card Bo2, Fuse Roll, Strike): "the keg rolls along the lane at Run; it hurts what it touches (Hit)
//     and bursts at the end of the lane"; l.390: "Also to be drawn: the rolling keg."
//
// NO TAKE: every picture here is a kept piece of a pack: the keg is land 1's own pickup (props-la1/pickup_keg,
// the props' part), the smoke is the steel part's dust laid dark, the splinters its shards laid in a wood
// colour, the flash its spark. What a take would mend is said on the sheet.
//
// The numbers of the game (the ring's radius, the tell's time, the strike's time, the gap of the throws) are
// handed in by the page, which reads them by name from src/data: none is typed here. What stands in KEG is the
// LOOK alone: each a PICK of the sheet, marked.
import type { WorldSink } from '../../../contracts/world';
import { edgeAndShadow } from '../../bodies/plan';
import type { FrameBook } from '../steel';

const TURN = Math.PI * 2;
const WHITE = 0xffffff;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export const KEG_FRAME = 'props-la1/pickup_keg';
const STEEL = 'fx-steel';

/** The look of the kegs: every line a PICK of the sheet (no line of the plan gives one). */
export const KEG = {
  /** PICK K1 (l.379 "the keg in flight, tumbling"): the top of the arc over the ground, as a share of the Landing ring's radius. */
  peakOfRing: 1.6,
  /** PICK K2: whole turns of the tumble over one flight. */
  turns: 1.5,
  /** PICK K3: the keg drawn this much larger at the top of its arc (nearer the eye) than on the ground. */
  nearer: 0.25,
  /** PICK K4 (l.375 "the keg's shadow grows in the ring"): the shadow lies on the ring's MIDDLE from the throw on (where the keg will land, not under where it is), from this share of the keg's width to the whole of it. */
  shadowFrom: 0.3,
  /** The shadow's height against its width (a flat disc on the ground). */
  shadowFlat: 0.5,
  /** PICK K5: the shadow's paint at the throw and at the landing, as shares of the plan's own shot shadow (`shot_shadow_alpha`). */
  shadowAlphaFrom: 0.5, shadowAlphaTo: 1.6,
  /** The shadow as this many discs over each other (a soft edge), as a shot's (../shots.ts). */
  shadowDiscs: 7, shadowSoft: 0.3,
  /** The lit fuse: the rope's end in the keg's own picture, from the picture's middle in shares of its width and height (MEASURED on the piece: the rope's tip stands at its top right corner). */
  fuseAt: { x: 0.44, y: -0.4 },
  /** PICK K6: the fuse's spark, of the keg's width, and its two sizes turn about by the tick (a sputter). */
  fuseSize: 0.45, fuseBeat: 3,
  /** PICK K7 (l.377 "Black smoke and splinters, no fire left behind"): the blast lives this many times the strike's own time. */
  blastLives: 5,
  /** The flash is spent with the strike; under `flashing` off it is not laid and under `reduced` it is paint of this much at most. */
  flashOfRing: 1.15, flashReduced: 0.2,
  /** The smoke: this many puffs about the middle, from and to these shares of the ring's radius, each this large at birth and at the end (times its picture), rising this share of the ring's radius. */
  puffs: 7, smokeFrom: 0.15, smokeTo: 0.62, puffFrom: 1.2, puffTo: 2.6, rise: 0.35,
  /** The dust piece is pale: it is laid dark (a tint multiplies). */
  smoke: 0x1c1a1a, smokeAlpha: 0.8,
  /** A smaller, paler copy on each puff's upper left, so that the smoke has a lit side and does not lie flat. */
  smokeLit: 0x5a5552, smokeLitAlpha: 0.4, smokeLitSize: 0.62, smokeLitOff: 0.16,
  /** The splinters: the steel part's shards in a wood colour, thrown from and to these shares of the ring's radius. */
  wood: 0xb07a40, splinters: 5, splinterFrom: 0.25, splinterTo: 1.05, splinterSize: 0.55,
  /** The scorch left on the ground: a dark soft disc of this share of the ring's radius, gone with the smoke. */
  scorch: 0.5, scorchAlpha: 0.45,
  /** PICK K8 (l.390 "the rolling keg"): the keg lies across its way; its picture is turned over each half turn of a keg of its own girth (two faces: the rope over, the rope under); dust behind it. */
  rollDust: 0.8, rollDustAlpha: 0.5,
} as const;

/** A keg in the air. Places in L. */
export interface KegFlight {
  id: number;
  /** The ground point it left and how high over it. */
  from: { x: number; y: number; up: number };
  /** The middle of its Landing ring. */
  to: { x: number; y: number };
  /** The ring's radius, in L. */
  ringL: number;
  /** The share of the tell that is spent, 0 the throw, 1 the landing. */
  share: number;
}

/** The keg's middle as drawn, its turn and its size. */
export function kegAt(k: KegFlight): { x: number; y: number; height: number; rot: number; scale: number; ground: { x: number; y: number } } {
  const t = clamp01(k.share);
  const gx = mix(k.from.x, k.to.x, t), gy = mix(k.from.y, k.to.y, t);
  const arc = 4 * t * (1 - t);
  const height = k.from.up * (1 - t) + KEG.peakOfRing * k.ringL * arc;
  const side = k.to.x >= k.from.x ? 1 : -1;
  return { x: gx, y: gy - height, height, rot: side * KEG.turns * TURN * t, scale: 1 + KEG.nearer * arc, ground: { x: gx, y: gy } };
}

function softDisc(sink: WorldSink, x: number, y: number, w: number, h: number, colour: number, alpha: number): void {
  const each = 1 - Math.pow(1 - clamp01(alpha), 1 / KEG.shadowDiscs);
  for (let i = 0; i < KEG.shadowDiscs; i++) {
    const g = 1 + KEG.shadowSoft * (0.5 - i / (KEG.shadowDiscs - 1));
    sink.add('disc', x, y, w * g, h * g, 0, colour, each);
  }
}

function fuse(sink: WorldSink, book: FrameBook, x: number, y: number, wL: number, hL: number, rot: number, flipped: boolean): void {
  if (sink.flashing === 'off') return;
  const sp = book(`${STEEL}/spark-3`);
  if (!sp) return;
  const fx = KEG.fuseAt.x * wL, fy = KEG.fuseAt.y * hL * (flipped ? -1 : 1);
  const px = x + fx * Math.cos(rot) - fy * Math.sin(rot), py = y + fx * Math.sin(rot) + fy * Math.cos(rot);
  const beat = Math.floor((sink.now ?? 0) / KEG.fuseBeat) % 2;
  const s = (wL * KEG.fuseSize * (beat ? 1 : 0.7)) / sp.wL;
  sink.picture(`${STEEL}/spark-3`, px, py, sp.wL * s, sp.hL * s, beat ? 0.6 : 0, WHITE, sink.flashing === 'reduced' ? KEG.flashReduced : 1, 0.5, 0.5, sink.flashing !== 'reduced');
}

/** THE KEG IN FLIGHT: its shadow growing on the ring's middle, the keg tumbling on its arc, its fuse lit. `shadowAlpha`: the plan's `shot_shadow_alpha`. */
export function kegFlight(sink: WorldSink, book: FrameBook, k: KegFlight, shadowAlpha: number, alone = false): boolean {
  if (book(ROLLS[0])) return kegFlight2(sink, book, k, shadowAlpha, alone);
  const f = book(KEG_FRAME);
  if (!f) return false;
  const t = clamp01(k.share);
  const sw = (f.wL / 2) * mix(KEG.shadowFrom, 1, t);
  softDisc(sink, k.to.x, k.to.y, sw, sw * KEG.shadowFlat, edgeAndShadow().shadowRgb, shadowAlpha * mix(KEG.shadowAlphaFrom, KEG.shadowAlphaTo, t));
  const at = kegAt(k);
  sink.picture(KEG_FRAME, at.x, at.y, f.wL * at.scale, f.hL * at.scale, at.rot, WHITE, 1, 0.5, 0.5);
  fuse(sink, book, at.x, at.y, f.wL * at.scale, f.hL * at.scale, at.rot, false);
  return true;
}

/** A blast: its middle, the ring's radius, the ticks since the keg landed, the strike's ticks. */
export interface KegBlast { id: number; at: { x: number; y: number }; ringL: number; ago: number; strikeTicks: number }

/** THE BLAST: a flash spent with the strike, splinters thrown out, black smoke that rises and thins, a scorch; no fire left behind. */
export function kegBlast(sink: WorldSink, book: FrameBook, b: KegBlast): boolean {
  if (book(ROLLS[0])) return kegBlast2(sink, book, b);
  const life = Math.max(1, b.strikeTicks * KEG.blastLives);
  if (b.ago < 0 || b.ago >= life) return false;
  const t = b.ago / life, left = 1 - t;
  const R = b.ringL;
  softDisc(sink, b.at.x, b.at.y, R * KEG.scorch, R * KEG.scorch * KEG.shadowFlat, edgeAndShadow().shadowRgb, KEG.scorchAlpha * left);
  const out = 1 - (1 - t) * (1 - t);
  // the black smoke: puffs about the middle that swell, rise and thin
  const dust = [book(`${STEEL}/dust-1`), book(`${STEEL}/dust-2`)];
  for (let i = 0; i < KEG.puffs; i++) {
    const piece = dust[i % 2];
    if (!piece) continue;
    const name = `${STEEL}/dust-${(i % 2) + 1}`;
    const a = (TURN * i) / KEG.puffs + (b.id % 3) * 0.7;
    const d = i === 0 ? 0 : R * mix(KEG.smokeFrom, KEG.smokeTo, out);
    const s = mix(KEG.puffFrom, KEG.puffTo, out) * (i === 0 ? 1.3 : 1) * (R / 1.4);
    const x = b.at.x + Math.cos(a) * d, y = b.at.y + Math.sin(a) * d * 0.6 - R * KEG.rise * out;
    const alpha = KEG.smokeAlpha * clamp01(left * 1.4);
    sink.picture(name, x, y, (i % 2 ? -1 : 1) * piece.wL * s, piece.hL * s, a * 0.5, KEG.smoke, alpha, 0.5, 0.5);
    sink.picture(name, x - piece.wL * s * KEG.smokeLitOff, y - piece.hL * s * KEG.smokeLitOff, (i % 2 ? -1 : 1) * piece.wL * s * KEG.smokeLitSize, piece.hL * s * KEG.smokeLitSize, a * 0.5, KEG.smokeLit, KEG.smokeLitAlpha * alpha, 0.5, 0.5);
  }
  // the splinters: thrown fast, then slowing (an ease out), each turned about the middle
  const shards = book(`${STEEL}/shards`);
  if (shards) for (let i = 0; i < KEG.splinters; i++) {
    const a = (TURN * (i + 0.5 * (b.id % 2))) / KEG.splinters + 0.4;
    const d = R * mix(KEG.splinterFrom, KEG.splinterTo, out);
    const s = (KEG.splinterSize * R) / shards.wL;
    sink.picture(`${STEEL}/shards`, b.at.x + Math.cos(a) * d, b.at.y + Math.sin(a) * d * 0.7 - R * 0.25 * Math.sin(Math.PI * out), shards.wL * s, shards.hL * s, a + out * 2, KEG.wood, clamp01(left * 1.6), 0.5, 0.5);
  }
  // the flash: spent with the strike
  const spark = book(`${STEEL}/spark-1`);
  if (spark && b.ago < b.strikeTicks && sink.flashing !== 'off') {
    const s = (2 * R * KEG.flashOfRing) / spark.wL * mix(0.6, 1, b.ago / b.strikeTicks);
    const alpha = 1 - b.ago / b.strikeTicks;
    sink.picture(`${STEEL}/spark-1`, b.at.x, b.at.y - R * 0.1, spark.wL * s, spark.hL * s, 0, WHITE, sink.flashing === 'reduced' ? Math.min(KEG.flashReduced, alpha) : alpha, 0.5, 0.5, sink.flashing !== 'reduced');
  }
  return true;
}

/** A rolling keg: its ground point, its way on the ground (radians), how far it has rolled (L). */
export interface KegRoll { id: number; at: { x: number; y: number }; way: number; rolled: number }

/** THE ROLLING KEG: on its side across its way, turned over each half turn of its own girth, its shadow under it, dust behind, its fuse lit. */
export function kegRoll(sink: WorldSink, book: FrameBook, k: KegRoll, shadowAlpha: number, alone = false): boolean {
  if (book(ROLLS[0])) return kegRoll2(sink, book, k, shadowAlpha, alone);
  const f = book(KEG_FRAME);
  if (!f) return false;
  const dx = Math.cos(k.way), dy = Math.sin(k.way);
  softDisc(sink, k.at.x, k.at.y, f.wL / 2, (f.wL / 2) * KEG.shadowFlat, edgeAndShadow().shadowRgb, shadowAlpha * KEG.shadowAlphaTo);
  const dust = book(`${STEEL}/dust-1`);
  if (dust) for (let i = 1; i <= 3; i++) {
    const s = KEG.rollDust * (0.6 + 0.25 * i) * (f.wL / dust.wL);
    sink.picture(`${STEEL}/dust-1`, k.at.x - dx * f.hL * 0.7 * i, k.at.y - dy * f.hL * 0.7 * i, dust.wL * s, dust.hL * s, k.way, WHITE, KEG.rollDustAlpha / i, 0.5, 0.5);
  }
  // the keg's girth: its picture's height is its width across (it lies on its side in the picture)
  const half = (Math.PI * f.hL) / 2;
  const flipped = Math.floor(k.rolled / half) % 2 === 1;
  // its picture lies along the row: across its way it stands a quarter turn on
  const rot = k.way + Math.PI / 2;
  const mid = { x: k.at.x, y: k.at.y - f.hL * 0.5 };
  sink.picture(KEG_FRAME, mid.x, mid.y, f.wL, flipped ? -f.hL : f.hL, rot, WHITE, 1, 0.5, 0.5);
  fuse(sink, book, mid.x, mid.y, f.wL, f.hL, rot, flipped);
  return true;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
// DRAFT 2 (the lead's ruling of Dec 5, 2026, 8:21 AM MT: "the lob and the blast are built on kept pieces once the
// scene hands the items; the rolling keg waits for the take ... ONE (gpt_image_2_6_flare, transparent) ... so that
// it is his keg and not the pickups; the puffs replace the flat stain"): the SAME three things on the pieces of
// that one take (assets-src/fx-keg/pieces, cut.py). They are in NO pack of the game: a sheet's page packs them
// into a scratch pack of its own (two scratch parts, `fx-keg` and `fx-keg-smoke`), and where the book holds
// `fx-keg/roll-1` the three painters above lay draft 2 instead of draft 1. Still nothing of it in the game.
const K = 'fx-keg';
const SMOKE = 'fx-keg-smoke';
const ROLLS = [`${K}/roll-1`, `${K}/roll-2`, `${K}/roll-3`, `${K}/roll-4`] as const;
const TUMBLE = `${K}/tumble`;
const SPLINTERS = 10;

/** The look of draft 2: every line a PICK of the sheet. */
export const KEG2 = {
  /**
   * The lit end of the fuse in each rolling frame and in `tumble`, from the frame's anchor, in shares of the keg's
   * LENGTH (the height of roll-1): MEASURED on the pieces by cut.py (pieces/index.json, `ember`, over the 274 px of
   * roll-1's height). The third rolling frame has none (the bung is under the keg).
   */
  ember: [{ x: 0.049, y: -0.043 }, { x: 0.454, y: 0.062 }, null, { x: -0.466, y: 0.061 }] as const,
  emberTumble: { x: -0.313, y: -0.372 },
  /** PICK K6 (as draft 1): the flame at the fuse, of the keg's length, its two sizes turn about by the tick. */
  flame: 0.42, flameBeat: 3,
  /** PICK K8 (l.390 "the rolling keg"): it lies across its way and shows its four frames over one turn of its own girth; its middle stands this share of its girth over its ground point. */
  rollLift: 0.3,
  /** Its shadow, a disc's two radii: this share of its length and of its girth, under it (shorter than the keg: it shows below it and not beside it). */
  rollShadowLong: 0.4, rollShadowWide: 0.36,
  /** The fuse's smoke behind it: this many young puffs, each of this share of the puff's own size, this far behind (in girths), this much paint. */
  trail: 2, trailSize: 0.2, trailStep: 0.9, trailAlpha: 0.45,
  /** PICK K7 (l.377 "Black smoke and splinters, no fire left behind"): the young puff stands in the middle and gives way to the old one; young puffs about it swell, rise and thin. */
  smokeYoung: 0.35, around: 4, aroundFrom: 0.1, aroundTo: 0.55, aroundSize: 0.55, middleFrom: 0.55, middleTo: 1.0, rise: 0.3, smokeAlpha: 0.92,
  /** The splinters: each thrown its own way from the middle at the keg's OWN scale (no stave larger than the keg's), from and to these shares of the ring's radius, with a hop of this share of it, this many turns. */
  splinterFrom: 0.12, splinterTo: 1.0, hop: 0.3, splinterTurns: 0.75,
} as const;

function flame(sink: WorldSink, book: FrameBook, x: number, y: number, lenL: number, at: { x: number; y: number } | null, rot: number, mirror: number): void {
  if (!at || sink.flashing === 'off') return;
  const sp = book(`${STEEL}/spark-3`);
  if (!sp) return;
  const fx = at.x * lenL * mirror, fy = at.y * lenL;
  const px = x + fx * Math.cos(rot) - fy * Math.sin(rot), py = y + fx * Math.sin(rot) + fy * Math.cos(rot);
  const beat = Math.floor((sink.now ?? 0) / KEG2.flameBeat) % 2;
  const s = (lenL * KEG2.flame * (beat ? 1 : 0.7)) / sp.wL;
  sink.picture(`${STEEL}/spark-3`, px, py, sp.wL * s, sp.hL * s, beat ? 0.6 : 0, WHITE, sink.flashing === 'reduced' ? KEG.flashReduced : 1, 0.5, 0.5, sink.flashing !== 'reduced');
}

/** The keg's length and girth in L, of the book's own frame (the first rolling frame: the barrel alone, no bung to a side). */
export function kegSize(book: FrameBook): { lengthL: number; girthL: number } | null {
  const f = book(ROLLS[0]);
  return f ? { lengthL: f.hL, girthL: f.wL } : null;
}

/** `alone` (a sheet's measuring still): the keg's own picture and nothing else of it, no shadow, no smoke, no flame. */
function kegFlight2(sink: WorldSink, book: FrameBook, k: KegFlight, shadowAlpha: number, alone: boolean): boolean {
  const f = book(TUMBLE), size = kegSize(book);
  if (!f || !size) return false;
  const t = clamp01(k.share);
  const sw = (size.lengthL / 2) * mix(KEG.shadowFrom, 1, t);
  if (!alone) softDisc(sink, k.to.x, k.to.y, sw, sw * KEG.shadowFlat, edgeAndShadow().shadowRgb, shadowAlpha * mix(KEG.shadowAlphaFrom, KEG.shadowAlphaTo, t));
  const at = kegAt(k);
  sink.picture(TUMBLE, at.x, at.y, f.wL * at.scale, f.hL * at.scale, at.rot, WHITE, 1, 0.5, 0.5);
  if (!alone) flame(sink, book, at.x, at.y, size.lengthL * at.scale, KEG2.emberTumble, at.rot, 1);
  return true;
}

/** Which of the four rolling frames a keg shows that has rolled so far, and whether its picture is laid turned half about (a keg that rolls to the left of the picture: its light stays above). */
export function rollFrame(k: KegRoll, girthL: number): { frame: number; rot: number; mirror: 1 | -1 } {
  const quarter = (Math.PI * girthL) / 4;
  const n = ((Math.floor(k.rolled / quarter) % 4) + 4) % 4;
  // the frames turn the bung over towards the picture's right: a keg that rolls leftwards is the same picture mirrored
  const left = Math.cos(k.way) < 0;
  return { frame: n, rot: left ? k.way + Math.PI : k.way, mirror: left ? -1 : 1 };
}

function kegRoll2(sink: WorldSink, book: FrameBook, k: KegRoll, shadowAlpha: number, alone: boolean): boolean {
  const size = kegSize(book);
  if (!size) return false;
  const { frame, rot, mirror } = rollFrame(k, size.girthL);
  const name = ROLLS[frame]!;
  const f = book(name);
  if (!f) return false;
  const dx = Math.cos(k.way), dy = Math.sin(k.way);
  if (!alone) softDiscTurned(sink, k.at.x, k.at.y, size.girthL * KEG2.rollShadowWide, size.lengthL * KEG2.rollShadowLong, k.way, edgeAndShadow().shadowRgb, shadowAlpha * KEG.shadowAlphaTo);
  const puff = book(`${SMOKE}/puff-1`);
  if (puff && !alone) for (let i = KEG2.trail; i >= 1; i--) {
    const s = KEG2.trailSize * (0.7 + 0.3 * i);
    sink.picture(`${SMOKE}/puff-1`, k.at.x - dx * size.girthL * KEG2.trailStep * i, k.at.y - dy * size.girthL * KEG2.trailStep * i - size.girthL * KEG2.rollLift * (1 + 0.5 * i), puff.wL * s, puff.hL * s, 0, WHITE, KEG2.trailAlpha / i, 0.5, 0.5);
  }
  const mid = { x: k.at.x, y: k.at.y - size.girthL * KEG2.rollLift };
  sink.picture(name, mid.x, mid.y, mirror * f.wL, f.hL, rot, WHITE, 1, f.ax, f.ay);
  if (!alone) flame(sink, book, mid.x, mid.y, size.lengthL, KEG2.ember[frame] ?? null, rot, mirror);
  return true;
}

function softDiscTurned(sink: WorldSink, x: number, y: number, w: number, h: number, rot: number, colour: number, alpha: number): void {
  const each = 1 - Math.pow(1 - clamp01(alpha), 1 / KEG.shadowDiscs);
  for (let i = 0; i < KEG.shadowDiscs; i++) {
    const g = 1 + KEG.shadowSoft * (0.5 - i / (KEG.shadowDiscs - 1));
    sink.add('disc', x, y, w * g, h * g, rot, colour, each);
  }
}

function kegBlast2(sink: WorldSink, book: FrameBook, b: KegBlast): boolean {
  const life = Math.max(1, b.strikeTicks * KEG.blastLives);
  if (b.ago < 0 || b.ago >= life) return false;
  const t = b.ago / life, left = 1 - t;
  const R = b.ringL;
  const out = 1 - (1 - t) * (1 - t);
  const young = book(`${SMOKE}/puff-1`), old = book(`${SMOKE}/puff-2`);
  const thin = clamp01(left * 1.5) * KEG2.smokeAlpha;
  const up = R * KEG2.rise * out;
  // the puffs about the middle, behind the middle's own
  if (young) for (let i = 0; i < KEG2.around; i++) {
    const a = (TURN * (i + 0.5)) / KEG2.around + (b.id % 3) * 0.7;
    const d = R * mix(KEG2.aroundFrom, KEG2.aroundTo, out);
    const s = KEG2.aroundSize * mix(0.6, 1, out);
    sink.picture(`${SMOKE}/puff-1`, b.at.x + Math.cos(a) * d, b.at.y + Math.sin(a) * d * 0.6 - up * 0.8, (i % 2 ? -1 : 1) * young.wL * s, young.hL * s, 0, WHITE, thin * 0.85, 0.5, 0.5);
  }
  // the middle: the young puff gives way to the old one
  const s = mix(KEG2.middleFrom, KEG2.middleTo, out);
  const turnOver = clamp01((t - KEG2.smokeYoung * 0.5) / KEG2.smokeYoung);
  if (young && turnOver < 1) sink.picture(`${SMOKE}/puff-1`, b.at.x, b.at.y - up, young.wL * s * 1.3, young.hL * s * 1.3, 0, WHITE, thin * (1 - turnOver), 0.5, 0.5);
  if (old && turnOver > 0) sink.picture(`${SMOKE}/puff-2`, b.at.x, b.at.y - up, old.wL * s, old.hL * s, 0, WHITE, thin * turnOver, 0.5, 0.5);
  // the splinters: each its own way, at the keg's own scale
  for (let i = 0; i < SPLINTERS; i++) {
    const name = `${K}/splinter-${i + 1}`;
    const p = book(name);
    if (!p) continue;
    const a = (TURN * (i * 3 + 0.5 * (b.id % 2))) / SPLINTERS + 0.4;
    const far = 1 - 0.35 * ((i * 7) % SPLINTERS) / SPLINTERS;
    const d = R * mix(KEG2.splinterFrom, KEG2.splinterTo * far, out);
    const hop = R * KEG2.hop * Math.sin(Math.PI * Math.min(1, out * 1.15));
    sink.picture(name, b.at.x + Math.cos(a) * d, b.at.y + Math.sin(a) * d * 0.7 - hop, p.wL, p.hL, (i % 2 ? -1 : 1) * TURN * KEG2.splinterTurns * out + i, WHITE, clamp01(left * 2.2), 0.5, 0.5);
  }
  // the flash: spent with the strike
  const spark = book(`${STEEL}/spark-1`);
  if (spark && b.ago < b.strikeTicks && sink.flashing !== 'off') {
    const fs = (2 * R * KEG.flashOfRing) / spark.wL * mix(0.6, 1, b.ago / b.strikeTicks);
    const alpha = 1 - b.ago / b.strikeTicks;
    sink.picture(`${STEEL}/spark-1`, b.at.x, b.at.y - R * 0.1, spark.wL * fs, spark.hL * fs, 0, WHITE, sink.flashing === 'reduced' ? Math.min(KEG.flashReduced, alpha) : alpha, 0.5, 0.5, sink.flashing !== 'reduced');
  }
  return true;
}

// SHEET 3, THE VIEW AND THE FUSE (the lead's two doubts of Dec 5, 8:51 AM MT on the kept take t1 of fx-keg; nothing
// built, no take). One thing of the sheet each: a frame on its own anchor (the Powder-Badger's key, land 1's crate), a
// keg that STANDS on its end on the ground or hangs in the air, and a keg that LIES and is turned by code to a heading.
export type KegView =
  | { what: 'frame'; frame: string; at: { x: number; y: number } }
  /** `turn`: the picture turned about its middle; `lift`: its foot this far over its ground point; `fuse`: by code at its top, at its own bung, or none. */
  | { what: 'keg'; frame: 'roll-1' | 'roll-2' | 'roll-3' | 'roll-4' | 'tumble'; at: { x: number; y: number }; lift: number; turn: number; fuse: 'top' | 'bung' | 'none' }
  /** A keg that lies across its `way` (the Fuse Roll's lane), one frame held. */
  | { what: 'lying'; frame: 'roll-1' | 'roll-2' | 'roll-3' | 'roll-4' | 'tumble'; at: { x: number; y: number }; way: number }
  /** SHEET 4 (take 2, the keg seen from above and in front): the keg STANDING; `turn` about its middle; `fuse` by code out of its lid or none. */
  | { what: 'stand'; frame: 'stand-1' | 'stand-2'; at: { x: number; y: number }; lift: number; turn: number; fuse: 'top' | 'none' }
  /** SHEET 4: the keg ROLLING along `way`, its view and its turn picked by the way (rollingOf), `step` frames on in its roll. */
  | { what: 'rolling'; at: { x: number; y: number }; way: number; step: number };

/**
 * SHEET 4, THE VIEWS OF TAKE 2 (the lead's word of Dec 5, 9:10 AM MT: "The standing one replaces A; side on rolls up
 * and down the screen, end on rolls left and right, the headings between by the turn"). Every line a PICK of the sheet.
 */
export const KEG4 = {
  /** The middle of the standing keg's lid, this share of the picture's height under its top (read off the piece by eye: STATED). */
  lidAt: 0.17,
  /** The code's fuse and light are sized as sheet 3 ruled them (9:10 AM "YES as you laid it"): for a keg this many times the standing keg's height (sheet 3's keg was 0.6 L long, this one stands 0.44 L). */
  light: 1.35,
  /** The middle of the lid of the keg seen end on, this share of the picture's height under its middle (by eye: STATED). */
  endLid: 0.08,
  /** A rolling keg's middle stands this share of its picture's height over its ground point; its shadow this share of its width and of its height. */
  lift: 0.3, shadowWide: 0.8, shadowTall: 0.36,
  /** The three frames of a roll (boss-cards.json l.308 "the rolling keg (its own 3-step roll layer)"). */
  frames: 3,
} as const;

const V = 'fx-keg-views';

/**
 * Which view rolls along a way, how far the picture is turned and which of its frames stands: END ON for a way nearer
 * the screen's left and right (the lid turns like a wheel: on for right, back for left), SIDE ON for a way nearer up
 * and down (the staves come down toward the viewer for down, go up for up); between, the picture turned by what is
 * left of the way (never more than an eighth of a turn).
 */
export function rollingOf(way: number, step: number): { view: 'end' | 'side'; frame: number; rot: number; fuse: -1 | 0 | 1 } {
  const c = Math.cos(way), s = Math.sin(way);
  const end = Math.abs(c) >= Math.abs(s);
  const on = end ? c > 0 : s > 0;
  const base = end ? (c > 0 ? 0 : Math.PI) : s > 0 ? Math.PI / 2 : -Math.PI / 2;
  let rot = way - base;
  rot = Math.atan2(Math.sin(rot), Math.cos(rot));
  const n = ((step % KEG4.frames) + KEG4.frames) % KEG4.frames;
  return { view: end ? 'end' : 'side', frame: on ? n : (KEG4.frames - n) % KEG4.frames, rot, fuse: end ? 0 : s > 0 ? -1 : 1 };
}

/** Every line a PICK of sheet 3. */
export const KEG3 = {
  /** The fuse laid by code at the keg's top: a rope stub of this share of the keg's length, this wide, leant so far (radians); its flame at its end (KEG2.flame). */
  stub: 0.16, stubWide: 0.05, stubLean: 0.35,
  /** `tumble` is drawn leant: its long axis stands so far off the picture's upright (MEASURED on the piece: its alpha's main axis at 120.58 degrees). */
  tumbleLean: (120.58 - 90) * (Math.PI / 180),
  /** A standing keg's shadow: a disc of this share of its girth, so flat, at its foot. */
  standShadow: 0.62, standFlat: 0.45,
  /**
   * THE CODE'S LIGHT at the fuse's end (the flame of draft 2 alone, the steel part's spark at KEG2.flame, is a few faint
   * pixels at the game's size: MEASURED on this sheet's first stills): a small flame of two discs under the spark, the
   * warm one this share of the keg's length across and so tall, the pale one inside it; the giants painter's own flame
   * is of these two colours (read off his key lob-tell-3). Not the danger colour.
   */
  flameWide: 0.07, flameTall: 0.11, flameWarm: 0xf08a1c, flamePale: 0xffe9a0, flameInner: 0.5, flameSpark: 0.6,
} as const;

/** The code's light at a fuse's end: its two sizes turn about by the tick (KEG2.flameBeat); under `flashing` off the flame stands still and no spark is laid. */
function lit(sink: WorldSink, book: FrameBook, x: number, y: number, lengthL: number): void {
  const beat = sink.flashing === 'off' ? 1 : Math.floor((sink.now ?? 0) / KEG2.flameBeat) % 2;
  const g = beat ? 1 : 0.8;
  const w = lengthL * KEG3.flameWide * g, h = lengthL * KEG3.flameTall * g;
  sink.add('disc', x, y - h * 0.5, w, h, 0, KEG3.flameWarm, 1);
  sink.add('disc', x, y - h * 0.35, w * KEG3.flameInner, h * KEG3.flameInner, 0, KEG3.flamePale, 1);
  const sp = book(`${STEEL}/spark-3`);
  if (!sp || sink.flashing === 'off') return;
  const sc = (lengthL * KEG3.flameSpark * g) / sp.wL;
  sink.picture(`${STEEL}/spark-3`, x, y - h * 0.5, sp.wL * sc, sp.hL * sc, beat ? 0.6 : 0, WHITE, sink.flashing === 'reduced' ? KEG.flashReduced : 1, 0.5, 0.5, sink.flashing !== 'reduced');
}

/** The middle, the size and the turn a thing of sheet 3 is drawn at: what the sheet's script measures the still against. */
export function kegViewAt(book: FrameBook, v: KegView): { name: string; x: number; y: number; wL: number; hL: number; rot: number; ax: number; ay: number } | null {
  if (v.what === 'frame') { const f = book(v.frame); return f ? { name: v.frame, x: v.at.x, y: v.at.y, wL: f.wL, hL: f.hL, rot: 0, ax: f.ax, ay: f.ay } : null; }
  if (v.what === 'stand') {
    const name = `${V}/${v.frame}`, f = book(name);
    // drawn about its middle (it turns about it in the air): its foot, the frame's own anchor, `lift` over the ground point
    return f ? { name, x: v.at.x, y: v.at.y - v.lift - (f.ay - 0.5) * f.hL, wL: f.wL, hL: f.hL, rot: v.turn, ax: 0.5, ay: 0.5 } : null;
  }
  if (v.what === 'rolling') {
    const r = rollingOf(v.way, v.step);
    const name = `${V}/${r.view}-${r.frame + 1}`, f = book(name);
    return f ? { name, x: v.at.x, y: v.at.y - f.hL * KEG4.lift, wL: f.wL, hL: f.hL, rot: r.rot, ax: 0.5, ay: 0.5 } : null;
  }
  const name = `${K}/${v.frame}`;
  const f = book(name), size = kegSize(book);
  if (!f || !size) return null;
  if (v.what === 'keg') return { name, x: v.at.x, y: v.at.y - v.lift - size.lengthL / 2, wL: f.wL, hL: f.hL, rot: v.turn, ax: 0.5, ay: 0.5 };
  // lying: the keg's long axis across its way; `tumble` is turned back by its own lean first
  const rot = v.way - (v.frame === 'tumble' ? KEG3.tumbleLean : 0);
  return { name, x: v.at.x, y: v.at.y - size.girthL * KEG2.rollLift, wL: f.wL, hL: f.hL, rot, ax: 0.5, ay: 0.5 };
}

/** `alone` (the sheet's measuring still): the thing's own picture and nothing else of it. */
export function kegView(sink: WorldSink, book: FrameBook, v: KegView, shadowAlpha: number, alone: boolean): boolean {
  const d = kegViewAt(book, v), size = kegSize(book);
  if (!d) return false;
  if (v.what === 'frame') { sink.picture(d.name, d.x, d.y, d.wL, d.hL, 0, WHITE, 1, d.ax, d.ay); return true; }
  if (v.what === 'stand' || v.what === 'rolling') {
    const dark = edgeAndShadow();
    const c4 = Math.cos(d.rot), s4 = Math.sin(d.rot);
    const at = (x: number, y: number): { x: number; y: number } => ({ x: d.x + x * c4 - y * s4, y: d.y + x * s4 + y * c4 });
    const stand = book(`${V}/stand-1`);
    const sized = (stand ? stand.hL : d.hL) * KEG4.light;
    const len = sized * KEG3.stub;
    if (v.what === 'stand') {
      const air = v.lift > 0;
      if (!alone) softDisc(sink, v.at.x, v.at.y, d.wL * KEG3.standShadow * (air ? mix(KEG.shadowFrom, 1, 0.5) : 1), d.wL * KEG3.standShadow * KEG3.standFlat * (air ? mix(KEG.shadowFrom, 1, 0.5) : 1), dark.shadowRgb, shadowAlpha * (air ? mix(KEG.shadowAlphaFrom, KEG.shadowAlphaTo, 0.5) : KEG.shadowAlphaTo));
      sink.picture(d.name, d.x, d.y, d.wL, d.hL, d.rot, WHITE, 1, d.ax, d.ay);
      if (alone || v.fuse !== 'top') return true;
      // the fuse by code out of the lid's middle (it turns with the keg), its light at its end
      const ux = Math.sin(KEG3.stubLean), uy = -Math.cos(KEG3.stubLean), ly = (KEG4.lidAt - 0.5) * d.hL;
      const mid = at((ux * len) / 2, ly + (uy * len) / 2), end = at(ux * len, ly + uy * len);
      sink.add('box', mid.x, mid.y, len, sized * KEG3.stubWide, Math.atan2(uy, ux) + d.rot, dark.darkRgb, 1);
      lit(sink, book, end.x, end.y, sized);
      return true;
    }
    const r = rollingOf(v.way, v.step);
    if (!alone) softDisc(sink, v.at.x, v.at.y, d.wL * KEG4.shadowWide, d.hL * KEG4.shadowTall, dark.shadowRgb, shadowAlpha * KEG.shadowAlphaTo);
    sink.picture(d.name, d.x, d.y, d.wL, d.hL, d.rot, WHITE, 1, d.ax, d.ay);
    if (alone) return true;
    // the fuse by code at a lid's middle, on the keg's own axis (it does not go round as the keg rolls): end on, on the lid
    // the viewer sees; side on, out of the keg's end
    if (r.fuse === 0) { const e = at(0, KEG4.endLid * d.hL); lit(sink, book, e.x, e.y, sized); return true; }
    const mid = at(r.fuse * (d.wL / 2 + len / 2), 0), end = at(r.fuse * (d.wL / 2 + len), 0);
    sink.add('box', mid.x, mid.y, len, sized * KEG3.stubWide, d.rot, dark.darkRgb, 1);
    lit(sink, book, end.x, end.y, sized);
    return true;
  }
  if (!size) return false;
  const shadow = edgeAndShadow().shadowRgb;
  if (!alone && v.what === 'keg') softDisc(sink, v.at.x, v.at.y, size.girthL * KEG3.standShadow * (v.lift > 0 ? mix(KEG.shadowFrom, 1, 0.5) : 1), size.girthL * KEG3.standShadow * KEG3.standFlat * (v.lift > 0 ? mix(KEG.shadowFrom, 1, 0.5) : 1), shadow, shadowAlpha * (v.lift > 0 ? mix(KEG.shadowAlphaFrom, KEG.shadowAlphaTo, 0.5) : KEG.shadowAlphaTo));
  if (!alone && v.what === 'lying') softDiscTurned(sink, v.at.x, v.at.y, size.girthL * KEG2.rollShadowWide, size.lengthL * KEG2.rollShadowLong, v.way, shadow, shadowAlpha * KEG.shadowAlphaTo);
  sink.picture(d.name, d.x, d.y, d.wL, d.hL, d.rot, WHITE, 1, d.ax, d.ay);
  if (alone) return true;
  const n = v.frame === 'tumble' ? -1 : Number(v.frame.slice(-1)) - 1;
  const bung = n < 0 ? KEG2.emberTumble : KEG2.ember[n] ?? null;
  const c = Math.cos(d.rot), s = Math.sin(d.rot);
  const turned = (x: number, y: number): { x: number; y: number } => ({ x: d.x + x * c - y * s, y: d.y + x * s + y * c });
  // the code's light over the picture's own bung (the fallback of the lead's word; every lying keg that shows a bung)
  if (v.what === 'lying' || v.fuse === 'bung') { if (bung) { const e = turned(bung.x * size.lengthL, bung.y * size.lengthL); lit(sink, book, e.x, e.y, size.lengthL); } return true; }
  if (v.fuse !== 'top') return true;
  // the fuse by code: a dark rope stub at the keg's top (it turns with the keg), and its flame at the stub's end
  const len = size.lengthL * KEG3.stub;
  const ux = Math.sin(KEG3.stubLean), uy = -Math.cos(KEG3.stubLean);
  const mid = turned((ux * len) / 2, -size.lengthL / 2 + (uy * len) / 2), end = turned(ux * len, -size.lengthL / 2 + uy * len);
  sink.add('box', mid.x, mid.y, len, size.lengthL * KEG3.stubWide, Math.atan2(uy, ux) + d.rot, edgeAndShadow().darkRgb, 1);
  lit(sink, book, end.x, end.y, size.lengthL);
  return true;
}
