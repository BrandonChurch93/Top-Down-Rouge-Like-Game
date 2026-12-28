// Sunburst centres in the trimmed ride-mounts atlas. The gallop and halt
// keys carry the same tack; rearing tips the two panels around the saddle.
const anchors: Record<string, readonly [number, number]> = {
  'gallop-1': [66, 21], 'gallop-2': [64, 22], 'gallop-3': [66, 22],
  'gallop-4': [64, 23], 'gallop-5': [63, 26], 'gallop-6': [62, 25],
  'halt-1': [56, 30], 'halt-2': [60, 25], 'rear-1': [50, 57], 'rear-2': [42, 68],
};

type Panel = readonly (readonly [number, number])[];
const skirt: Panel = [[-9,4],[-5,-9],[0,-15],[5,-15],[6,1],[11,3],[10,14],[-3,14],[-5,6]];
const bib: Panel = [[14,9],[19,-2],[21,-14],[24,-14],[23,-5],[26,9],[15,18]];
const raised: Panel = [[-10,-5],[-6,-12],[3,-6],[8,-8],[16,2],[9,3],[9,10],[-4,7]];
const raisedBib: Panel = [[-2,-29],[9,-20],[25,-16],[20,-2],[16,-13]];

function inside(panel: Panel, x: number, y: number): boolean {
  let odd = false, last = panel[panel.length-1]!;
  for (const p of panel) {
    if ((p[1] > y) !== (last[1] > y) &&
        x < (last[0]-p[0]) * (y-p[1]) / (last[1]-p[1]) + p[0]) odd = !odd;
    last = p;
  }
  return odd;
}

/** Restrict the existing material test, not the silhouette. Never lay
 * a new panel over the near thigh, saddle leather or bright orange scales. */
export function drakeCloth(name: string): ((x: number, y: number) => boolean) | undefined {
  if (!name.startsWith('ride-mount_wingless_drake/')) return;
  const key = name.slice(name.indexOf('/')+1);
  const origin = anchors[key];
  if (!origin) return () => false;
  const rear = key.startsWith('rear-');
  return (x, y) => {
    const u = x-origin[0], v = y-origin[1];
    return rear ? inside(raised, u, v) || inside(raisedBib, u, v)
      : inside(skirt, u, v) || inside(bib, u, v);
  };
}
