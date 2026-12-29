import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting, cuttingCrop } from './hole';

const ink = 0x0b0c15;
const matriarch = 'field-la5/enemy_la5_crag_wyvern_matriarch_strike';
const sled = 'field-la5/enemy_la5_draugr_sled_robber_strike';
type TravelSink = WorldSink & Pick<PictureSink, 'part'>;

function ready(sink: TravelSink, key: string, x: number, y: number, depth: number, width: number) {
  if (!sink.part || depth < .16 * width) return false;
  const art = frameInfo(key);
  return art?.w === 320 && art.h === (key === sled ? 212 : 179) &&
    (key === matriarch || !cutting(sink, x, y, Math.hypot(depth, width) / 2));
}

function crop(sink: TravelSink, key: string, x: number, y: number, angle: number, w: number, h: number,
  left: number, top: number, right: number, bottom: number): void {
  const height = key === sled ? 212 : 179;
  sink.part?.(key, x, y, 320*w/(right-left), height*h/(bottom-top), angle, 0xffffff, 1,
    (left+right)/640, (top+bottom)/(2*height), false, x-w/2, y-h/2, x+w/2, y+h/2);
}

// S1/S4: the bronze wing tips skim first; the hind claws only open on braking.
export function swoopLA5(sink: TravelSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const d = Math.min(depth, .32 * width);
  const flare = Math.min(1, Math.max(0, (t - .78) / .22));
  const front = depth / 2 - d * (.51 + .04 * Math.sin(2 * Math.PI * t));
  const painted = ready(sink, matriarch, x, y, depth, width);
  for (const side of [-1, 1]) {
    const edge = side * width * (.398 + .022 * flare);
    const bx = x + c * front - s * edge, by = y + s * front + c * edge;
    const back = angle + Math.PI;
    // The sweep can touch the wall before the wing tips or braking claws.
    const span = (side < 0 ? .76 : .58)*d, turn = side < 0 ? angle : back;
    if (painted && !cuttingCrop(sink, bx, by, span/2, .075*width, turn)) {
      if (side < 0) crop(sink, matriarch, bx, by, turn, span, .15*width, 0, 18, 64, 58);
      else crop(sink, matriarch, bx, by, turn, span, .15*width, 261, 50, 310, 94);
    } else {
      sink.add('tri', bx, by, .86 * d, .15 * width, back, ink, 1);
      sink.add('tri', bx + .07 * d * c, by + .07 * d * s, .61 * d, .103 * width, back, 0x414762, 1);
      sink.add('tri', bx + .16 * d * c, by + .16 * d * s, .36 * d, .066 * width, back, 0xc16a2e, 1);
    }
    if (flare === 0) continue;
    if (painted) {
      // One hind foot spans the two toe positions as the wings brake.
      const across = side * width * (.2725 + .0065 * flare);
      const reach = depth / 2 - d * (.52 - .18 * flare);
      const px = x + c*reach - s*across, py = y + s*reach + c*across;
      if (!cuttingCrop(sink, px, py, .06*width, .23*d, angle - Math.PI/2)) {
        crop(sink, matriarch, px, py, angle - Math.PI/2, .12*width, .46*d, 115, 137, 145, 165);
        continue;
      }
    }
    for (const toe of [0, 1]) {
      const across = side * width * (.245 + toe * (.055 + .013 * flare));
      const reach = depth / 2 - d * (.48 - .18 * flare + .08 * toe);
      const tx = x + c * reach - s * across, ty = y + s * reach + c * across;
      sink.add('tri', tx, ty, .54 * d, .059 * width, angle, ink, 1);
      sink.add('tri', tx, ty, .32 * d, .028 * width, angle, 0xabbcd2, 1);
    }
  }
}

// R3: the paired iron shoes still lead the sled after the traces are cut.
export function goreLA5(sink: TravelSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const d = Math.min(depth, .29 * width);
  const rock = .035 * Math.sin(4 * Math.PI * t);
  const painted = ready(sink, sled, x, y, depth, width);
  for (const side of [-1, 1]) {
    const edge = side * .394 * width;
    const front = depth / 2 - (.62 + side * rock) * d;
    const bx = x + c * front - s * edge, by = y + s * front + c * edge;
    if (painted) {
      // The upturned runner below the deck, clear of the traces and wolves.
      crop(sink, sled, bx + .12*d*c, by + .12*d*s, angle, .88*d, .15*width, 71, 133, 123, 161);
      continue;
    }
    sink.add('box', bx, by, .63 * d, .12 * width, angle, ink, 1);
    sink.add('box', bx, by, .54 * d, .073 * width, angle, 0x805640, 1);
    const px = bx + .29 * d * c, py = by + .29 * d * s;
    sink.add('tri', px, py, .56 * d, .19 * width, angle, ink, 1);
    sink.add('tri', px - .032 * d * c, py - .032 * d * s, .39 * d, .125 * width, angle, 0x697990, 1);
    sink.add('box', px - .18 * d * c, py - .18 * d * s, .084 * d, .112 * width, angle, 0xc6d7e0, 1);
  }
}
