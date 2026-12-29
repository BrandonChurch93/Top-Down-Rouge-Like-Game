import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { gaitOf } from './pace-clock';

const ease = (t: number) => t*t*(3-2*t);

// Static substitute for the absent tell. Draw the star plate across
// the ribs, keeping the halberd and both greaves on their original pixels.
function loadedPlate(w: number, h: number, rot: number): PictureBend {
  const c = Math.cos(rot), s = Math.sin(rot), unit = Math.abs(w)/141;
  const points = [];
  for (const y of [0, 43, 74, 112, 151, 168, 180, 192]) {
    const rim = y < 112 ? 79 : y === 112 ? 86 : 96;
    for (const x of [0, 46, rim, 109, 141]) {
      const plate = x >= rim && y >= 74 && y <= 168;
      const px = (x-70.5 - (plate ? 21 : 0))*w/141;
      const py = (y-192 - (plate ? 12 : 0))*unit;
      // Undo even the reduced generic lean and squash throughout the hold.
      points.push({ u: x/141, v: y/192,
        du: (px*c + py*s)/w - (x-70.5)/141, dv: (py*c - px*s)/h - (y-192)/192 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 5, points } };
}

// The standing cut guards the ribs. Let the star plate hang outside the
// front boot until R3; a counter jars the shoulder without raising guard.
function loweredPlate(item: WorldItem, now: number, t: number): PictureBend {
  const quiet = item.flags & FLAG.reduceMotion;
  const open = quiet ? 1 : 1 - ease(Math.max(0, 3*t-2));
  const lean = quiet ? 0 : Math.sin(Math.PI*t);
  const age = item.hitAt === undefined ? -1 : now - item.hitAt;
  const hit = quiet || age < 0 ? 0 : 1 - ease(Math.min(1, age/gaitOf(item.look, false).hitTicks));
  const points = [];
  // Both tiers share the 141×192 shield cut. The halberd and soles
  // stay put; the narrow wrist row joins the plate to the pauldron.
  for (const y of [0, 48, 74, 137, 168, 192]) {
    for (const x of [0, 38, 68, 88, 105, 141]) {
      const plate = x >= 88 && y >= 74 && y <= 168 ? 1 : 0;
      const shoulder = x >= 38 && x <= 88 && y <= 74 ? 1 : 0;
      const dx = plate*open*(17 - 5*lean) + shoulder*(6*lean - 9*hit);
      const dy = plate*open*(13 + 5*lean) + shoulder*(8*lean + 5*hit);
      points.push({ u: x/141, v: y/192, du: dx/141, dv: dy/192 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
}

/** Rock the Praetor's painted shield about the planted greaves. The cut
 * already brings the star forward from 56% to 83% of its original width. */
export function shoveBendLA8(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const tell = item.state === 'tell';
  if (item.form === 'regular' && item.card === 'Shield Shove, Heavy Shieldbearer' &&
      item.state === 'recover' && key.endsWith('/enemy_la8_marble_praetor') &&
      item.deadAt === undefined && !(item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) &&
      item.stateSince !== undefined && item.until !== undefined) {
    const now = sink.now ?? item.stateSince;
    if (now >= item.stateSince && now < item.until)
      return loweredPlate(item, now, (now-item.stateSince)/(item.until-item.stateSince));
  }
  const braced = item.form === 'elite' && item.card === 'Braced Shove, elite Heavy Shieldbearer';
  const standing = item.form === 'regular' && item.look === 'enemy_la8_marble_praetor' &&
    key === 'field-la8/enemy_la8_marble_praetor';
  if (braced && (item.glamour || item.flags & FLAG.untargetable)) return;
  if ((!braced && item.card !== 'Shield Shove, Heavy Shieldbearer') || (!tell && item.state !== 'strike') ||
      (!standing && !key.endsWith('/enemy_la8_marble_praetor' + (tell ? '_tell' : '_strike'))) ||
      item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.leaving) ||
      item.stateSince === undefined || item.until === undefined) return;
  const now = sink.now ?? item.stateSince;
  if (now < item.stateSince || now >= item.until) return;
  if (!braced && item.flags & FLAG.reduceMotion) {
    if (standing && tell && !item.glamour && !(item.flags & FLAG.untargetable) && w && h)
      return loadedPlate(w, h, rot);
    return;
  }
  const t = item.flags & FLAG.reduceMotion ? .8 : (now-item.stateSince)/(item.until-item.stateSince);

  // Lower the top edge, load the back heel, then hold across the chest.
  // The shove lands on strike zero. Finish over the forward knee, not
  // through the recovery frames that briefly reuse the strike picture.
  const load = ease(Math.min(1, Math.max(0, (t-.18)/.5)));
  const punch = ease(Math.min(1, t/.55));
  const reach = tell ? -.126*load : .09 + .076*punch;
  const sinkIn = tell ? .065*ease(Math.min(1, t/.2)) - .052*load
    : .042*t + (braced ? .055*ease(Math.max(0, 4*t-3)) : 0);

  // Subtract the generic lean at the star's row. The locked angle is in
  // world space, so a left-facing cut must not flip the attack a second time.
  // The standing star stays at (109,112) on the 141×192 cut. Move it
  // from its resting place; it has no painted extension to redirect.
  const row = standing ? 80/192 : braced ? (tell ? .44 : .51) : (tell ? .43 : .49);
  const star = (standing ? 38.5/141 : tell ? .06 : braced ? .31 : .33)*w;
  // The strike cut already extends the shield sideways. Project that
  // reach too, or a vertical shove punches across the locked cone.
  // Spread the correction down to the planted sole on steep approaches.
  const forward = Math.cos(item.angle);
  const target = standing ? star + h*reach*forward : (h*reach + Math.abs(star))*forward;
  return {
    from: -.19*h*Math.abs(forward), to: -row*h,
    dx: target - row*h*Math.sin(rot) - star*Math.cos(rot),
    dy: h*(sinkIn + reach*Math.sin(item.angle)) - star*Math.sin(rot) - row*h*(1-Math.cos(rot)),
  };
}
