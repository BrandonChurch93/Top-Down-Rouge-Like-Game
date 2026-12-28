import type { WorldItem, WorldSink } from '../../contracts/world';
import { paintNumbers } from '../marks/numbers';
import type { QuarrelFacts } from './shots';
import type { solarOrb } from './solar-orb';

/** Each fresh lock releases one of the Warlock's crimson palm orbs. Key by
 * card even after the caster leaves; the veteran's Cinder Burst is not a shot. */
export function triOrb(item: WorldItem, sink: WorldSink, facts: QuarrelFacts | null, flight: Parameters<typeof solarOrb>[3]): boolean {
  if (item.kind !== 'shot' || item.form !== 'live' || item.card !== 'Tri-Orb Barrage, Brimstone Warlock' || !(item.size > 0)) return false;
  const f = facts ?? { way: item.angle, travelled: 0 };
  const r = item.size, c = Math.cos(f.way), s = Math.sin(f.way);
  const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
  const { dark, bright } = flight.lineWidths(sink, n.highlight);
  const at = flight.drawnAt(item.x, item.y, f);
  const back = flight.heldBack(item, at, c, s, r);
  const x = at.x - back * c, y = at.y - back * s;
  flight.layShadow(item, sink);
  flight.layTail(item, sink, { ...f, travelled: Math.max(0, f.travelled - back) }, { x, y }, 2*r, 2*r, n.palette.core);

  // Offset crescents wind around a fixed pearl, never pulsing or spinning.
  const disc = (radius: number, colour: number, u = 0, v = 0): void =>
    sink.add('disc', x + r*(u*c - v*s), y + r*(u*s + v*c), radius, radius, 0, colour, 1);
  disc(r + bright + dark, n.palette.rim);
  disc(r + bright, n.palette.bright);
  disc(r, 0x210e20);
  disc(.81*r, 0x951037);
  disc(.66*r, 0x490d2e, -.09, .08);
  disc(.54*r, 0xde1647, -.04, -.03);
  disc(.38*r, 0x83052f, .05, -.12);
  disc(.31*r, 0xff5681, .08, .02);
  disc(.17*r, 0xfff2df, .12, -.04);
  return true;
}
