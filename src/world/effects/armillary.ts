import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { paintNumbers } from '../marks/numbers';
import { frameInfo } from '../sheets/pack';
import type { QuarrelFacts } from './shots';
import type { solarOrb } from './solar-orb';

// The pearl at the centre of the raised hoop, clear of its crossing wires.
const hoop = 'field-la7/enemy_la7_armillary_countess_tell';
const pearl = [[199,36,207,39], [195,39,211,51], [198,51,208,54]] as const;

// Each silver thread belongs to one live ray; never join the pair across the arch.
export function armillaryFlight(item: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>, facts: QuarrelFacts | null,
  flight: Parameters<typeof solarOrb>[3]): boolean {
  if (item.kind !== 'shot' || item.form !== 'live' || !(item.size > 0) ||
      item.card !== 'Armillary Ring-Volley, Armillary Countess') return false;
  const f = facts ?? { way: item.angle, travelled: 0 };
  const r = item.size, c = Math.cos(f.way), s = Math.sin(f.way);
  const { palette, highlight } = paintNumbers(sink.highlightAttacks, sink.markPalette);
  const { dark, bright } = flight.lineWidths(sink, highlight);
  const at = flight.drawnAt(item.x, item.y, f);
  const back = flight.heldBack(item, at, c, s, r);
  const x = at.x - back * c, y = at.y - back * s;
  flight.layShadow(item, sink);
  flight.layTail(item, sink, { ...f, travelled: Math.max(0, f.travelled - back) },
    { x, y }, 2 * r, .82 * r, 0xd6d8e6);
  sink.add('disc', x, y, r + bright + dark, r + bright + dark, 0, palette.rim, 1);
  sink.add('disc', x, y, r + bright, r + bright, 0, palette.bright, 1);
  sink.add('disc', x, y, r, r, 0, 0x231726, 1);
  sink.add('disc', x, y, .83 * r, .83 * r, 0, palette.core, 1);
  const art = sink.part && frameInfo(hoop);
  if (sink.part && art?.w === 243 && art.h === 320) {
    // Turn all three slices about one centre inside the coloured core.
    const px = .06*r, cx = x + .10*r*c, cy = y + .10*r*s;
    for (const [left, top, right, bottom] of pearl) {
      sink.part(hoop, cx, cy, art.w*px, art.h*px, f.way, 0xffffff, 1,
        203/art.w, 45/art.h, false, cx+(left-203)*px, cy+(top-45)*px,
        cx+(right-203)*px, cy+(bottom-45)*px);
    }
    return true;
  }
  sink.add('diamond', x + .16 * r * c, y + .16 * r * s, 1.04 * r, .46 * r, f.way, 0xfff2cb, 1);
  return true;
}
