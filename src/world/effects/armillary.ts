import type { WorldItem, WorldSink } from '../../contracts/world';
import { paintNumbers } from '../marks/numbers';
import type { QuarrelFacts } from './shots';
import type { solarOrb } from './solar-orb';

// Each silver thread belongs to one live ray; never join the pair across the arch.
export function armillaryFlight(item: WorldItem, sink: WorldSink, facts: QuarrelFacts | null,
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
  sink.add('diamond', x + .16 * r * c, y + .16 * r * s, 1.04 * r, .46 * r, f.way, 0xfff2cb, 1);
  return true;
}
