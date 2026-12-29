// MO15-1, in trimmed ride pixels: each visible cloven sole to its
// first bend, far legs before the near pair. The far fore folds behind
// the near one on key one; the hind legs share a contour on key four.
type Hock = readonly [x: number, y: number, bendX: number, bendY: number];
export const hartHocks: Record<string, readonly Hock[]> = {
  'gallop-1': [[46,108,29,98], [31,114,13,100], [65,101,84,96]],
  'gallop-2': [[41,120,23,100], [77,105,96,91], [22,123,11,99], [63,100,84,94]],
  'gallop-3': [[12,99,25,91], [149,100,126,84], [4,113,27,91], [139,112,119,94]],
  'gallop-4': [[96,117,93,90], [4,102,27,86], [119,118,111,95]],
  'gallop-5': [[16,100,19,86], [54,111,67,90], [4,101,10,86], [75,123,73,99]],
  'gallop-6': [[38,112,19,96], [74,107,93,96], [29,118,9,101], [61,106,81,101]],
};
