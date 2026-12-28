import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const king = 'enemy_la5_the_winter_sovereign';
// Packed 320 × 272: first fixed row above the grip, moving mantle row,
// then recoil across/down in pixels. The low staff and diamonds stay put.
type Hit = readonly [pin: number, row: number, pull: number, dip: number];
type Phase = readonly [stand: Hit, tell: Hit, strike: Hit, open: Hit];
const phases: readonly Phase[] = [
  [[114, 52, 9, 3], [76, 39, 5, -2], [137, 65, 7, 3], [151, 82, 8, 5]],
  [[125, 61, 8, 4], [94, 51, 6, -2], [124, 70, 6, 3], [157, 91, 7, 5]],
  [[145, 93, 7, 3], [110, 78, 4, -2], [146, 99, 5, 2], [162, 111, 6, 4]],
];

export function lordHitLA5(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const { state, form, picture = 1 } = item;
  if (item.kind !== 'enemy' || item.look !== king || (form !== 'boss' && form !== 'lord') ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour || item.heldSince !== undefined ||
      state === 'entry' || state === 'break' || state === 'dying' || state === 'death' || item.pose === 'out' ||
      item.flags & (FLAG.stunned | FLAG.untargetable | FLAG.reduceMotion | FLAG.leaving) ||
      !w || h <= 0 || !(progress >= 0 && progress < 1)) return;
  const phase = phases[picture - 1];
  if (!phase) return;
  const base = 'field-la5/' + king + (picture === 1 ? '' : '_phase' + picture);
  const hit = key === base ? phase[0] : key === base + '_tell' ? phase[1] :
    key === base + '_strike' ? phase[2] : key === base + '_open' ? phase[3] : undefined;
  if (!hit) return;

  // Recoil into the mantle, catch the crown, then ease back over the grip.
  const [pin, row, pull, dip] = hit;
  const t = progress < 1/3 ? 3*progress : (3*progress - 1)/2;
  const mix = t*t*(3 - 2*t);
  const recoil = progress < 1/3 ? 1 - mix : 0;
  const brace = progress < 1/3 ? mix : 1 - mix;
  const scale = h/272, c = Math.cos(rot), s = Math.sin(rot);
  const u = Math.sign(w)*scale*pull*(.32*brace - recoil);
  const v = scale*dip*(recoil - .5*brace);
  return { from: (pin - 272)*scale, to: (row - 272)*scale, dx: u*c - v*s, dy: u*s + v*c };
}
