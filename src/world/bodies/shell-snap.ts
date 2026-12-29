import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Foot lock, working row and reach on each painted parent. The coiled
// leech bends lower than the raised fists of the Husk or the Idol's frame.
const hinges: Record<string, [number, number, number]> = {
  enemy_la2_bramble_pod: [0.23, 0.62, 0.21],
  enemy_la3_leech_broodmother: [0.29, 0.78, 0.27],
  enemy_la4_sand_wraith: [0.25, 0.66, 0.18],
  enemy_la5_frost_revenant: [0.27, 0.7, 0.19],
  enemy_la6_ember_husk: [0.32, 0.73, 0.24],
  enemy_la7_glamour_changeling: [0.29, 0.64, 0.18],
  enemy_la8_shattered_idol: [0.28, 0.69, 0.17],
};
const ease = (v: number) => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

// The orange cleft sits higher in the strike cut. Pull its two lips apart
// around the seeds, leaving the crown and the four roots on the base bend.
function podLips(tell: boolean, t: number): NonNullable<PictureBend['pins']> {
  const top = tell ? .33 : .21;
  const bottom = tell ? .58 : .44;
  const gap = tell ? .042 * ease((t - .24) / .42)
    : .022 - .09 * ease(t * 2) + .057 * ease((t - .5) * 2);
  const points = [];
  for (const v of [0, top, bottom, .77, 1]) {
    const lip = v === top ? -gap : v === bottom ? gap : 0;
    for (const u of [0, .29, .5, .68, .82, 1]) {
      const weight = u === .68 ? 1 : u === .5 || u === .82 ? .5 : 0;
      points.push({ u, v, du: 0, dv: lip * weight });
    }
  }
  return { columns: 6, points };
}

// On the standing 185 × 192 cut the orange cleft runs from the crown
// down to the lower husk. Hold the plates apart, not the four roots.
const quietPod = {
  columns: 6,
  points: [0, 44, 97, 139, 192].flatMap(y => [0, 56, 96, 121, 153, 185].map(x => {
    const open = y === 44 || y === 97;
    const lip = x === 96 || x === 121 ? 1 : x === 56 || x === 153 ? .5 : 0;
    return { u: x/185, v: y/192, du: open ? (x - 108) * .32/185 : 0,
      dv: open ? (y === 44 ? -14 : 14) * lip/192 : 0 };
  })),
};

export function ambushSnap(item: WorldItem): boolean {
  // Even the parent carries a splitter bag, so fieldRecruit is absent.
  return item.form === 'event' && item.splitterAge === undefined && item.look === 'enemy_la7_glamour_changeling' &&
    item.card === 'Shell Snap, Splitter';
}

// Both Glade tiers share the 186 x 192 tell. Turn the mirror over the
// silver mask about the cuff, not about the boots with the torso. The
// narrow seam above the cuff runs through clear air beside the cheek.
function mirrorGuard(t: number): NonNullable<PictureBend['pins']> {
  const turn = -.99 * ease((t - .09) / .48);
  const c = Math.cos(turn) - 1, s = Math.sin(turn);
  const points = [];
  for (const y of [0, 30, 68, 79, 88, 101, 192]) {
    const seam = y < 79 ? 154 : y === 79 ? 151 : 146;
    const grip = 1 - ease((y - 79) / 22);
    for (const x of [0, seam, seam + 5, 173, 186]) {
      const weight = x > seam ? grip : 0;
      const u = x - 157, v = y - 87;
      points.push({ u: x / 186, v: y / 192,
        du: weight * (c * u - s * v) / 186, dv: weight * (s * u + c * v) / 192 });
    }
  }
  return { columns: 5, points };
}

/** Regular Shell Snap has no floor mark. Bend the tell/strike cuts, not
 * the whole sprite, and use the act's bearing even after the rider dodges. */
export function shellSnapBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.card !== 'Shell Snap, Splitter' || (item.form !== 'regular' && !ambushSnap(item)) || item.kind !== 'enemy' ||
      item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.leaving) ||
      item.stateSince === undefined || item.until === undefined || item.until <= item.stateSince ||
      !key.includes('/' + item.look) || !w || !(h > 0)) return;
  const hinge = hinges[item.look];
  if (!hinge) return;
  const [foot, working, reach] = hinge;
  const t = ((sink.now ?? item.stateSince) - item.stateSince) / (item.until - item.stateSince);
  if (item.flags & FLAG.reduceMotion) {
    if (item.state !== 'tell' || t < 0 || t >= 1 || key !== 'field-la2/enemy_la2_bramble_pod') return;
    return { from: 0, to: 0, dx: 0, dy: 0, pins: quietPod };
  }
  let drive: number, lift: number;
  if (item.state === 'tell') {
    // Root brace, open, hold the loaded silhouette for the last third.
    const brace = ease(t / 0.24), open = ease((t - 0.24) / 0.42);
    drive = 0.19 * brace - 0.93 * open;
    lift = 0.05 * brace - 0.12 * open;
  } else if (item.state === 'strike') {
    // The first live tick already hits. Close hard, then spring partway back.
    const close = ease(t / 0.34), release = ease((t - 0.46) / 0.54);
    drive = 0.77 + 0.23 * close - 0.66 * release;
    lift = 0.04 + 0.035 * close - 0.02 * release;
  } else if (item.state === 'recover') {
    const centre = ease(t / 0.64);
    drive = 0.34 * (1 - centre);
    lift = 0.055 * (1 - ease((t - 0.25) / 0.75));
  } else return;

  // The field painter already leans around the toes. Remove that row's
  // horizontal travel so vertical bites don't veer with sprite facing.
  const push = h * reach * drive;
  const lips = item.look === 'enemy_la2_bramble_pod' &&
    (item.state === 'tell' || item.state === 'strike') && key.endsWith('_' + item.state);
  const mirror = item.look === 'enemy_la7_glamour_changeling' && item.state === 'tell' && key.endsWith('_tell');
  return { from: -foot * h, to: -working * h,
    ...(mirror ? { pins: mirrorGuard(t) } : {}),
    ...(lips ? { pins: podLips(item.state === 'tell', t) } : {}),
    dx: push * Math.cos(item.angle) - Math.sin(rot) * working * h,
    dy: push * Math.sin(item.angle) + lift * h };
}
