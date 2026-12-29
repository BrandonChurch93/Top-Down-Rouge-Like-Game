import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3-2*p);
}

// The 88×192 strike cut puts the point (79,167) almost on the hem's
// fixed row. Turn the notched blade with the gloves, not with the boot.
function swordChop(t: number): PictureBend {
  const swing = ease(t / .9);
  const angle = -.68 * (1 - swing);
  const c = Math.cos(angle) - 1, s = Math.sin(angle);
  const reach = 7 + 9 * Math.sin(Math.PI * swing);
  const points = [];
  for (const y of [0, 72, 105, 126, 149, 168, 177, 192]) {
    for (const x of [0, 28, 47, 60, 73, 88]) {
      const sleeve = Math.max(0, y - 126) * .4;
      const arm = y >= 105 && y <= 168 ? ease((x - 28 - sleeve) / 28) : 0;
      const u = x - 57, v = y - 116;
      const dx = arm * (reach + c*u - s*v);
      const dy = arm * (5*swing - 9 + s*u + c*v);
      points.push({ u: x/88, v: y/192, du: dx/88, dv: dy/192 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
}

/** Work in the signed cut's rows. Neither attack translates the anchor:
 * the Flanker's moving front is already the simulation's body position. */
export function meleeBendLA8(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const wheel = item.card === 'Cut-in, Pack Flanker';
  if ((!wheel && item.card !== 'Hook, Swarmer') || item.deadAt !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving) ||
      item.stateSince === undefined || item.until === undefined) return;
  const tell = item.state === 'tell', strike = item.state === 'strike';
  if (!tell && !strike && item.state !== 'recover') return;
  const body = wheel ? '/enemy_la8_brazen_eye_wheel' : '/enemy_la8_marble_acolyte';
  // Recovery borrows the strike picture at first, including on a stopped
  // Cut-in. Never infer a second thrust from the picture suffix.
  if (!key.endsWith(body + (tell ? '_tell' : strike ? '_strike' : '')) &&
      !(item.state === 'recover' && key.endsWith(body + '_strike'))) return;
  const now = sink.now ?? item.stateSince;
  if (now < item.stateSince || now > item.until || item.until <= item.stateSince) return;
  const t = (now-item.stateSince)/(item.until-item.stateSince);
  if (!wheel && strike) return swordChop(t);
  if (now === item.until) return;
  const face = Math.sign(w);
  const forward = Math.cos(item.angle), down = Math.sin(item.angle);
  let dx: number, dy: number;
  if (wheel) {
    // Rock around the bottom spoke, not the eye. The rearward rake is
    // already painted into the tell; bank inward on the locked intercept.
    const bank = .16*forward + .08*face;
    if (tell) {
      const load = ease((t-.12)/.58);
      dx = -bank*load*.56;
      dy = .085*load;
    } else if (strike) {
      const sweep = Math.sin(Math.PI*t);
      dx = bank*(.55+.45*sweep);
      dy = .072*down*sweep + .085*ease((t-.67)/.33);
    } else {
      dx = -.11*face*Math.sin(Math.PI*t)*(1-t);
      dy = .085*(1-ease(t/.7));
    }
    return { from: -.045*h, to: -.91*h, dx: h*(dx-.74*Math.sin(rot)), dy: h*dy };
  }

  // Lift the notched tip past the hood, then snap both hands down over
  // the planted hem. Release back to the upright marching cut.
  if (tell) {
    const lift = ease((t-.2)/.54);
    dx = -.105*face*lift;
    dy = .06*ease(t/.2)-.185*lift;
  } else {
    const reset = 1-ease((t-.1)/.68);
    dx = .052*face*reset;
    dy = .102*reset;
  }
  return { from: -.12*h, to: -(tell ? .87 : .57)*h,
    dx: h*(dx-.38*Math.sin(rot)), dy: h*dy };
}
