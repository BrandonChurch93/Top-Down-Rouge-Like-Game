import type { WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { NEUTRAL, REDUCE_MOTION_BIT, SOLID } from './numbers';

const RIDGES = 'Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger';

// The Scarab-Guard keeps its parent attack name on the ridge. Only
// the bracket is terrain, not the charge lane or fissure itself.
export function ridge(it: WorldItem): boolean {
  return it.card === RIDGES || (it.mark === 'bracket' &&
    (it.card === 'Obsidian Lance-Charge, Obsidian Scarab-Guard' ||
     it.card === 'Horn-Toss Fissure, Obsidian Scarab-Guard'));
}

// The wind and grit on the standing barrier have transparent gaps. Replace
// the broken preview underneath with packed sand only while the ridge blocks.
export function packedRidge(it: WorldItem, sink: WorldSink): boolean {
  if (it.look !== 'solid' || !ridge(it) || it.shape !== 'capsule' || it.form !== 'live' ||
      it.seen === 'spent' || it.line || it.edges) return false;
  const dx = it.x2 - it.x, dy = it.y2 - it.y;
  const length = Math.hypot(dx, dy), r = it.size;
  if (!(length > 0 && r > 0)) return false;
  packSand(sink, it.x, it.y, dx, dy, length, r);
  return true;
}

/** Same rounded crest for the warning underlay and the live barrier during sheet recovery. */
export function packSand(sink: WorldSink, x0: number, y0: number, dx: number, dy: number, length: number, r: number): void {
  const angle = Math.atan2(dy, dx);
  // Keep the lit edge on the upper side for either direction of the spine.
  const up = dx < 0 ? -1 : 1;
  function layer(radius: number, lift: number, colour: number) {
    const x = x0 + up * lift * dy / length, y = y0 - up * lift * dx / length;
    sink.add('box', x + dx / 2, y + dy / 2, length, 2 * radius, angle, colour, 1);
    sink.add('disc', x, y, radius, radius, 0, colour, 1);
    sink.add('disc', x + dx, y + dy, radius, radius, 0, colour, 1);
  }
  layer(r, 0, 0x593522);
  layer(.8*r, .09*r, 0xad6734);
  layer(.5*r, .26*r, 0xe3a35d);
  layer(.16*r, .37*r, 0xffda98);
}

/** Inside the stationary broken bracket only. The two capsule centres,
 * not it.angle (zero on a capsule), are the tips used by ridgeSolid. */
export function comingRidge(it: WorldItem, sink: WorldSink): void {
  if (it.kind !== 'warning' || it.look !== 'solid' || !ridge(it) || it.shape !== 'capsule'
    || it.form !== 'tell' || it.seen === 'spent' || it.line || it.edges) return;
  const dx = it.x2 - it.x, dy = it.y2 - it.y;
  const length = Math.hypot(dx, dy), r = it.size;
  if (!(length > 0 && r > 0 && Number.isFinite(length + r + it.t))) return;
  const turn = Math.atan2(dy, dx), ux = dx / length, uy = dy / length;
  const t = Math.max(0, Math.min(1, it.t));
  const key = Math.min(2, Math.floor(t * 3));
  const time = it.flags & REDUCE_MOTION_BIT ? [.08, .53, .95][key]! : t;
  const ease = (x: number) => x * x * (3 - 2 * x);
  const drift = ease(time);
  const pack = ease(Math.max(0, (time * 3 - 1) / 2));
  const wind = 'floor-la4/wind_0', grit = 'floor-la4/grit_0';
  const painted = frameInfo(wind) && frameInfo(grit) &&
    !cutting(sink, (it.x + it.x2) / 2, (it.y + it.y2) / 2, length / 2 + r);
  for (const side of [-1, 1]) {
    // Distances inward from each tip. Keep the dark lip below the cap
    // of each heap and leave a break even in the last, packed key.
    const clod = (along: number, across: number, w: number, h: number, sand: number, loose = false) => {
      const d = side * (.5 - along) * length;
      const x = (it.x + it.x2) / 2 + ux * d - uy * across;
      const y = (it.y + it.y2) / 2 + uy * d + ux * across;
      if (painted) {
        // The grit has its own shadow. Only the wind needs a dark lip;
        // neither half may join its neighbour before collision starts.
        const width = Math.min(w, 1.8 * Math.abs(d));
        if (loose) {
          sink.picture(grit, x, y, width, h, turn, 0xffffff, 1, .5, .5);
        } else {
          sink.picture(wind, x, y, width, h, turn, 0x593522, .93, .5, .5);
          sink.picture(wind, x + uy*h*.05, y - ux*h*.05, width*.9, h*.8, turn, 0xffda98, 1, .5, .5);
        }
        return;
      }
      sink.add('diamond', x, y, w, h, turn, NEUTRAL.outer, .93);
      sink.add('diamond', x + uy * h * .05, y - ux * h * .05, w * .78, h * .65, turn, sand, 1);
    };
    if (pack > 0) {
      clod(.18 + .065 * pack, 0, length * .46 * pack, r * .64, SOLID.tan);
      clod(.15 + .065 * pack, -.07 * r, length * .27 * pack, r * .4, 0xc5a36c);
    }
    for (let i = 0; i < 3; i++) {
      const scatter = (i === 1 ? .15 : -.12) * side * r;
      clod(i * .11 + (.39 - i * .065) * drift, scatter * (1 - drift),
        r * (i === 1 ? .46 : .37), r * .31, 0xd7b980, true);
    }
  }
}
