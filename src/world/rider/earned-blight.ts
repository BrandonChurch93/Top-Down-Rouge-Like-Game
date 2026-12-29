import type { WorldSink } from '../../contracts/world';
import type { FrameBook } from './index';

type Stamp = (name: string, u: number, v: number, width: number, height: number,
  angle: number, ax: number, ay: number, tint?: number, alpha?: number,
  halfWidth?: number, halfHeight?: number) => void;

// Centre of the exposed thigh relative to the haunch mark. As in beast-marks,
// six gallops, two halts, two rears. The blanket lifts on the last two.
type Offset = readonly [dx: number, dy: number];
type Fit = readonly [span: number, slope: number];
type Patch = readonly [stride: Fit, rear: Fit, offsets: readonly Offset[]];
const flanks: Record<string, Patch> = {
  'ride-mount_aurochs': [[19, 1.22], [18, 1.38],
    [[3,6], [2,7], [2,6], [2,7], [0,8], [2,7], [0,9], [-1,7], [7,12], [7,12]]],
  'ride-mount_giant_boar': [[24, 0.94], [25, 0.86],
    [[5,8], [5,6], [8,10], [7,8], [5,8], [5,8], [6,7], [4,5], [11,11], [11,11]]],
  'ride-mount_gryphon': [[16, 0.92], [19, 1.24],
    [[9,10], [9,12], [9,12], [9,12], [8,12], [9,12], [9,12], [9,12], [8,12], [9,11]]],
  'ride-mount_ninth': [[16, 1.23], [16, 0.93],
    [[5,11], [5,12], [5,11], [5,9], [-10,6], [5,9], [5,9], [5,9], [3,11], [3,11]]],
  'ride-mount_war_bear': [[23, 0.38], [22, 1.32],
    [[7,6], [7,6], [6,4], [7,6], [6,4], [9,8], [7,6], [6,6], [10,7], [10,7]]],
  'ride-mount_war_wolf': [[17, 1.06], [17, 0.98],
    [[3,7], [3,7], [3,7], [3,7], [3,9], [3,8], [3,8], [3,7], [9,7], [9,7]]],
  'ride-mount_wingless_drake': [[19, 0.83], [17, 1.26],
    [[2,0], [-3,6], [-5,4], [-3,5], [-2,2], [0,2], [-1,3], [-2,6], [9,-9], [7,-2]]],
};

// MO2-2: eye below the near horn and exposed hock below the mail.
// The near leg folds forward while the far hoof is still trailing.
const aurochsPins: readonly (readonly [eye: Offset, hock: Offset])[] = [
  [[123,21],[27,52]], [[115,20],[29,55]], [[116,20],[33,54]],
  [[115,20],[39,56]], [[114,19],[34,61]], [[122,20],[31,56]],
  [[99,21],[21,67]], [[101,20],[22,60]],
  [[88,23],[34,106]], [[63,18],[36,119]],
];

// MO9-3: from just behind the red saddle trim down the spotted thigh.
// Across the thigh the outer island of MU7 lands on the stirrup instead.
const catHide: readonly (readonly [number, number, number, number])[] = [
  [58,23,49,44], [48,23,43,45], [40,22,37,44],
  [37,22,36,43], [48,22,42,44], [60,23,53,44],
  [43,29,37,51], [45,24,39,46], [48,82,43,102], [51,103,44,122],
];

// MO4-1: eye and exposed ruff on the cropped keys. Steel and the cape
// can cover the entire thigh patch together as the wolf stretches out.
const wolfPins: readonly (readonly [number, number, number, number, number])[] = [
  [117,25,97,17,.93], [118,23,97,16,.94], [122,24,101,16,.94],
  [127,24,106,17,.92], [124,22,104,16,.91], [119,23,98,17,.98],
  [109,21,90,15,1.04], [111,23,91,17,1.07],
  [92,11,76,26,-.68], [62,13,48,32,-.94],
];

// MO5-3: eye from brow, exposed near foreleg from paw, and its turn.
// The planted leg folds back under the chest, then reaches on the rear.
const bearPins: readonly (readonly [number, number, number, number, number])[] = [
  [13,3,-40,-14,.51], [10,1,-30,-22,.61], [7,2,-8,-20,1.07],
  [7,2,4,-16,1.94], [8,0,-21,-15,.79], [7,1,-39,-14,.41],
  [10,0,-16,-28,1.32], [10,0,-16,-27,1.16],
  [0,-5,-25,-16,.56], [1,-2,-32,-24,.57],
];

// MO14-2 cropped keys: eye, neck, near foreleg and thigh. The near claw
// crosses the far claw in mid-stride, so don't infer the elbow from Fire.
type ScalePatch = readonly [x: number, y: number, slope: number];
const drakePins: readonly (readonly [number, number, ScalePatch, ScalePatch, ScalePatch])[] = [
  [125,20,[102,21,.41],[92,47,1.7],[52,39,2.1]],
  [122,21,[99,21,.41],[86,47,2.0],[53,40,1.8]],
  [127,21,[103,21,.41],[88,46,2.4],[56,40,1.1]],
  [123,21,[99,21,.41],[84,46,2.5],[56,39,.69]],
  [122,19,[99,21,.41],[86,47,2.5],[56,42,.49]],
  [120,20,[97,22,.41],[86,49,2.1],[54,44,1.5]],
  [109,19,[87,24,.25],[81,52,1.8],[51,52,1.4]],
  [116,20,[92,22,.35],[84,50,1.8],[52,45,1.3]],
  [88,10,[74,27,-.68],[78,56,2.2],[54,80,1.1]],
  [63,12,[54,32,-.88],[68,61,2.1],[55,89,1.5]],
];

// MO7-1: eye centres in the cropped poses. On the rear the head pitches
// independently of the body; keep MU9-4's cheek above the bridle.
const boarEyes: readonly Offset[] = [
  [102,24], [103,24], [104,24], [104,24], [104,23], [106,23],
  [103,22], [103,24], [74,17], [49,17],
];

// The Boar's barding covers the high haunch. Follow the exposed foreleg
// below the blanket as the knee folds, using MU7's two islands as in Stable.
const boarLeg: readonly ScalePatch[] = [
  [83,59,.76], [78,58,.97], [75,58,1.4], [76,58,1.36],
  [81,58,1.06], [91,60,.68], [78,63,1.24], [80,59,1.17],
  [84,56,.25], [68,57,.55],
];

// MU9-4: the hock below the mail, not the upper thigh hidden by Steel III.
const boarHock: readonly Offset[] = [
  [24,64], [31,65], [49,66], [46,68], [34,69], [27,66],
  [35,73], [36,69], [42,96], [35,119],
];

// White Hart in ride-mounts. The cape hides the upper haunch; follow
// the exposed thigh and foreleg below the cloth like the Stable's MU7 cut.
const hartPins: readonly (readonly [number, number, ScalePatch, ScalePatch])[] = [
  [93,47,[21,81,2.1],[65,78,.95]],
  [89,49,[20,83,2.1],[65,82,.85]],
  [119,50,[40,81,2.48],[90,82,.65]],
  [118,48,[40,81,2.6],[92,83,.85]],
  [98,47,[24,84,2.6],[69,82,1.4]],
  [89,48,[19,85,2.25],[65,83,.88]],
  [86,48,[20,94,2.04],[62,91,1.2]],
  [92,49,[21,89,2.08],[63,86,1.25]],
  [65,46,[21,131,2.05],[68,106,.05]],
  [45,26,[19,126,2.1],[61,74,-.2]],
];

// MO12-3 eye, thigh below the folded wing, and near wrist above the
// talons. The near wrist passes behind the far claw's Fire pin mid-stride.
const gryphonPins: readonly (readonly [number, number, ScalePatch, ScalePatch])[] = [
  [125,23,[47,46,2.3],[106,56,.42]],
  [122,24,[41,49,2.3],[111,56,.17]],
  [123,24,[37,51,2.65],[110,61,.25]],
  [129,22,[41,48,2.92],[106,60,1.05]],
  [114,20,[33,49,2.57],[81,62,2.15]],
  [118,21,[42,48,2.36],[91,56,1.12]],
  [111,15,[40,48,2.34],[89,62,1.44]],
  [116,21,[41,49,2.32],[90,64,1.47]],
  [85,10,[35,82,2.76],[91,55,.32]],
  [63,12,[37,100,2.15],[81,53,-.27]],
];

export function earnedBlight(_sink: WorldSink, frames: FrameBook, part: string, key: string,
  rank: number, marks: readonly number[], stamp: Stamp): boolean {
  if (marks.length < 8 || !(rank === 1 || rank === 2 || rank === 3)) return false;
  const rear = key.startsWith('rear-');
  const start = rear ? 8 : key.startsWith('halt-') ? 6 : 0;
  const pose = start + Number(key.slice(-1)) - 1;
  if (part === 'ride-mount_sabre_cat') {
    const strip = catHide[pose];
    const skin = `mount-destrier/blight-${rank}-horse-halt-1`;
    if (!strip || !frames(skin)) return false;
    const [x, y, endX, endY] = strip;
    const dx = endX - x, dy = endY - y;
    const u = x + dx / 2, v = y + dy / 2;
    const angle = Math.atan2(dy, dx) + Math.atan2(52, 80);
    const scale = Math.hypot(dx, dy) / Math.hypot(80, 52);
    stamp(skin, u, v, 108 * scale, 87 * scale, angle, .5, 44 / 87, 0x72ff72);
    if (rank > 1) stamp(skin, u, v, 58 * scale, 47 * scale, angle + Math.PI, .5, 44 / 87);
    return true;
  }
  const patches = flanks[part];
  if (!patches) return false;
  const name = `mount-destrier/blight-${rank}-horse-${key}`;
  const frame = frames(name);
  if (!frame) return false;

  // MU7 is one transparent cut with two islands of painted skin. Turn the
  // line between them along the thigh, not across the saddle. The rearing
  // cuts stand nearly upright already; never use the horse's ground anchor.
  const offset = patches[2][pose];
  if (!offset) return false;
  if (part === 'ride-mount_aurochs' && rank === 3) {
    const [[x, y], [hx, hy]] = aurochsPins[pose]!;
    // Keep the original thigh veins when unarmoured. Only the lower
    // island of MU7 fits on the dark fur left below Ironclad's skirt.
    const skin = 'mount-destrier/blight-3-horse-halt-1';
    if (frames(skin)) stamp(skin, hx, hy, 54, 43.5, .2, 14 / 108, 67 / 87, 0xdfff73, 1, 5, 6);
    stamp('fx-rings/spark', x, y, 9, 8, 0, .5, .5, 0x071a08);
    stamp('fx-rings/spark', x, y, 7, 6, 0, .5, .5, 0x63ff26);
  }
  if (part === 'ride-mount_war_wolf' && rank === 3) {
    const [x, y, u, v, slope] = wolfPins[pose]!;
    const skin = 'mount-destrier/blight-3-horse-halt-1';
    if (frames(skin)) {
      const angle = slope + Math.atan2(52, 80);
      stamp(skin, u, v, 18, 18 * 87 / 108, angle, .5, 44 / 87, 0xbaff62);
      stamp(skin, u, v, 12, 12 * 87 / 108, angle + Math.PI - .62, .5, 44 / 87);
    }
    stamp('fx-rings/spark', x, y, 9, 8, 0, .5, .5, 0x071a08);
    stamp('fx-rings/spark', x, y, 7, 6, 0, .5, .5, 0x63ff26);
  }
  if (part === 'ride-mount_gryphon' && rank === 3) {
    const [x, y, thigh, wrist] = gryphonPins[pose]!;
    stamp('fx-rings/spark', x, y, 10, 9, 0, .5, .5, 0x071a08);
    stamp('fx-rings/spark', x, y, 8, 7, 0, .5, .5, 0x63ff26);
    const skin = 'mount-destrier/blight-3-horse-halt-1';
    if (frames(skin)) {
      // MU9-3 keeps both patches clear of the gold claws and saddle.
      function veins([u, v, slope]: ScalePatch, span: number): void {
        const angle = slope + Math.atan2(52, 80);
        stamp(skin, u, v, span, span * 87 / 108, angle, .5, 44 / 87, 0xcaff56);
        stamp(skin, u, v, span * .65, span * .65 * 87 / 108, angle + Math.PI - .65, .5, 44 / 87);
      }
      veins(thigh, 21);
      veins(wrist, 18);
      return true;
    }
  }
  if (part === 'ride-mount_ninth' && rank === 3) {
    const [x, y, thigh, leg] = hartPins[pose]!;
    stamp('fx-rings/spark', x, y, 10, 9, 0, .5, .5, 0x071a08);
    stamp('fx-rings/spark', x, y, 8, 7, 0, .5, .5, 0x63ff26);
    const skin = 'mount-destrier/blight-3-horse-halt-1';
    if (frames(skin)) {
      const patch = ([u, v, slope]: ScalePatch, span: number) =>
        stamp(skin, u, v, span, span * 87 / 108, slope + Math.atan2(52, 80), .5, 44 / 87, 0xaaff74);
      patch(thigh, 19);
      patch([thigh[0], thigh[1], thigh[2] + Math.PI - .68], 12);
      patch(leg, 15);
      return true;
    }
  }
  if (part === 'ride-mount_wingless_drake' && rank === 3) {
    const skin = 'mount-destrier/blight-3-horse-halt-1';
    if (frames(skin)) {
      const [eyeX, eyeY, neck, leg, thigh] = drakePins[pose]!;
      // MU9-2 leaves the red tack intact. Set the two MU7 islands along
      // each scale bed, then cross the gap with a shorter fork.
      function scales([x, y, slope]: ScalePatch, span: number): void {
        const angle = slope + Math.atan2(52, 80);
        stamp(skin, x, y, span, span * 87 / 108, angle, .5, 44 / 87, 0xbaff56);
        stamp(skin, x, y, span * .7, span * .7 * 87 / 108, angle + Math.PI - .88, .5, 44 / 87);
      }
      scales(neck, 23);
      scales(leg, 18);
      scales(thigh, 24);
      stamp('fx-rings/spark', eyeX, eyeY, 10, 9, 0, .5, .5, 0x061805);
      stamp('fx-rings/spark', eyeX, eyeY, 8, 7, 0, .5, .5, 0x52ff26);
      return true;
    }
  }
  if (part === 'ride-mount_giant_boar' && rank === 3) {
    const [x, y] = boarEyes[pose]!;
    const skin = 'mount-destrier/blight-3-horse-halt-1';
    if (frames(skin)) {
      const tilt = rear ? (pose === 8 ? -.78 : -1.06) : 0;
      const cx = x - 5 * Math.cos(tilt) - Math.sin(tilt);
      const cy = y - 5 * Math.sin(tilt) + Math.cos(tilt);
      stamp(skin, cx, cy, 10, 8, tilt + .24, .5, 44 / 87, 0xbaff62);
      const [u, v, slope] = boarLeg[pose]!;
      const angle = slope + Math.atan2(52, 80);
      stamp(skin, u, v, 21, 21 * 87 / 108, angle, .5, 44 / 87, 0xbaff62);
      stamp(skin, u, v, 13, 13 * 87 / 108, angle + Math.PI - .62, .5, 44 / 87);
      // Enlarge only MU7's lower hide island. The other island would
      // otherwise cross the saddle and paint veins on the purchased cloth.
      const [hx, hy] = boarHock[pose]!;
      stamp(skin, hx, hy, 54, 43.5, .2, 14 / 108, 67 / 87, 0xdfff73, 1, 6, 5);
      stamp(skin, u, v, 56, 45, slope - 1.9, 14 / 108, 67 / 87, 0xdfff73, 1, 6, 6);
    }
    stamp('fx-rings/spark', x, y, 10, 9, 0, .5, .5, 0x071a08);
    stamp('fx-rings/spark', x, y, 8, 7, 0, .5, .5, 0x63ff26);
  }
  if (part === 'ride-mount_war_bear' && rank === 3) {
    const [ex, ey, fx, fy, turn] = bearPins[pose]!;
    const skin = 'mount-destrier/blight-3-horse-halt-1';
    if (frames(skin)) {
      // Align the two islands of the 108×87 halt cut along the limb.
      // Reverse the second impression to fill the transparent saddle gap.
      function coat(x: number, y: number, slope: number, width: number): void {
        const angle = slope + Math.atan2(52, 80);
        stamp(skin, x, y, width, width * 87 / 108, angle, .5, 44 / 87, 0x99ff88);
        stamp(skin, x, y, width * .74, width * .74 * 87 / 108, angle + Math.PI - .52, .5, 44 / 87);
      }
      coat(marks[6], marks[7] + 6, rear ? 1.74 : 2.02, 26);
      coat(marks[2] + fx, marks[3] + fy, turn, 21);
      const x = marks[0] + ex, y = marks[1] + ey;
      stamp('fx-rings/spark', x, y, 9, 8, 0, .5, .5, 0x08220b);
      stamp('fx-rings/spark', x, y, 7, 6, 0, .5, .5, 0x54ff3c);
      return true;
    }
  }
  const [dx, dy] = offset;
  const [span, slope] = patches[rear ? 1 : 0];
  const scale = span * (rank === 1 ? 1 : rank === 2 ? 1.15 : 1.28) / Math.hypot(frame.wL, frame.hL);
  const angle = slope + Math.atan2(frame.hL, rear ? frame.wL * 0.75 : frame.wL);
  const u = marks[6] + dx, v = marks[7] + dy;
  const width = frame.wL * scale, height = frame.hL * scale;
  // Let the coat grow inward between the two outer veins. Turn the inner
  // fork back on itself so its cracks do not trace the same line twice.
  if (rank > 1) stamp(name, u, v, width * 0.67, height * 0.67,
    angle + Math.PI - 0.56, 0.5, 0.5, 0x89ffae);
  stamp(name, u, v, width, height, angle, rear ? 0.55 : 0.5, 0.5, 0xb0ff96, rank === 1 ? 0.86 : 1);
  return true;
}
