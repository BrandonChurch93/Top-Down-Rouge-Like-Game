import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const archer = 'enemy_la2_thorn_archer';

function ease(t: number): number {
  const s = Math.max(0, Math.min(1, t));
  return s*s*(3 - 2*s);
}

// The resident 177x192 painting carries its own arrow. Separate the
// nocking glove from the bow arm, keeping the mask and belt planted.
function paintedBow(draw: number, loose: boolean): PictureBend['pins'] {
  const xs = [0, 45, 81, 100, 116, 151, 177];
  const points = [0, 43, 59, 81, 101, 148, 192].flatMap(y => xs.map(x => {
    const glove = x === 81 || x === 100;
    const arm = y === 59 || y === 81;
    const shift = glove && arm ? 7 - 17*draw
      : x >= 116 && y < 148 ? (arm ? 10 : 4)*draw - 5 : 0;
    // Flatten the overhang beyond the grip on the projectile's first tick.
    const tip = loose && x === 177 ? 26 : 0;
    return { u: x/177, v: y/192, du: (shift-tip)/177, dv: 0 };
  }));
  return { columns: xs.length, points };
}

export function boltBendLA2(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.look !== archer || item.card !== 'Single Bolt, Skirmisher' ||
      (item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
      item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion)) return;
  const { stateSince, until, state } = item, now = sink.now;
  if (stateSince === undefined || until === undefined || now === undefined || !(now >= stateSince && now < until)) return;
  const t = (now - stateSince)/(until - stateSince);
  const released = key.endsWith('/' + archer + '_strike');
  const resident = item.form === 'regular' && key.endsWith('/' + archer);
  if (state === 'tell' && (resident || (item.form === 'regular' && key.endsWith('/' + archer + '_tell')))) {
    return { from: 0, to: 0, dx: 0, dy: 0, pins: paintedBow(ease(t*1.5), false) };
  }
  let reach: number, drop: number;
  // rangedLA2 already draws the cocked string against the unbent tell.
  if (state === 'strike' && (released || resident)) {
    // The painted string springs straight on S1. Pull the shoulder back
    // behind the grip on S2, then lift the quiver on S3.
    const recoil = ease(2.4*t - .25), settle = ease(3*t - 2);
    reach = .064 - .162*recoil + .05*settle;
    drop = -.015 - .046*recoil + .076*settle;
  } else if (state === 'recover' && (released || key.endsWith('/' + archer))) {
    // Recovery starts on the held release cut and finishes on the nocked
    // one. Keep one clock through the swap; reach back and stand upright.
    const lower = ease(3*t), reset = ease(2*t - 1);
    reach = (-.048 - .047*ease(2*t))*(1-reset);
    drop = (.015 + .105*lower)*(1-reset);
  } else return;

  // Both 177x192 coats have the leaf belt at row 124 and grip at row 69.
  // Take the generic lunge out at the grip; keep the planted legs intact.
  const shoulder = h*123/192;
  const c = Math.cos(rot), s = Math.sin(rot);
  return {
    ...(resident && (state === 'strike' || now - stateSince < 6) ? { pins: paintedBow(0, true) } : {}),
    from: -h*68/192, to: -shoulder,
    dx: w*reach*c - (shoulder + h*drop)*s,
    dy: w*reach*s + h*drop*c - shoulder*(1-c),
  };
}
