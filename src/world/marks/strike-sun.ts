import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { boxHole, cutSink, cutting, lessOf, sidesOf } from './hole';
import { STRIP, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

const cap = 'field-la4/enemy_la4_pharaoh_of_dust_phase2_strike';

// EN24 pillar fittings and LA4 sunlit sandstone. The scene switches each
// complete chord on and off; neither the shared launch tick nor t identifies
// which pair is lit during the Pharaoh's turn.
export function sunStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' ||
      it.edges || it.line || it.mark !== 'boltLine' || card.kind !== 'lane' || !card.square ||
      (it.card !== 'D1' && it.card !== 'D5' && it.card !== 'D7')) return;
  const { len, turn, reach } = laneFrame(card);
  const inset = w.surround + Math.max(0, w.dark + w.pale - n.outsetL);
  const half = len / 2 + reach - inset;
  const room = card.r - inset;
  const ray = Math.min(.24, room * .56);
  if (!(half > 2 * inset && ray > 2 * w.surround) || !Number.isFinite(half + turn + room)) return;

  const rider = sink.riderBox?.();
  const hole = rider && boxHole(rider.x0, rider.y0, rider.x1, rider.y1);
  const into: WorldSink & Pick<PictureSink, 'part'> = hole ? cutSink(sink, lessOf(sidesOf(hole)), w.pale * STRIP.rimOff) : sink;
  const ux = Math.cos(turn), uy = Math.sin(turn);
  const x = (card.x + card.x2) / 2, y = (card.y + card.y2) / 2;
  function bar(at: number, length: number, width: number, colour: number, tilt = 0): void {
    into.add('box', x + at * ux, y + at * uy, length, width, turn + tilt, colour, 1);
  }

  // A continuous sun filament through the stone, not a travelling shot.
  // Leave the original danger colour visible down both sides.
  const gold = 0xe8af4d, stone = 0xa56e42, light = 0xffe5a0;
  bar(0, 2 * half, ray + 2 * w.surround, n.edge);
  bar(0, 2 * (half - w.surround), ray, gold);

  // Twin Pillar Sight has one carved source on each short lane. The two
  // arena-wide cuts repeat the inlay so it reads away from the endpoints.
  const radius = Math.min(room * .82, half * .55, .39);
  const count = it.card === 'D1' ? 1 : Math.max(1, Math.min(12, Math.floor(2 * half / 3)));
  const tile = radius * Math.SQRT2;
  const art = into.part && frameInfo(cap);
  for (let k = 0; k < count; k++) {
    const at = it.card === 'D1' ? radius - half : half * ((2 * k + 1) / count - 1);
    const cx = x + at * ux, cy = y + at * uy;
    if (into.part && art && art.w === 285 && art.h === 320 && !cutting(into, cx, cy, radius)) {
      // Just the outer fitting (216,57)..(284,91), not the moving
      // wrist. Its half-diagonal stays inside the original cap radius.
      const scale = radius / 40;
      into.part(cap, cx, cy, art.w * scale, art.h * scale, turn, 0xffffff, 1,
        250 / art.w, 74 / art.h, false, cx - 34*scale, cy - 17*scale, cx + 34*scale, cy + 17*scale);
    } else {
      bar(at, tile, tile, n.edge, Math.PI / 4);
      bar(at, tile * .78, tile * .78, stone, Math.PI / 4);
      bar(at, tile * .52, tile * .52, gold, Math.PI / 4);
    }
    // Keep the second beat's paired cap bands on the stone itself.
    if (it.strikeBeat === 2) {
      for (const side of [-1, 1]) bar(at + side * radius * .32, radius * .12, radius * .88, n.edge);
    }
  }
  bar(0, 2 * (half - inset), ray * .38, light);
}
