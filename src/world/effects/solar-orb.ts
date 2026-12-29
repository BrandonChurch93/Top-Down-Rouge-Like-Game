import type { WorldItem, WorldSink } from '../../contracts/world';
import { views } from '../../data/index';
import type { PictureSink } from '../../scenes/level/table';
import type { Hazard } from '../../sim/contract/types';
import { paintNumbers } from '../marks/numbers';
import { frameInfo } from '../sheets/pack';
import { FLAG } from '../sheets/words';
import type { QuarrelFacts } from './shots';

const CARD = 'Sunburst Split-Orb, Sun-Priestess';
const lens = 'field-la4/enemy_la4_sun_priestess_tell';
const sizes = views.eliteAttacks.cards[CARD].numbers;
const radius = sizes.shot_L! / 2;
const bronze = 0x995327, amber = 0xf5ae35, light = 0xffedaa, ink = 0x361e1c;

// Only the first actual ray owns the held sun. No ray group after a blocked or
// cancelled flight means no held sun either. The veteran's extra pair shares it.
export function solarPause(h: Hazard) {
  if (h.card !== CARD || h.phase !== 'tell' || h.group !== h.id || h.shape.kind !== 'capsule') return null;
  const { x0, y0, x1, y1, r } = h.shape;
  if (r !== sizes.splitShot_L! / 2) return null;
  return { x: x0, y: y0, size: radius, angle: Math.atan2(y1 - y0, x1 - x0), cross: h.class === 'Hit' };
}

// Borrow the shot painter's actual placement, shadow, tail and pixel rules.
interface Flight {
  drawnAt(x: number, y: number, f: QuarrelFacts): { x: number; y: number; height: number };
  layShadow(item: WorldItem, sink: WorldSink): void;
  layTail(item: WorldItem, sink: WorldSink, f: QuarrelFacts, at: { x: number; y: number }, len: number, wide: number, colour: number): void;
  lineWidths(sink: WorldSink, highlight: boolean): { dark: number; bright: number };
  heldBack(item: WorldItem, at: { x: number; y: number; height: number }, cos: number, sin: number, lead: number): number;
}

export function solarOrb(it: WorldItem, sink: WorldSink, facts: QuarrelFacts | null, flight: Flight): boolean {
  if (it.kind !== 'shot' || it.card !== CARD || !(it.size > 0)) return false;
  const held = it.form === 'tell';
  const f = !held && facts ? facts : { way: it.angle, travelled: 0 };
  const r = it.size;
  // The veteran cross hits rather than grazes. Use the disk, not damage or
  // distance (a ridge can shorten the line), to distinguish it from the sun.
  const shard = r < radius;
  const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
  const { dark, bright } = flight.lineWidths(sink, n.highlight);
  const c = Math.cos(f.way), s = Math.sin(f.way);
  const at = flight.drawnAt(it.x, it.y, f);
  const tip = shard ? Math.SQRT2 * r : r;
  const back = flight.heldBack(it, at, c, s, tip);
  const x = at.x - back * c, y = at.y - back * s;
  flight.layShadow(it, sink);
  if (!held) flight.layTail(it, sink, { ...f, travelled: Math.max(0, f.travelled - back) }, { x, y }, 2 * tip, 2 * r, n.palette.core);

  // The diamond's inscribed circle is the collision disk. The bright line
  // follows its four faces, not an invisible circle around its corners.
  const shell = (a: number, colour: number): void => {
    if (shard) sink.add('box', x, y, a * 2, a * 2, f.way + Math.PI / 4, colour, 1);
    else sink.add('disc', x, y, a, a, 0, colour, 1);
  };
  shell(r + bright + dark, n.palette.rim);
  shell(r + bright, n.palette.bright);
  shell(r, ink);
  shell(r * 0.84, bronze);
  // The gem floats just above the glove. Split off its inner facets
  // inside the amber bevel, keeping the square parallel to the hit faces.
  const out: WorldSink & Pick<PictureSink, 'part'> = sink;
  const art = out.part && frameInfo(lens);
  const gem = (): boolean => {
    if (!out.part || !art || art.w !== 252 || art.h !== 320) return false;
    const scale = shard ? 1.18 * r / 16 : 1.08 * r / 25;
    const hw = (shard ? 8 : 12.5) * scale, hh = (shard ? 8 : 12) * scale;
    out.part(lens, x, y, art.w * scale, art.h * scale, shard ? f.way + Math.PI / 4 : 0,
      0xffffff, 1, (shard ? 228 : 227.5) / art.w, 71 / art.h, false, x - hw, y - hh, x + hw, y + hh);
    return true;
  };
  if (shard) {
    shell(r * 0.67, amber);
    if (gem()) return true;
    sink.add('tri', x, y, 1.82 * r, 0.72 * r, f.way, light, 1);
    sink.add('tri', x - 0.45 * r * c, y - 0.45 * r * s, r, r, f.way + Math.PI, bronze, 1);
    return true;
  }

  // Eight hammered teeth round the lens. While stopped the meridian
  // opens across each locked pair, then the facets point down those lanes.
  const axis = held ? f.way : f.way + Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const a = axis + i * Math.PI / 4;
    sink.add('tri', x + Math.cos(a) * r * 0.64, y + Math.sin(a) * r * 0.64,
      0.54 * r, 0.45 * r, a, i % 2 ? amber : light, 1);
  }
  shell(r * 0.57, ink);
  if (!gem()) {
    shell(r * 0.46, n.palette.core);
    sink.add('disc', x - 0.1 * r, y - 0.1 * r, r * 0.24, r * 0.24, 0, light, 1);
  }
  const pairs = it.flags & FLAG.veteran ? 2 : 1;
  for (let i = 0; held && it.t >= 1 / 3 && i < pairs; i++) {
    const way = axis + i * Math.PI / 2;
    sink.add('box', x, y, r * 0.23, r * 1.76, way, ink, 1);
    sink.add('box', x, y, r * 0.1, r * 1.55, way, n.palette.bright, 1);
    if (it.t >= 2 / 3) for (const sign of [-1, 1]) {
      sink.add('tri', x + sign * Math.cos(way) * 0.53 * r, y + sign * Math.sin(way) * 0.53 * r,
        0.82 * r, 0.74 * r, way + (sign < 0 ? Math.PI : 0), light, 1);
    }
  }
  return true;
}
