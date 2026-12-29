import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { SPENT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const fire = 'fx-steel/spark-1';

/** Bellows Close: small forks of furnace fire on the moving front, never
 * on the full warning annulus or between the two strokes. */
export function smelterStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.card !== 'A3' || it.form !== 'live'
    || it.seen === SPENT.word || it.mark !== 'ring.front' || card.kind !== 'round' || !(card.hole > 0)) return;
  const { inner, outer } = it.part ?? {};
  if (inner === undefined || outer === undefined || !Number.isFinite(card.x + card.y + inner + outer)) return;
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const lo = Math.max(inner, card.hole + inset);
  const hi = Math.min(outer, card.r - inset);
  // All tips and coals fit inside a circle of radius size. Let the fire
  // grow with the first slice rather than reaching ahead of the strike.
  const size = Math.min(0.27, (hi - lo) * 0.47);
  if (!(size > 0)) return;
  const radius = (lo + hi) / 2;
  const count = Math.min(14, Math.ceil(card.hole * 3.6));
  const art = size >= .12 && sink.part && frameInfo(fire);
  for (let i = 0; i < count; i++) {
    const angle = (i + 0.5) * Math.PI * 2 / count;
    // Both fronts hurt from the first sliver. Keep the coal visible along
    // the arc until there is room for its inward flame, never ahead of it.
    if (size < .12) {
      const span = .21 / radius;
      sink.add('sector', card.x, card.y, hi, hi, angle, n.edge, 1, span, lo / hi);
      const lip = radius + size * .62;
      sink.add('sector', card.x, card.y, lip, lip, angle, 0xffc265, 1,
        span * .8, (radius - size * .62) / lip);
      continue;
    }
    const u = Math.cos(angle), v = Math.sin(angle);
    const s = i % 2 ? size * 0.83 : size;
    const x = card.x + radius * u, y = card.y + radius * v;
    const lean = i % 3 ? 1 : -1;
    if (sink.part && art && art.w === 163 && art.h === 139 && !cutting(sink, x, y, s)) {
      // The shared burst's lower-left fork (0,77)..(56,123), not its
      // white centre. Turn its long tongue inward and mirror the side
      // lick. The crop half-diagonal is 36.24 px, inside the 37 px fit.
      const scale = s/37;
      sink.add('disc', x + u*s*.34, y + v*s*.34, .49*s, .49*s, 0, n.edge, 1);
      sink.part(fire, x, y, art.w*scale, lean*art.h*scale, angle + lean*.56, 0xffffff, 1,
        28/art.w, 100/art.h, false, x-28*scale, y-23*scale, x+28*scale, y+23*scale);
      continue;
    }
    // Coal on the trailing edge, a long inward tongue and a shorter
    // side lick. Fixed angular stations keep both beats free of flicker.
    for (const dark of [true, false]) {
      const ink = dark ? n.edge : 0xd65e22;
      const r = s * (dark ? 0.49 : 0.36);
      sink.add('disc', x + u * s * 0.34, y + v * s * 0.34, r, r, 0, ink, 1);
      sink.add('tri', x - u * s * 0.23, y - v * s * 0.23, s * (dark ? 1.36 : 0.99),
        s * (dark ? 0.87 : 0.54), angle + Math.PI + lean * 0.18, ink, 1);
      sink.add('tri', x - v * lean * s * 0.33, y + u * lean * s * 0.33, s * (dark ? 0.98 : 0.66),
        s * (dark ? 0.59 : 0.32), angle + Math.PI - lean * 0.5, ink, 1);
    }
    sink.add('tri', x + u * s * 0.17, y + v * s * 0.17, s * 0.71, s * 0.42,
      angle + Math.PI, 0xffc265, 1);
  }
}
