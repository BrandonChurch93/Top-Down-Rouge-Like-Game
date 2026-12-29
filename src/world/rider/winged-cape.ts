// CO2-1: the sun sits on the short upper mantle, with a second crimson
// fold falling below it. Trace the two hems from the free ends back to
// the clasp in each unmirrored rig cut. The pennant belongs to the helm.
const hems: Record<string, readonly [string, string]> = {
  'rider/cape-1': [
    'M8 37 Q16 31 27 36 C47 45 67 27 96 12',
    'M43 52 Q51 45 61 48 C73 48 87 28 96 12',
  ],
  'rider/cape-2': [
    'M9 40 Q22 31 37 35 C59 44 82 21 102 9',
    'M49 51 Q59 44 68 45 C79 47 94 25 102 9',
  ],
  'rider/cape-3': [
    'M4 33 Q14 27 25 33 C43 44 70 23 92 7',
    'M37 47 Q44 42 53 43 C69 45 84 23 92 7',
  ],
  'rider/cape-hang-1': [
    'M6 70 Q13 61 25 62 C50 65 65 46 76 5',
    'M33 82 Q40 74 51 74 C65 73 76 35 76 5',
  ],
  'rider/cape-hang-2': [
    'M5 68 Q15 59 25 61 C49 65 64 44 74 5',
    'M34 81 Q41 74 51 73 C65 71 74 35 74 5',
  ],
  'rider/cape-hang-3': [
    'M3 70 Q7 61 16 61 C38 61 49 39 53 5',
    'M20 82 Q26 74 36 73 C47 70 55 30 53 5',
  ],
};

export function wingedCape(ctx: CanvasRenderingContext2D, name: string): void {
  const pair = hems[name];
  if (!pair) return;
  const [upper, lower] = pair.map(path => new Path2D(path));
  ctx.save();
  // Keep the moving silhouette and the rig's black outer ink. Reuse the
  // painted folds beneath the sun for the undercloak and cast the upper
  // mantle's shadow onto them, not onto the mount.
  ctx.globalCompositeOperation = 'source-atop';
  ctx.lineCap = 'round';
  ctx.translate(0, 3);
  ctx.strokeStyle = 'rgba(32,0,12,.78)';
  ctx.lineWidth = 6;
  ctx.stroke(upper!);
  ctx.translate(0, -3);
  for (const hem of [lower!, upper!]) {
    ctx.strokeStyle = '#330b12';
    ctx.lineWidth = 4;
    ctx.stroke(hem);
    ctx.strokeStyle = '#e69226';
    ctx.lineWidth = 2.5;
    ctx.stroke(hem);
    ctx.setLineDash([2, 2]);
    ctx.strokeStyle = '#fff093';
    ctx.lineWidth = 1.5;
    ctx.stroke(hem);
    ctx.setLineDash([]);
  }
  ctx.restore();
}
