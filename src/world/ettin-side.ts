import type { PictureBend, WorldItem, WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import { toRingWall, type Ring } from '../sim/boss/role';
import type { BossFight } from '../sim/contract/index';
import { ticksOf } from '../sim/contract/ticks';
import { FLAG } from './sheets/words';

export interface EttinSide {
  readonly arena?: Ring | undefined;
  readonly mid: number;
  readonly inside: boolean;
  readonly progress: number;
}

// A sidestep past the club changes the rider-relative facing, not the
// committed charge. Keep the struck shoulder against the obstacle.
export function ettinRushFace(item: WorldItem): number | undefined {
  if (item.look !== 'enemy_la5_avalanche_ettin' || item.form !== 'boss' ||
      (item.card !== 'B1' && item.card !== 'B4') ||
      (item.state !== 'tell' && item.state !== 'strike' && item.state !== 'wallStun')) return;
  return Math.cos(item.angle) < 0 ? -1 : 1;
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
  const ring = fight.ring;
  const arena = ring ? { x: ring.x, y: ring.y, r: ring.r - settingNumber('rider_body_radius_L') } : undefined;
  return { mid, inside, arena, progress: ready ? 1 : inside ? Math.max(0, held / ticks) : 0 };
}

// Both forms share the 284 x 320 cuts. Pin the blind jaw and the helmet
// separately inside the shoulders. Only wrench the cross-chest pine.
export function ettinHeads(item: WorldItem, key: string, now: number, bend?: PictureBend): PictureBend | undefined {
  if (item.look !== 'enemy_la5_avalanche_ettin' || item.form !== 'boss' || item.deadAt !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.leaving | FLAG.untargetable) || item.pale !== undefined) return bend;
  const base = (item.picture === 2 ? 'field-la5-dread/' : 'field-la5/') + item.look;
  const quarrel = item.state === 'quarrel' && (item.flags & FLAG.open) !== 0;
  const side = item.ettinSide;
  if (!quarrel && !side?.progress) return bend;
  const pose = key === base ? [144, 68] : key === base + '_tell' ? [151, 110]
    : key === base + '_strike' ? [161, 109] : key === base + '_open' ? [169, 127] : null;
  if (!pose) return bend;
  const cx = pose[0]!, cy = pose[1]!;
  let lean = side?.progress ?? 0;
  let wrench = 0;
  let pull = lean * (6 + 3*Math.sin(lean*3*Math.PI));
  if (quarrel) {
    const start = item.stateSince ?? now;
    const t = (now-start) / Math.max(1, (item.until ?? now)-start);
    if (t < 0 || t >= 1) return bend;
    lean = (1-t)*Math.cos(5*Math.PI*t);
    if (key === base + '_strike') wrench = lean;
    pull = (1-t)*(10 + 3*Math.cos(6*Math.PI*t));
  }
  const xs = [0, cx-47, cx-11, cx+9, cx+23, cx+41, cx+70, 284];
  const ys = wrench ? [0, cy-38, cy-12, cy+12, 139, 171, 222, 320]
    : [0, cy-38, cy-12, cy+12, cy+40, 320];
  const points = [];
  for (const y of ys) for (const x of xs) {
    const head = Math.abs(y-cy) > 12 ? 0 : x >= cx-11 && x <= cx+9 ? -1 : x >= cx+23 && x <= cx+41 ? 1 : 0;
    const twist = y === 139 || y === 171 ? wrench*(x-142)*.11 : 0;
    points.push({ u: x/284, v: y/320, du: head*pull/284, dv: (twist-head*lean*(head < 0 ? 11 : 6))/320 });
  }
  return { ...(bend ?? { from: 0, to: 0, dx: 0, dy: 0 }), pins: { columns: xs.length, points } };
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
  const arena = side.arena;
  const reach = (a: number) => arena ? Math.min(outer, toRingWall(arena, item, a)) : outer;
  const dashes: [number, number, number, number][] = [];
  // Where ice cuts the sector, follow the limit for the rider's centre
  // instead. Count only reachable marks so the white fill never stalls.
  function end(a: number, reverse: boolean): void {
    const span = reach(a) - inner;
    if (span < .12) return;
    const count = Math.ceil(ends * span / (outer - inner));
    const step = span / count;
    for (let i = 0; i < count; i++)
      dashes.push([a, inner + (reverse ? count - i - .5 : i + .5) * step, .61 * step, a]);
  }
  end(start, false);
  const slice = arc / rim;
  for (let i = 0; i < rim; i++) {
    const a = start + (i + .5) * slice;
    const r = reach(a);
    if (r <= inner) continue;
    if (!arena || r === outer) {
      dashes.push([a, outer, .62 * slice * outer, a + Math.PI / 2]);
    } else {
      const normal = Math.atan2(item.y + r*Math.sin(a) - arena.y, item.x + r*Math.cos(a) - arena.x);
      const length = slice * r / Math.cos(a - normal);
      dashes.push([a, r, .62 * Math.min(length, slice * outer), normal + Math.PI / 2]);
    }
  }
  end(start + arc, true);
  const filled = Math.floor(side.progress * dashes.length);
  const width = Math.max(.066, (sink.pixelL ?? 0) * 1.5);
  let index = 0;
  for (const [angle, radius, length, turn] of dashes) {
    const x = item.x + radius * Math.cos(angle);
    const y = item.y + radius * Math.sin(angle);
    const colour = index++ < filled ? 0xf8ffff : side.inside ? 0x83d5ff : 0x899fb5;
    sink.add('box', x, y, length + width * .7, width * 1.85, turn, 0x111c2c, 1);
    sink.add('box', x, y, length, width, turn, colour, 1);
  }
}
