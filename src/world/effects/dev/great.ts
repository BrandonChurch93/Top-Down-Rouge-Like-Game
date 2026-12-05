// THE GREAT BARREL'S BURST (the Powder-Badger's stronger form, card Bo4). A DRAFT OF A SHEET, NOTHING OF IT IN THE
// GAME. The barrel's own picture with its three fuse states is the giants painter's (his mail of Dec 5, 2026,
// 3:12 PM MT: `assets-src/body-la1-great-barrel/keys/fuse-3.png`, `fuse-2.png`, `fuse-1.png` on agent/world-giants
// ee1fac55, in no pack yet); the ring and its three fuse marks are the marks painter's; the burst is this file's (the lead's mail of Dec 5, 2026, 2:40 PM MT:
// "Next as your list stands: the leg of a shot outside a hazard and the coins before the Great Barrel"; the standing
// rule: "A sheet before a build each time; no new take without a line to me").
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
// NO TAKE: every piece here is one the pack holds (the part fx-keg: the standing keg, its two puffs, its ten
// splinters; the steel part's sparks) or the code's own paint. The pack holds each piece at ONE size (the largest
// window's pixels for its L): a piece laid larger than its own size is SOFT and its dark line THICK. The sheet shows
// what that costs; what a take would mend is said on it.
//
// The numbers of the game (the ring's radius, the tell's and the strike's ticks) are handed in by the page, which
// reads them by name from src/data: none is typed here. What stands in GREAT is the LOOK alone: shares, each a PICK
// of the sheet, marked. Nothing here reads a clock or a random number: what turns, turns by the item's own share,
// by `sink.now` and by the burst's own id.
import type { WorldSink } from '../../../contracts/world';
import { KEGS, KEG_PART, KEG_PUFFS, KEG_SPLINTERS, blastSeed, kegBlast, kegBlastLife } from '../kegs';
import type { KegBurst } from '../kegs';
import type { FrameBook } from '../steel';

const TURN = Math.PI * 2;
const WHITE = 0xffffff;
const STEEL = 'fx-steel';
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** A share in [0, 1) of an id and a salt, the same in every picture (no random number). */
function shareOf(id: number, salt: number): number {
  let h = (Math.imul(id | 0, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12;
  return (h >>> 0) / 0x100000000;
}

/** The look of the Great Barrel: every line a PICK of the draft sheet, none a line of the plan. */
export const GREAT = {
  /** PICK G4: the burst lives this many times the strike's own time (the keg's lives KEGS.blastLives of its own). */
  burstLives: 6,
  /** PICK G5, the look `great`: the smoke as ONE mass that falls off outward: the middle's two puffs this many times the keg's (SOFT by so much), an inner ring of puffs a little past their own size and an outer ring under it: how many, from and to which shares of the ring's radius, each puff's size from and to (shares of the puff's own). */
  middleLarger: 1.8,
  inner: 6, innerFrom: 0.1, innerTo: 0.42, innerSize: [0.9, 1.35],
  outer: 11, outerFrom: 0.22, outerTo: 0.78, outerSize: [0.5, 0.9],
  /** The smoke rises by this share of the ring's radius; the rings so flat. */
  rise: 0.12, flat: 0.62,
  /** PICK G6: the splinters: each of the keg's ten this many times; the first ten this many times their own size (a great barrel's staves; SOFT by so much), the others at their own; thrown to this share of the ring's radius at the most, the hop this share of it. */
  splinterRounds: 3, staveLarger: 1.5, splinterTo: 0.92, splinterNear: 0.3, hop: 0.14,
  /** PICK G7: the flash is the keg's own, by the barrel's ring: ONE spark of the steel part at KEGS.flashOfRing of the ring's breadth over the code's glow (a light, laid as added light: it bears being laid large). */
} as const;

export type GreatLook = 'thrown' | 'larger' | 'great';

function softDisc(sink: WorldSink, x: number, y: number, w: number, h: number, colour: number, alpha: number): void {
  const each = 1 - Math.pow(1 - clamp01(alpha), 1 / KEGS.shadowDiscs);
  for (let i = 0; i < KEGS.shadowDiscs; i++) {
    const g = 1 + KEGS.shadowSoft * (0.5 - i / (KEGS.shadowDiscs - 1));
    sink.add('disc', x, y, w * g, h * g, 0, colour, each);
  }
}

/** The ticks the Great Barrel's burst is drawn for, of its strike's own ticks. */
export function greatBurstLife(strikeTicks: number): number {
  return Math.max(1, strikeTicks * GREAT.burstLives);
}

/** A sink that lays everything `by` times as large about one point (the look `larger`: the keg's blast as a whole, made greater). */
function grown(sink: WorldSink, cx: number, cy: number, by: number): WorldSink {
  const o = Object.create(sink) as WorldSink;
  o.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => sink.add(shape, cx + (x - cx) * by, cy + (y - cy) * by, sx * by, sy * by, rot, colour, alpha, p0, p1);
  o.picture = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot) => sink.picture(frame, cx + (x - cx) * by, cy + (y - cy) * by, sx * by, sy * by, rot, tint, alpha, ax, ay, add, cutFoot);
  return o;
}

/**
 * THE GREAT BARREL'S BURST, three looks for the sheet (`b.ringL` the barrel's ring, `kegRingL` a keg's own ring):
 *   `thrown`: the game's own keg blast handed the barrel's ring as it stands today: the keg's pieces at their own
 *     size, thrown farther apart.
 *   `larger`: the keg's blast as a whole laid as many times larger as the barrel's ring is than a keg's.
 *   `great` (MY PICK, G5 to G7): the keg's flash by the barrel's ring; the smoke one mass, its middle larger and
 *     two rings of puffs near their own size about it; the ten splinters three times over, the first ten larger.
 */
export function greatBurst(sink: WorldSink, book: FrameBook, b: KegBurst, kegRingL: number, look: GreatLook): boolean {
  if (look === 'thrown') return kegBlast(sink, book, { ...b, ago: Math.round((b.ago / greatBurstLife(b.strikeTicks)) * kegBlastLife(b.strikeTicks)) });
  if (look === 'larger') return kegBlast(grown(sink, b.at.x, b.at.y, b.ringL / kegRingL), book, { ...b, ringL: kegRingL, ago: Math.round((b.ago / greatBurstLife(b.strikeTicks)) * kegBlastLife(b.strikeTicks)) });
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
  const thin = clamp01(left * 1.5) * KEGS.smokeAlpha * bright;
  const up = R * GREAT.rise * out;
  const ringOf = (n: number, from: number, to: number, size: readonly [number, number] | readonly number[], salt: number, alpha: number): void => {
    // the far half first, so that a nearer puff lies over a farther one
    const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => Math.sin(seed.mirror * ((TURN * (p + 0.5)) / n) + seed.turn + salt) - Math.sin(seed.mirror * ((TURN * (q + 0.5)) / n) + seed.turn + salt));
    for (const i of order) {
      const a = seed.mirror * ((TURN * (i + 0.5)) / n) + seed.turn + salt;
      const far = mix(0.8, 1.15, shareOf(b.id, salt * 100 + i));
      const d = R * mix(from, to * far, out);
      const s = mix(size[0]!, size[1]!, out) * mix(0.85, 1.1, shareOf(b.id, salt * 100 + 50 + i));
      const name = i % 3 === 0 ? KEG_PUFFS[1] : KEG_PUFFS[0];
      const p = i % 3 === 0 ? old : young;
      // an old puff is the larger picture: laid at the young one's breadth
      const ps = i % 3 === 0 ? (s * young.wL) / old.wL : s;
      sink.picture(name, b.at.x + Math.cos(a) * d, b.at.y + Math.sin(a) * d * GREAT.flat - up * mix(0.5, 1, shareOf(b.id, salt * 100 + 70 + i)), (i % 2 ? -1 : 1) * seed.mirror * p.wL * ps, p.hL * ps, 0, WHITE, thin * alpha, 0.5, 0.5);
    }
  };
  ringOf(GREAT.outer, GREAT.outerFrom, GREAT.outerTo, GREAT.outerSize, 2, 0.8);
  ringOf(GREAT.inner, GREAT.innerFrom, GREAT.innerTo, GREAT.innerSize, 1, 0.9);
  // the middle: the young puff gives way to the old one
  const s = mix(KEGS.middleFrom, KEGS.middleTo, out) * GREAT.middleLarger;
  const turnOver = clamp01((t - KEGS.smokeYoung * 0.5) / KEGS.smokeYoung);
  if (turnOver < 1) sink.picture(KEG_PUFFS[0], b.at.x, b.at.y - up, seed.mirror * young.wL * s * KEGS.youngLarger, young.hL * s * KEGS.youngLarger, 0, WHITE, thin * (1 - turnOver), 0.5, 0.5);
  if (turnOver > 0) sink.picture(KEG_PUFFS[1], b.at.x, b.at.y - up, seed.mirror * old.wL * s, old.hL * s, 0, WHITE, thin * turnOver, 0.5, 0.5);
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
