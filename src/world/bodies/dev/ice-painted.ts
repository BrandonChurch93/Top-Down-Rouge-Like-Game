// THE ICE AS A PAINTED PIECE, A LOOK TO TRY, kept for one sheet alone (the lead's mail of Dec 4, 2026, 9:28 AM
// MT, (b): "cut planes as a painted piece: YES", "shown first and nothing cut before my word: two pictures a
// body"; "the code ice stands in the game until then"). NOT BUILT IN THE GAME: only this folder's dev page reads
// this file; the game's ice is ../ice.ts, of code alone.
// NOTHING IS CUT: the take (assets-src/body-ice/original/t1_ice.png, a generated working picture, one row of
// nine pieces, none touching) is read as it came and parted in the page's memory by its empty columns; no
// file is written, there is no part.json and no frame of a pack.
// TWO PICTURES A BODY, laid round the same box the game's ice is laid round (../ice.ts, icedBox): a cluster
// BEHIND the body (laid before the body's own pictures and its rim), and a row of shards BEFORE its feet
// (laid after them). Which cluster and which row, and whether it is mirrored, goes by the body's id, so that
// a held pack is not one stamp. Every number here is a share of the ice's box: a PICK of a look, none a
// number of the game.
// TAKE 2 (the lead's mail of Dec 4, 2026, 11:07 AM MT, on the manager's BUILD-56 point 3: "pale, glassy, seen
// through, white edges and bright ridge lines, NO drawn line"; "the body under it must read HELD (keep the pale
// wash the code ice lays over the whole body, and let one or two thin see-through pieces stand before the body
// above the feet, never over the face)"; "A sheet first, nothing cut"): assets-src/body-ice/original/t2_ice.png,
// nine pieces too: three clusters, two rows of shards, two thin panes, a fallen heap and a fallen chunk (the
// last two for a thaw, not laid here). `HELD_ICE` is its lay: the cluster behind, see-through; the body with
// the game's own veil over its shape (../ice.ts, iceVeil: the page lays it where the body's painter lays none);
// one or two panes before the body's sides, see-through; the row of shards before its feet.
import { Texture, Rectangle } from 'pixi.js';
import type { WorldSink } from '../../../contracts/world';
import { ICE } from '../ice';

export const PAINTED_ICE = {
  /** The take, as the tool gave it. */
  take: '/assets-src/body-ice/original/t1_ice.png',
  /** Its pieces from the left: three clusters to stand behind a body, two rows of shards to stand before its feet, four loose shards (not laid here). */
  pieces: 9,
  behind: [0, 1, 2],
  before: [3, 4],
  /** A column or a row of the take holds paint where a pixel is at least this opaque (of 255). */
  paint: 8,
  /** The pictures a body's ice is. */
  pictures: 2,
  /** The cluster: as tall as this share of the ice's box (the code crystal's shaft and point together stand as high), its foot this share of the box's height above the box's foot (behind the feet). */
  tall: ICE.shaft + ICE.point,
  footBehind: 0.06,
  /** The row of shards: as wide as this share of the ice's box, its foot this share of the box's height below the box's foot (before the feet). */
  wide: 1.15,
  footBefore: 0.06,
} as const;

export const HELD_ICE = {
  /** The second take, as the tool gave it. */
  take: '/assets-src/body-ice/original/t2_ice.png',
  /** Its pieces from the left: three clusters, two rows of shards, two thin panes, a fallen heap and a fallen chunk (the last two not laid here). */
  pieces: 9,
  behind: [0, 1, 2],
  before: [3, 4],
  panes: [5, 6],
  fallen: [7, 8],
  /** How see-through each picture is laid (the approved ice is seen through): the cluster behind, the panes before the body, the row before the feet. */
  seeBehind: 0.78,
  seePane: 0.5,
  seeBefore: 0.82,
  /**
   * The panes: the first stands before the body's BACK side, the second (on every second body) before its
   * FRONT side and lower, under the face. Each: its foot's middle this share of the box's width from the
   * box's middle, as tall as this share of the box's height.
   */
  paneAt: [0.33, 0.36],
  paneTall: [0.74, 0.42],
  /** The most pictures a body's ice is: the cluster, the veil, two panes, the row. */
  pictures: 5,
  /**
   * THE QUIETER LAY of the same pieces (`glass`; the lead's mail of Dec 4, 2026, 11:23 AM MT: "keep what is
   * solid inside or close under the body's own box, and let what stands beside the body be see-through"):
   * every picture more see-through, and the row of shards no wider than the ice's box.
   */
  glass: { seeBehind: 0.5, seePane: 0.36, seeBefore: 0.56, wide: 1 },
} as const;
/**
 * TAKE 3 (the lead's yes of Dec 4, 2026, 4:12 PM MT: "one take of the clusters ... three separate upright clusters
 * of pale ice, taller than broad, open at the middle, foot broad ... the kept take beside the two pieces of today
 * on a sheet before anything is cut"): assets-src/body-ice/original/t3_ice.png, three clusters and nothing else.
 * NOTHING IS CUT: the page reads the take as it came and lets its three pieces stand for the three clusters of the
 * game's own lay (dev.ts, IceLever.take), by their own shapes; the game's lay itself (../ice.ts, GLASS) is untouched.
 */
export const TAKE3 = {
  take: '/assets-src/body-ice/original/t3_ice.png',
  /** Its pieces from the left: three upright clusters to stand behind a body. */
  pieces: 3,
} as const;
/** The two lays of the second take: as first laid (`held`), and the quieter one (`glass`). */
export type HeldLay = 'held' | 'glass';

/** A take's pieces, by their place from the left: the page's texture of each and its size on the take. */
type Piece = { name: string; texture: Texture; w: number; h: number };
const PIECES: Piece[] = [];
const HELD: Piece[] = [];
const CLUSTERS: Piece[] = [];
export const pieceName = (n: number, take = 1): string => (take === 1 ? `ice-take/${n}` : `ice-take${take}/${n}`);
export function pieceTexture(name: string): Texture | null {
  return PIECES.find((p) => p.name === name)?.texture ?? HELD.find((p) => p.name === name)?.texture ?? CLUSTERS.find((p) => p.name === name)?.texture ?? null;
}

/** Reads the take and parts it by its empty columns, each piece closed to its own rows. Says each piece's box on the take. */
export async function loadPaintedIce(take: 1 | 2 | 3 = 1): Promise<{ take: string; width: number; height: number; boxes: number[][] }> {
  const of = take === 1 ? PAINTED_ICE : take === 2 ? HELD_ICE : TAKE3, into = take === 1 ? PIECES : take === 2 ? HELD : CLUSTERS;
  const img = new Image();
  img.src = of.take;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, c.width, c.height).data;
  const painted = (x: number, y: number): boolean => data[(y * c.width + x) * 4 + 3]! >= PAINTED_ICE.paint;
  const runs: [number, number][] = [];
  let from = -1;
  for (let x = 0; x <= c.width; x++) {
    let any = false;
    if (x < c.width) for (let y = 0; y < c.height && !any; y++) any = painted(x, y);
    if (any && from < 0) from = x;
    if (!any && from >= 0) { runs.push([from, x]); from = -1; }
  }
  if (runs.length !== of.pieces) throw new Error(`the take holds ${runs.length} pieces by its empty columns, ${of.pieces} were asked`);
  const whole = Texture.from(img);
  into.length = 0;
  const boxes: number[][] = [];
  runs.forEach(([x0, x1], n) => {
    let y0 = c.height, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let x = x0; x < x1; x++) if (painted(x, y)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); break; }
    into.push({ name: pieceName(n, take), texture: new Texture({ source: whole.source, frame: new Rectangle(x0, y0, x1 - x0, y1 - y0) }), w: x1 - x0, h: y1 - y0 });
    boxes.push([x0, y0, x1 - x0, y1 - y0]);
  });
  return { take: of.take, width: c.width, height: c.height, boxes };
}

/** The third take's piece of that place from the left, as read (loadPaintedIce(3)): its name for the page's sink and its size on the take, in px. */
export function takeCluster(n: number): { name: string; w: number; h: number } {
  if (CLUSTERS.length !== TAKE3.pieces) throw new Error('the third take of the painted ice is not read yet (loadPaintedIce(3))');
  const p = CLUSTERS[n];
  if (p === undefined) throw new Error(`the third take holds ${TAKE3.pieces} clusters, the ${n + 1}th was asked`);
  return { name: p.name, w: p.w, h: p.h };
}

/**
 * One of the two pictures of a body's painted ice, round the body's box (its middle, its width and height in
 * L): `behind` the cluster, `before` the row of shards. Lays one picture, its foot's middle as its anchor.
 */
export function layPainted(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number, half: 'behind' | 'before'): void {
  if (!(w > 0) || !(h > 0) || !(alpha > 0)) return;
  if (PIECES.length !== PAINTED_ICE.pieces) throw new Error('the take of the painted ice is not read yet (loadPaintedIce)');
  const bw = w * (1 + 2 * ICE.pad), bh = h * (1 + 2 * ICE.pad), foot = cy + bh / 2;
  const of = half === 'behind' ? PAINTED_ICE.behind : PAINTED_ICE.before;
  const p = PIECES[of[id % of.length]!]!;
  // mirrored on every second turn through the pieces: five bodies side by side wear five different pictures behind them
  const mirror = Math.floor(id / of.length) % 2 === 1 ? -1 : 1;
  if (half === 'behind') {
    const tall = bh * PAINTED_ICE.tall;
    sink.picture(p.name, cx, foot - bh * PAINTED_ICE.footBehind, mirror * tall * (p.w / p.h), tall, 0, 0xffffff, alpha, 1 / 2, 1);
  } else {
    const wide = bw * PAINTED_ICE.wide;
    sink.picture(p.name, cx, foot + bh * PAINTED_ICE.footBefore, mirror * wide, wide * (p.h / p.w), 0, 0xffffff, alpha, 1 / 2, 1);
  }
}

/**
 * One layer of a body's ice of the second take, round the body's box: `behind` the cluster (laid before the
 * body's own pictures), `panes` the thin see-through pieces before its sides (laid after the body and its
 * veil), `before` the row of shards before its feet (laid last). `back`: the side the body's back is on
 * (1 right, -1 left: the first pane stands there, away from the face). Says how many pictures it laid.
 */
export function layHeld(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number, layer: 'behind' | 'panes' | 'before', back: 1 | -1 = -1, lay: HeldLay = 'held'): number {
  if (!(w > 0) || !(h > 0) || !(alpha > 0)) return 0;
  if (HELD.length !== HELD_ICE.pieces) throw new Error('the second take of the painted ice is not read yet (loadPaintedIce(2))');
  const bw = w * (1 + 2 * ICE.pad), bh = h * (1 + 2 * ICE.pad), foot = cy + bh / 2;
  const see = lay === 'glass' ? HELD_ICE.glass : { seeBehind: HELD_ICE.seeBehind, seePane: HELD_ICE.seePane, seeBefore: HELD_ICE.seeBefore, wide: PAINTED_ICE.wide };
  const turn = (of: readonly number[]): { p: Piece; mirror: 1 | -1 } => ({ p: HELD[of[id % of.length]!]!, mirror: Math.floor(id / of.length) % 2 === 1 ? -1 : 1 });
  if (layer === 'behind') {
    const { p, mirror } = turn(HELD_ICE.behind);
    const tall = bh * PAINTED_ICE.tall;
    sink.picture(p.name, cx, foot - bh * PAINTED_ICE.footBehind, mirror * tall * (p.w / p.h), tall, 0, 0xffffff, alpha * see.seeBehind, 1 / 2, 1);
    return 1;
  }
  if (layer === 'before') {
    const { p, mirror } = turn(HELD_ICE.before);
    const wide = bw * see.wide;
    sink.picture(p.name, cx, foot + bh * PAINTED_ICE.footBefore, mirror * wide, wide * (p.h / p.w), 0, 0xffffff, alpha * see.seeBefore, 1 / 2, 1);
    return 1;
  }
  // the panes lean away from the body's middle (the take's lean to the right): the back one on every body, the front one on every second
  let laid = 0;
  const sides: (1 | -1)[] = id % 2 === 1 ? [back, -back as 1 | -1] : [back];
  sides.forEach((side, n) => {
    const p = HELD[HELD_ICE.panes[(id + n) % HELD_ICE.panes.length]!]!;
    const tall = bh * HELD_ICE.paneTall[n]!;
    sink.picture(p.name, cx + side * bw * HELD_ICE.paneAt[n]!, foot, side * tall * (p.w / p.h), tall, 0, 0xffffff, alpha * see.seePane, 1 / 2, 1);
    laid++;
  });
  return laid;
}
