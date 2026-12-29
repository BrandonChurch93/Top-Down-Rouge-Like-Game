import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { settingNumber } from '../../data/settings';

// Resident Ram and G3. Separate the bronze head at the
// glove with repeated UV seams: no stretched triangles across the tabard.
export function lancerPoint(item: WorldItem, key: string, w: number, h: number, rot: number): PictureBend | undefined {
  const base = 'field-la8/enemy_la8_dawn_lancer';
  // Grip, blade bounds and point on each 192x127 painting.
  const cut = key === base ? [116, 45, 33, 55, 190, 40] as const
    : key === base + '_tell' ? [117, 63, 53, 72, 190, 61] as const
    : key === base + '_strike' ? [124, 70, 62, 82, 188, 76] as const : undefined;
  if (!cut || !w || !h) return;
  const [grip, row, top, bottom, tip, end] = cut;
  const sx = w/192, sy = h/127;
  // Undo the field lean and signed scale before turning the blade. During
  // travel it stays high; on contact its target is the ring, not the feet.
  const aim = item.angle - rot;
  const planted = item.state === 'slam' || item.state === 'recovery';
  const length = planted ? settingNumber('enemy_giant_hurt_radius_L') : (tip-grip)*Math.abs(sx);
  const dx = length*Math.cos(aim) - (planted ? (grip-96)*sx : 0);
  const dy = length*Math.sin(aim) - (planted ? (row-127)*sy : 0);
  const normal = Math.sign(w)/Math.max(.001, Math.hypot(dx,dy));
  const points = [];
  for (const [j,y] of [0, top, top, bottom, bottom, 127].entries()) {
    for (const [i,x] of [0, grip, grip, 192].entries()) {
      const blade = i >= 2 && (j === 2 || j === 3);
      const along = (x-grip)/(tip-grip), across = (y-row-along*(end-row))*sy;
      points.push({ u: x/192, v: y/127,
        du: blade ? (along*dx-across*dy*normal)/w - (x-grip)/192 : 0,
        dv: blade ? (along*dy+across*dx*normal)/h - (y-row)/127 : 0 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 4, points } };
}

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

// The resident Acolyte grips the upright blade at (61,81). Close the
// folds behind it, then lay the blade over the gloves so a downward
// hook crosses the robe instead of disappearing behind it.
function standingHook(item: WorldItem, t: number, w: number, h: number, rot: number): PictureBend {
  const tell = item.state === 'tell', strike = item.state === 'strike';
  const face = Math.sign(w), aim = item.angle - rot;
  const load = tell ? ease(t/.7) : strike ? 1 : 1-ease((t-.15)/.68);
  const reach = tell ? -.07*load : .14*load;
  const drop = tell ? .14*load : strike ? .072 : .072*load;
  const dx = reach*h*Math.cos(aim)/w, dy = drop + reach*Math.sin(aim);
  const points = [];
  const blade = [[38, 60, 63], [52, 52, 69], [81, 52, 69]] as const;
  const rows = [[0,52,69], [38,60,63], ...blade, [81,52,69], [106,52,69], [146,52,69], [192,52,69]] as const;
  for (const [i,[y,left,right]] of rows.entries()) {
    for (const x of [0, 26, left, right, 88]) {
      const arm = ease((x-26)/26)*ease((y-38)/43)*(1-ease((y-106)/40));
      const fold = i >= 2 && i < 2+blade.length && (x === left || x === right) ? 61-x : 0;
      points.push({ u: x/88, v: y/192, du: fold/88 + dx*arm, dv: dy*arm });
    }
  }
  // Two zero-area rows separate the blade from the bottom hem in the
  // indexed mesh. Its live sweep follows the same arc as hookLA8.
  for (const y of [192, 38]) for (let i = 0; i < 5; i++)
    points.push({ u: 61/88, v: y/192, du: 0, dv: 0 });
  const angle = strike ? aim + (t-.5)*.64 : -Math.PI/2 + face*load*(tell ? 1.04 : 2.06);
  const c = Math.cos(angle), s = Math.sin(angle);
  for (const [y,left,right] of blade) for (let i = 0; i < 5; i++) {
    const x = left + (right-left)*i/4;
    const along = (81-y)*h/192, across = (x-61)*w/88;
    points.push({ u: x/88, v: y/192, du: dx+(along*c-across*s)/w-(x-61)/88,
      dv: dy+(along*s+across*c)/h+(81-y)/192 });
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 5, points } };
}

// Only the upright 153x192 field painting is guaranteed during Resume.
// Turn its rim around the axle, not the foot. The pupil inside the brass
// bezel follows the locked lane even when the rider crosses behind it.
function standingRoll(item: WorldItem, t: number, w: number, h: number, rot: number): PictureBend {
  const turn = item.state === 'tell' ? -.23 * ease(t * 2) + .15 * ease((t - .5) * 3)
    : item.state === 'strike' ? -.08 + .43 * ease(t) : .35;
  const c = Math.cos(turn) - 1, s = Math.sin(turn);
  const aim = item.angle - rot;
  const points = [];
  for (const y of [0, 56, 80, 96, 112, 136, 192]) {
    for (const x of [0, 49, 72, 89, 106, 129, 153]) {
      const eye = x === 89 && y === 96;
      const rim = Math.max(Math.abs(x-89), Math.abs(y-96)) >= 40;
      const dx = rim ? (x-76)*c - (y-96)*s : 0;
      const dy = rim ? (x-76)*s + (y-96)*c : 0;
      points.push({ u: x/153, v: y/192,
        du: eye ? .032*h*Math.cos(aim)/w : dx/153,
        dv: eye ? .032*Math.sin(aim) : dy/192 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 7, points } };
}

/** Work in the signed cut's rows. Neither attack translates the anchor:
 * the Flanker's moving front is already the simulation's body position. */
export function meleeBendLA8(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form === 'giant' && item.look === 'enemy_la8_giant_dawn_lancer' && item.card === 'G3' &&
      (item.state === 'tell' || item.state === 'strike' || item.state === 'slam' || item.state === 'recovery') &&
      item.deadAt === undefined && !(item.flags & (FLAG.stunned | FLAG.leaving)))
    return lancerPoint(item, key, w, h, rot);
  const wheel = item.card === 'Cut-in, Pack Flanker';
  if (item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving) ||
      item.stateSince === undefined || item.until === undefined) return;
  const tell = item.state === 'tell', strike = item.state === 'strike';
  const now = sink.now ?? item.stateSince;
  if (now < item.stateSince || now > item.until || item.until <= item.stateSince) return;
  const t = (now-item.stateSince)/(item.until-item.stateSince);
  if (key === 'field-la8/enemy_la8_marble_acolyte' && w && h) {
    const giant = item.form === 'giant' && item.look === 'enemy_la8_giant_marble_acolyte' &&
      item.card === 'Giant Hook, inherited giant Swarmer move' && (tell || strike || item.state === 'recovery');
    const regular = item.form === 'regular' && item.look === 'enemy_la8_marble_acolyte' &&
      item.card === 'Hook, Swarmer' && (tell || strike);
    // The regular Hook has no ground mark. Hold the loaded sword, then
    // the centre of the locked cut, without animating either pose.
    if (item.flags & FLAG.reduceMotion) return regular ? standingHook(item, tell ? 1 : .5, w, h, rot) : undefined;
    if (giant || regular) return standingHook(item, t, w, h, rot);
  }
  if (key === 'field-la8/enemy_la8_brazen_eye_wheel' && now < item.until && w) {
    const giant = item.form === 'giant' && item.look === 'enemy_la8_giant_brazen_eye_wheel' &&
      (tell || strike || item.state === 'crouch');
    const regular = wheel && item.form === 'regular' && item.look === 'enemy_la8_brazen_eye_wheel' &&
      (tell || strike);
    // The unmarked Cut-in needs its bank and aimed pupil before the rush.
    if (item.flags & FLAG.reduceMotion) return regular && tell ? standingRoll(item, .5, w, h, rot) : undefined;
    if (giant || regular) return standingRoll(item, t, w, h, rot);
  }
  if (item.flags & FLAG.reduceMotion) return;
  if (!wheel && item.card !== 'Hook, Swarmer') return;
  if (!tell && !strike && item.state !== 'recover') return;
  const body = wheel ? '/enemy_la8_brazen_eye_wheel' : '/enemy_la8_marble_acolyte';
  // Recovery borrows the strike picture at first, including on a stopped
  // Cut-in. Never infer a second thrust from the picture suffix.
  if (!key.endsWith(body + (tell ? '_tell' : strike ? '_strike' : '')) &&
      !(item.state === 'recover' && key.endsWith(body + '_strike'))) return;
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
