import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la4/enemy_la4_obsidian_scarab_guard_strike';

// EN24-1: the short recurved tine grows from the long lance's socket.
// Use the current rush's axes, including on the veteran's return lane.
export function eliteLA4(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const p = Math.min(1, Math.max(0, t));
  const dip = Math.max(0, 4*p - 3) ** 2;
  const base = -.27 + .09*Math.max(0, 1 - 4*p);
  const reach = .45 - base - .12*dip;
  const art = sink.part && frameInfo(strike);
  if (sink.part && art && art.w === 320 && art.h === 171) {
    // (198,52)..(320,109) takes both tines but no legs. Level the long
    // point with the lane: the rotated crop extends <66 px along and
    // <51 px across from the shaft, including the raised short tine.
    const scale = Math.min(reach*depth/122, width/112);
    const along = (base + reach/2)*depth;
    const px = x + along*c + 10*scale*s, py = y + along*s - 10*scale*c;
    const w = 61*scale, h = 28.5*scale;
    if (!cutting(sink, px, py, Math.hypot(w, h))) {
      sink.part(strike, px, py, art.w*scale, art.h*scale, angle + .2, 0xffffff, 1,
        259/art.w, 80.5/art.h, false, px-w, py-h, px+w, py+h);
      return;
    }
  }
  const ink = 0x100d10, gilt = 0xdba55a;
  const facet = (u: number, v: number, along: number, across: number, rot: number, colour: number) => {
    const a = u*depth, b = v*width;
    sink.add('tri', x + a*c - b*s, y + a*s + b*c, along, across, angle + rot, colour, 1);
  };
  facet(base + .08, -.159, .31*width, .186*depth, -Math.PI/2, ink);
  facet(base + .08, -.15, .236*width, .116*depth, -Math.PI/2, gilt);
  facet(base + .005, -.262, .165*depth, .097*width, Math.PI, ink);
  facet(base + reach/2, 0, reach*depth, .287*width, 0, ink);
  facet(base + reach*.43, 0, reach*.86*depth, .214*width, 0, 0x374054);
  facet(base + reach*.39, -.023, reach*.78*depth, .126*width, 0, gilt);
  facet(base + reach*.29, -.037, reach*.58*depth, .032*width, 0, 0xffedc8);
}
