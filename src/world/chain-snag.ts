import type { WorldItem, WorldSink } from '../contracts/world';
import { kitCardNumber } from '../data/index';
import type { PictureSink } from '../scenes/level/table';
import type { BossFight } from '../sim/contract';
import { bombardierOwn } from '../sim/boss/bombardier';
import { chainOf, SNAG_KEY } from '../sim/boss/bombardier-la8';
import { haulChain } from './effects/haulchain';
import { FLAG } from './sheets/words';

const BEARER = 'enemy_la8_smoke_chain_bearer';
const links = haulChain();

// The lane retires one tick before the haul. Its scheduled end alone
// doesn't prove a landing: an interrupt clears the fuse but keeps the clock.
export function censerImpactOf(fight: BossFight | null, now: number) {
  if (fight?.stage !== 'fight' || fight.own[SNAG_KEY] === undefined) return null;
  const { roll, blasts } = bombardierOwn(fight);
  if (now !== roll.endAt || !(roll.length > 0)) return null;
  const hit = blasts.find(b => b.attack === 'roll' && b.lit && b.liveAt <= now && now < b.endAt);
  return hit ? { id: hit.id, x: hit.x, y: hit.y, half: kitCardNumber('Bo2', 'Tell', 'wide_L') / 2,
    heading: Math.atan2(roll.y0 - roll.y1, roll.x0 - roll.x1) } : null;
}

export function chainSnagOf(fight: BossFight | null, now: number) {
  if (fight?.stage !== 'fight' || fight.own[SNAG_KEY] === undefined) return null;
  const { roll, strong } = bombardierOwn(fight);
  const haul = chainOf(fight);
  const out = roll.length > 0 && now >= roll.liveAt && now <= roll.endAt &&
    (roll.id >= 0 || censerImpactOf(fight, now) !== null);
  if (!out && !haul) return null;
  const root = haul ?? roll;
  return { x2: root.x0, y2: root.y0, picture: strong ? 2 : 1,
    form: out ? 'censer-out' : 'censer-haul' } as const;
}

// The normal and Dread tell cuts have the same 198 x 320 canvas. Their
// censer sits alone above the hand in the top right, clear of the hood.
function tell(dread: boolean): string {
  return (dread ? 'field-la8-dread/' : 'field-la8/') + BEARER + '_tell';
}

type CutSink = WorldSink & Pick<PictureSink, 'part'>;

// Use the same signed field transform for both halves; the robe and feet
// stay on their normal anchors. The opening has its own grounded censer.
export function unburdened(item: WorldItem, sink: CutSink, x: number, y: number,
  w: number, h: number, rot: number, tint: number, alpha: number): boolean {
  if (item.look !== BEARER || item.deadAt !== undefined || !('censerOut' in item && item.censerOut) || !sink.part) return false;
  const key = tell(item.picture === 2);
  const split = x + w * (132 / 198 - 0.5);
  const top = y + h * (96 / 320 - 1);
  const left = x - w / 2, right = x + w / 2;
  // The chain runs into the fist at row 96; remove the loose length too.
  sink.part(key, x, y, w, h, rot, tint, alpha, 0.5, 1, false,
    Math.min(left, split), y - h, Math.max(left, split), y);
  sink.part(key, x, y, w, h, rot, tint, alpha, 0.5, 1, false,
    Math.min(split, right), top, Math.max(split, right), y);
  return true;
}

// The scene supplies the actual interpolated leading point, including the
// stationary refill and the single impact tick. The existing floor painter
// already lays the haul links; the outgoing bowl alone needs its tether.
export function snagCenser(it: WorldItem, sink: CutSink): boolean {
  if (it.look !== 'keg_roll' || (it.form !== 'censer-out' && it.form !== 'censer-haul')) return false;
  if (!sink.part || !(it.size > 0)) return false;
  if (it.form === 'censer-out') links(it, sink);
  const scale = Math.min(it.size / 36, 0.012);
  const turn = it.flags & FLAG.reduceMotion ? 0 : (it.flown ?? 0) / (25 * scale) * (Math.cos(it.angle) < 0 ? -1 : 1);
  const x = it.x, y = it.y;
  sink.add('disc', x, y + 19 * scale, 24 * scale, 8 * scale, 0, 0x201817, 0.35);
  sink.part(tell(it.picture === 2), x, y, 198 * scale, 320 * scale, turn, 0xffffff, 1,
    165 / 198, 40 / 320, false, x - 33 * scale, y - 34 * scale, x + 33 * scale, y + 31 * scale);
  return true;
}
