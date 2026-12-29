import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

const coping = 'walls-la8/run_top';

/** Lift the rim of the active stone, leaving the damage wash visible through its centre. */
export function marbleStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent'
    || (it.card !== 'R4' && it.card !== 'R5') || card.kind !== 'lane' || !card.square) return;

  const slab = it.card === 'R4';
  const { len, reach, turn } = laneFrame(card);
  const margin = w.dark + w.pale + w.surround;
  const x = len / 2 + reach - margin, y = card.r - margin;
  const face = slab ? 0.115 : 0.055;
  const depth = face + 2 * w.surround;
  if (!(Math.min(x, y) > 2 * depth)) return;
  const cx = (card.x + card.x2) / 2, cy = (card.y + card.y2) / 2;
  const c = Math.cos(turn), s = Math.sin(turn);
  function box(u: number, v: number, width: number, height: number, colour: number): void {
    sink.add('box', cx + c * u - s * v, cy + s * u + c * v, width, height, turn, colour, 1);
  }

  // A clipped face must go through the same cutter as its backing.
  const art = sink.part && !cutting(sink, cx, cy, Math.hypot(x, y)) && frameInfo(coping);
  function inlay(u: number, v: number, length: number, rotation: number, sign: number): boolean {
    if (!sink.part || !art || art.w !== 2016 || art.h !== 116) return false;
    // Two capstones (64,44)..(316,70); the thin Edict takes eight
    // repeats of just the gilt lip, never the balusters or the water.
    const run = slab ? 252 : 1008, strip = slab ? 26 : 12;
    const px = cx + c * u - s * v, py = cy + s * u + c * v;
    const tint = slab ? (sign < 0 ? 0xffffff : 0xb6c9e5) : 0xffcc72;
    sink.part(coping, px, py, art.w * length / run, sign * art.h * face / strip,
      rotation, tint, 1, (64 + run / 2) / art.w, (70 - strip / 2) / art.h, false,
      px - length / 2, py - face / 2, px + length / 2, py + face / 2);
    return true;
  }

  // Highdawn's ivory and gold inlay. Only the slab has returns across its ends;
  // the Edict runs parallel to its line and stops short of both vertices.
  for (const sign of [-1, 1]) {
    const v = sign * (y - depth / 2);
    box(0, v, 2 * x, depth, n.edge);
    const length = 2 * (x - w.surround);
    if (!inlay(0, v, length, turn, sign)) {
      box(0, v, length, face, slab ? (sign < 0 ? 0xd4dfeb : 0x8294ad) : 0xe2a343);
      box(0, v - face / 4, length, face / 2, 0xfff4bb);
    }
    if (slab) {
      const u = sign * (x - depth / 2);
      box(u, 0, depth, 2 * (y - depth), n.edge);
      if (!inlay(u, 0, 2 * (y - depth), turn - Math.PI / 2, sign)) {
        box(u, 0, face, 2 * (y - depth), sign < 0 ? 0xb3c5da : 0x8294ad);
        box(u - face / 4, 0, face / 2, 2 * (y - depth), 0xffdb73);
      }
    }
  }
}
