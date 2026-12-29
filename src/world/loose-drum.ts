import type { WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import { drumLanding, LOOSE_DRUM_KEY, looseDrumOwn } from '../sim/boss/breaker-la8';
import { chord } from '../sim/boss/role';
import { stepHz } from '../sim/contract/ticks';
import type { BossFight } from '../sim/contract/index';
import { frameInfo } from './sheets/pack';

export type LooseDrum = {
  x: number; y: number; length: number; angle: number;
  rolling: { x: number; y: number } | null;
}[];

/** Only the signature knows whether the rider has approached a side.
 * Its axis is fixed even if the rider leaves or pushes from the other side. */
export function looseDrum(fight: BossFight): LooseDrum | undefined {
  if (fight.stage !== 'fight' || !fight.ring || !fight.own[LOOSE_DRUM_KEY]) return;
  const cues: LooseDrum = [];
  for (const drum of looseDrumOwn(fight).drums) {
    if (!drum.shown) continue;
    const angle = drum.rollsX ? 0 : Math.PI / 2;
    const line = chord(fight.ring, drum, angle);
    cues.push({
      x: (line.x0 + line.x1) / 2, y: (line.y0 + line.y1) / 2, length: line.length, angle,
      rolling: drum.way === 0 ? null : { x: drum.x, y: drum.y },
    });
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
  for (const { x, y, length, angle } of cues) {
    sink.add('box', x, y, length, 2*stroke, angle, 0x241b26, .75);
    sink.add('box', x, y, length, stroke, angle, 0xf0c266, 1);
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
