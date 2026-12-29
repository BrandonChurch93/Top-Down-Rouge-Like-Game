import type { WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import { drumLanding, LOOSE_DRUM_KEY, looseDrumOwn } from '../sim/boss/breaker-la8';
import { stepHz } from '../sim/contract/ticks';
import { RIDER_PASSING, firstHit, solidGap, solidsOf, type BossFight, type Solid, type State } from '../sim/contract/index';
import { frameInfo } from './sheets/pack';

export type LooseDrum = {
  x: number; y: number; length: number; angle: number;
  rolling: { x: number; y: number } | null;
  guide?: { x: number; y: number; angle: number };
}[];

// Sweep the drum's centre against the fixed scenery expanded by its spine.
// A pillar becomes a capsule; a slab has two offset sides and two end caps.
function rollStops(state: State, hx: number, hy: number): Solid[] {
  const stops: Solid[] = [];
  for (const solid of solidsOf(state)) {
    if (solid.class === 'barrier') continue; // A second pushable drum isn't permanent scenery.
    const s = solid.shape;
    const cap = (x: number, y: number) => stops.push({ ...solid, shape: { kind: 'capsule', x, y, hx, hy, r: s.r } });
    if (s.kind === 'circle') cap(s.x, s.y);
    else for (const side of [-1, 1]) {
      cap(s.x + side*s.hx, s.y + side*s.hy);
      stops.push({ ...solid, shape: { ...s, x: s.x + side*hx, y: s.y + side*hy } });
    }
  }
  return stops;
}

/** Only the signature knows whether the rider has approached a side.
 * Its axis is fixed even if the rider leaves or pushes from the other side. */
export function looseDrum(fight: BossFight, state?: State): LooseDrum | undefined {
  if (fight.stage !== 'fight' || !fight.ring || !fight.own[LOOSE_DRUM_KEY]) return;
  const cues: LooseDrum = [];
  for (const drum of looseDrumOwn(fight).drums) {
    if (!drum.shown) continue;
    const angle = drum.rollsX ? 0 : Math.PI / 2;
    const half = settingNumber('titan.drum_across_L') / 2;
    const spine = settingNumber('titan.drum_long_L') / 2 - half;
    const ring = fight.ring;
    const cross = Math.abs(drum.rollsX ? drum.y - ring.y : drum.x - ring.x) + spine;
    const reach = Math.sqrt(Math.max(0, (ring.r - half)**2 - cross**2));
    const stops = state ? rollStops(state, drum.rollsX ? 0 : spine, drum.rollsX ? spine : 0) : [];
    const end = (side: number) => {
      const x = drum.rollsX ? ring.x + side*reach : drum.x;
      const y = drum.rollsX ? drum.y : ring.y + side*reach;
      return firstHit(stops, drum.x, drum.y, x, y, half) ?? { x, y };
    };
    const a = end(-1), b = end(1);
    const cue: LooseDrum[number] = {
      x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, length: Math.hypot(b.x - a.x, b.y - a.y), angle,
      rolling: drum.way === 0 ? null : { x: drum.x, y: drum.y },
    };
    cues.push(cue);
    // The rider's aim can point back along the same gold line. Show the
    // push away from the approached side, then follow only the locked roll.
    let way = drum.way;
    if (!way && state) {
      const barrier = state.field.barriers?.find(b => b.id === drum.solid);
      if (!barrier || barrier.passing?.includes(RIDER_PASSING)) continue;
      const pos = state.rider.pos;
      const dx = drum.x - pos.x, dy = drum.y - pos.y;
      const along = drum.rollsX ? dx : dy, across = drum.rollsX ? dy : dx;
      if (Math.abs(across) <= settingNumber('titan.drum_long_L') / 2 &&
          solidGap(barrier.shape, pos.x, pos.y) <= settingNumber('titan.drum_line_within_L')) way = Math.sign(along);
    }
    if (!way) continue;
    const distance = half + .22;
    const x = drum.x + (drum.rollsX ? way * distance : 0);
    const y = drum.y + (drum.rollsX ? 0 : way * distance);
    if (Math.hypot(x - cue.x, y - cue.y) + .18 < cue.length / 2)
      cue.guide = { x, y, angle: angle + (way < 0 ? Math.PI : 0) };
  }
  return cues.length ? cues : undefined;
}

/** Follow the piece knocked off the capital until the field takes over.
 * No roll line yet: only approaching the resting drum reveals that. */
export function paintDrumRelease(fight: BossFight, sink: WorldSink): void {
  const { phase, from, until } = fight.own;
  const now = sink.now;
  if (fight.stage !== 'fight' || phase !== 'strike' || !fight.own[LOOSE_DRUM_KEY] ||
      typeof from !== 'number' || typeof until !== 'number' || now === undefined || now < from || now >= until) return;
  const drum = looseDrumOwn(fight);
  if (!drum.armed) return;
  const key = 'props-la8/long';
  const frame = frameInfo(key);
  if (!frame) return;
  const width = settingNumber('titan.drum_long_L');
  const height = settingNumber('titan.drum_across_L');
  const end = drumLanding(fight, width);
  const t = Math.min(1, (now - from) / Math.max(1, until - from - 1));
  const roll = t * (2 - t);
  const x = drum.x + (end.x - drum.x) * roll;
  const y = drum.y + (end.y - drum.y) * roll;
  sink.picture(key, x, y, width, height, end.rollsX ? Math.PI / 2 : 0, 0xffffff, 1, frame.ax, .5);
}

/** The solid and its line are already gone on the contact tick. Use the
 * recorded break, not the Titan's feet (it may already be stepping away). */
export function paintDrumBreak(fight: BossFight, sink: WorldSink): void {
  if (fight.stage !== 'fight' || !fight.own[LOOSE_DRUM_KEY] || sink.now === undefined) return;
  const { brokeAt, brokeX, brokeY, brokeOn } = looseDrumOwn(fight);
  if (brokeAt < 0) return;
  const hit = brokeOn === 'titan';
  const t = (sink.now - brokeAt) / (stepHz() * (hit ? .36 : .22));
  if (!(t >= 0 && t < 1)) return;
  const fade = 1 - t*t;
  // Long gilt splinters only on a successful counter; harmless dust elsewhere.
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4;
    const spark = hit && i % 2 === 0;
    const r = (spark ? .34 : .14) + (i % 3) * .064 + t * (spark ? .36 : .16);
    const x = brokeX + Math.cos(a) * r;
    const y = brokeY + Math.sin(a) * r - .16 * fade;
    const w = spark ? .46 * (1 - t) + .08 : .12;
    sink.add('diamond', x, y, w, .1, a, 0x412812, fade);
    sink.add('diamond', x, y, w * .84, .063, a, i % 3 ? 0xffca51 : 0xfff3b3, fade);
  }
}

export function paintLooseDrum(cues: LooseDrum, sink: WorldSink): void {
  const stroke = Math.max(.025, 1.4 * (sink.pixelL ?? 0));
  for (const { x, y, length, angle, guide } of cues) {
    sink.add('box', x, y, length, 2*stroke, angle, 0x241b26, .75);
    sink.add('box', x, y, length, stroke, angle, 0xf0c266, 1);
    if (guide) {
      sink.add('tri', guide.x, guide.y, .34, .31, guide.angle, 0x241b26, 1);
      sink.add('tri', guide.x, guide.y, .23, .18, guide.angle, 0xffd471, 1);
    }
  }
  // raised.ts owns the stationary solid. On the push the field removes
  // that barrier; continue its picture, perpendicular to the roll line.
  for (const { rolling, angle } of cues) {
    if (!rolling) continue;
    const { x, y } = rolling;
    const width = settingNumber('titan.drum_long_L');
    const height = settingNumber('titan.drum_across_L');
    const turn = Math.PI / 2 - angle;
    const key = 'props-la8/long';
    const frame = frameInfo(key);
    sink.add('disc', x, y, width*.53, height*.58, turn, 0x151322, .58);
    if (frame) sink.picture(key, x, y, width, height, turn, 0xffffff, 1, frame.ax, .5);
    else {
      sink.add('box', x, y, width, height, turn, 0xe3b357, 1);
      sink.add('box', x, y, width*.74, height, turn, 0x393448, 1);
    }
  }
}
