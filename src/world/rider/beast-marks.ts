import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { earnedBlight } from './earned-blight';
import { earnedFire } from './earned-fire';
import { earnedFrost } from './earned-frost';
import { earnedSteel } from './earned-steel';
import { earnedStorm, stormNeck } from './earned-storm';
import type { FrameBook } from './index';

const paintings = new Map([
  ['steel', earnedSteel],
  ['fire', earnedFire], ['frost', earnedFrost], ['storm', earnedStorm], ['blight', earnedBlight],
]);

// Local marks on each trimmed ride-mounts painting, not positions on a horse.
// Pairs in reference pixels: brow, leading foot, trailing foot, haunch.
// Gallop 1–6, halt 1–2, rear 1–2. The last two rotate about the fall pivot.
type Key = readonly [number, number, number, number, number, number, number, number];
const keys: Record<string, readonly Key[]> = {
  'ride-mount_aurochs': [
    [119,14,130,70,7,72,34,25], [110,13,110,82,10,67,30,26], [111,13,90,73,36,66,32,25],
    [110,13,70,68,38,74,30,27], [109,13,108,65,14,81,31,30], [117,13,130,68,8,74,38,32],
    [95,15,90,93,16,94,25,44], [96,14,90,85,17,85,25,34],
    [91,21,105,78,30,125,31,88], [69,19,96,75,35,155,34,96],
  ],
  'ride-mount_giant_boar': [
    [104,22,106,80,9,75,24,43], [104,22,92,86,16,75,26,43], [104,22,72,74,37,71,28,43],
    [104,22,90,75,27,76,29,43], [104,22,102,73,10,82,28,45], [104,22,109,75,11,79,29,48],
    [106,20,94,92,28,94,29,51], [104,22,94,89,30,89,30,45],
    [80,15,108,60,30,119,25,81], [63,13,94,62,17,150,23,98],
  ],
  'ride-mount_gryphon': [
    [124,22,126,70,60,76,34,31], [122,22,143,65,34,81,35,36], [122,21,154,63,8,75,35,36],
    [127,22,140,71,8,64,37,36], [117,19,101,74,13,73,37,36], [119,21,111,70,46,74,37,36],
    [112,16,111,79,29,84,39,38], [113,18,114,80,29,84,39,39],
    [89,10,119,53,33,109,31,71], [65,11,101,53,24,138,28,91],
  ],
  'ride-mount_ninth': [
    [91,45,76,95,30,112,18,64], [87,46,72,97,39,117,18,65], [120,46,136,111,6,110,43,66],
    [114,46,115,113,6,100,40,66], [96,46,75,119,9,95,31,70], [90,46,72,104,24,115,19,73],
    [87,47,71,130,14,130,22,79], [90,47,72,124,15,124,20,71],
    [69,45,93,99,29,159,18,118], [49,26,78,67,9,160,20,112],
  ],
  'ride-mount_sabre_cat': [
    [129,20,142,56,9,60,43,32], [119,19,128,75,9,67,34,33], [111,19,96,68,35,70,32,32],
    [110,18,65,71,23,71,29,32], [120,19,128,42,29,74,39,34], [131,19,144,43,11,65,45,35],
    [110,19,103,84,24,86,35,39], [111,20,103,75,24,79,36,34],
    [98,17,124,55,31,119,42,82], [73,17,111,48,27,150,44,101],
  ],
  'ride-mount_war_bear': [
    [106,17,128,63,8,70,32,38], [101,18,104,70,9,76,28,38], [87,17,64,68,11,67,21,41],
    [83,17,43,64,20,73,18,42], [84,16,78,63,11,76,18,42], [108,16,124,62,9,69,31,40],
    [78,14,72,81,13,83,19,44], [78,17,72,77,13,80,19,41],
    [62,12,85,71,24,108,19,78], [40,10,90,80,19,139,17,97],
  ],
  'ride-mount_war_wolf': [
    [109,23,76,63,59,75,39,33], [109,23,127,63,40,79,39,33], [117,23,141,70,9,74,43,33],
    [117,23,138,75,10,72,48,34], [117,23,109,83,11,64,48,34], [113,23,75,67,29,63,45,34],
    [103,20,93,88,22,89,38,41], [103,22,93,84,22,85,38,36],
    [92,11,113,68,17,109,28,67], [65,12,86,75,12,142,22,92],
  ],
  'ride-mount_wingless_drake': [
    [122,19,123,73,47,73,55,36], [120,19,102,78,16,81,48,38], [124,20,88,69,45,72,54,37],
    [119,20,117,62,32,77,58,38], [121,18,124,76,10,83,50,42], [120,18,109,69,23,74,53,40],
    [106,17,101,88,30,88,42,46], [114,19,99,83,29,84,43,42],
    [89,10,106,64,47,111,45,75], [67,12,106,48,49,141,42,98],
  ],
};

const referencePixelsPerL = 98.534446;
// MO9-3 in ride-mounts: eye, then exposed shoulder below the blanket.
// The front leg folds back under the chest on the middle strides.
const catBlight: readonly (readonly [number, number, number, number])[] = [
  [133,24,105,38], [124,21,96,39], [115,21,86,40],
  [115,21,85,40], [127,16,94,39], [135,16,103,39],
  [112,16,88,46], [112,16,88,43],
  [101,13,93,56], [74,12,82,58],
];
const ink = 0x100d18;
type Frame = { wL: number; hL: number; ax: number; ay: number };

function markIndex(key: string) {
  const start = key.startsWith('gallop-') ? 0 : key.startsWith('halt-') ? 6 : 8;
  return start + Number(key.slice(-1)) - 1;
}

function marksFor(part: string, key: string) {
  return keys[part]?.[markIndex(key)];
}

export function beastCrestOffset(part: string, key: string, frame: Frame) {
  const marks = marksFor(part, key);
  const neck = marks && stormNeck(part, key, marks);
  if (!neck) return null;
  return { x: neck.x / referencePixelsPerL - frame.ax * frame.wL,
    y: neck.y / referencePixelsPerL - frame.ay * frame.hL };
}

export function beastMarks(sink: WorldSink & Pick<PictureSink, 'part'>, part: string, key: string, look: string, frame: Frame,
  x: number, y: number, facing: number, turn: number, frames: FrameBook, nose?: readonly [number, number]): void {
  const marks = marksFor(part, key);
  if (!marks || !facing) return;
  const [brow, top, paw, toes, heel, pad, hip, flank] = marks;
  const cos = Math.cos(turn), sin = Math.sin(turn), side = Math.sign(facing);
  // Use the same cropped anchor, turn and mirror as the painted base. These
  // are ordinary pooled scene parts; no pixel reads, new textures or clocks.
  function picture(name: string, u: number, v: number, width: number, height: number, angle: number,
    ax: number, ay: number, tint = 0xffffff, alpha = 1, halfWidth?: number, halfHeight?: number): void {
    const dx = u / referencePixelsPerL - frame.ax * frame.wL;
    const dy = v / referencePixelsPerL - frame.ay * frame.hL;
    const cx = x + facing * (dx * cos - dy * sin), cy = y + dx * sin + dy * cos;
    if (halfWidth && halfHeight) {
      const rx = halfWidth * Math.abs(facing) / referencePixelsPerL, ry = halfHeight / referencePixelsPerL;
      sink.part?.(name, cx, cy, width * facing / referencePixelsPerL, height / referencePixelsPerL,
        side * (turn + angle), tint, alpha, ax, ay, false, cx - rx, cy - ry, cx + rx, cy + ry);
      return;
    }
    sink.picture(name, cx, cy,
      width * facing / referencePixelsPerL, height / referencePixelsPerL, side * (turn + angle), tint, alpha, ax, ay);
  }
  function stamp(shape: 'tri' | 'diamond' | 'disc', u: number, v: number, width: number, height: number, angle: number, colour: number): void {
    const dx = u / referencePixelsPerL - frame.ax * frame.wL;
    const dy = v / referencePixelsPerL - frame.ay * frame.hL;
    sink.add(shape, x + facing * (dx * cos - dy * sin), y + dx * sin + dy * cos,
      width * facing / referencePixelsPerL, height / referencePixelsPerL, side * (turn + angle), colour, 1);
  }
  for (const word of look.split(' ')) {
    const rank = Number(word.slice(-1));
    if (!(rank >= 1 && rank <= 3)) continue;
    const line = word.slice(0, -1);
    if (line === 'blight' && rank === 3 && part === 'ride-mount_sabre_cat') {
      const [eyeX, eyeY, shoulderX, shoulderY] = catBlight[markIndex(key)]!;
      // As on the Stable's Blightborn cut, carry MU7's second patch
      // forward where the cape can't cover the change on the haunch.
      const skin = 'mount-destrier/blight-3-horse-halt-1';
      if (frames(skin)) picture(skin, shoulderX, shoulderY, 21, 17,
        key.startsWith('rear-') ? .28 : 2.04, .5, 44 / 87);
      stamp('disc', eyeX, eyeY, 3.4, 2.5, .28, ink);
      stamp('disc', eyeX, eyeY, 2.5, 1.6, .28, 0x8ed921);
    }
    const paint = paintings.get(line);
    const pins = line === 'frost' && nose ? [...marks, ...nose] : marks;
    if (paint?.(sink, frames, part, key, rank, pins, picture)) continue;
    // Only this line falls back if its art isn't present in the active pack.
    for (let i = 0; i < rank; i++) {
      const offset = i - (rank - 1) / 2;
      if (line === 'fire') {
        // The first two tongues follow different feet, the third forks forward.
        const u = i === 1 ? heel : paw + (i === 2 ? 6 : -3);
        const v = (i === 1 ? pad : toes) - 5;
        const angle = i === 2 ? -1.4 : -1.85;
        const length = 13 + rank * 2 - i;
        stamp('disc', u, v + 3, 6.5, 6, 0, ink);
        stamp('tri', u - 1, v - 3, length, 12, angle, ink);
        stamp('tri', u - 5, v, 15, 8, -2.35, ink);
        stamp('disc', u, v + 3, 5, 4.5, 0, 0xff5908);
        stamp('tri', u - 1, v - 3, length - 3, 9, angle, 0xff5908);
        stamp('tri', u - 5, v, 11, 5, -2.35, 0xff5908);
        stamp('diamond', u, v + 2, 10, 12, -0.3, 0xffef73);
      } else if (line === 'frost') {
        const u = brow + offset * 7, v = top - 6 + Math.abs(offset) * 3;
        stamp('diamond', u, v, 16, 19, 0.4 + offset * 0.45, ink);
        stamp('diamond', u, v, 12, 15, 0.4 + offset * 0.45, 0x26d4ff);
        stamp('diamond', u, v - 2, 6, 9, 0.4 + offset * 0.45, 0xedffff);
      } else if (line === 'storm') {
        const u = brow - 21 + offset * 10, v = top - 10 - i * 3;
        stamp('tri', u + 1, v - 4, 16, 11, -0.96, ink);
        stamp('tri', u, v + 4, 17, 11, 2.13, ink);
        stamp('tri', u + 1, v - 4, 13, 8, -0.96, 0xb991ff);
        stamp('tri', u, v + 4, 14, 8, 2.13, 0x9068ff);
        stamp('tri', u + 1, v - 4, 11, 3, -0.96, 0xf2eaff);
      } else if (line === 'blight') {
        const u = hip - i * 8, v = flank - (i % 2) * 6;
        const radius = 6.5 - i * 0.5;
        stamp('disc', u, v, radius, radius, 0, ink);
        stamp('disc', u, v, radius - 1.5, radius - 1.5, 0, 0x8ed921);
        stamp('disc', u - 1, v - 2, 2, 2, 0, 0xf7ff91);
      } else if (line === 'steel') {
        const u = brow - 18 + offset * 7, v = top + 21 + offset * 3;
        stamp('diamond', u, v, 19, 21, -0.3, ink);
        stamp('diamond', u, v, 15, 17, -0.3, 0x7384a3);
        stamp('diamond', u - 1, v - 3, 11, 10, -0.3, 0xf6fbff);
      }
    }
  }
}
