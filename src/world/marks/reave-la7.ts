import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const standard = 'field-la7/enemy_la7_hollow_herald_strike';
const dread = 'field-la7-dread/enemy_la7_hollow_herald_strike';
// Centre and width of each overlapping 22px band down the silk.
// Follow the torn end round the bend, clear of the pole on the left.
const silk = [[119, 26], [114, 24], [111, 20], [116, 24], [125, 28], [136, 22]] as const;

// Standard Reave: the pole is on the Herald. Only the loose moth silk
// trails across the sweep, with a single fold running out to the tip.
export function reaveLA7(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const u = Math.cos(angle), v = Math.sin(angle);
  const travel = Math.max(0, Math.min(1, t));
  const phase = Math.PI * 2 * travel;
  const fold = (s: number) => (.035 + .09 * s) * Math.sin(2 * Math.PI * s - phase);
  const key = frameInfo(standard) ? standard : dread;
  const art = sink.part && frameInfo(key);
  const painted = art && art.w === 147 && art.h === 320 && !cutting(sink, x, y, span / 2);
  // Overlap the short hems at each bend. The furthest endpoint is
  // hypot(.40, .125) spans out; even the broadest corner adds < .08.
  for (const hem of [true, false]) {
    if (painted && !hem) return; // Both the dark edge and the ivory moth are on the silk.
    let a = fold(0);
    for (let i = 0; i < 6; i++) {
      const s = (i + .5) / 6;
      const b = fold((i + 1) / 6);
      const along = (a + b) / 2, across = .4 - .8 * s;
      const width = .126 - .099 * s + (hem ? .026 : 0);
      const length = Math.hypot(b - a, .8 / 6) + (hem ? .047 : .026);
      const cx = x + span * (u * along - v * across), cy = y + span * (v * along + u * across);
      const turn = angle + Math.atan2(-.8 / 6, b - a);
      const w = width * span, h = length * span;
      if (painted && sink.part) {
        const [column, pixels] = silk[i]!;
        sink.part(key, cx, cy, art.w*w/pixels, art.h*h/22, turn - Math.PI/2, 0xffffff, 1,
          column/art.w, (80 + 20*i)/art.h, false, cx-w/2, cy-h/2, cx+w/2, cy+h/2);
      } else {
        sink.add('box', cx, cy, h, w, turn, hem ? 0x38202a : b > a ? 0xcf7940 : 0x98432c, 1);
      }
      a = b;
    }
  }
  // The ivory wing pair rides the broad end, never the ground.
  for (const side of [-1, 1]) {
    const along = fold(1 / 6) + side * .022;
    sink.add('disc', x + span * (u * along - v * .267), y + span * (v * along + u * .267),
      .047 * span, .015 * span, angle + Math.PI / 2 + side * .45, 0xf1d7a0, 1);
  }
}
