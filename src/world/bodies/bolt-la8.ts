import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { settingNumber } from '../../data/settings';

// The same finial on the ordinary and tough S1 cuts, from the top left.
export const cantorSocket = { u: .84, v: .391 } as const;
// The upright field cut carries the gold finial directly above the gloves.
export const standingSocket = { u: 31.5/59, v: 73/192 } as const;
const releaseReach = .06;

/** Set the foot-anchored release pose, not the bolt's collision shadow.
 * Rotate the rigid sceptre over the launch point and solve its height
 * there. S1's bend adds .06w along the cut; reduced motion has no bend.
 * Hand back to the regular recoil by the second key. */
export function cantorLaunch(w: number, h: number, rot: number, phase: number, quiet: boolean) {
  const t = quiet ? 0 : ease(phase / .5);
  const across = (cantorSocket.u - .5 + (quiet ? 0 : releaseReach)) * w;
  const lift = settingNumber('shot_flight_height_L');
  const up = Math.sqrt(Math.max(0, lift*lift - across*across));
  const startH = up / (1 - cantorSocket.v);
  const startRot = -Math.atan2(across, up);
  return { h: startH + (h - startH)*t, rot: startRot + (rot - startRot)*t };
}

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
  const standing = key === base && item.form === 'regular';
  if (!standing && key !== base + '_strike' && key !== tough + '_strike' && (strike || (key !== base && key !== tough))) return;
  const now = sink.now ?? item.stateSince;
  if (now < item.stateSince || now >= item.until) return;
  const t = (now - item.stateSince) / (item.until - item.stateSince);

  // The open sceptre is already painted on S1. Pull the shoulder back on
  // S2, then lift the sleeve on S3. The first recovery rows still use the
  // open cut; follow the clock, not the sprite change, to avoid firing twice.
  let dx: number, dy: number;
  if (strike) {
    dx = w * (releaseReach - .36 * ease(t / .5) + .10 * ease((t - .5) / .5));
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
  if (standing && strike) {
    // The upright cut has no launch rotation. Seat the staff over the
    // first airborne chime, then join the native shoulder pull at S2.
    const u = (standingSocket.u - .5)*w, v = (standingSocket.v - 1)*h;
    const release = 1 - ease(t / .5);
    dx -= release * (u + settingNumber('shot_flight_height_L')*s + releaseReach*w);
    dy -= release * (v + settingNumber('shot_flight_height_L')*c);
    return { from: -.06*h, to: -.61*h, dx: dx*c - dy*s, dy: dx*s + dy*c };
  }
  return { from: -.13 * h, to: -.52 * h, dx: dx * c - dy * s, dy: dx * s + dy * c };
}
