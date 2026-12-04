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

/** The take's pieces, by their place from the left: the page's texture of each and its size on the take. */
const PIECES: { name: string; texture: Texture; w: number; h: number }[] = [];
export const pieceName = (n: number): string => `ice-take/${n}`;
export function pieceTexture(name: string): Texture | null {
  return PIECES.find((p) => p.name === name)?.texture ?? null;
}

/** Reads the take and parts it by its empty columns, each piece closed to its own rows. Says each piece's box on the take. */
export async function loadPaintedIce(): Promise<{ take: string; width: number; height: number; boxes: number[][] }> {
  const img = new Image();
  img.src = PAINTED_ICE.take;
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
  if (runs.length !== PAINTED_ICE.pieces) throw new Error(`the take holds ${runs.length} pieces by its empty columns, ${PAINTED_ICE.pieces} were asked`);
  const whole = Texture.from(img);
  PIECES.length = 0;
  const boxes: number[][] = [];
  runs.forEach(([x0, x1], n) => {
    let y0 = c.height, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let x = x0; x < x1; x++) if (painted(x, y)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); break; }
    PIECES.push({ name: pieceName(n), texture: new Texture({ source: whole.source, frame: new Rectangle(x0, y0, x1 - x0, y1 - y0) }), w: x1 - x0, h: y1 - y0 });
    boxes.push([x0, y0, x1 - x0, y1 - y0]);
  });
  return { take: PAINTED_ICE.take, width: c.width, height: c.height, boxes };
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
