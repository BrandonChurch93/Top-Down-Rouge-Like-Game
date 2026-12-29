// CO2-2: seatPlate keeps the hilts above row 120 but clips the guards
// and sheath mouths with the fixed cape. Follow the rear blade down to
// the pauldron, leaving the cloth and weapon arm to the moving rider.
export function swordSheaths(ctx: CanvasRenderingContext2D, helm: HTMLImageElement): void {
  ctx.save();
  ctx.translate(57, 25 + (ctx.canvas.height - 126) / 2);
  ctx.scale(.41, 29 / 76);
  ctx.translate(-154, -120);
  ctx.beginPath();
  ctx.moveTo(32, 120);
  ctx.lineTo(108, 120);
  ctx.lineTo(108, 162);
  ctx.lineTo(81, 175);
  ctx.lineTo(43, 157);
  ctx.lineTo(32, 151);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(helm, 0, 0);
  ctx.restore();
}
