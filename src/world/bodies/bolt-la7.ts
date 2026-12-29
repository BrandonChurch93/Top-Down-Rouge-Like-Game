import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { settingNumber } from '../../data/settings';

function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

// S1's iron bridge between the two lit eyes, in the same cut as rangedLA7.
export const wispSocket = { u: 123, v: 103.5 };

export function wispLaunch(w: number, h: number, rot: number, phase: number, quiet: boolean) {
  // Plant the cage over the first shot shadow, then ease into the shroud recoil.
  const across = (wispSocket.u / 162 - .5) * w;
  const height = settingNumber('shot_flight_height_L');
  const up = Math.sqrt(Math.max(0, height * height - across * across));
  const startH = up / (1 - wispSocket.v / 280);
  const startRot = -Math.atan2(across, up);
  const t = quiet ? 0 : ease(phase * 2);
  return { h: startH + (h - startH) * t, rot: startRot + (rot - startRot) * t };
}

// The 111x192 standing lantern has its own eye bar. Move the cage as one
// piece above the lower rail, letting the trailing cloth lag behind it.
function standingCast(angle: number, strike: boolean, p: number, w: number, h: number, rot: number): PictureBend {
  const scale = Math.abs(w) / 111, c = Math.cos(rot), s = Math.sin(rot);
  const lock = strike ? 1 : ease(p * 3);
  const load = strike ? 0 : lock * (1 - ease((p - .72) / .28));
  const recoil = strike ? ease(p * 2) : 0;
  const cage = -21 * load - 9 * recoil;
  const tail = 9 * load - 28 * recoil + 14 * ease(2 * p - 1) * recoil;
  const height = settingNumber('shot_flight_height_L');
  const cols = [0, 23, 74, 111];
  const points = [0, 70, 113, 181, 192].flatMap(row => cols.map(col => {
    const u = col / 111, v = row / 192;
    const cloth = ease((row - 113) / 68);
    const travel = scale * (cage + (tail - cage) * cloth);
    // Cancel the shared tilt so the first live bolt starts between the eyes.
    const x = (col - 74) * w / 111 + travel * Math.cos(angle);
    const y = (row - 70) * scale - height + travel * Math.sin(angle) - 9 * scale * recoil * cloth;
    return { u, v, du: lock * ((c*x + s*y)/w - (u - .5)), dv: lock * ((c*y - s*x)/h - (v - 1)) };
  }));
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: cols.length, points } };
}

export function boltBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const strike = item.state === 'strike';
  if ((!strike && item.state !== 'recover' && item.state !== 'tell') || item.card !== 'Single Bolt, Skirmisher' ||
      (item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
      item.deadAt !== undefined || item.glamour || item.pale !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      sink.now === undefined || item.stateSince === undefined || item.until === undefined ||
      sink.now < item.stateSince || sink.now >= item.until ||
      (item.heldUntil !== undefined && sink.now < item.heldUntil)) return;
  const base = (key.startsWith('field-la7-tough/') ? 'field-la7-tough/' : 'field-la7/') + 'enemy_la7_will_o_wisp';
  const p = (sink.now - item.stateSince) / (item.until - item.stateSince);
  if (key === base && item.form === 'regular' && item.look === 'enemy_la7_will_o_wisp' &&
      (strike || item.state === 'tell') && w && h) return standingCast(item.angle, strike, p, w, h, rot);
  if (item.state === 'tell' || (key !== base + '_strike' && (strike || key !== base))) return;

  // The painted cage opens on S1. Below its lower rail the shroud snaps
  // back, then curls up behind the cast. Leave rangedLA7's eyes and lip rigid.
  let trail: number, lift: number;
  if (strike) {
    const kick = ease(p * 2), curl = ease(2 * p - 1);
    trail = -.055 - .135 * kick + .11 * curl;
    lift = .012 + .066 * ease((p - .28) / .72);
  } else {
    // Carry the curl through the retained strike cut, swing under the
    // lantern, then damp out instead of leaning the whole cage like a bowman.
    const fall = ease(p * 3), swing = ease((p - .3) / .38), rest = 1 - ease((p - .68) / .32);
    trail = (-.08 + .19 * fall - .14 * swing) * rest;
    lift = (.078 - .11 * fall + .043 * swing) * rest;
  }
  const x = w * trail, y = -h * lift;
  return { from: -.42 * h, to: -.06 * h,
    dx: x * Math.cos(rot) - y * Math.sin(rot), dy: x * Math.sin(rot) + y * Math.cos(rot) };
}
