// Centre of the leading gauntlet and the angle of the grip left between
// the two hands, in the original right-facing picture.mount_* paintings.
const grips: Record<string, readonly [x: number, y: number, angle: number]> = {
  mount_aurochs: [345, 115, -0.10],
  mount_destrier: [333, 110, -0.15],
  mount_giant_boar: [325, 121, -0.12],
  mount_gryphon: [335, 113, -0.10],
  mount_ninth: [343, 125, -0.115],
  mount_sabre_cat: [311, 121, -0.10],
  mount_war_bear: [312, 130, -0.125],
  mount_war_wolf: [331, 116, -0.12],
  mount_wingless_drake: [363, 109, -0.13],
};

// Both cuts come from spiked_flail/whole (339 × 432). The painted eye at
// (224,22) is the hinge. Swing only the hanging links and ball, so the shaft
// still runs through the hands and the spikes clear the animal's brow.
export function starterFlail(ctx: CanvasRenderingContext2D, mount: string, source: CanvasImageSource): void {
  const grip = grips[mount];
  if (!grip) return;
  const [x, y, angle] = grip;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Leave the clenched fingers in front of the handle.
  ctx.beginPath();
  ctx.rect(8, -100, 202, 200);
  ctx.clip();
  ctx.translate(48, 0);
  ctx.scale(0.35, 0.35);
  ctx.save();
  ctx.rotate(Math.atan2(380, 188));
  ctx.beginPath();
  ctx.moveTo(-120, -22);
  ctx.lineTo(23, -22);
  ctx.lineTo(23, 9);
  ctx.lineTo(0, 24);
  ctx.lineTo(-20, 166);
  ctx.lineTo(-120, 166);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(source, -224, -22, 339, 432);
  ctx.restore();

  // The Drake's hands sit furthest forward. Lift the swing to keep the
  // outermost spike inside the native painting.
  ctx.rotate((mount === 'mount_wingless_drake' ? -2.04 : -1.79) - angle);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.lineTo(30, 5);
  ctx.lineTo(115, 86);
  ctx.lineTo(115, 410);
  ctx.lineTo(-62, 410);
  ctx.lineTo(-62, 222);
  ctx.lineTo(10, 193);
  ctx.lineTo(10, 34);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(source, -224, -22, 339, 432);
  ctx.restore();
}
