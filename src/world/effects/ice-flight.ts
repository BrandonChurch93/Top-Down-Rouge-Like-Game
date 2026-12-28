import type { WorldItem, WorldSink } from '../../contracts/world';
import { paintNumbers } from '../marks/numbers';
import type { QuarrelFacts } from './shots';
import type { solarOrb } from './solar-orb';

// The card survives its caster. Use the same flight geometry even on a clipped ray.
export function iceFlight(item: WorldItem, sink: WorldSink, facts: QuarrelFacts | null, flight: Parameters<typeof solarOrb>[3]): boolean {
  if (item.kind !== 'shot' || item.form !== 'live' || !(item.size > 0)) return false;
  const hail = item.card === 'Crystal Hail Fan, Blizzard Caller';
  if (!hail && item.card !== 'Glacial Cleave, Frost Giant Jarl') return false;
  const f = facts ?? { way: item.angle, travelled: 0 };
  const r = item.size, c = Math.cos(f.way), s = Math.sin(f.way);
  const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
  const { dark, bright } = flight.lineWidths(sink, n.highlight);
  const at = flight.drawnAt(item.x, item.y, f);
  const tip = hail ? Math.SQRT2 * r : r;
  const back = flight.heldBack(item, at, c, s, tip);
  const x = at.x - back * c, y = at.y - back * s;
  flight.layShadow(item, sink);
  flight.layTail(item, sink, { ...f, travelled: Math.max(0, f.travelled - back) }, { x, y }, 2 * tip, 2 * r, n.palette.core);

  const ink = 0x080e1a;
  const shell = (a: number, colour: number): void => {
    if (hail) sink.add('box', x, y, 2 * a, 2 * a, f.way + Math.PI / 4, colour, 1);
    else sink.add('disc', x, y, a, a, 0, colour, 1);
  };
  shell(r + bright + dark, n.palette.rim);
  shell(r + bright, n.palette.bright);
  shell(r, ink);
  if (hail) {
    // The Caller's sharp crystal: a glassy spine over two deep blue facets.
    shell(.79 * r, 0x355b9c);
    sink.add('tri', x + .41 * r * c, y + .41 * r * s, 1.26 * r, 1.56 * r, f.way, 0x76d4f6, 1);
    sink.add('tri', x, y, 1.86 * r, .36 * r, f.way, 0xf0fdff, 1);
  } else {
    // Two dark bites in the axe ice echo the notches on the Jarl's rays.
    shell(.79 * r, 0x9ad6e4);
    sink.add('disc', x + .21 * r * c, y + .21 * r * s, .48 * r, .54 * r, f.way, 0xe9fbff, 1);
    for (const sign of [-1, 1]) {
      sink.add('tri', x - .5 * r * c - sign * .35 * r * s, y - .5 * r * s + sign * .35 * r * c,
        .6 * r, .44 * r, f.way, ink, 1);
    }
  }
  return true;
}
