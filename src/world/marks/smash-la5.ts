import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la5/enemy_la5_avalanche_ettin_strike';

// B2: the trunk beds into the snow. Two uneven banks shear away from
// the long sides of the print, not out along a second circular front.
export function smashLA5(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0) || !Number.isFinite(x + y + r + t)) return;
  const p = Math.min(1, Math.max(0, t));
  const throwOut = p * (2 - p);
  const mist = .94 - .62 * p * p;
  const snow = 0xe0edf5, slate = 0x7593ac;

  sink.add('disc', x, y, .48 * r, .16 * r, -.09, 0x263346, .95);
  // Frosted bark left of the grip, (14,137)..(142,165). Keep the
  // footprint cuttable at cover and while the strike sheet is absent.
  const art = sink.part && frameInfo(strike);
  if (sink.part && art?.w === 284 && art.h === 320 && !cutting(sink, x, y, .48 * r)) {
    const scale = .78 * r / 128;
    sink.part(strike, x, y, art.w * scale, art.h * scale, -.09, 0xffffff, 1,
      78 / art.w, 151 / art.h, false, x - 64 * scale, y - 14 * scale, x + 64 * scale, y + 14 * scale);
  } else {
    sink.add('disc', x, y + .035 * r, .39 * r, .077 * r, -.09, 0x49372f, .96);
    sink.add('tri', x - .04 * r, y - .078 * r, .63 * r, .068 * r, -.09, slate, .92);
  }
  for (const side of [-1, 1]) {
    const h = side * r;
    const bank = y + h * (.135 + .17 * throwOut);
    sink.add('disc', x + .07 * h, bank, .32 * r, .092 * r, -.15, slate, mist);
    sink.add('disc', x + .13 * h, bank - .03 * r, .214 * r, .069 * r, -.2, snow, mist);
    sink.add('disc', x - .29 * h, y + h * (.15 + .29 * throwOut),
      .117 * r, .059 * r, .72, snow, mist);

    // A torn bark edge and a narrow face of fresh pine on each splinter.
    const cx = x + h * (.28 + .22 * throwOut);
    const cy = y + h * (.1 + .19 * throwOut);
    const turn = side * (.38 + .92 * p);
    sink.add('tri', cx, cy, .217 * r, .085 * r, turn, 0x342b29, mist);
    sink.add('tri', cx, cy, .163 * r, .041 * r, turn, 0xd5a572, mist);
  }
}
