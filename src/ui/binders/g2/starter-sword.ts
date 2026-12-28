// Outer edge of the forward gauntlet (the loadout-rider seat references
// the nearer hand), then guard-to-point length in picture.mount_* pixels.
const grips: Record<string, [x: number, y: number, length: number]> = {
  mount_aurochs: [356, 114, 170],
  mount_destrier: [345, 109, 158],
  mount_giant_boar: [336, 120, 172],
  mount_gryphon: [345, 113, 165],
  mount_ninth: [355, 124, 168],
  mount_sabre_cat: [320, 121, 161],
  mount_war_bear: [321, 130, 172],
  mount_war_wolf: [342, 116, 159],
  mount_wingless_drake: [373, 108, 153],
};

/** Stamp items/greatsword.webp onto the de-lanced, right-facing painting. */
export function starterSword(ctx: CanvasRenderingContext2D, mount: string, sword: CanvasImageSource): void {
  if (!Object.hasOwn(grips, mount)) return;
  const [x, y, length] = grips[mount];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.19);
  // Keep the original two-handed grip, not the item's second grip and pommel.
  ctx.beginPath();
  ctx.rect(-3, -40, length + 16, 80);
  ctx.clip();
  ctx.translate(10, 0);
  // The item runs diagonally from guard rivet (105,290) to point (319,1).
  const scale = length / Math.hypot(214, 289);
  ctx.scale(scale, scale);
  ctx.rotate(Math.atan2(289, 214));
  ctx.drawImage(sword, -105, -290, 320, 432);
  ctx.restore();
}
