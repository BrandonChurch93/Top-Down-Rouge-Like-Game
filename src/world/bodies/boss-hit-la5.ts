import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Normal and Dread share the same canvas. First fixed row, then working
// rows for standing, tell, strike and open. Travel is in source pixels.
type Hit = readonly [height: number, pin: number, rows: readonly [number, number, number, number],
  recoil: readonly [number, number], brace: readonly [number, number]];
const hits: Record<string, Hit> = {
  // The club slips, then the rear boot catches and the shoulder lifts.
  enemy_la5_avalanche_ettin: [320, 242, [81, 70, 149, 136], [-17, 8], [3, -6]],
  // The archer swings wide; the mortar tips up and settles muzzle down.
  enemy_la5_frostbow_draugr: [320, 253, [105, 91, 119, 165], [-20, -3], [7, -4]],
  enemy_la5_icebound_mortarman: [320, 251, [123, 131, 100, 168], [-13, -14], [5, 8]],
  // Tusk lift and forefoot catch. Keep the crew on their own layer.
  enemy_la5_mammoth_bull: [247, 183, [97, 105, 111, 132], [-9, -11], [2, 6]],
  // The raider pitches into the chests and catches the rail above the team.
  enemy_la5_draugr_sled_robber: [212, 115, [43, 48, 39, 76], [-14, 5], [5, -4]],
  // Near wing flares up, then the neck snaps back over planted talons.
  enemy_la5_crag_wyvern_matriarch: [179, 135, [39, 48, 46, 92], [-11, -13], [6, 2]],
};

export function bossHitLA5(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss' || item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving) || !Object.hasOwn(hits, item.look) ||
      !(progress >= 0 && progress <= 1) || !w || h <= 0) return;
  const base = (key.startsWith('field-la5-dread/') ? 'field-la5-dread/' : 'field-la5/') + item.look;
  const [height, pin, rows, recoil, brace] = hits[item.look]!;
  const row = key === base ? rows[0] : key === base + '_tell' ? rows[1] :
    key === base + '_strike' ? rows[2] : key === base + '_open' ? rows[3] : undefined;
  if (row === undefined) return;

  // Recoil, catch, release. Shorten the travel on an already folded cut.
  const beat = progress*3;
  const t = beat < 1 ? beat : (beat - 1)/2;
  const mix = t*t*(3 - 2*t);
  const kick = beat < 1 ? 1 - mix : 0;
  const catchWeight = beat < 1 ? mix : 1 - mix;
  const scale = h/height, travel = scale*Math.min(1, (pin - row)/(pin - rows[0]));
  const dx = Math.sign(w)*travel*(kick*recoil[0] + catchWeight*brace[0]);
  const dy = travel*(kick*recoil[1] + catchWeight*brace[1]);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: (pin - height)*scale, to: (row - height)*scale,
    dx: dx*c - dy*s, dy: dx*s + dy*c };
}
