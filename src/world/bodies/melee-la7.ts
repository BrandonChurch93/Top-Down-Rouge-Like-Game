import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { frameInfo } from '../sheets/pack';
import { settingNumber } from '../../data/settings';

const ease = (v: number): number => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

// On the standing 169 × 192 cut the fist is at (73,108), the hooked
// point at (162,117). Move the point through the locked fan from the
// first damage tick; the shoe below the shaft stays on its support row.
function standingHook(item: WorldItem, p: number, x: number, y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const tell = item.state === 'tell', strike = item.state === 'strike';
  if ((!tell && !strike && item.state !== 'recovery' && item.state !== 'recover') || !w || !h) return;
  const face = Math.sign(w);
  const sweep = strike ? ease(p * 1.2) : 1;
  const bearing = item.angle + face * (.6 * sweep - .3);
  const front = item.form === 'giant' ? settingNumber('enemy_giant_hurt_radius_L') : item.size;
  const reach = h * (.25 + .055 * Math.sin(Math.PI * sweep));
  const weight = strike ? 1 : tell ? ease(p * 1.6) : 1 - ease(p * 1.6);
  const dx = tell ? -.12 * h * Math.cos(item.angle) : item.x - x + front * Math.cos(item.angle) + reach * Math.cos(bearing);
  const dy = tell ? -.12 * h * Math.sin(item.angle) : item.y - y + front * Math.sin(item.angle) + reach * Math.sin(bearing);
  const c = Math.cos(rot), s = Math.sin(rot);
  const du = ((dx*c + dy*s)/w - (tell ? 0 : 162/169 - .5)) * weight;
  const dv = ((dy*c - dx*s)/h - (tell ? 0 : 117/192 - 1)) * weight;
  const points = [];
  for (const py of [0, 52, 78, 100, 117, 142, 162, 192]) {
    for (const px of [0, 35, 73, 112, 142, 151, 162, 169]) {
      const arm = ease((px - 35)/127);
      const blade = ease((px - 142)/9);
      const share = arm * ease((py - 52)/26) * (1 - ease((py - 117)/45) * (1 - blade));
      points.push({ u: px/169, v: py/192, du: du*share, dv: dv*share });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 8, points } };
}

// The standing hound's teeth are high above its front paw. Pivot the
// bound about the nose (187,55), not the foot. The regular's swept box
// ends at its centre; the giant's capsule reaches one radius farther.
function standingBite(item: WorldItem, p: number, w: number, h: number, rot: number): PictureBend | undefined {
  const tell = item.state === 'tell', strike = item.state === 'strike';
  if ((!tell && !strike && item.state !== 'recovery' && item.state !== 'recover') || !w || !h) return;
  const load = tell ? ease(p/.76) : strike ? 1 : 1-ease(p/.72);
  const spring = strike ? Math.sin(Math.PI*p) : 0;
  const face = Math.sign(w), aim = item.angle-rot;
  const turn = load*Math.atan2(face*Math.sin(aim), face*Math.cos(aim));
  const c = Math.cos(turn), s = Math.sin(turn);
  const front = item.form === 'giant' ? settingNumber('enemy_giant_hurt_radius_L') : 0;
  const reach = front - (tell ? .13*h : 0);
  const noseX = (1-load)*91*w/192 + load*reach*Math.cos(aim);
  const noseY = (1-load)*-95*h/150 + load*reach*Math.sin(aim);
  const points = [];
  for (const y of [0, 24, 40, 55, 72, 95, 122, 150]) {
    for (const x of [0, 48, 98, 126, 147, 165, 192]) {
      const neck = ease((x-126)/39);
      const legs = ease((y-72)/78);
      // Level the eye to the teeth; tuck the paws and bunch the hind
      // legs until the leap stretches out. The eye is at (172,45).
      const back = ease((126-x)/78);
      const along = (x-187 + load*(back*(19-25*spring)-legs*21))*w/192;
      const pitch = neck*Math.min(16, (187-x)*10/15);
      const across = (y-55 + load*(pitch-legs*34))*h/150;
      points.push({ u: x/192, v: y/150,
        du: (noseX+c*along-s*across)/w - (x-96)/192,
        dv: (noseY+s*along+c*across)/h - (y-150)/150 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 7, points } };
}

// Freeze the loaded silhouette in world space. Even in reduced motion the
// field applies a small changing lean and vertical squash to the canvas.
function fixedWarning(item: WorldItem, dog: boolean, w: number, h: number, rot: number): PictureBend | undefined {
  const height = Math.abs(w) * (dog ? 150/192 : 192/169);
  const phase = item.state === 'tell' ? 1 : .5;
  const pose = dog ? standingBite(item, phase, w, height, 0)
    : standingHook(item, phase, item.x, item.y, w, height, 0);
  if (!pose?.pins || !h) return;
  const c = Math.cos(rot), s = Math.sin(rot);
  const points = pose.pins.points.map(({ u, v, du, dv }) => {
    const x = (u-.5+du)*w, y = (v-1+dv)*height;
    return { u, v, du: (x*c+y*s)/w-(u-.5), dv: (y*c-x*s)/h-(v-1) };
  });
  return { ...pose, pins: { columns: pose.pins.columns, points } };
}

export function meleeBendLA7(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const dog = item.card === 'Cut-in, Pack Flanker';
  // A helper Ring-Weaver's Redcaps inherit its form, not the wave's.
  const body = dog ? 'enemy_la7_gloam_hound' : 'enemy_la7_redcap_cutthroat';
  const reinforcement = (item.form === 'helper' || item.form === 'event') && item.look === body;
  if (item.glamour || item.pale !== undefined || item.deadAt !== undefined ||
      item.flags & (FLAG.leaving | FLAG.stunned) ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined ||
      item.until <= item.stateSince) return;
  const p = (sink.now - item.stateSince) / (item.until - item.stateSince);
  if (p < 0 || p >= 1) return;
  const plain = item.form === 'regular' && item.look === body && key === 'field-la7/' + body &&
    (dog || item.card === 'Hook, Swarmer') && (item.state === 'tell' || item.state === 'strike');
  if (item.flags & FLAG.reduceMotion)
    return plain && item.heldSince === undefined ? fixedWarning(item, dog, w, h, rot) : undefined;
  if (item.form === 'giant' && item.look === 'enemy_la7_giant_gloam_hound' &&
      item.card === 'Giant Cut-in, inherited giant Pack Flanker move' && key === 'field-la7/enemy_la7_gloam_hound')
    return standingBite(item, p, w, h, rot);
  if (dog && item.form === 'regular' && key === 'field-la7/enemy_la7_gloam_hound' &&
      (item.state !== 'recover' || !frameInfo(key + '_strike')))
    return standingBite(item, p, w, h, rot);
  if (item.form === 'giant' && item.look === 'enemy_la7_giant_redcap_cutthroat' &&
      item.card === 'Giant Hook, inherited giant Swarmer move' && key === 'field-la7/enemy_la7_redcap_cutthroat')
    return standingHook(item, p, x, y, w, h, rot);
  if ((!dog && item.card !== 'Hook, Swarmer') || (item.form !== 'regular' && !reinforcement)) return;
  if (!dog && (plain && item.heldSince === undefined || reinforcement) && key === 'field-la7/enemy_la7_redcap_cutthroat')
    return standingHook(item, p, x, y, w, h, rot);
  const base = (key.startsWith('field-la7-tough/') ? 'field-la7-tough/' : 'field-la7/') + body;
  const tell = item.state === 'tell', strike = item.state === 'strike';
  const paleHunt = dog && item.form === 'helper' && key === base;
  if (tell ? !paleHunt && key !== base + '_tell' : strike ? !paleHunt && key !== base + '_strike' :
      item.state !== 'recover' || (key !== base && key !== base + '_strike')) return;

  let reach: number, drop: number;
  if (dog) {
    // The muzzle is just above the paws in both action cuts. Coil the
    // ribs over planted toes; the sim alone translates the lane's front.
    if (tell) {
      const plant = ease(p * 4), gather = ease((p - .24) / .46);
      reach = .062 * plant - .15 * gather;
      drop = .024 * plant + .063 * gather;
    } else if (strike) {
      const spring = ease(p / .38), tuck = ease((p - .61) / .39);
      reach = .028 + .11 * spring - .15 * tuck;
      drop = .022 - .096 * spring + .124 * tuck;
    } else {
      // Root and walls enter the same skid even on a held strike cut.
      const skid = ease(p / .32), reset = ease((p - .32) / .68);
      reach = (-.012 - .064 * skid) * (1 - reset);
      drop = (.05 + .021 * skid) * (1 - reset);
    }
  } else if (tell) {
    // Draw the low pruning hook back to the hip without moving the boots.
    const crouch = ease(p / .29), twist = ease((p - .26) / .42);
    reach = .035 * crouch - .167 * twist;
    drop = .094 * crouch - .038 * twist;
  } else if (strike) {
    // The raised blade curls above the fist. Lift through centre, then
    // cross the brow rather than following the Hound's straight thrust.
    const cut = ease(p / .58), cross = ease((p - .48) / .52);
    reach = .016 + .123 * cut - .105 * cross;
    drop = .067 - .149 * cut - .024 * cross;
  } else {
    const pitch = ease(p / .33), reset = ease((p - .33) / .67);
    reach = (.034 + .044 * pitch) * (1 - reset);
    drop = (-.106 + .198 * pitch) * (1 - reset);
  }
  const from = dog ? -.04 : -.17;
  const to = dog ? -.29 : strike || (!tell && key !== base) ? -.65 : -.39;
  if (dog && tell) {
    // Cut-in has no lane paint. Pull the ribs back horizontally, not
    // against the vertical aim: that lifted the nose on a downhill lock.
    // The standing Hunt cut has its muzzle high and the extended paw
    // directly below it. End the pitch above the paw until the crouch loads.
    const pitch = .14 * Math.sin(item.angle);
    const points = [];
    for (const v of [0, 1 + to, 1 + from, 1]) {
      for (const u of [0, .61, .82, 1]) {
        const jaw = paleHunt && v >= .71 ? 0 : u === 1 ? 1 : u === .82 && v < .9 ? .48 : 0;
        points.push({ u, v, du: 0, dv: jaw * pitch });
      }
    }
    return { from: from * h, to: to * h, pins: { columns: 4, points },
      dx: h * (reach * Math.cos(item.angle) - drop * Math.sin(rot)),
      dy: h * drop * Math.cos(rot) };
  }
  // Reach is in the locked world bearing. Drop follows the painted body,
  // including the mirrored lean of the field cut.
  return { from: from * h, to: to * h,
    dx: h * (reach * Math.cos(item.angle) - drop * Math.sin(rot)),
    dy: h * (reach * Math.sin(item.angle) + drop * Math.cos(rot)) };
}
