// CO13-1 on the unmirrored 126px rider seat. Anchor the brightest stars
// to the helm, shoulder, vambrace, thigh, knee and greave, not the screen.
const stars = [[58, 28], [43, 40], [41, 59], [51, 52], [39, 76], [50, 83], [54, 90], [48, 106]] as const;

export function galaxy(image: ImageData, i: number, trim: boolean): void {
  const { data, width, height } = image;
  const x = i / 4 % width, y = Math.floor(i / 4 / width) - (height - 126) / 2;
  const light = data[i + 1]! / 255;
  if (trim) {
    // Cool silver binding, separate from the turquoise inside each plate.
    data[i] = 205 * light;
    data[i + 1] = 230 * light;
    data[i + 2] = 255 * light;
    return;
  }
  const distance = x - (48 + 10 * Math.cos((y - 24) / 10));
  const sweep = Math.exp(-distance * distance / 16) * (.45 + .55 * light);
  let gleam = 0;
  for (const [sx, sy] of stars) {
    const d = Math.abs(x - sx) + Math.abs(y - sy);
    if (d <= 1) { gleam = d === 0 ? 1 : .68; break; }
  }
  // Keep the original modelling in the midnight enamel. Only the star
  // cores go white, even where the bare steel had a broad white reflection.
  data[i] = 24 * light + 14 * sweep + 255 * gleam;
  data[i + 1] = 47 * light + 166 * sweep + 255 * gleam;
  data[i + 2] = 129 * light + 100 * sweep + 255 * gleam;
}
