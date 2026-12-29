// MO2-2 / MU5-6: hoof to first bend in the trimmed gallop frames.
// Paint the dark far legs first. On four the folded forelegs share one hoof.
type Leg = readonly [x: number, y: number, kneeX: number, kneeY: number];
export const aurochsLegs: Record<string, readonly Leg[]> = {
  'gallop-1': [[19,78,37,63], [119,78,104,64], [5,72,23,64], [135,73,116,60]],
  'gallop-2': [[33,71,35,57], [86,82,89,64], [9,69,21,60], [111,86,104,66]],
  'gallop-3': [[57,71,44,58], [67,73,84,59], [38,70,32,58], [87,75,96,61]],
  'gallop-4': [[43,79,34,64], [62,82,49,63], [68,71,83,64]],
  'gallop-5': [[12,84,22,66], [111,66,108,55], [27,86,35,69], [85,69,96,61]],
  'gallop-6': [[5,71,25,65], [119,77,105,63], [12,79,31,67], [133,72,115,60]],
};
