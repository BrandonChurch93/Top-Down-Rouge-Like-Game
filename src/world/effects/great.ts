// THE GREAT BARREL (the Powder-Badger's stronger form, Card Bo4): its burst and the barrel standing on its spot.
//
// THE PLAN (game-plan/ENEMIES-bosses.md):
//   l.404: "Visible change on the Keep body: the frame of kegs is replaced by one great barrel with three lit fuses
//     on its lid (EN9-3, drawn)."
//   l.409 (Card Bo4, Tell): "one Landing ring of radius 3.5 L around the spot where the barrel is set; three fuse
//     marks on its rim burn down one after another, 0.8 s each, so the rider can count".
//   l.410 (Wind-up): "it unshoulders the great barrel with both arms, sets it down and slaps the lid; then it runs
//     away at Run."
//   l.411 (Strike): "the barrel bursts. Heavy. Any of its other kegs or ground kegs inside the ring go off with it."
//   l.413: "Also to be drawn: the great barrel with its three fuse states."
//
// RULED by the lead on the draft sheet (assets-src/fx-keg/proof, "DRAFT the Great Barrels burst", five parts), Dec 5,
// 2026, 4:07 PM MT: "(1) THE LOOK: GREAT, yes ... (2) ITS LIFE: 72 ticks, yes. (3) THE SETTINGS as the kegs blast
// obeys them: yes ... (4) THE STANDING BARREL: yours to lay from the giants painters three keys by the third of the
// tell, yes; IT STANDS IN THE BODIES DEPTH ORDER BY ITS FOOT ... (5) NO TAKE now: yes. (6) ... after the strikes
// last tick the smoke over the knight or over a live danger mark is never above half, shown moving and held by a
// test; the knight himself is never drawn under the smoke at more than that. A MARK ON THE GROUND: NO".
//
// WHOSE IS WHAT: the barrel's three pictures are the giants painter's (his words of Dec 5, 2026, 4:11 PM MT: part
// `body-la1-great-barrel`, pack la1, frames `fuse-3`, `fuse-2`, `fuse-1` on one canvas with one foot, and beside
// each its dark edge `edge-fuse-<n>`); the ring and its fuse marks are the rules' own marks, drawn by the scene;
// WHERE the standing barrel lies among the bodies is the order of the scene's list (no painter can change it); the
// burst and the laying of the barrel are this file's.
//
// NO TAKE: the burst is made of pieces the pack holds (the part fx-keg: its two puffs, its ten splinters; the steel
// part's spark) and of the code's own paint. The pack holds each piece at ONE size: a piece laid larger than its
// own is SOFT and its dark line THICK by so much (GREAT.middleLarger, GREAT.staveLarger; a Phase 3 look row, the
// lead's).
//
// No number of the game is typed here: the ring's radius comes with the scene's item, the strike's ticks and the
// shadow's paint are handed in by whoever names the painter (index.ts reads them by name from src/data). What
// stands in GREAT is the LOOK alone, each a PICK of the sheet or a word of the ruling, marked. Nothing here reads a
// clock or a random number: what moves, moves by the item's own share and by the burst's own id.
import type { WorldSink } from '../../contracts/world';
import { edgeAndShadow } from '../bodies/plan';
import { KEGS, KEG_PART, KEG_PUFFS, KEG_SPLINTERS, blastSeed, kegSet, softDisc } from './kegs';
import type { KegBurst } from './kegs';
import type { FrameBook, SettingsOf } from './steel';

const TURN = Math.PI * 2;
const WHITE = 0xffffff;
const STEEL = 'fx-steel';
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
/** A hair of a length, in L: far under a pixel of any window. */
const EDGE = 1e-9;
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** A share in [0, 1) of an id and a salt, the same in every picture (no random number). */
function shareOf(id: number, salt: number): number {
  let h = (Math.imul(id | 0, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12;
  return (h >>> 0) / 0x100000000;
}

/** The look of the Great Barrel: every line a PICK of the draft sheet (RULED 1: the look `great`) or a word of the ruling, none a line of the plan. */
export const GREAT = {
  /** PICK G4, RULED 2 ("ITS LIFE: 72 ticks, yes"): the burst lives this many times the strike's own time (the keg's lives KEGS.blastLives of its own). */
  burstLives: 6,
  /** PICK G5: the smoke as ONE mass that falls off outward: the middle's two puffs this many times the keg's (SOFT by so much), an inner ring of puffs a little past their own size and an outer ring under it: how many, from and to which shares of the ring's radius, each puff's size from and to (shares of the puff's own). */
  middleLarger: 1.8,
  inner: 6, innerFrom: 0.1, innerTo: 0.42, innerSize: [0.9, 1.35],
  outer: 11, outerFrom: 0.22, outerTo: 0.78, outerSize: [0.5, 0.9],
  /** The paint of the two rings' puffs, as shares of the middle's. */
  innerAlpha: 0.9, outerAlpha: 0.8,
  /** The smoke rises by this share of the ring's radius; the rings so flat. */
  rise: 0.12, flat: 0.62,
  /** PICK G6: the splinters: each of the keg's ten this many times; the first ten this many times their own size (a great barrel's staves; SOFT by so much), the others at their own; thrown to this share of the ring's radius at the most, the hop this share of it. */
  splinterRounds: 3, staveLarger: 1.5, splinterTo: 0.92, splinterNear: 0.3, hop: 0.14,
  /** PICK G7: the flash is the keg's own, by the barrel's ring: ONE spark of the steel part at KEGS.flashOfRing of the ring's breadth over the code's glow (a light, laid as added light: it bears being laid large). */
  /**
   * RULED 6 ("after the strikes last tick the smoke over the knight or over a live danger mark is never above
   * half"): the most the puffs cover TOGETHER at any point of the picture from the first tick after the strike on,
   * wherever a body or a mark stands under them (smokeUnderRule).
   */
  smokeMost: 0.5,
  /** PICK G8: a puff counts as lying over a point from this share of its smaller half side before it reaches it, so that no puff's paint steps from one tick to the next as the puffs drift apart (at a half a lone puff of the outer ring thickened by a twentieth and more in one tick; at one the largest step is the life's own fall). */
  smokeSoft: 1,
} as const;

/** The ticks the Great Barrel's burst is drawn for, of its strike's own ticks. */
export function greatBurstLife(strikeTicks: number): number {
  return Math.max(1, strikeTicks * GREAT.burstLives);
}

/** A puff as it will be laid: unturned about its middle, `w` and `h` its picture's whole breadth and height, `alpha` the paint it would have with no rule. */
interface Puff { name: string; x: number; y: number; w: number; h: number; mirror: 1 | -1; alpha: number }

/**
 * THE RULE OF THE SMOKE (RULED 6). The paint each puff is laid with so that NOWHERE the puffs cover more than
 * `most` together, each puff taken as the whole rectangle of its picture (more than its paint, never less).
 *
 * How: paints over one another multiply what they leave (two of a and b leave (1 - a)(1 - b)), so each puff's
 * paint is counted as its weight -ln(1 - a), weights add, and `most` is the weight -ln(1 - most). For each puff
 * the heaviest point inside it is found (the weights of all puffs that lie over that point, as they would be with
 * no rule); where that is more than the rule's weight the puff's own weight is cut by the same share. At any point
 * every puff over it is then cut by at least the share that brings that point's own sum down to the rule's.
 * Where rectangles lie over one another, the point (the rightmost of their left edges, the lowest of their upper
 * edges) lies in all of them, so the heaviest point is found on the points (a left edge, an upper edge). So that
 * no puff's paint steps as a puff drifts off another, a puff counts toward a point a little before it reaches it
 * (GREAT.smokeSoft), by a share that grows evenly to one on its edge: the sum is then a little more than the true
 * one, never less. A puff that is only just coming (the middle's old one) weighs next to nothing, so it cuts
 * nothing at its coming.
 */
export function smokeUnderRule(puffs: readonly Puff[], most: number): number[] {
  const n = puffs.length;
  const hw = puffs.map((p) => p.w / 2), hh = puffs.map((p) => p.h / 2);
  const weight = puffs.map((p) => -Math.log(1 - Math.min(clamp01(p.alpha), 0.999)));
  /** How much puff j lies over the point: 1 inside its rectangle, falling evenly to 0 over its soft rim. */
  const over = (j: number, x: number, y: number): number => {
    const p = puffs[j]!;
    const off = Math.max(Math.abs(x - p.x) - hw[j]!, Math.abs(y - p.y) - hh[j]!);
    // on its own edge a puff lies over the point (the sum of two numbers may miss the edge by a hair)
    if (off <= EDGE) return 1;
    const rim = Math.min(hw[j]!, hh[j]!) * GREAT.smokeSoft;
    return rim > 0 ? clamp01(1 - off / rim) : 0;
  };
  const heaviest = new Array<number>(n).fill(0);
  const each = new Array<number>(n).fill(0);
  for (let a = 0; a < n; a++) {
    const x = puffs[a]!.x - hw[a]!;
    for (let b = 0; b < n; b++) {
      const y = puffs[b]!.y - hh[b]!;
      let sum = 0;
      for (let j = 0; j < n; j++) { each[j] = over(j, x, y); sum += each[j]! * weight[j]!; }
      for (let j = 0; j < n; j++) if (each[j]! * sum > heaviest[j]!) heaviest[j] = each[j]! * sum;
    }
  }
  const whole = -Math.log(1 - clamp01(most));
  return puffs.map((_, i) => 1 - Math.exp(-weight[i]! * Math.min(1, heaviest[i]! > 0 ? whole / heaviest[i]! : 1)));
}

/**
 * A puff's paint on its way from its own strength to the rule's (`t` 0 to 1): the WEIGHT (the minus logarithm of
 * what it lets through) goes from the one to the other by even RATIOS, not by even steps. Puffs lie one over
 * another, and what the eye sees is all of them: by even steps of each one's paint the mass stayed near whole and
 * fell by more than a fifth on the strike's last tick (seen on the built sheet); by even ratios the mass falls
 * fastest early, under the flash, and comes onto the rule gently.
 */
function easedToRule(own: number, ruled: number, t: number): number {
  if (t >= 1 || own <= ruled) return Math.min(own, ruled);
  if (t <= 0 || ruled <= 0) return t <= 0 ? own : mix(own, ruled, t);
  const from = -Math.log(1 - Math.min(clamp01(own), 0.999)), to = -Math.log(1 - Math.min(clamp01(ruled), 0.999));
  return 1 - Math.exp(-from * Math.pow(to / from, t));
}

/**
 * THE GREAT BARREL'S BURST (`b.ringL` the barrel's ring, `b.ago` the ticks since it burst, `b.strikeTicks` the
 * card's strike): the keg's flash by the barrel's ring, spent with the strike; the smoke one mass, its middle
 * larger and two rings of puffs near their own size about it; the ten splinters three times over, the first ten
 * larger. THE PLAYER'S SETTINGS as the keg's blast obeys them (RULED 3): `flashing` reduced lays the flash warm,
 * as paint of KEGS.flashReduced at the most, UNDER the smoke; off lays none; `b.bright` (Effect brightness) dims
 * the flash and the smoke and the splinters alike. THE SMOKE (RULED 6): from the first tick after the strike it
 * covers no point by more than GREAT.smokeMost; through the strike each puff's paint comes down from its
 * own to the rule's by even ratios of its weight (easedToRule), so that the mass has no cliff. Answers false and lays nothing while the pack holds no puff.
 */
export function greatBurst(sink: WorldSink, book: FrameBook, b: KegBurst): boolean {
  const life = greatBurstLife(b.strikeTicks);
  if (b.ago < 0 || b.ago >= life) return false;
  const young = book(KEG_PUFFS[0]), old = book(KEG_PUFFS[1]);
  if (!young || !old) return false;
  const t = b.ago / life, left = 1 - t, R = b.ringL;
  const out = 1 - (1 - t) * (1 - t);
  const seed = blastSeed(b.id);
  const bright = b.bright === undefined ? 1 : clamp01(b.bright);
  const reduced = sink.flashing === 'reduced';
  const flash = (): void => {
    if (b.ago >= b.strikeTicks || sink.flashing === 'off') return;
    const spent = b.ago / b.strikeTicks;
    const alpha = (reduced ? Math.min(KEGS.flashReduced, 1 - spent) : 1 - spent) * bright;
    const across = 2 * R * KEGS.flashOfRing * mix(KEGS.flashFrom, 1, spent);
    // the glow's reach (a disc's radius), never past the ring's edge: its outermost, faintest disc stops on it
    const glow = Math.min(across * KEGS.flashGlow, R / (1 + KEGS.shadowSoft / 2));
    const fy = b.at.y - R * KEGS.flashUp;
    softDisc(sink, b.at.x, fy, glow, glow * KEGS.flashFlat, KEGS.flameWarm, alpha * KEGS.flashWarm);
    if (!reduced) softDisc(sink, b.at.x, fy, glow * KEGS.flashInner, glow * KEGS.flashInner * KEGS.flashFlat, KEGS.flamePale, alpha * KEGS.flashPale);
    const spark = book(`${STEEL}/spark-1`);
    if (!spark) return;
    const fs = across / spark.wL;
    sink.picture(`${STEEL}/spark-1`, b.at.x, fy, spark.wL * fs, spark.hL * fs, seed.turn, reduced ? KEGS.flameWarm : WHITE, alpha, 0.5, 0.5, !reduced);
  };
  if (reduced) flash();
  // THE SMOKE: every puff first, then the rule's ceiling on each, then the laying
  const thin = clamp01(left * 1.5) * KEGS.smokeAlpha;
  const up = R * GREAT.rise * out;
  const smoke: Puff[] = [];
  const ringOf = (n: number, from: number, to: number, size: readonly number[], salt: number, alpha: number): void => {
    // the far half first, so that a nearer puff lies over a farther one
    const wayOf = (i: number): number => seed.mirror * ((TURN * (i + 0.5)) / n) + seed.turn + salt;
    const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => Math.sin(wayOf(p)) - Math.sin(wayOf(q)));
    for (const i of order) {
      const a = wayOf(i);
      const far = mix(0.8, 1.15, shareOf(b.id, salt * 100 + i));
      const d = R * mix(from, to * far, out);
      const s = mix(size[0]!, size[1]!, out) * mix(0.85, 1.1, shareOf(b.id, salt * 100 + 50 + i));
      const aged = i % 3 === 0;
      const p = aged ? old : young;
      // an old puff is the larger picture: laid at the young one's breadth
      const ps = aged ? (s * young.wL) / old.wL : s;
      smoke.push({ name: aged ? KEG_PUFFS[1] : KEG_PUFFS[0], x: b.at.x + Math.cos(a) * d, y: b.at.y + Math.sin(a) * d * GREAT.flat - up * mix(0.5, 1, shareOf(b.id, salt * 100 + 70 + i)), w: p.wL * ps, h: p.hL * ps, mirror: ((i % 2 ? -1 : 1) * seed.mirror) as 1 | -1, alpha: thin * alpha });
    }
  };
  ringOf(GREAT.outer, GREAT.outerFrom, GREAT.outerTo, GREAT.outerSize, 2, GREAT.outerAlpha);
  ringOf(GREAT.inner, GREAT.innerFrom, GREAT.innerTo, GREAT.innerSize, 1, GREAT.innerAlpha);
  // the middle: the young puff gives way to the old one
  const s = mix(KEGS.middleFrom, KEGS.middleTo, out) * GREAT.middleLarger;
  const turnOver = clamp01((t - KEGS.smokeYoung * 0.5) / KEGS.smokeYoung);
  if (turnOver < 1) smoke.push({ name: KEG_PUFFS[0], x: b.at.x, y: b.at.y - up, w: young.wL * s * KEGS.youngLarger, h: young.hL * s * KEGS.youngLarger, mirror: seed.mirror, alpha: thin * (1 - turnOver) });
  if (turnOver > 0) smoke.push({ name: KEG_PUFFS[1], x: b.at.x, y: b.at.y - up, w: old.wL * s, h: old.hL * s, mirror: seed.mirror, alpha: thin * turnOver });
  const ruled = smokeUnderRule(smoke, GREAT.smokeMost);
  // through the strike each puff's paint comes down from its own to the rule's (easedToRule); from the first tick after it, it is the rule's
  const toRule = clamp01(b.ago / b.strikeTicks);
  smoke.forEach((p, i) => {
    sink.picture(p.name, p.x, p.y, p.mirror * p.w, p.h, 0, WHITE, easedToRule(p.alpha, ruled[i]!, toRule) * bright, 0.5, 0.5);
  });
  // the splinters: each of the keg's ten, GREAT.splinterRounds times, each round turned on and thrown its own length
  const hop = R * GREAT.hop * Math.sin(Math.PI * Math.min(1, out * 1.15));
  const all = KEG_SPLINTERS * GREAT.splinterRounds;
  for (let i = 0; i < all; i++) {
    const piece = ((i + seed.first) % KEG_SPLINTERS) + 1;
    const name = `${KEG_PART}/splinter-${piece}`;
    const p = book(name);
    if (!p) continue;
    const way = seed.mirror * ((TURN * (i + shareOf(b.id, 300 + i) * 0.8)) / all) + seed.turn;
    const far = mix(GREAT.splinterNear, 1, shareOf(b.id, 400 + i));
    const d = R * mix(0.04, GREAT.splinterTo * far, out);
    const spin = (i % 2 ? -1 : 1) * seed.mirror;
    const big = i < KEG_SPLINTERS ? GREAT.staveLarger : 1;
    sink.picture(name, b.at.x + Math.cos(way) * d, b.at.y + Math.sin(way) * d * KEGS.splinterFlat - hop * mix(0.5, 1, shareOf(b.id, 500 + i)), seed.mirror * p.wL * big, p.hL * big, spin * TURN * KEGS.splinterTurns * out + way, WHITE, clamp01(left * 2.2) * bright, 0.5, 0.5);
  }
  if (!reduced) flash();
  return true;
}

// ---------------------------------------------------------------------------------------------------
// THE STANDING BARREL
// ---------------------------------------------------------------------------------------------------

/** The giants painter's part of the barrel and its three frames, the lit fuses counted down (his words of Dec 5, 2026, 4:11 PM MT). */
export const GREAT_BARREL_PART = 'body-la1-great-barrel';
export const GREAT_FUSES = ['fuse-3', 'fuse-2', 'fuse-1'] as const;

/** The barrel on its spot: `share` the share of the tell that is spent. */
export interface GreatStanding { readonly id: number; readonly at: { readonly x: number; readonly y: number }; readonly share: number }

/** The frame of the share of the tell that is spent (RULED 4: "by the third of the tell"; l.409: the three fuse marks "burn down one after another"): three lit fuses, then two, then one. */
export function greatBarrelFuse(share: number): (typeof GREAT_FUSES)[number] {
  const n = GREAT_FUSES.length;
  return GREAT_FUSES[Math.min(n - 1, Math.floor(clamp01(share) * n))]!;
}

/**
 * THE GREAT BARREL STANDING ON ITS SPOT, from the tick he lets go of it to the burst: its shadow at its foot (the
 * standing keg's, by the barrel's own breadth), the giants painter's frame by its own foot on the ground point, at
 * its own size, and its dark edge as the bodies lay theirs (the frame, then its edge). The fuses are painted on
 * the three frames: no light of the code is laid. WHERE THE PACK HOLDS NO BARREL (his part is in no pack yet) the
 * keg's own standing picture is laid on the spot, at its own size, as a stand-in: never nothing while the ring is
 * told. `alone` (a sheet's measuring still): the frame and nothing else.
 */
export function greatBarrel(sink: WorldSink, book: FrameBook, k: GreatStanding, shadowAlpha: number, alone = false): boolean {
  const fuse = greatBarrelFuse(k.share);
  const name = `${GREAT_BARREL_PART}/${fuse}`;
  const f = book(name);
  if (!f) return kegSet(sink, book, { id: k.id, at: k.at }, shadowAlpha, alone);
  if (!alone) softDisc(sink, k.at.x, k.at.y, f.wL * KEGS.standShadow, f.wL * KEGS.standShadow * KEGS.standFlat, edgeAndShadow().shadowRgb, shadowAlpha * KEGS.shadowAlphaTo);
  sink.picture(name, k.at.x, k.at.y, f.wL, f.hL, 0, WHITE, 1, f.ax, f.ay);
  const edgeName = `${GREAT_BARREL_PART}/edge-${fuse}`;
  const edge = alone ? null : book(edgeName);
  if (edge) sink.picture(edgeName, k.at.x, k.at.y, edge.wL, edge.hL, 0, WHITE, 1, edge.ax, edge.ay);
  return true;
}

// ---------------------------------------------------------------------------------------------------
// THE TWO LOOKS ON THE SCENE'S ITEM
// ---------------------------------------------------------------------------------------------------

/** The kind and the looks the scene lists them under (kit/REQUESTS.md, the lead's to write: his word of Dec 5, 2026, 4:07 PM MT, "THE FOUR ASKS (a) to (d) go into kit/REQUESTS.md as you wrote them"). */
export const GREAT_KIND = 'burst';
export const GREAT_LOOKS = ['great_barrel', 'great_burst'] as const;
export type GreatLook = (typeof GREAT_LOOKS)[number];

/** What the painters need of the game's numbers, read by name from src/data by whoever names them (index.ts, greatFacts). */
export interface GreatFacts {
  /** `shot_shadow_alpha`. */
  readonly shadowAlpha: number;
  /** The ticks of the Great Barrel's strike (Card Bo4): the burst's life is counted from them (greatBurstLife). */
  readonly strikeTicks: number;
}

/** What a painter of these looks reads of the scene's item. */
interface GreatItem { readonly id: number; readonly x: number; readonly y: number; readonly size: number; readonly t: number }

/**
 * THE PAINTER OF A LOOK, on the scene's item.
 * great_barrel: from the tick he lets go to the strike: id the ring's, x, y the spot, t the share of the tell that
 * is spent. The scene lists it in the bodies' depth order by its y, which is its foot (RULED 4).
 * great_burst: on the strike and for the burst's life (index.ts, greatBurstLifeTicks): id the ring's, x, y its
 * middle, size its radius, t the share of that life that is spent.
 * It reads the item and changes nothing.
 */
export function greatPainter(look: GreatLook, book: FrameBook, facts: () => GreatFacts, settings?: SettingsOf): (item: GreatItem, sink: WorldSink) => void {
  return (item, sink): void => {
    const f = facts();
    if (look === 'great_barrel') greatBarrel(sink, book, { id: item.id, at: { x: item.x, y: item.y }, share: item.t }, f.shadowAlpha);
    else greatBurst(sink, book, { id: item.id, at: { x: item.x, y: item.y }, ringL: item.size, ago: clamp01(item.t) * greatBurstLife(f.strikeTicks), strikeTicks: f.strikeTicks, ...(settings ? { bright: settings(sink).brightness } : {}) });
  };
}
