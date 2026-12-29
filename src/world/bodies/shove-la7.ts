import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const knight = 'field-la7/enemy_la7_blackthorn_knight';
const chalk = 'field-la7-tough/enemy_la7_blackthorn_knight';
const ease = (t: number): number => {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
};

export function shoveBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'regular' && !(item.form === 'helper' && item.fieldRecruit)) return;
  if (item.card !== 'Shield Shove, Heavy Shieldbearer' ||
      item.deadAt !== undefined || item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving) ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const p = (sink.now - item.stateSince) / (item.until - item.stateSince);
  if (!(p >= 0 && p < 1) || item.until <= item.stateSince) return;
  const base = key.startsWith(chalk) ? chalk : knight;
  let reach: number, drop: number, lowerRim = 0, tilt = 0, lag = 0;
  if (item.state === 'tell' && key === base + '_tell') {
    // Lower the top spiral, rock back, then lock the slab under the chin.
    const lower = ease(p * 4), brace = ease((p - .24) / .38), tuck = ease((p - .62) / .16);
    reach = .036 * lower - .14 * brace + .035 * tuck;
    drop = .08 * lower - .11 * brace + .058 * tuck;
    lowerRim = .075 * lower - .067 * brace;
    tilt = .048 * brace;
  } else if (item.state === 'strike' && key === base + '_strike') {
    const punch = ease(p / .55), settle = ease((p - .55) / .45);
    reach = .045 + .145 * punch - .045 * settle;
    drop = .048 - .06 * punch + .052 * settle;
    lag = .022 + .064 * punch - .048 * settle;
  } else if (item.state === 'recover' && (key === base + '_strike' || key === base)) {
    const hang = ease(p / .36), draw = ease((p - .43) / .57);
    reach = (.145 - .07 * hang) * (1 - draw);
    drop = (.04 + .06 * hang) * (1 - draw);
    lag = .038 * (1 - draw);
  } else return;
  // In both cuts the boots end below the bottom spiral. Keep those rows
  // planted and remove the generic lean at the slab's centre so the push
  // follows the world-space lock, not the mirrored sprite's horizontal.
  const centre = .56 * h;
  // Follow the diagonal slab in the warning cut and the upright slab
  // on contact. Its top rolls past the visor; the rear pauldron trails
  // the punch instead of advancing as fast as the leading spiral.
  const points = [];
  const along = item.angle - rot;
  for (const v of [0, .35, .57, .72, .84, 1]) {
    const edge = item.state === 'tell' ? .58 - .29 * (v - .18) : .63;
    const held = 1 - ease((v - .57) / .27);
    for (const u of [0, edge - .19, edge - .05, edge + .09, 1]) {
      const slab = ease((u - edge + .19) / .14);
      const trail = lag * (1 - slab);
      points.push({ u, v,
        du: held * (slab * tilt * (1 - v / .64) - trail * Math.cos(along) * h / w),
        dv: held * (slab * lowerRim - trail * Math.sin(along)) });
    }
  }
  return { from: -.16 * h, to: -.46 * h, pins: { columns: 5, points },
    dx: h * reach * Math.cos(item.angle) - centre * Math.sin(rot),
    dy: h * (drop + reach * Math.sin(item.angle)) - centre * (1 - Math.cos(rot)) };
}
