import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'body-la5-giant-frost-draugr/hook-strike-1';

// Giant Hook is a broadsword cleave. The steel points out; only the
// frost torn off its notched edge trails across the swing.
export function hookLA5(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const ink = 0x0b111a;
  const trail = .13 + .08 * Math.min(1, Math.max(0, t));
  const across = angle - Math.PI / 2 - .24;
  sink.add('tri', x + trail * v, y - trail * u, .39 * span, .19 * span, across, ink, 1);
  sink.add('tri', x + trail * v, y - trail * u, .29 * span, .106 * span, across, 0x82cce6, 1);

  // Only the notched blade beyond the guard: (190,39)..(287,61).
  // Match the box heel (-.39) and triangle tip (+.433) below. A crop
  // bypasses cover, so leave intersecting strikes on the cuttable path.
  const art = sink.part && frameInfo(strike);
  if (sink.part && art?.w === 287 && art.h === 155 && !cutting(sink, x, y, span / 2)) {
    const cx = x + .0215 * u, cy = y + .0215 * v;
    const scale = .823 * span / 97, half = .4115 * span;
    sink.part(strike, cx, cy, art.w * scale, art.h * scale, angle, 0xffffff, 1,
      238.5 / art.w, 50 / art.h, false, cx - half, cy - 11 * scale, cx + half, cy + 11 * scale);
    return;
  }
  const bx = x - .105 * u, by = y - .105 * v;
  sink.add('box', bx, by, .57 * span, .25 * span, angle, ink, 1);
  sink.add('tri', x + .278 * u, y + .278 * v, .31 * span, .25 * span, angle, ink, 1);
  sink.add('box', bx, by, .49 * span, .162 * span, angle, 0x676775, 1);
  sink.add('tri', x + .22 * u, y + .22 * v, .28 * span, .162 * span, angle, 0xa3bfd2, 1);
  sink.add('box', bx - .056 * v, by + .056 * u, .49 * span, .05 * span, angle, 0xd1f4fc, 1);
  sink.add('tri', bx - .08 * v, by + .08 * u, .14 * span, .116 * span, angle - Math.PI / 2, ink, 1);
}
