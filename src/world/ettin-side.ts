import type { WorldItem, WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import type { BossFight } from '../sim/contract/index';
import { ticksOf } from '../sim/contract/ticks';

export interface EttinSide {
  readonly mid: number;
  readonly inside: boolean;
  readonly progress: number;
}

// Two-Head Quarrel (LA5, 27–31). The sim clears held on completion.
// Ready can outlast a tell, strike or ordinary open recovery; only the
// actual quarrel consumes this loop's counter. The body shows that open.
export function ettinSide(fight: BossFight): EttinSide | undefined {
  if (fight.stage !== 'fight') return;
  const own = fight.own['breaker.la5'];
  if (!own || typeof own !== 'object' || Array.isArray(own) || own['quarrelled'] !== false) return;
  const { mid, inside, held, ready } = own;
  if (typeof mid !== 'number' || !Number.isFinite(mid) || typeof inside !== 'boolean' ||
      typeof held !== 'number' || !Number.isFinite(held) || typeof ready !== 'boolean') return;
  const ticks = ticksOf(settingNumber('ettin.blind_hold_s'));
  return { mid, inside, progress: ready ? 1 : inside ? Math.max(0, held / ticks) : 0 };
}

// Follow the boundary from the near end, around the outside and back
// down the far end. No inner arc, wash or glow: this is harmless ground.
export function paintEttinSide(item: WorldItem & { readonly ettinSide?: EttinSide | undefined }, sink: WorldSink): void {
  const side = item.ettinSide;
  if (!side || item.look !== 'enemy_la5_avalanche_ettin' || item.form !== 'boss' ||
      item.deadAt !== undefined || item.state === 'dying') return;
  const inner = settingNumber('ettin.blind_from_L');
  const outer = settingNumber('ettin.blind_to_L');
  const arc = settingNumber('ettin.blind_arc_deg') * Math.PI / 180;
  const start = side.mid - arc / 2;
  const ends = 3, rim = 12;
  const filled = Math.floor(side.progress * (rim + 2 * ends));
  const width = Math.max(.066, (sink.pixelL ?? 0) * 1.5);
  let index = 0;
  function dash(angle: number, radius: number, length: number, turn: number): void {
    const x = item.x + radius * Math.cos(angle);
    const y = item.y + radius * Math.sin(angle);
    const colour = index++ < filled ? 0xf8ffff : side!.inside ? 0x83d5ff : 0x899fb5;
    sink.add('box', x, y, length + width * .7, width * 1.85, turn, 0x111c2c, 1);
    sink.add('box', x, y, length, width, turn, colour, 1);
  }
  const step = (outer - inner) / ends;
  for (let i = 0; i < ends; i++) dash(start, inner + (i + .5) * step, .61 * step, start);
  const slice = arc / rim;
  for (let i = 0; i < rim; i++) {
    const angle = start + (i + .5) * slice;
    dash(angle, outer, .62 * slice * outer, angle + Math.PI / 2);
  }
  for (let i = 0; i < ends; i++) dash(start + arc, outer - (i + .5) * step, .61 * step, start + arc);
}
