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
export function starterSword(ctx: CanvasRenderingContext2D, mount: string, sword?: CanvasImageSource): void {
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
  if (!sword) {
    // Same guard and point as the item, with its light and dark bevels.
    // The grip behind the guard is already painted between the gloves.
    const shoulder = length * .8;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#160f11';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-11, -5);
    ctx.lineTo(shoulder, -12);
    ctx.lineTo(length, 0);
    ctx.lineTo(shoulder, 12);
    ctx.lineTo(-11, 5);
    ctx.closePath();
    ctx.fillStyle = '#464853';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(shoulder, -10);
    ctx.lineTo(length - 4, 0);
    ctx.lineTo(0, 0);
    ctx.fillStyle = '#f5f0eb';
    ctx.fill();
    ctx.beginPath();
    ctx.rect(-5, -26, 10, 52);
    ctx.fillStyle = '#987047';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(-3, -3, 6, 6);
    ctx.fillStyle = '#ffda87';
    ctx.fill();
    ctx.restore();
    return;
  }
  // The item runs diagonally from guard rivet (105,290) to point (319,1).
  const scale = length / Math.hypot(214, 289);
  ctx.scale(scale, scale);
  ctx.rotate(Math.atan2(289, 214));
  ctx.drawImage(sword, -105, -290, 320, 432);
  ctx.restore();
}
