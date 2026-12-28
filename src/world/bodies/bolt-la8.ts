import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

export function boltBendLA8(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const strike = item.state === 'strike';
  if ((!strike && item.state !== 'recover') || item.card !== 'Single Bolt, Skirmisher' ||
      (item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
      item.deadAt !== undefined || item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving) ||
      item.stateSince === undefined || item.until === undefined) return;
  const base = 'field-la8/enemy_la8_choir_cantor';
  const tough = 'field-la8-tough/enemy_la8_choir_cantor';
  if (key !== base + '_strike' && key !== tough + '_strike' && (strike || (key !== base && key !== tough))) return;
  const now = sink.now ?? item.stateSince;
  if (now < item.stateSince || now >= item.until) return;
  const t = (now - item.stateSince) / (item.until - item.stateSince);

  // The open sceptre is already painted on S1. Pull the shoulder back on
  // S2, then lift the sleeve on S3. The first recovery rows still use the
  // open cut; follow the clock, not the sprite change, to avoid firing twice.
  let dx: number, dy: number;
  if (strike) {
    dx = w * (.06 - .36 * ease(t / .5) + .10 * ease((t - .5) / .5));
    dy = -h * (.018 * ease(t / .5) + .04 * ease((t - .5) / .5));
  } else {
    const lower = ease(t / .33);
    const rest = 1 - ease((t - .33) / .62);
    dx = w * (-.2 + .14 * lower) * rest;
    dy = h * (-.058 + .13 * lower) * rest;
  }
  // Both 59×192 cuts place the strike finial .609h above the foot.
  // Keep the full socket and shoulders rigid above the planted robe.
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -.13 * h, to: -.52 * h, dx: dx * c - dy * s, dy: dx * s + dy * c };
}
