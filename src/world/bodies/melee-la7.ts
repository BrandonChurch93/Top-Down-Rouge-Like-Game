import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const ease = (v: number): number => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

export function meleeBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, _w: number, h: number, rot: number): PictureBend | undefined {
  const dog = item.card === 'Cut-in, Pack Flanker';
  // A helper Ring-Weaver's Redcaps inherit its form, not the wave's.
  const body = dog ? 'enemy_la7_gloam_hound' : 'enemy_la7_redcap_cutthroat';
  const reinforcement = (item.form === 'helper' || item.form === 'event') && item.look === body;
  if ((!dog && item.card !== 'Hook, Swarmer') || (item.form !== 'regular' && !reinforcement) ||
      item.glamour || item.pale !== undefined || item.deadAt !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.leaving | FLAG.stunned) ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined ||
      item.until <= item.stateSince) return;
  const p = (sink.now - item.stateSince) / (item.until - item.stateSince);
  if (p < 0 || p >= 1) return;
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
