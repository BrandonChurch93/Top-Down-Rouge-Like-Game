import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';

const twins = 'enemy_la6_twin_forge_wardens';
export const forgePlate = 'field-la6/' + twins;

// EN26-3 is a pair on one plate. Follow the silhouette row by row in
// source pixels, centring each suit over its own boots like forge_twins.
function trace(dx: number, dy: number, rows: readonly [number, number, number][]): PictureBend {
  const points = [];
  for (const [y, left, right] of rows) {
    for (const x of [left, right]) points.push({ u: x / 320, v: y / 247, du: dx / 320, dv: dy / 247 });
  }
  return { dx: 0, dy: 0, from: 0, to: 0, pins: { columns: 2, points } };
}

const hammer = trace(67, 0, [
  [22, 76, 150], [34, 48, 154], [53, 18, 149], [77, 7, 174],
  [100, 4, 180], [123, 3, 183], [131, 2, 207], [148, 0, 217],
  [173, 0, 214], [206, 0, 209], [217, 0, 186], [220, 0, 167], [247, 0, 168],
]);
// The rear Warden's greaves are obscured. Reuse the foreground boots
// and shoulder, but never its horned helm, hammer head or haft.
const boots = trace(67, 0, [
  [176, 23, 151], [190, 0, 154], [211, 0, 155], [219, 0, 169], [247, 0, 169],
]);
const belt = trace(67, 39, [[109, 55, 143], [136, 57, 144], [149, 66, 134]]);
const armour = trace(67, 10, [
  [42, 41, 76], [58, 17, 84], [78, 5, 92], [100, 4, 158],
  [125, 5, 157], [144, 29, 144], [150, 40, 136],
]);
const stack = trace(-12, 20, [
  [0, 163, 200], [20, 157, 214], [32, 154, 239], [58, 149, 241],
  [79, 168, 230], [103, 180, 210], [115, 186, 202],
]);
const gun = trace(-13, 23, [
  [46, 251, 320], [55, 240, 320], [67, 217, 320], [94, 211, 320],
  [103, 187, 280], [119, 182, 260], [130, 194, 230],
]);
const fist = trace(58, -4, [
  [109, 14, 51], [124, 19, 67], [141, 36, 79], [150, 45, 84], [167, 48, 81], [177, 57, 75],
]);
const cannonCuts = [boots, belt, armour, stack, gun, fist];
const hammerCuts = [hammer];

export function isForgePrimary(item: WorldItem, key: string): boolean {
  if (item.look !== twins || (item.form !== 'boss' && item.form !== 'part') ||
      key.includes('_hammer') || key.includes('_cannon')) return false;
  const src = frameInfo(forgePlate);
  return src?.w === 320 && src.h === 247;
}

export function forgePrimary(item: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number, tint: number, alpha: number): boolean {
  if (!isForgePrimary(item, key)) return false;
  const cuts = item.form === 'part' ? hammerCuts : cannonCuts;
  if (item.forgeRim && sink.shapeOf && item.deadAt === undefined) {
    const d = Math.max(.026, (sink.pixelL ?? 0) * 1.5);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      for (const cut of cuts) sink.shapeOf(forgePlate, x + d * Math.cos(a), y + d * Math.sin(a),
        w, h, rot, 0xffe7a0, alpha * .7, .5, 1, false, cut);
    }
  }
  for (const cut of cuts) sink.picture(forgePlate, x, y, w, h, rot, tint, alpha, .5, 1, false, 0, cut);
  return true;
}
