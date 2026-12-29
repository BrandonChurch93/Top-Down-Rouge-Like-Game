import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const palm = 'field-la6/enemy_la6_brimstone_warlock_tell';
const iron = 0x210e20, crimson = 0xde1647, flare = 0xff5681, pearl = 0xfff2df;

// The same eight iron points gather around the spent orb before they fly
// apart. Leave the landing disk's growing timer and outer rim to paintDanger.
export function cinderTell(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  const key = Math.min(2, Math.floor(t * 3));
  spokes(sink, x, y, r, .40 - .10 * key, .78 - .09 * key, .10 + .03 * key);
}

/** Orb 3 breaks into the spokes of the Warlock's iron halo. The existing
 * danger disk keeps its own warning, perimeter and wall cuts. */
export function cinderBurst(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const spread = t * (2 - t);
  spokes(sink, x, y, r, .17 + .22*spread, .57 + .22*spread, .19 - .07*spread);

  // Contract the flying orb as the spokes separate. Pictures bypass
  // ground cuts, so keep the clipped crescents where a wall crosses it.
  const core = (.34 - .17*spread)*r;
  const disc = (size: number, colour: number, u = 0, v = 0) =>
    sink.add('disc', x + u*core, y + v*core, size*core, size*core, 0, colour, 1);
  disc(1, iron);
  const out: WorldSink & Pick<PictureSink, 'part'> = sink;
  const art = out.part && frameInfo(palm);
  const half = .7 * core;
  if (out.part && art && art.w === 319 && art.h === 250 && !cutting(sink, x, y, half)) {
    const scale = half / 20;
    out.part(palm, x, y, art.w * scale, art.h * scale, 0, 0xffffff, 1,
      294 / art.w, 53 / art.h, false, x - half, y - half, x + half, y + half);
    return;
  }
  disc(.86, crimson);
  disc(.69, 0x490d2e, -.09, .08);
  disc(.55, flare, .04, -.04);
  disc(.32, pearl, .12, -.08);
}

function spokes(sink: WorldSink, x: number, y: number, r: number, root: number, reach: number, width: number): void {
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const dx = Math.cos(a)*r, dy = Math.sin(a)*r;
    const tip = reach - (i % 2)*.105;
    const length = tip - root;
    const mid = root + length/2;
    const w = width*r;
    sink.add('tri', x + dx*mid, y + dy*mid, length*r, w, a, iron, 1);
    sink.add('tri', x + dx*mid, y + dy*mid, length*r*.74, w*.54, a, i % 2 ? flare : pearl, 1);
  }

}
