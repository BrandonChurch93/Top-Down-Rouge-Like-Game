import type { PictureBend, WorldItem } from '../../contracts/world';

// Packed pixels, shared by normal and Dread. Row is measured from the top;
// pin is the row below which boots, runners or claws stay on their anchor.
type Pose = readonly [row: number, across: number, down: number];
type Fold = readonly [height: number, pin: number, lag: number, base: Pose, tell: Pose, strike: Pose, open: Pose];
const folds: Record<string, Fold> = {
  // Club drops from overhead or turns in across the knees from its low sweep.
  enemy_la5_avalanche_ettin: [320, 265, .16,
    [55, -45, 139], [50, -56, 150], [152, -28, 76], [137, 12, 39]],
  // The drawn bow pulls its bearer over the front boot.
  enemy_la5_frostbow_draugr: [320, 265, .04,
    [98, 68, 114], [84, 79, 125], [115, 52, 102], [163, 33, 53]],
  // Barrel weight rolls forward past the gauntlet; the open cut is kneeling.
  enemy_la5_icebound_mortarman: [320, 273, .23,
    [116, 33, 95], [120, 29, 91], [98, 52, 116], [171, 16, 36]],
  // Drop the lifted trunk with the platform. Grounded tusks barely settle.
  enemy_la5_mammoth_bull: [247, 207, .26,
    [73, -32, 78], [97, -41, 70], [109, -25, 48], [131, -12, 13]],
  // Fold the raider back into the cargo, not the team into the snow.
  enemy_la5_draugr_sled_robber: [212, 126, .05,
    [43, -47, 55], [42, -55, 59], [36, -45, 61], [76, -19, 22]],
  // The field owns descent. Fold just the membrane and neck over the breast.
  enemy_la5_crag_wyvern_matriarch: [179, 140, .02,
    [36, 43, 68], [49, 34, 57], [44, 54, 63], [93, 11, 9]],
};

export function bossFallLA5(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss' || item.deadAt === undefined ||
      !w || h <= 0 || !(progress >= 0 && progress <= 1) || !Object.hasOwn(folds, item.look)) return;
  const base = (key.startsWith('field-la5-dread/') ? 'field-la5-dread/' : 'field-la5/') + item.look;
  const [height, pin, lag, standing, tell, strike, open] = folds[item.look]!;
  const pose = key === base ? standing : key === base + '_tell' ? tell :
    key === base + '_strike' ? strike : key === base + '_open' ? open : undefined;
  if (!pose) return;
  const [row, across, down] = pose;
  const t = Math.max(0, (progress - lag)/(1 - lag));
  const scale = h/height;
  const dx = Math.sign(w)*scale*across*progress*(2 - progress);
  const dy = scale*down*t*t*(3 - 2*t);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: (pin - height)*scale, to: (row - height)*scale,
    dx: dx*c - dy*s, dy: dx*s + dy*c };
}
