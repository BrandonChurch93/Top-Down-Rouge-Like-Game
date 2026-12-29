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

export function boltBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const strike = item.state === 'strike';
  if ((!strike && item.state !== 'recover') || item.card !== 'Single Bolt, Skirmisher' ||
      (item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
      item.deadAt !== undefined || item.glamour || item.pale !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      sink.now === undefined || item.stateSince === undefined || item.until === undefined ||
      sink.now < item.stateSince || sink.now >= item.until ||
      (item.heldUntil !== undefined && sink.now < item.heldUntil)) return;
  const base = (key.startsWith('field-la7-tough/') ? 'field-la7-tough/' : 'field-la7/') + 'enemy_la7_will_o_wisp';
  if (key !== base + '_strike' && (strike || key !== base)) return;

  // The painted cage opens on S1. Below its lower rail the shroud snaps
  // back, then curls up behind the cast. Leave rangedLA7's eyes and lip rigid.
  const p = (sink.now - item.stateSince) / (item.until - item.stateSince);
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
