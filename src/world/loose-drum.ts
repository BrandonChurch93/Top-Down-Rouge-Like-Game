import type { WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import { LOOSE_DRUM_KEY, looseDrumOwn } from '../sim/boss/breaker-la8';
import { chord } from '../sim/boss/role';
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
