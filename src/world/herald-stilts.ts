import type { PictureBend, WorldItem, WorldSink } from '../contracts/world';
import { WARLORD_KEY, warlordOwn } from '../sim/boss/warlord';
import { BETWEEN_THE_STILTS_KEY, stiltsOwn } from '../sim/boss/warlord-la7';
import type { BossFight } from '../sim/contract/index';

export const HERALD_STILTS = 'herald-stilts';

// The feet are fixed at planting. Neither the moving rider nor a later
// change of facing should turn the crossing. Closed legs use the body art.
export function heraldStilts(fight: BossFight | null | undefined) {
  if (fight?.stage !== 'fight' || !fight.own[BETWEEN_THE_STILTS_KEY] || !fight.own[WARLORD_KEY]) return null;
  const { wide, down, x0, y0, x1, y1, fell } = stiltsOwn(fight);
  if (!wide || down) return null;
  const role = warlordOwn(fight);
  // The feet are sampled before the role advances. Don't advertise the
  // previous tick's crossing on release, or a second topple in this loop.
  if (fell === role.loop || (role.phase !== 'tell' && role.phase !== 'recovery')) return null;
  return { x0, y0, x1, y1, ready: true };
}

const INK = 0x201925;
const BONE = 0xeadbbc;

// Both 147 × 320 paintings (including Dread) have fixed feet. Keep
// the tabard and horn bend, but steer each shin to its own planted tip.
export function plantHerald(feet: NonNullable<WorldItem['plantedStilts']>, key: string,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): PictureBend {
  const c = Math.cos(rot), s = Math.sin(rot);
  const local = (px: number, py: number) => ({
    u: .5 + ((px - x) * c + (py - y) * s) / w,
    v: 1 + ((py - y) * c - (px - x) * s) / h,
  });
  const a = local(feet.x0, feet.y0), b = local(feet.x1, feet.y1);
  const [left, right] = a.u < b.u ? [a, b] : [b, a];
  const standing = key.endsWith('_herald');
  const l = (standing ? 36 : 4) / 147, r = (standing ? 91 : 122) / 147;
  const lv = (standing ? 318 : 317) / 320, rv = (standing ? 293 : 318) / 320;
  const pose = bend ?? { dx: 0, dy: 0, from: 0, to: 0 };
  const points = [];
  // The centre seam runs through transparent space between the legs.
  const hinges = [1 + pose.to / h, 1 + pose.from / h].filter(v => v > 0 && v < .77).sort((a, b) => a - b);
  for (const v of [0, ...hinges, .77, lv, 1]) {
    for (const u of [0, l, .35, .53, r, 1]) {
      const first = u <= .35;
      const foot = first ? left : right, tip = first ? lv : rv;
      const row = v === lv ? tip : v;
      const weight = Math.max(0, Math.min(1, (row - .77) / (tip - .77)));
      points.push({ u, v: row, du: weight * (foot.u - (first ? l : r)), dv: weight * (foot.v - tip) });
    }
  }
  return { ...pose, pins: { columns: 6, points } };
}

export function paintHeraldStilts(it: WorldItem, sink: WorldSink): void {
  if (it.kind !== 'prop' || it.look !== HERALD_STILTS) return;
  const dx = it.x2 - it.x, dy = it.y2 - it.y;
  const gap = Math.hypot(dx, dy);
  if (!(gap > 0 && Number.isFinite(gap))) return;
  const angle = Math.atan2(dy, dx);
  const ready = it.t === 1;
  // A fine bowed thread, never a band. Its two ends touch the ground
  // pivots and its small knots sit on the actual straight crossing.
  const strands = 10;
  let x = it.x, y = it.y;
  for (let i = 1; i <= strands; i++) {
    const u = i / strands;
    const bow = .58 * u * (1 - u);
    const nx = it.x + dx * u + dy * bow, ny = it.y + dy * u - dx * bow;
    const turn = Math.atan2(ny - y, nx - x);
    const length = Math.hypot(nx - x, ny - y) + .008;
    sink.add('box', (x + nx) / 2, (y + ny) / 2, length, .063, turn, INK, .68);
    sink.add('box', (x + nx) / 2, (y + ny) / 2, length, .031, turn, BONE, ready ? .94 : .48);
    x = nx;
    y = ny;
  }
  if (ready) {
    for (const u of [.25, .5, .75]) {
      const r = u === .5 ? .085 : .054;
      sink.add('diamond', it.x + dx * u, it.y + dy * u, 2 * r, 2 * r, angle, INK, 1);
      sink.add('diamond', it.x + dx * u, it.y + dy * u, 1.38 * r, 1.38 * r, angle, BONE, 1);
    }
  }
  // Silver fetters and bone tips mark each planted stilt, not a wall.
  for (const end of [0, 1]) {
    const px = it.x + dx * end, py = it.y + dy * end;
    sink.add('disc', px, py, .139, .074, 0, INK, .66);
    sink.add('tri', px, py - .14, .34, .19, Math.PI / 2, INK, 1);
    sink.add('tri', px, py - .093, .19, .095, Math.PI / 2, BONE, 1);
    sink.add('box', px, py - .232, .195, .082, 0, INK, 1);
    sink.add('box', px, py - .232, .155, .041, 0, 0xbdb8c0, 1);
  }
}
