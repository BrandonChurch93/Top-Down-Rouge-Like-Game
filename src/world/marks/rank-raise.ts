import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

// The Ring-Weaver's pale threads gather like the curled fronds of LA7.
// Only the regular cast reaches the field. Its two birth spots start at
// .476r or farther out; keep the threads inside .40r and the hoops aloft.
export function rankRaise(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>): void {
  if (it.card !== 'Fairy-ring Raise, LA7 Ring-Weaver' || it.form !== 'tell' || it.mark ||
      !it.look.startsWith('circle.') || card.kind !== 'round' || card.hole ||
      !(card.r > 0 && it.t >= 0 && it.t < 1)) return;
  const { x, y, r } = card;
  const slack = it.flags & REDUCE_MOTION_BIT ? .25 : (1 - it.t) ** 2;
  const reach = r * (.285 + .1 * slack);
  const key = 'walls-la7/corner_lr_foot';
  const art = sink.part && frameInfo(key);
  for (let i = 0; i < 5; ++i) {
    const a = i * Math.PI * .4 - Math.PI / 2;
    const tip = a + .39;
    const px = x + reach * .79 * Math.cos(tip), py = y + reach * .79 * Math.sin(tip);
    sink.add('sector', x, y, reach, reach, a, 0x19192b, .92, .43, .77);
    sink.add('sector', x, y, reach * .94, reach * .94, a, 0xecd698, 1, .39, .88);
    sink.add('diamond', px, py, r * .27, r * .11, tip + .48, 0x10212b, 1);
    // The curled fern below the gate, (87,58)..(145,103). Trim the moss
    // at either end so the black edge stays visible around the tip.
    const hw = .052*r, hh = .032*r;
    if (sink.part && art && art.w === 148 && art.h === 145 && !cutting(sink, px, py, Math.hypot(hw, hh))) {
      const strip = (left: number, right: number, height: number) =>
        sink.part!(key, px, py, art.w*hw/29, art.h*hh/22.5, tip+.48+Math.PI, 0xffffff, 1,
          116/art.w, 80.5/art.h, false, px+left*hw, py-height*hh, px+right*hw, py+height*hh);
      strip(-1, -.6, .66);
      strip(-.6, .6, 1);
      strip(.6, 1, .66);
    } else {
      sink.add('diamond', px, py, r * .18, r * .065, tip + .48, 0xa8efd8, 1);
    }
  }
}
