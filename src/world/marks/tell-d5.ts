import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

const stones = 'field-la4/enemy_la4_pharaoh_of_dust_phase2_tell';

/** Crossed Horizons. The sim clips each chord in increasing aim order;
 * both stone arrows point toward the second end, even on a reversed axis. */
export function horizonsTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  const beat = it.strikeBeat;
  if (card.kind !== 'lane' || (beat !== 1 && beat !== 2)) return false;
  const { len, turn, reach } = laneFrame(card);
  const inset = w.dark + w.pale;
  const start = inset - (card.square ? reach : 0);
  const run = len - 2 * start;
  const half = card.r - inset;
  const edge = w.surround;
  const head = Math.min(0.48, half * 1.5, run / 4);
  const shaft = head * 0.56;
  if (!(shaft > 2 * edge + w.pale) || !Number.isFinite(run + turn)) return false;

  // Fit whole signs between the rims. Each has its own travel space so a
  // clipped or wrapping dash never makes beat two look like beat one.
  const count = Math.min(10, Math.max(1, Math.floor(run / (5.5 * head))));
  const cell = run / count;
  const tail = cell * 0.49;
  const gap = beat === 2 ? Math.max(2 * edge, tail * 0.18) : 0;
  const dash = (tail - gap) / beat;
  if (dash <= 2 * edge) return false;
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const travel = (it.flags & REDUCE_MOTION_BIT) !== 0 ? 0.5 : t;
  // The two raised stones in the packed tell, short of the hands. Turn
  // their crowns toward the arrowhead; keep at least half each dash lit.
  const out: WorldSink & Pick<PictureSink, 'part'> = sink;
  const art = out.part && frameInfo(stones);
  const u = beat === 1 ? 46 : 242, v = beat === 1 ? 49 : 52;
  const length = dash - 2 * edge, width = shaft - 2 * edge;
  const lock = Math.min(length / 2, width * 2);
  const place = (shape: 'box' | 'tri', at: number, length: number, width: number, colour: number, alpha: number) => {
    sink.add(shape, card.x + ux * at, card.y + uy * at, length, width, turn, colour, alpha);
  };
  for (let k = 0; k < count; k++) {
    const base = start + k * cell + travel * (cell - tail - head);
    const strength = Math.max(0, Math.min(1, t * count - k));
    for (let j = 0; j < beat; j++) {
      const at = base + j * (dash + gap) + dash / 2;
      place('box', at, dash, shaft, n.edge, 1);
      place('box', at, length, width, n.palette.core, n.stripeStrength);
      const front = at + (length - lock) / 2;
      const x = card.x + ux * front, y = card.y + uy * front;
      const light = 0.52 + 0.48 * strength;
      if (out.part && art?.w === 285 && art.h === 320 && lock >= width &&
          !cutting(sink, x, y, Math.hypot(lock, width) / 2)) {
        place('box', at - lock / 2, length - lock, width, n.palette.bright, light);
        out.part(stones, x, y, width * art.w / 50, lock * art.h / 76, turn + Math.PI / 2,
          0xffffff, 1, u / art.w, v / art.h, false, x - width / 2, y - lock / 2, x + width / 2, y + lock / 2);
      } else {
        place('box', at, length, width, n.palette.bright, light);
      }
    }
    const tip = base + tail + head / 2;
    place('tri', tip, head, head * 1.2, n.edge, 1);
    place('tri', tip - edge / 2, head - 3 * edge, (head - 3 * edge) * 1.2, n.palette.bright, 1);
  }
  return true;
}
