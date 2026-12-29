import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const echo = 'Echo Dive, elite Flier';
// The simulation rounds these independently. Counting back from until
// also follows a ring delayed by a hold during descent.
const descent = ticksOf(behaviourAttackNumber(echo, 'descent_s'));
export const echoLandingTicks = ticksOf(behaviourAttackNumber(echo, 'strike_s')) - descent;

// Pin the talons, bend up to the leading row. The mosquito drives its
// needle forward; the broader moth and roc open vertically on impact.
// [foot, shoulder, forward reach, wing lift] relative to the cut height.
const wing: Record<string, [number, number, number, number]> = {
  enemy_la3_plague_mosquito: [.16, .62, .24, .12],
  enemy_la4_desert_roc_chick: [.19, .67, .15, .24],
  enemy_la5_crag_wyvern: [.14, .55, .22, .17],
  enemy_la6_ash_drake: [.18, .63, .2, .19],
  enemy_la7_gorget_moth: [.22, .73, .09, .26],
  enemy_la8_winged_sentinel: [.23, .68, .17, .15],
};

function ease(t: number, a: number, b: number): number {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

export function echoDiveBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.card !== echo || item.kind !== 'enemy' || item.form !== 'elite' ||
      item.deadAt !== undefined || item.flags & (FLAG.leaving | FLAG.reduceMotion | FLAG.stunned) ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined ||
      sink.now < item.stateSince || sink.now >= item.until || !w || !(h > 0)) return;
  const rows = wing[item.look];
  if (!rows || !key.includes('/' + item.look)) return;
  const [foot, shoulder, reach, lift] = rows;
  const t = (sink.now - item.stateSince) / (item.until - item.stateSince);
  let thrust: number, up: number;
  if (item.state === 'tell') {
    // Each new act banks from neutral, never carrying the last lock.
    const rise = ease(t, 0, .26), bank = ease(t, .18, .49);
    const tip = ease(t, .47, .76), fold = ease(t, .76, .94);
    thrust = -.52 * bank + .8 * tip + .18 * fold;
    up = rise - .27 * tip - .35 * fold;
  } else if (item.state === 'strike') {
    const left = item.until - sink.now, landed = echoLandingTicks;
    if (left > landed) {
      // Harmless folded descent, even if the body cannot be targeted.
      const drop = ease(1 - (left - landed) / descent, 0, 1);
      thrust = .46 + .54 * drop;
      up = .38 - .55 * drop;
    } else {
      // Touchdown on liveAt, then sweep and flare inside the hit window.
      const hit = 1 - left / landed;
      thrust = .74 - .62 * ease(hit, 0, .7);
      up = -.59 + .86 * ease(hit, 0, .6) - .57 * ease(hit, .6, 1);
    }
  } else if (item.state === 'recover') {
    thrust = .12 * (1 - ease(t, 0, .32));
    up = -.3 + .76 * ease(t, .22, .72) - .46 * ease(t, .72, 1);
  } else return;

  // The picture already leans; only the act knows the freshly locked
  // direction. Leave the simulation's drift, landing and shadow untouched.
  return { from: -foot * h, to: -shoulder * h,
    dx: h * (reach * thrust * Math.cos(item.angle) - shoulder * Math.sin(rot)),
    dy: h * (.38 * reach * thrust * Math.sin(item.angle) - lift * up) };
}
