export const GRYPHON = 'ride-mount_gryphon';
export const FEATHERS = 'gryphon-light';

// In L from the body pivot, inside the overlap of MO12-3's lit pinions
// across the gallop and halt keys. The sweep stays at its launch pose.
export const gryphonSweepRoot = { x: -.34, y: -.536 } as const;

// Centre of the crown along the top edge of each trimmed mounted pose.
// The horse's socket is lower, in the path of the rider's forward swing.
export const gryphonCrown: Record<string, number> = {
  'gallop-1': 112, 'gallop-2': 111, 'gallop-3': 111, 'gallop-4': 116,
  'gallop-5': 100, 'gallop-6': 105, 'halt-1': 100, 'halt-2': 101,
};

// Folded pinions traced in the trimmed ride-mounts.webp keys. The rump
// and saddle move relative to the feather tips, especially on the rear.
const contours: Record<string, readonly number[]> = {
  'gallop-1': [19,28,26,21,45,16,66,18,72,23,69,31,58,36,42,34,30,30],
  'gallop-2': [19,31,26,24,47,18,66,20,71,25,68,33,55,38,36,37],
  'gallop-3': [18,33,26,26,47,19,65,20,69,26,65,34,51,40,31,39],
  'gallop-4': [25,37,36,26,56,19,73,20,77,25,73,33,58,40,39,40],
  'gallop-5': [12,34,21,24,40,18,58,20,62,25,58,33,46,39,27,38],
  'gallop-6': [15,29,25,21,46,17,64,20,68,26,65,33,53,37,33,35],
  'halt-1': [14,31,24,23,44,17,62,19,66,24,63,31,52,36,34,36],
  'halt-2': [15,33,25,24,45,18,63,20,67,25,64,32,53,38,35,37],
  'rear-1': [2,68,10,59,32,47,47,46,51,51,48,60,35,69,17,72],
  'rear-2': [1,87,8,77,26,63,40,59,46,63,43,72,31,83,14,89],
};

// Applied once per cached key. Keep the painted ink, shade, gaps between
// feathers and source alpha. Only the opacity of this wash changes in play.
export function lightFeathers(image: ImageData, key: string): void {
  const edge = contours[key];
  const { data, width } = image;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const x = (i / 4) % width + .5, y = Math.floor(i / 4 / width) + .5;
    const value = data[i + 1]!;
    let inside = false;
    if (edge) {
      for (let j = 0, k = edge.length - 2; j < edge.length; k = j, j += 2) {
        const ax = edge[j]!, ay = edge[j + 1]!, bx = edge[k]!, by = edge[k + 1]!;
        if ((ay > y) !== (by > y) && x < ax + (y - ay) * (bx - ax) / (by - ay)) inside = !inside;
      }
    }
    if (!inside) { data[i + 3] = 0; continue; }
    if (value <= 38) continue;
    data[i] = value * 1.65 + 64;
    data[i + 1] = value * 1.24 + 20;
    data[i + 2] = Math.max(0, value - 105) * 1.75;
  }
}
