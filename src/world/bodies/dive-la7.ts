import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const card = 'Dive, Flier';
const descent = ticksOf(behaviourAttackNumber(card, 'descent_s'));
const normal = 'field-la7/enemy_la7_gorget_moth';
const tough = 'field-la7-tough/enemy_la7_gorget_moth';
const ease = (v: number): number => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

export function diveBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'regular' || item.deadAt !== undefined || item.heldSince !== undefined ||
      item.pale !== undefined || item.glamour ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving) ||
      sink.now === undefined) return;
  if (!item.card && item.state === undefined) {
    if (item.look !== 'enemy_la7_gorget_moth' || item.flags & FLAG.untargetable ||
        (key !== normal && key !== tough && key !== normal + '_stride' && key !== tough + '_stride')) return;
    // Both 192 x 121 cuts pivot at the gorget just above the hooks.
    // The stride already lifts the near wing; keep the faster flutter
    // continuous across both paintings, independent of the orbit speed.
    const elapsed = sink.now - (item.since ?? 0) - (item.heldTicks ?? 0);
    const beat = elapsed * 2 * Math.PI / ticksOf(.18) + item.id;
    const u = Math.sign(w) * h * .066 * Math.cos(beat);
    const v = h * .146 * Math.sin(beat);
    return { from: -.4 * h, to: -.91 * h,
      dx: u * Math.cos(rot) - v * Math.sin(rot), dy: u * Math.sin(rot) + v * Math.cos(rot) };
  }
  if (item.card !== card || item.stateSince === undefined || item.until === undefined) return;
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  const base = key.startsWith(tough) ? tough : normal;
  const p = t / span, face = Math.sign(w);
  // The long near wing runs back from the skull. Bank its eyespot around
  // the claws, then tuck the claws up into the hovering pose. Regular
  // enemies don't get the boss's air pose in the scene.
  if (item.state === 'tell' && key === base + '_tell') {
    const raise = ease(p * 4), bank = ease((p - .25) * 3), set = ease((p - .58) * 5);
    const u = face * h * (-.07 * raise + .21 * bank - .24 * set);
    const v = h * (-.26 * raise - .13 * bank + .04 * set);
    return { from: (.12 + .75 * bank) * h, to: -.73 * h,
      dx: u * Math.cos(rot) - v * Math.sin(rot), dy: u * Math.sin(rot) + v * Math.cos(rot) };
  }
  if (item.state === 'strike' && key === base + '_strike') {
    if (t < descent) {
      // The sim already moves the shadow horizontally. Drop the hooks
      // first, then bring the trailing wing down onto the live tick.
      const drop = Math.min(1, t / descent) ** 2;
      return { from: (.87 - .9 * drop) * h, to: -.73 * h,
        dx: face * h * (-.1 + .28 * drop), dy: h * (-.35 + .35 * drop) };
    }
    const sweep = ease((t - descent) / (span - descent));
    return { from: -.06 * h, to: -.7 * h, dx: face * h * (.18 - .24 * sweep), dy: h * (.16 - .06 * sweep) };
  }
  // The field holds the strike cut briefly even on an interrupted dive.
  // Recovery never replays the rake, regardless of which cut is visible.
  if (item.state === 'recover' && (key === base || key === base + '_strike')) {
    const spread = ease((p - .2) * 2.5), rise = ease((p - .62) / .38);
    return { from: (-.08 + .42 * rise) * h, to: -.72 * h,
      dx: -.06 * face * h * (1 - spread), dy: h * (.1 - .22 * spread + .12 * rise) };
  }
}
