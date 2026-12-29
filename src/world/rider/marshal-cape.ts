// CO2-3. Centre and bounds of the painted sun, then the step along the
// fold. Work on the unmirrored cuts so the embroidery follows the cloth.
// The final offset keeps the front sun clear of the Marshal's fur collar.
const folds: Record<string, [number, number, number, number, number, number, number?]> = {
  mount_aurochs: [159, 106, 66, 48, 30, -15, -10],
  mount_giant_boar: [120, 108, 64, 52, 30, -15, -4],
  mount_sabre_cat: [125, 97, 60, 50, 33, -5, -5],
  mount_war_wolf: [126, 106, 66, 52, 31, -15, -8],
  mount_wingless_drake: [185, 101, 58, 46, 30, -12, -6],
  mount_ninth: [129, 117, 68, 52, 37, -8],
  mount_gryphon: [134, 100, 68, 50, 34, -6, 0],
  mount_war_bear: [123, 116, 66, 54, 32, -16, 0],
  'rider/cape-1': [50, 22, 30, 24, 16, -3],
  'rider/cape-2': [62, 22, 32, 24, 16, -4],
  'rider/cape-3': [49, 21, 32, 22, 17, -3],
  'rider/cape-hang-1': [50, 42, 26, 28, 10, -12],
  'rider/cape-hang-2': [49, 42, 26, 28, 10, -12],
  'rider/cape-hang-3': [32, 42, 24, 28, 7, -14],
};

export function marshalCape(ctx: CanvasRenderingContext2D, name: string): void {
  const fit = folds[name];
  if (!fit) return;
  const [cx, cy, w, h, dx, dy, front] = fit;
  const x = cx - w / 2, y = cy - h / 2;
  const cut = document.createElement('canvas');
  cut.width = w;
  cut.height = h;
  const ink = cut.getContext('2d');
  if (!ink) return;
  // getImageData ignores the plinth's padding translation.
  const { e, f } = ctx.getTransform();
  const silk = ctx.getImageData(x + e, y + f, w, h);
  const sun = ink.createImageData(w, h);
  const p = silk.data;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 1]! < 56 || p[i]! < 110) continue;
    sun.data.set(p.subarray(i, i + 4), i);
    // Return the original gold stitches to crimson without erasing folds.
    p[i] = p[i]! * .77;
    p[i + 1] = p[i]! * .07;
    p[i + 2] = p[i]! * .18;
  }
  ink.putImageData(sun, 0, 0);
  ctx.putImageData(silk, x + e, y + f);
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  for (const step of front === undefined ? [-1, 0, 1] : [-2, -1, 0]) {
    ctx.drawImage(cut, cx + (front ?? 0) + step * dx - w / 4, cy + step * dy - h / 4, w / 2, h / 2);
  }
  ctx.restore();
}
