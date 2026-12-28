import { clothPattern } from './cloth-pattern';
import { drakeCloth } from './drake-cloth';

const cloth: Record<string, readonly [number, number]> = {
  horse_cloth_midnight_chevrons: [0x182957, 0xd3e0ec],
  horse_cloth_pine_leaves: [0x14533e, 0xefc65b],
  horse_cloth_amber_steps: [0xdc962e, 0x302b2b],
  horse_cloth_ivory_loops: [0xffeaca, 0x095458],
  horse_cloth_copper_lozenges: [0x514966, 0xe29260],
};

export function ridingFabric(id?: string): string | undefined {
  return id && Object.hasOwn(cloth, id) ? id : undefined;
}

// The packed tack is part of the animal. Follow its hem, not the bounding
// box of the animal (which shifts as the legs extend and the head turns).
export function embroider(image: Pick<ImageData, 'width' | 'height' | 'data'>, name: string, id: string): void {
  const palette = cloth[id];
  if (!palette) return;
  const [body, trim] = palette;
  const { width, height, data } = image;
  const fitted = drakeCloth(name);
  const red = new Uint8Array(width * height);
  const foot = new Int16Array(width);
  let left = width, right = -1;
  for (let n = 0; n < red.length; n++) {
    const i = n * 4, r = data[i]!, g = data[i+1]!, b = data[i+2]!;
    if (!data[i+3] || r <= 44 || r <= 2.1*g || r <= 1.55*b || b <= .63*g) continue;
    const x = n % width, y = Math.floor(n / width);
    if (fitted && !fitted(x, y)) continue;
    if (r > 2.45*g && b > .8*g) red[n] = 1;
    // Use saturated silk, not a warm leather or fur highlight, as a seed.
    if (r > 70 && r > 2.7*g && b > .84*g) {
      foot[x] = y;
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
  }
  const span = name.startsWith('mount-destrier/') ? 33 : 24;
  for (let x = left; x <= right; x++) {
    // Bridge the gaps at the points of the stock gold fringe.
    const line = foot.slice(Math.max(0, x-3), x+4).sort();
    const mid = Math.floor(line.length/2);
    const hem = line[mid]!;
    if (!hem) continue;
    const fold = ((line[mid-1] || hem) + hem + Math.min(hem+2, line[mid+1]!))/3;
    for (let y = 0; y <= Math.min(height-1, Math.max(hem+2, foot[x]!)); y++) {
      const n = y*width+x, i = 4*n;
      if (!data[i+3] || (fitted && !fitted(x, y))) continue;
      const r = data[i]!, g = data[i+1]!, b = data[i+2]!;
      const edge = !red[n] && y > hem;
      if (!red[n]) {
        // Only lift a painted sun enclosed in silk, or the bright hem
        // immediately below it. Do not bridge the girth or open saddle.
        if (r < 145 || r+12 < g || g < .12*r || g+12 < b) continue;
        let before = false, after = false, west = false, east = false;
        for (let d = 1; d <= 8; d++) {
          if (red[n-d*width]) before = true;
          if (red[n+d*width]) after = true;
          if (d <= x && red[n-d]) west = true;
          if (x+d < width && red[n+d]) east = true;
        }
        if (!(before && after) && !(west && east) && !(edge && (red[n-width] || red[n-2*width]))) {
          // A ray along both axes can hide the whole row and column.
          if (x < 5 || x+5 >= width || !(red[n-5*width-5] && red[n+5*width+5]
            || red[n-5*width+5] && red[n+5*width-5])) continue;
        }
      }
      const u = ((x-left) % span) / span, v = 1 - (fold-y)/(.62*span);
      const thread = edge ? 1 : (clothPattern(id,u,v) + clothPattern(id,u+.5/span,v+.75/span))/2;
      const light = red[n] ? .73*r : Math.min(165, .66*r);
      for (let c = 0; c < 3; c++) {
        const shift = 16-8*c;
        const base = (body >> shift) & 255, stitch = (trim >> shift) & 255;
        data[i+c] = (base + thread*(stitch-base)) * light/165;
      }
    }
  }
}
