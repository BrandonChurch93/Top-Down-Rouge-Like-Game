import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3-2*p);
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
  if (now < item.stateSince || now >= item.until) return;
  const t = (now-item.stateSince)/(item.until-item.stateSince);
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
  } else if (strike) {
    const chop = ease(t/.72);
    dx = (.075*forward+.045*face)*(1-.42*chop);
    dy = -.065 + .176*chop + .034*down;
  } else {
    const reset = 1-ease((t-.1)/.68);
    dx = .052*face*reset;
    dy = .102*reset;
  }
  return { from: -.12*h, to: -(tell ? .87 : .57)*h,
    dx: h*(dx-.38*Math.sin(rot)), dy: h*dy };
}
