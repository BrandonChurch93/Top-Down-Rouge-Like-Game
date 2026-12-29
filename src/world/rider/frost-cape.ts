// CO1-5. Follow the windward notch and the trailing folds on each unmirrored
// cape cut. The rig supplies the turn and the swing of the finished cloth.
const hem: Record<string, readonly [number, number][]> = {
  'rider/cape-1': [[27, 7], [26, 18], [21, 30], [13, 38], [29, 41], [48, 51], [66, 48]],
  'rider/cape-2': [[32, 9], [36, 19], [26, 31], [15, 39], [33, 41], [53, 46], [69, 43]],
  'rider/cape-3': [[23, 8], [15, 16], [10, 24], [24, 27], [28, 36], [44, 43], [59, 42]],
  'rider/cape-hang-1': [[29, 43], [18, 54], [11, 65], [27, 62], [36, 74], [51, 78], [61, 66]],
  'rider/cape-hang-2': [[27, 44], [15, 56], [12, 68], [26, 63], [35, 76], [50, 78], [60, 66]],
  'rider/cape-hang-3': [[20, 42], [13, 54], [9, 67], [20, 65], [24, 77], [38, 78], [45, 65]],
};

export function frostCape(ctx: CanvasRenderingContext2D, name: string, plate: HTMLImageElement): void {
  const folds = hem[name];
  if (!folds) return;
  // Take the white locks from the near shoulder of the already loaded helm.
  // Keep the cape's outline and the gaps between its split ends.
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  for (const [x, y] of folds) {
    ctx.drawImage(plate, 65, 124, 58, 62, x - 13, y - 10, 24, 21);
  }
  ctx.restore();
}
