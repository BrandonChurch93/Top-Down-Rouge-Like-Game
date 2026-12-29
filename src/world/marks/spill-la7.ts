import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const briar = 'field-la7/enemy_la7_briar_boggart_strike';
const dread = 'field-la7-dread/enemy_la7_briar_boggart_strike';

// The Hob scatters blackthorn once. Leave clear space between the two
// seed cases for the patch's stripes; neither follows its draining edge.
export function spillLA7(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0) || !Number.isFinite(x + y + r + t)) return;
  const roll = still ? 0 : Math.max(0, 1 - 7 * Math.max(0, t)) ** 2;
  const ink = 0x201922;
  const key = frameInfo(briar) ? briar : dread;
  const art = sink.part && frameInfo(key);
  function burr(dx: number, dy: number, scale: number, turn: number, shell: number): void {
    const k = scale * r;
    const cx = x + dx * r * (1 - .27 * roll);
    const cy = y + dy * r * (1 - .27 * roll);
    // A picture bypasses the patch's wall and cast cuts. Keep the
    // trimmable barbs on a clipped case, not on its clear neighbour.
    const clear = art && art.w === 320 && art.h === 304 && !cutting(sink, cx, cy, k);
    for (let i = 0; i < 4; i++) {
      const a = turn + i * Math.PI / 2 + (i === 1 ? .24 : 0);
      const u = Math.cos(a) * k, v = Math.sin(a) * k;
      if (sink.part && clear) {
        // Just the hooked fork (220,28)..(283,89). Its half-diagonal
        // plus the offset stays under one case radius, clear of the rim.
        const px = cx + .45 * u, py = cy + .45 * v;
        const size = k / 88;
        sink.part(key, px, py, 320 * size, 304 * size, a + .75 * Math.PI, 0xffffff, 1,
          251.5 / 320, 58.5 / 304, false, px - 31.5 * size, py - 30.5 * size, px + 31.5 * size, py + 30.5 * size);
        continue;
      }
      // A taper from the husk and a short barb that curls back at its tip.
      sink.add('tri', cx + .58 * u, cy + .58 * v, .73 * k, .40 * k, a + .13, ink, 1);
      sink.add('tri', cx + .78 * u - .17 * v, cy + .78 * v + .17 * u,
        .43 * k, .24 * k, a + 2.04, ink, 1);
    }
    sink.add('disc', cx, cy, .56 * k, .47 * k, turn, ink, 1);
    sink.add('disc', cx - .04 * k, cy - .06 * k, .39 * k, .30 * k, turn, shell, 1);
    sink.add('disc', cx - .13 * k, cy - .16 * k, .17 * k, .08 * k, turn, 0xd3bd85, 1);
  }
  burr(-.21, .11, .33, -.37 + roll, 0x92703b);
  burr(.28, -.16, .24, .49 - .8 * roll, 0x818043);
}
