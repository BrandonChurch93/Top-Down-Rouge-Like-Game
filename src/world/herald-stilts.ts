import type { WorldItem, WorldSink } from '../contracts/world';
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
