type Stamp = (name: string, x: number, y: number, w: number, h: number,
  angle?: number, ax?: number, ay?: number) => void;

// Nostril, brow above the eye, and width of the first muzzle wrap, in
// picture.mount_*.webp pixels. The Stable pictures are not the ride keys.
const heads: Record<string, readonly [number, number, number, number, number]> = {
  mount_aurochs: [470, 254, 453, 198, 46],
  mount_destrier: [418, 216, 405, 156, 45],
  mount_giant_boar: [444, 273, 411, 201, 49],
  mount_gryphon: [443, 186, 418, 155, 32],
  mount_ninth: [438, 178, 415, 142, 31],
  mount_sabre_cat: [412, 210, 387, 181, 33],
  mount_war_bear: [493, 266, 465, 225, 42],
  mount_war_wolf: [458, 233, 425, 195, 39],
  mount_wingless_drake: [490, 198, 453, 162, 43],
};

// Measured on the packed MU6 alphas. The second and third cuts each
// include both pieces, with transparent space over the eye.
const frost = [
  { name: 'mount-destrier/frost-1-horse-halt-1', w: 19, h: 24, nose: [10, 13.5], brow: null },
  { name: 'mount-destrier/frost-2-horse-halt-1', w: 23, h: 55, nose: [14, 36.5], brow: [6, 14] },
  { name: 'mount-destrier/frost-3-horse-halt-1', w: 34, h: 56, nose: [25.5, 37.5], brow: [12, 16] },
] as const;

export function stallFrost(mount: string, rank: number, stamp: Stamp): void {
  const head = heads[mount], cut = frost[rank - 1];
  if (!head || !cut) return;
  const [x, y, bx, by, wrap] = head;
  const [u, v] = cut.nose;
  let scale = wrap / cut.w;
  let angle = Math.atan2(y - by, x - bx);
  if (cut.brow) {
    const dx = u - cut.brow[0], dy = v - cut.brow[1];
    scale = Math.hypot(x - bx, y - by) / Math.hypot(dx, dy);
    angle -= Math.atan2(dy, dx);
  } else {
    angle -= Math.atan2(5, 3);
  }
  stamp(cut.name, x, y, cut.w * scale, cut.h * scale, angle, u / cut.w, v / cut.h);
}
