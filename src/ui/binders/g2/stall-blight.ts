type Stamp = (name: string, x: number, y: number, w: number, h: number,
  angle?: number, ax?: number, ay?: number) => void;

// Original pixels of picture.mount_*.webp, not the trimmed in-ride poses.
// Each pair maps the cut's two islands. Reverse them on narrow thighs so
// the small spur beside the first island points into the coat, not the air.
type Strip = readonly [x: number, y: number, endX: number, endY: number];
const coats: Record<string, readonly [thigh: Strip, foreleg: Strip]> = {
  mount_aurochs: [[136, 210, 93, 273], [372, 323, 318, 289]],
  mount_destrier: [[131, 223, 127, 294], [316, 283, 285, 253]],
  mount_giant_boar: [[127, 304, 174, 285], [336, 339, 282, 304]],
  mount_gryphon: [[148, 271, 95, 283], [348, 299, 318, 278]],
  mount_ninth: [[179, 259, 145, 270], [340, 294, 311, 265]],
  mount_sabre_cat: [[131, 218, 98, 297], [320, 301, 274, 273]],
  mount_war_bear: [[109, 375, 132, 300], [323, 339, 267, 314]],
  mount_war_wolf: [[157, 253, 113, 281], [344, 295, 300, 261]],
  mount_wingless_drake: [[173, 281, 196, 219], [319, 291, 327, 250]],
};

// Centres on the common pack's 108 × 87 MU7 halt cut: (14,70) and
// (94,18). Keep the transparent space between them, not the horse pivot.
const sourceLength = Math.hypot(80, 52);
const sourceTurn = Math.atan2(-52, 80);

export function stallBlight(mount: string, rank: number, stamp: Stamp): void {
  const coat = coats[mount];
  if (!coat || (rank !== 1 && rank !== 2 && rank !== 3)) return;
  const name = `mount-destrier/blight-${rank}-horse-halt-1`;
  function lay([x, y, endX, endY]: Strip, fill: boolean): void {
    const dx = endX - x, dy = endY - y;
    const scale = Math.hypot(dx, dy) / sourceLength;
    const turn = Math.atan2(dy, dx) - sourceTurn;
    const cx = x + dx / 2, cy = y + dy / 2;
    stamp(name, cx, cy, 108 * scale, 87 * scale, turn, 0.5, 44 / 87);
    // Plague Hide joins the isolated dark patches with an opposing vein.
    // The Destrier's tucked hock leaves a notch behind the middle patch.
    if (fill) stamp(name, cx + (mount === 'mount_destrier' ? 9 : 0), cy,
      108 * scale * 0.54, 87 * scale * 0.54, turn + Math.PI, 0.5, 44 / 87);
  }
  lay(coat[0], rank >= 2);
  if (rank === 3) lay(coat[1], false);
}
