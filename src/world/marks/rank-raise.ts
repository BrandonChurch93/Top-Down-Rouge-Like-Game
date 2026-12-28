import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

// The Ring-Weaver's pale threads gather like the curled fronds of LA7.
// Only the regular cast reaches the field. Its two birth spots start at
// .476r or farther out; keep the threads inside .40r and the hoops aloft.
export function rankRaise(it: WorldItem, card: Card, sink: WorldSink): void {
  if (it.card !== 'Fairy-ring Raise, LA7 Ring-Weaver' || it.form !== 'tell' || it.mark ||
      !it.look.startsWith('circle.') || card.kind !== 'round' || card.hole ||
      !(card.r > 0 && it.t >= 0 && it.t < 1)) return;
  const { x, y, r } = card;
  const slack = it.flags & REDUCE_MOTION_BIT ? .25 : (1 - it.t) ** 2;
  const reach = r * (.285 + .1 * slack);
  for (let i = 0; i < 5; ++i) {
    const a = i * Math.PI * .4 - Math.PI / 2;
    const tip = a + .39;
    const px = x + reach * .79 * Math.cos(tip), py = y + reach * .79 * Math.sin(tip);
    sink.add('sector', x, y, reach, reach, a, 0x19192b, .92, .43, .77);
    sink.add('sector', x, y, reach * .94, reach * .94, a, 0xecd698, 1, .39, .88);
    sink.add('diamond', px, py, r * .27, r * .11, tip + .48, 0x10212b, 1);
    sink.add('diamond', px, py, r * .18, r * .065, tip + .48, 0xa8efd8, 1);
  }
}
