// MO7-1 / MU9-4. Far pair first, then near, from the hoof to the
// joint on each trimmed key. The near foreleg folds under the raised
// knee; it is not the forward hoof used by the two-foot marks.
type Leg = readonly [x: number, y: number, kneeX: number, kneeY: number];
export const boarRestLegs: Record<string, readonly Leg[]> = {
  'halt-1': [[46,92,44,80], [95,94,91,75], [28,95,31,79], [82,95,84,79]],
  'halt-2': [[48,87,45,76], [97,89,93,72], [30,90,33,76], [84,91,86,74]],
  'rear-1': [[51,116,51,103], [108,62,103,47], [29,119,34,102], [93,76,100,60]],
  'rear-2': [[41,149,38,132], [94,65,89,49], [15,151,23,129], [80,82,84,65]],
};
