import type { WorldItem, WorldShape, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo, lay } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

// The Baron's weathered copper, blue-green wash and peat. Keep the core's
// danger colours and the unbroken outer rim entirely in the mark painter.
const copper = 0x935838, bevel = 0xd69c64, water = 0x477778, foam = 0xacc9bc;
const peat = 0x70523c, silt = 0xa78657;
const anchor = 'field-la3/enemy_la3_the_drowned_baron_strike';
const wake = 'finale-la3/enemy_la3_the_drowned_baron_k6';
const clod = 'field-la3/queen_peat';

export function moorStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' || it.edges || it.line
    || card.kind !== 'round' || card.hole !== 0 || (it.card !== 'B1' && it.card !== 'B3')) return;
  const r = card.r - w.dark - w.surround;
  if (!(r > 0) || !Number.isFinite(card.x + card.y + r)) return;
  const edge = Math.min(w.surround / r, 0.04);
  const rider = sink.riderBox?.();
  function clear(x: number, y: number, pad: number): boolean {
    return (!rider || x + pad < rider.x0 || x - pad > rider.x1 || y + pad < rider.y0 || y - pad > rider.y1)
      && !cutting(sink, x, y, pad);
  }
  function part(shape: WorldShape, x: number, y: number, a: number, b: number, angle: number, colour: number) {
    sink.add(shape, card.x + x * r, card.y + y * r, a * r, b * r, angle, colour, 1);
  }
  function drop(x: number, y: number, a: number, b: number, angle: number, colour: number) {
    part('disc', x, y, a + edge, b + edge, angle, n.edge);
    part('disc', x, y, a, b, angle, colour);
  }
  function spray(x: number, y: number, length: number, breadth: number, angle: number) {
    const art = sink.part && frameInfo(wake);
    const px = card.x + x*r, py = card.y + y*r;
    const scale = 2*length*r / 95;
    const hw = 47.5*scale, hh = 12.5*scale;
    if (!sink.part || !art || art.w !== 320 || art.h !== 223 || !clear(px, py, Math.hypot(hw, hh))) {
      return drop(x, y, length, breadth, angle, water);
    }
    // The broken waterline only, with a dark bed against the danger wash.
    part('disc', x, y, length + edge, breadth + edge, angle, n.edge);
    sink.part(wake, px, py, art.w*scale, art.h*scale, angle, 0xffffff, 1,
      197.5/art.w, 171.5/art.h, false, px-hw, py-hh, px+hw, py+hh);
  }

  if (it.card === 'B1') {
    // stampCard is live for one tick: show both upturned flukes at once.
    for (const side of [-1, 1]) {
      const up = -Math.PI / 2 + side * 0.36;
      spray(side * .58, -.14, .23, .08, up);
      drop(side * 0.69, -0.43, 0.071, 0.04, up, foam);
      drop(side * 0.47, -0.39, 0.045, 0.064, 0, water);
      const bend = -side * 0.48;
      part('box', side * 0.32, 0.22, 0.44 + 2 * edge, 0.12 + 2 * edge, bend, n.edge);
      part('box', side * 0.32, 0.22, 0.44, 0.12, bend, copper);
      part('box', side * 0.31, 0.18, 0.38, 0.026, bend, bevel);
      // Mirror the clear right fluke (278,150)..(320,210) onto each arm.
      const art = sink.part && frameInfo(anchor);
      const px = card.x + side * .47*r, py = card.y;
      const scale = .42*r / 60;
      const hw = 21*scale, hh = 30*scale;
      if (sink.part && art && art.w === 320 && art.h === 223 && clear(px, py, Math.hypot(hw, hh))) {
        sink.part(anchor, px, py, side*art.w*scale, art.h*scale, 0, 0xffffff, 1,
          299/art.w, 180/art.h, false, px-hw, py-hh, px+hw, py+hh);
        continue;
      }
      const hook = -Math.PI / 2 - side * 0.26;
      part('tri', side * 0.47, 0, 0.42, 0.29, hook, n.edge);
      part('tri', side * 0.47, 0, 0.32, 0.20, hook, copper);
      part('tri', side * 0.44, 0, 0.23, 0.052, hook, bevel);
    }
    return;
  }

  if (it.strikeBeat !== 1 && it.strikeBeat !== 2) return;
  // The scene gives each jet its own contact and cutoff.
  let lift = 1;
  if (!(it.flags & REDUCE_MOTION_BIT) && it.liveAt !== undefined && it.endAt !== undefined && sink.now !== undefined) {
    const t = Math.max(0, Math.min(1, (sink.now - it.liveAt) / Math.max(1, it.endAt - it.liveAt)));
    lift = 0.46 + 0.54 * Math.sin(Math.PI * t);
  }
  // At close range the Baron's anchor spans the centre of the first
  // landing. Keep the jets on its flanks, inside the live rim.
  const near = it.strikeBeat === 1;
  const base = near ? 0.39 : 0.12;
  for (const side of [-1, 1]) {
    const x = side * (near ? 0.56 : 0.35), height = (side === 1 ? 0.64 : 0.48) * lift;
    const top = base - height;
    const tilt = -Math.PI / 2 - side * 0.13;
    spray(x, base, .21, .074, 0);
    part('tri', x, top + height / 2, height + 0.16, 0.31, tilt, n.edge);
    part('tri', x, top + height / 2, height + 0.08, 0.23, tilt, peat);
    const art = frameInfo(clod);
    const px = card.x + (x - side * .04)*r, py = card.y + top*r;
    if (art && clear(px, py, .12*r)) {
      lay(sink, clod, px, py, .24*r / Math.hypot(art.wL, art.hL), false, tilt);
    } else {
      drop(x - side * 0.04, top, 0.105, 0.082, tilt, peat);
      part('disc', x - side * 0.07, top - 0.025, 0.035, 0.05, tilt, silt);
    }
    drop(x + side * (0.08 + 0.1 * lift), top - 0.07, 0.076, 0.044, tilt + side * 0.63, silt);
  }
}
