type Plate = [x: number, y: number, width: number, height: number, angle: number];
type Stamp = (name: string, x: number, y: number, w: number, h: number,
  angle?: number, ax?: number, ay?: number) => void;

// Breast strap and haunch in each right-facing picture.mount_* painting.
// Measure separately: the gryphon's folded wing hides most of its haunch.
const fits: Record<string, [front: Plate, rear: Plate]> = {
  mount_aurochs: [[344, 237, 91, 98, -0.11], [137, 228, 101, 103, 0.05]],
  mount_destrier: [[331, 218, 78, 92, 0.04], [153, 208, 85, 93, -0.06]],
  mount_giant_boar: [[343, 247, 91, 97, -0.04], [158, 242, 81, 101, 0.08]],
  mount_gryphon: [[316, 229, 76, 91, -0.24], [128, 272, 76, 55, 0.05]],
  mount_ninth: [[329, 224, 71, 78, 0.04], [173, 222, 67, 76, -0.12]],
  mount_sabre_cat: [[308, 223, 73, 81, -0.14], [148, 227, 79, 87, 0.05]],
  mount_war_bear: [[310, 258, 91, 98, -0.18], [121, 258, 96, 108, 0.10]],
  mount_war_wolf: [[323, 224, 75, 80, -0.14], [145, 218, 79, 83, -0.09]],
  mount_wingless_drake: [[352, 212, 66, 76, 0.05], [205, 215, 62, 81, 0.11]],
};

export function stallSteel(mount: string, rank: number, stamp: Stamp): void {
  if (!Object.hasOwn(fits, mount) || ![1, 2, 3].includes(rank)) return;
  const [[x, y, w, h, angle], rear] = fits[mount];
  const frame = `mount-destrier/steel-${rank}-horse-halt-1`;
  if (rank === 1) {
    stamp(frame, x, y, w * 34 / 36, h * 41 / 43, angle);
    return;
  }
  if (rank === 2) {
    stamp(frame + ':rear', ...rear);
    stamp(frame + ':front', x, y, w, h, angle);
    return;
  }
  // Ironclad adds mail below both plates and behind the breastplate.
  // Keep the upper metal aligned instead of centring the extended cuts.
  const [rx, ry, rw, rh, tilt] = rear;
  stamp(frame + ':rear', rx, ry, rw * 43 / 40, rh * 54 / 49, tilt, 20 / 43, 24 / 54);
  stamp(frame + ':front', x, y, w * 49 / 36, h * 54 / 43, angle, 30 / 49, 22 / 54);
}
