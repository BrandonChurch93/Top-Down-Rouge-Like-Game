// MU6 sockets in the right-facing picture.mount_* paintings, before the stall's scale.
// The halo clears the ears or horns; the near wing starts just ahead of the stirrup.
type Fit = readonly [haloX: number, haloY: number, shoulderX: number, shoulderY: number,
  span: number, tilt: number, farX: number, farY: number];
const fits: Readonly<Record<string, Fit>> = {
  mount_destrier:       [400,  82, 282, 172, 183, 0.22, 306, 145],
  mount_giant_boar:     [398, 139, 282, 202, 209, 0.24, 307, 168],
  mount_war_wolf:       [415,  84, 278, 187, 197, 0.25, 304, 155],
  mount_aurochs:        [440, 133, 300, 191, 210, 0.28, 332, 164],
  mount_sabre_cat:      [378, 139, 277, 190, 182, 0.21, 300, 159],
  mount_war_bear:       [426, 161, 261, 210, 213, 0.17, 291, 178],
  mount_wingless_drake: [442,  73, 324, 170, 190, 0.19, 337, 145],
  mount_ninth:          [412,  37, 280, 175, 169, 0.17, 302, 155],
  mount_gryphon:        [405,  80, 283, 172, 189, 0.20, 305, 144],
};

type Stamp = (name: string, x: number, y: number, w: number, h: number, angle?: number, ax?: number, ay?: number) => void;

export function stallHoly(mount: string, rank: number, stamp: Stamp): void {
  if (!Object.hasOwn(fits, mount) || (rank !== 1 && rank !== 2 && rank !== 3)) return;
  const [hx, hy, x, y, span, tilt, farX, farY] = fits[mount]!;
  // The atlas wings trail left in combat. Mirror around their roots to match the menu plates.
  if (rank === 3) {
    stamp('mount-destrier/far-wing', farX, farY, -span * 0.63, span * 0.46, -0.48, 0.96, 0.88);
    stamp('mount-destrier/raised-wing', x, y, -span, span * 64 / 114, tilt, 0.967, 0.178);
    stamp('mount-destrier/rayed-ring', hx, hy, 104, 53);
  } else if (rank === 2) {
    stamp('mount-destrier/wing-folded-horse-halt-1', x, y, -span * 0.59, span * 0.47, tilt, 0.88, 0.12);
    stamp('mount-destrier/bright-halo', hx, hy, 71, 18);
  } else {
    stamp('mount-destrier/thin-halo', hx, hy, 55, 14);
  }
}
