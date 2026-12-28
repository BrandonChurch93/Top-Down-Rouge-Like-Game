// Forward gauntlet centre, scale and cant in each right-facing Stable
// painting. In particular the stag's antler and the drake's horns leave
// less space in front of the glove than the other mounts.
const grips: Record<string, readonly [number, number, number, number]> = {
  mount_aurochs: [345, 115, .47, -.34],
  mount_destrier: [334, 110, .45, -.34],
  mount_giant_boar: [325, 121, .49, -.32],
  mount_gryphon: [335, 114, .46, -.33],
  mount_ninth: [344, 125, .45, -.38],
  mount_sabre_cat: [310, 122, .46, -.32],
  mount_war_bear: [310, 131, .51, -.31],
  mount_war_wolf: [332, 117, .46, -.34],
  mount_wingless_drake: [362, 109, .44, -.36],
};

export function starterBow(ctx: CanvasRenderingContext2D, mount: string, bow: CanvasImageSource): void {
  const grip = grips[mount];
  if (!grip) return;
  const [x, y, scale, cant] = grip;
  ctx.save();
  ctx.translate(x, y);
  // Continue the short red shaft between the gloves along its old axis.
  // Keep the cold steel point slim and behind the bow hand.
  ctx.save();
  ctx.rotate(-.1);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#160e18';
  ctx.fillRect(14, -5, 154, 10);
  ctx.fillStyle = '#9d3020';
  ctx.fillRect(14, -2.5, 154, 5);
  ctx.fillStyle = '#ffc468';
  ctx.fillRect(14, -2.5, 154, 1.5);
  const point = new Path2D('M152 -14 L199 0 L152 14 L158 0 Z');
  ctx.fillStyle = '#83c8ed';
  ctx.fill(point);
  ctx.fillStyle = '#e7fbff';
  ctx.fill(new Path2D('M152 -14 L199 0 L158 0 Z'));
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#160e18';
  ctx.stroke(point);
  ctx.restore();
  ctx.rotate(cant);
  ctx.scale(scale, scale);
  // WE1-4 longbow.webp, 228 × 432. The wrap lies between the two
  // brass collars. Let the painted fingers close over it, not the string.
  const mask = new Path2D();
  mask.rect(-142, -211, 228, 432);
  mask.ellipse(0, 0, 17, 18, 0, 0, Math.PI * 2);
  ctx.clip(mask, 'evenodd');
  ctx.drawImage(bow, -142, -211, 228, 432);
  ctx.restore();
}
