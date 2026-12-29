type Stamp = (name: string, x: number, y: number, w: number, h: number,
  angle?: number, ax?: number, ay?: number) => void;

// Right-facing picture.mount_* pixels. The lance passes just above the nape;
// keep each root fixed while the white-gold locks grow into lightning.
type Root = readonly [x: number, y: number, width: number, angle: number];
const roots: Record<string, { mane: Root; tail: Root }> = {
  mount_aurochs:        { mane: [379, 154, 86, .08],  tail: [115, 196, 128, -.12] },
  mount_destrier:       { mane: [360, 140, 72, .06],  tail: [130, 187, 149, -.35] },
  mount_giant_boar:     { mane: [352, 165, 69, .12],  tail: [129, 211, 124, -.23] },
  mount_gryphon:        { mane: [389, 149, 97, .22],  tail: [53, 220, 111, -1.17] },
  mount_ninth:          { mane: [378, 151, 67, -.35], tail: [152, 206, 66, -.13] },
  mount_sabre_cat:      { mane: [334, 173, 66, .05],  tail: [147, 189, 121, -.16] },
  mount_war_bear:       { mane: [376, 193, 90, .22],  tail: [106, 224, 83, -.18] },
  mount_war_wolf:       { mane: [365, 170, 74, .12],  tail: [150, 201, 171, -.16] },
  mount_wingless_drake: { mane: [403, 152, 84, .13],  tail: [166, 224, 184, .17] },
};

// MU7 middle keys from common-0. Width relative to Living Lightning, trimmed
// aspect and root from pack.json. The menu does not load the world frame book.
type Cut = readonly [width: number, aspect: number, ax: number, ay: number];
const stages: Record<number, { mane: Cut; tail: Cut }> = {
  1: { mane: [58 / 69, 42 / 58, .866667, .266055], tail: [62 / 82, 32 / 62, .911392, .409639] },
  2: { mane: [65 / 69, 51 / 65, .837349, .297710], tail: [71 / 82, 45 / 71, .934426, .443478] },
  3: { mane: [1, 59 / 69, .847458, .298013], tail: [1, 56 / 82, .957346, .482517] },
};

export function stallStorm(mount: string, rank: number, stamp: Stamp): void {
  const fit = roots[mount], stage = stages[rank];
  if (!fit || !stage) return;
  for (const part of ['tail', 'mane'] as const) {
    const [x, y, width, angle] = fit[part];
    const [scale, aspect, ax, ay] = stage[part];
    const w = width * scale;
    stamp(`mount-destrier/storm-${rank}-${part}-2`, x, y, w, w * aspect, angle, ax, ay);
  }
}
