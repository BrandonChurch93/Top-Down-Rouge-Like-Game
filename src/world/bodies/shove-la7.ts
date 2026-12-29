import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { frameInfo } from '../sheets/pack';

const knight = 'field-la7/enemy_la7_blackthorn_knight';
const chalk = 'field-la7-tough/enemy_la7_blackthorn_knight';
const ease = (t: number): number => {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
};

function giantSlab(item: WorldItem, p: number, w: number, h: number, rot: number): PictureBend | undefined {
  const slam = item.card === 'G4';
  if (!slam && item.card !== 'Giant Shield Shove, inherited giant Heavy Shieldbearer move') return;
  let reach: number, lift: number;
  if (item.state === 'tell') {
    const load = ease(p * 1.55);
    reach = (slam ? .04 : -.09) * load;
    lift = (slam ? .27 : -.05) * load;
  } else if (item.state === 'strike') {
    // Both hits start on the first live tick. G4 plants immediately;
    // do not send the slab out with the travelling ring.
    reach = slam ? .16 : .15 + .05 * Math.sin(Math.PI * p);
    lift = slam ? -.025 : 0;
  } else if (item.state === 'recovery') {
    const rise = ease((p - .55) / .45);
    reach = slam ? .16 - .08 * rise : .15 * (1 - ease(p));
    lift = slam ? -.025 * (1 - rise) : -.035 * Math.sin(Math.PI * p);
  } else return;

  return standingSlab(item, reach, lift, w, h, rot);
}

function standingSlab(item: WorldItem, reach: number, lift: number, w: number, h: number, rot: number): PictureBend {
  // Remove the generic field lean at the lower spiral (125,94) of
  // the 192 × 175 painting. The front stays locked, even at a vertical
  // aim where the rider can cross behind during the rear-only opening.
  const u = (125/192 - .5) * w, v = (94/175 - 1) * h;
  const c = Math.cos(rot), s = Math.sin(rot);
  const dx = u * (1-c) + v*s + h * reach * Math.cos(item.angle);
  const dy = v * (1-c) - u*s + h * (reach * Math.sin(item.angle) - lift);
  const points = [];
  for (const py of [0, 24, 65, 94, 110, 145, 175]) {
    for (const px of [0, 44, 76, 104, 125, 141, 192]) {
      const slab = ease((px - 44)/60);
      const weight = slab * (item.form === 'regular' ? 1 - ease((py - 94)/65) : 1 - ease((py - 110)/35));
      points.push({ u: px/192, v: py/175,
        du: weight * (dx*c + dy*s)/w, dv: weight * (dy*c - dx*s)/h });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 7, points } };
}

export function shoveBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.leaving) ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const p = (sink.now - item.stateSince) / (item.until - item.stateSince);
  if (!(p >= 0 && p < 1) || item.until <= item.stateSince) return;
  if (item.flags & FLAG.reduceMotion) {
    if (item.form !== 'regular' || key !== knight || item.card !== 'Shield Shove, Heavy Shieldbearer' ||
        item.state !== 'tell' || item.heldSince !== undefined || item.flags & FLAG.untargetable || !w || !h) return;
    // No floor warning. Hold the loaded slab from the first tick, undoing
    // the field's residual lean and squash about the planted boot anchor.
    const height = Math.abs(w) * 175/192;
    const brace = standingSlab(item, -.09, 0, w, height, 0);
    const c = Math.cos(rot), s = Math.sin(rot);
    const pins = brace.pins!;
    const points = pins.points.map(({ u, v, du, dv }) => {
      const x = (u + du - .5)*w, y = (v + dv - 1)*height;
      return { u, v, du: (x*c + y*s)/w - (u-.5), dv: (y*c - x*s)/h - (v-1) };
    });
    return { ...brace, pins: { ...pins, points } };
  }
  if (item.form === 'giant' && item.look === 'enemy_la7_giant_blackthorn_knight' && key === knight && w && h)
    return giantSlab(item, p, w, h, rot);
  if (item.form !== 'regular' && !(item.form === 'helper' && item.fieldRecruit)) return;
  if (item.card !== 'Shield Shove, Heavy Shieldbearer') return;
  if (item.form === 'regular' && key === knight && w && h) {
    if (item.state === 'tell')
      return standingSlab(item, -.09 * ease(p/.66), -.05 * Math.sin(Math.PI * ease(p/.66)), w, h, rot);
    if (item.state === 'strike')
      return standingSlab(item, .12 + .04 * Math.sin(Math.PI*p), 0, w, h, rot);
    if (item.state === 'recover' && !frameInfo(knight + '_strike')) {
      // Guard is already gone: hang the rim below the strike before drawing it back.
      const out = 1 - ease((p-.4)/.6);
      return standingSlab(item, .07*out, -.125*out, w, h, rot);
    }
  }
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
