// THE BADGER'S HOOF-DUST: A SHEET'S TWO OFFERS, NOTHING OF IT IN THE GAME (the mapper's row O1463; the lead's ruling of Dec 7, 2026, 7:25 AM MT: "THE BADGERS
// HOOF-DUST: ... Card l.93 lays the puffs under the horse with every stride through each throws tell, and none when the horse stops; l.245 says the hoof-dust
// shows the rider why stopping works. YOUR PICK YES: the sheet shows the puff by the knights radius at each stride through a Keg Lobs tell while he rides, and
// none from the stride he stops. The cards word is a small ring of hoof-dust: show the ruled puff beside one small ring on that sheet, with your faults and
// pick."; the standing rule: "A sheet before a build each time; no new take without a line to me").
//
// THE PLAN (game-plan/boss-cards/LA1-borderland-keep.md):
//   l.93 (Hold Still, Sees): "Through each throw's tell its nose and whiskers twitch toward the rider's hoofbeats, and a small ring of hoof-dust puffs under the
//     horse with every stride. When the horse stops, the puffs stop and the Badger's ears swing about, hunting."
//   l.245: "Stopping is the one control no other boss asks for, it costs the rider his safety from helpers, and the hoof-dust shows him why it works".
// THE RULES count the ticks he has stood (src/sim/boss/bombardier-la1.ts, HoldStillOwn.still: "none while he rides (the hoof-dust puffs), more while he stands").
//
// NO TAKE. P, THE RULED PUFF, is the Ogre's shuffle dust as the lead ruled it (./ogre.ts, way T: the pale shape alone for the first third of the life, the kept
// dust piece in after it, strongest on the stride, thinned evenly to nothing by its end, the rim soft), laid by the KNIGHT'S radius in place of the Ogre's and
// left behind the hooves as it is left behind the boot. O, ONE SMALL RING, is the card's own word: the same two kept pieces, small, set round a flat ring of the
// puff's own breadth, which opens about the place the stride fell (no disc and no line of the code: a hard ring on the ground is the look of a danger mark).
// Q, MY OFFER OF A CURE (the sheet's first stills: by the knight's radius both lie under the horse as he is drawn, and nothing of them is seen until he has
// ridden off them): O's ring by the HORSE'S OWN LENGTH as his rig marks it (../../rider/rig.json: from the dock to the muzzle on the gallop's first key, the
// knight's painter's own file, read and not written) in place of the knight's radius, so that the ring opens out from under him: the horse is drawn above his
// ground line, so the near half of a ring about his hooves lies on open ground whichever way he rides. Everything else is O's.
// U, Q HELD (the second stills: Q is at its strongest while the horse still stands over it and is all but gone when he has ridden off it): Q's ring, the pale
// shape laid once more, the whole held at its full strength for the first half of the life and thinned evenly to nothing over the second. Everything else is Q's.
// K, U IN A FIRMER SHAPE (the third stills: the kept dust piece is a soft haze, and small under the horse on a Keg Lob's fill it is a paleness and no shape): U's
// ring and U's holding, each piece the SHAPE of the Badger's own keg puff (`fx-keg/puff-1`, a kept piece of land 1's pack, which is loaded wherever he fights)
// laid in the pale colour alone, once; the painted puff itself, which is smoke, is not laid. No take.
// R, THE SAME CURE OF THE PUFF: P of the breadth of the horse's own length at its end in place of `ruledWide` of the knight's radius. Everything else is P's.
//
// F, THE KICK OF THE ONE TAKE (the film of K, Dec 7, 2026, 9:48 AM MT, LOST K: under a Keg Lob's fill it is a paler patch of the fill and no dust; the lead's
// ruling of 9:50 AM MT: "YES, ONE take as you describe it (two or three small shapes of dry earth thrown back from a hoof, the dark outline of the game, its
// angle; laid small and whole at the hind hooves early in the stride and gone quickly, one firm beat a stride); a sheet before any build, on the fill of a tell
// and on bare earth, computer and upright phone at true size, beside the game as it is"): one of the three kicks of assets-src/fx-hoof (a WORKING picture, in no
// pack of the game: the page's still tool lists the cut pieces in its own copied pack, still.mjs --scratchpieces), the kick by the stride's own tick, its root
// (where the hoof struck) on the hind hoof as the knight's rig marks it, thrown back from the way the horse is drawn; whole from its first tick (no coming in),
// the young piece first, the opened piece after, gone well before the next stride. No ring, no pale shape, nothing of the Ogre's puff.
// H, F WITH THE GAME'S OWN WEIGHT OF OUTLINE (the first stills of F: laid this small the take's outline is thinner on the screen than the dark edge the bodies
// wear, game-plan/BALANCE-feel.md l.214): the same kicks, the same place, size and time, the pieces of assets-src/fx-hoof/firm (firm.py: the outline of each
// cut piece grown outward by code, in its own colour, to `edge_dark_L` at the laid size; no take).
//
// B, THE KICK AS BUILT (the lead's ruling of Dec 7, 2026, 11:53 AM MT on the film of H: "BUILD IT ... Then ONE film as before, with the growth and the eased
// going"): the game's own painter of the look `hoofDust` (../hoof.ts) handed the item a stride would be, the frames those of the part `fx-hoof` in the pack
// the page is given (assets-src/fx-hoof/part.json packed by the packer's own script; no scratch piece). Nothing of the look is written here.
//
// What a stride would say as an item of the scene (the page hands the same): where the stride fell (his place on the ground), his radius, the way he rode, and
// `t`, the share of the puff's life gone. The life is handed in by the page, which reads it by name (one stride of the gallop's painted keys, the knight's
// painter's own plan): no number of the game is typed here. What stands in HOOF_DUST is the LOOK alone: shares, each a PICK of the sheet. Nothing here reads a
// clock or a random number: what differs between two strides differs by the stride's own tick.
import type { WorldSink } from '../../../contracts/world';
import type { FrameBook } from '../steel';
import { OGRE_DUST, ogreDust } from './ogre';
import type { OgreStep } from './ogre';
import RIG from '../../rider/rig.json';
import type { WorldItem } from '../../../contracts/world';
import { HOOF_DUST_LOOK, hindHoof as builtHindHoof, hoofDust as builtHoofDust, hoofKickAt as builtKickAt } from '../hoof';

/** A stride as an item would say it: the tick it fell, his place on the ground on that tick, his radius, the unit way he rode. */
export type HoofStride = { tick: number; x: number; y: number; r: number; hx: number; hy: number };
/** The sheet's two offers. P: the ruled puff by the knight's radius. O: one small ring of hoof-dust. */
export type HoofDustWay = 'P' | 'O' | 'Q' | 'R' | 'U' | 'K' | 'F' | 'H' | 'B';

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const shareOf = (n: number, salt: number): number => { const v = (n * 0.6180339887498949 * (salt * 2 + 1) + salt * 0.137) % 1; return v < 0 ? v + 1 : v; };
const thrown = (t: number): number => 1 - (1 - t) * (1 - t);
const THICK = 'fx-steel/dust-1', THIN = 'fx-steel/dust-2';
const FIRM = 'fx-keg/puff-1';

/** THE LOOK of the ring, each a PICK of the sheet (none a number of the game): shares of his radius or of the ring. What the ring shares with the puff is read from OGRE_DUST. */
export const HOOF_DUST = {
  /** O: so many small pieces round the ring, each this share of the ring's whole breadth across. */
  ringPieces: 7, ringPiece: 0.42,
  /** Q: so many pieces round the longer ring (each the same share of its breadth across). */
  longPieces: 9,
  /** U: the pale shape is laid so many times more than the ruled puff lays it; the whole holds its full strength until this share of the life. */
  heldTimes: 1, heldTo: 0.5,
  /** K: the firm piece's shape is laid this strong. */
  firm: 0.8,
} as const;

/** F: the frames of the kick as the still tool lists them in its copied pack (`<part>/<name>` of assets-src/fx-hoof/pieces/index.json). */
export const HOOF_KICK_PART = 'fx-hoof-scratch';
/** H: the frames of the kick with the grown outline (assets-src/fx-hoof/firm/index.json), listed the same way. */
export const HOOF_FIRM_PART = 'fx-hoof-firm';
const kickFrame = (n: number, age: 'young' | 'late', firm = false): string => `${firm ? HOOF_FIRM_PART : HOOF_KICK_PART}/kick-${n}-${age}`;
/** THE LOOK of the kick, each a PICK of the sheet (none a number of the game): shares of the horse's own length and of one stride. */
export const HOOF_KICK = {
  /** So many kicks the take holds; one is laid a stride, by the stride's own tick. */
  kinds: 3,
  /** The FIRST kick's young piece is this share of the horse's length across; every piece is laid at that one scale, so the opened piece is as much larger as the take painted it. */
  wide: 0.42,
  /** The young piece until this share of the stride, the opened piece after it; whole until `thinFrom`, thinned evenly to nothing by `goneBy` (no pop at its end). */
  youngTo: 0.16, thinFrom: 0.4, goneBy: 0.52,
} as const;
/** The hind hoof on the ground, in L from the rider's place for a rider looking right: the one hind hoof the knight's rig marks (../../rider/rig.json, fallPlay.hoof, the standing key; read, never written). */
export function hindHoof(): readonly [number, number] {
  const h = (RIG.fallPlay.hoof as unknown as Record<string, number[]>)['halt-1']!;
  return [h[0]!, h[1]!];
}
/** F: which kick a stride wears, and the one scale every piece of it is laid at (L of the game for one L of the pack's frame). */
export function hoofKickOf(book: FrameBook, s: HoofStride): { n: number; scale: number } | null {
  const first = book(kickFrame(1, 'young'));
  if (!first || !(first.wL > 0)) return null;
  return { n: 1 + Math.min(HOOF_KICK.kinds - 1, Math.floor(shareOf(s.tick, 5) * HOOF_KICK.kinds)), scale: (horseLong() * HOOF_KICK.wide) / first.wL };
}
/** F: what is laid of a stride at the share `t` of the stride: the frame, where its root lies, its breadth and height in L, the side it is thrown from, how much of it is left. Null: nothing. */
export function hoofKickAt(book: FrameBook, s: HoofStride, t: number, firm: boolean | 'B' = false): { frame: string; x: number; y: number; w: number; h: number; side: number; left: number; ax: number; ay: number } | null {
  if (firm === 'B') {
    // B: what the game's painter lays, said by the hoof (the root's place) whatever line the piece is held by
    const side = s.hx < 0 ? -1 : 1, k = builtKickAt(book, s.x, s.y, side, s.tick, t);
    return k ? { frame: k.frame, x: k.x, y: s.y + builtHindHoof()[1], w: k.w, h: k.h, side: k.side, left: k.left, ax: k.ax, ay: k.ay } : null;
  }
  const K = HOOF_KICK;
  if (!(t >= 0) || t >= K.goneBy) return null;
  const of = hoofKickOf(book, s);
  if (!of) return null;
  // H is laid at F's own scale (the cut piece's), so the inside of the kick is the same size and the grown outline lies outside it
  const frame = kickFrame(of.n, t < K.youngTo ? 'young' : 'late', firm), f = book(frame);
  if (!f) return null;
  const side = s.hx < 0 ? -1 : 1, hind = hindHoof();
  return { frame, x: s.x + side * hind[0], y: s.y + hind[1], w: f.wL * of.scale, h: f.hL * of.scale, side, left: t < K.thinFrom ? 1 : (K.goneBy - t) / (K.goneBy - K.thinFrom), ax: f.ax, ay: f.ay };
}

/**
 * The stride as a step of the ruled puff: the "boot" stands where the stride fell and the dust is left behind the way he rode (./ogre.ts, ogreBoot, lays the
 * boot off the body's place across its bearing; the step is set back by the same so that the boot is the stride's own place).
 */
export function hoofStep(s: HoofStride): OgreStep {
  const way = s.hx < 0 ? -1 : 1;
  const bearing = way > 0 ? Math.atan2(-s.hx, s.hy) : Math.atan2(s.hx, -s.hy);
  return { tick: s.tick, x: s.x - s.hx * s.r * OGRE_DUST.side, y: s.y - s.hy * s.r * OGRE_DUST.side * OGRE_DUST.flat, r: s.r, bearing, way };
}

/** The ring's whole breadth in L at the share `t` of its life: the ruled puff's own (never wider than `ruledWide` of his radius, born `ruledBorn` of that). */
export function hoofRingWide(r: number, t: number): number {
  return r * OGRE_DUST.ruledWide * mix(OGRE_DUST.ruledBorn, 1, thrown(clamp01(t)));
}

/** The horse's length in L as his rig marks it: from the dock to the muzzle on the first key of his gallop. */
export function horseLong(): number {
  const first = RIG.states[RIG.gallop[0] as keyof typeof RIG.states] as unknown as { dock: number[]; muzzle: number[] };
  return first.muzzle[0]! - first.dock[0]!;
}

/** Q: the ring's whole breadth in L at the share `t` of its life: the horse's own length at its end, born the ruled puff's share of that. */
export function hoofRingLong(t: number): number {
  return horseLong() * mix(OGRE_DUST.ruledBorn, 1, thrown(clamp01(t)));
}

/** One stride's dust at the share `t` of its life, laid by one of the sheet's two offers. */
export function hoofDust(book: FrameBook, way: HoofDustWay, s: HoofStride, t0: number, sink: WorldSink): void {
  const t = clamp01(t0);
  if (!(s.r > 0) || t >= 1) return;
  if (way === 'B') {
    const item = { kind: 'ring', id: 0, x: s.x, y: s.y, x2: 0, y2: 0, size: s.r, size2: 0, angle: 0, arc: 0, facing: s.hx < 0 ? -1 : 1, look: HOOF_DUST_LOOK, form: '', t: t0, value: 0, flags: 0, stateSince: s.tick } as unknown as WorldItem;
    builtHoofDust(book)(item, sink);
    return;
  }
  if (way === 'F' || way === 'H') {
    // the take is painted for a horse riding to the right (the kick thrown back to the left, its root at the lower right): mirrored for a horse drawn looking left
    const k = hoofKickAt(book, s, t0, way === 'H');
    if (k) sink.picture(k.frame, k.x, k.y, k.side * k.w, k.h, 0, WHITE, k.left, k.ax, k.ay);
    return;
  }
  if (way === 'P') { ogreDust(book, 'T', hoofStep(s), t, sink); return; }
  // R: the ruled puff of the breadth of the horse's own length at its end (the radius that gives it by the puff's own share)
  if (way === 'R') { ogreDust(book, 'T', hoofStep({ ...s, r: horseLong() / OGRE_DUST.ruledWide }), t, sink); return; }
  // O: the pieces stand round a flat ring about the place the stride fell and go outward with it; the strengths and the coming-in of the piece are the ruled puff's own
  const D = OGRE_DUST, H = HOOF_DUST, out = thrown(t), long = way === 'Q' || way === 'U' || way === 'K';
  const left = way === 'U' || way === 'K' ? (t <= H.heldTo ? 1 : (1 - t) / (1 - H.heldTo)) : 1 - t;
  const wide = long ? hoofRingLong(t) : hoofRingWide(s.r, t), w0 = wide * H.ringPiece, ring = (wide - w0) / 2;
  const thick = 1 - clamp01(t / D.thickTo);
  const pieceIn = clamp01((t - D.ruledPieceFrom) / (D.ruledPieceBy - D.ruledPieceFrom));
  const cy = s.y - s.r * D.rise * out;
  const turn0 = shareOf(s.tick, 7) * TURN;
  if (way === 'K') {
    const f = book(FIRM);
    if (!f || !sink.shapeOf) return;
    const w = Math.min(w0, f.wL), h = (w * f.hL) / f.wL;
    for (let i = 0; i < H.longPieces; i++) {
      const a = turn0 + (i / H.longPieces) * TURN;
      sink.shapeOf(FIRM, s.x + Math.cos(a) * ring, cy + Math.sin(a) * ring * D.flat, shareOf(s.tick + i * 7, 13) < 0.5 ? -w : w, h, 0, D.pale, H.firm * left, 0.5, 0.5);
    }
    return;
  }
  for (const [name, share] of [[THICK, thick], [THIN, 1 - thick]] as const) {
    const f = book(name);
    if (!f || !(share > 0)) continue;
    const w = Math.min(w0, f.wL), h = (w * f.hL) / f.wL;
    const n = long ? H.longPieces : H.ringPieces;
    for (let i = 0; i < n; i++) {
      const a = turn0 + (i / n) * TURN;
      const x = s.x + Math.cos(a) * ring, y = cy + Math.sin(a) * ring * D.flat;
      const sx = shareOf(s.tick + i * 7, 13) < 0.5 ? -w : w;
      if (sink.shapeOf) for (let k = 0; k < D.strongTimes + (way === 'U' ? H.heldTimes : 0); k++) sink.shapeOf(name, x, y, sx, h, 0, D.pale, D.strongPale * share * left, 0.5, 0.5);
      if (pieceIn > 0) sink.picture(name, x, y, sx, h, 0, WHITE, D.strongPiece * share * left * pieceIn, 0.5, 0.5);
    }
  }
}
