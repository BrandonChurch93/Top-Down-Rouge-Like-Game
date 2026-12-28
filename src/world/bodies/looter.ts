import { FLAG } from '../index';
import { stepHz } from './plan';
import type { RegularBody } from './regular';

// Centre of the exposed gold in each packed cut, in thousandths of L from
// the feet (forward, up). EN2-5 and EN8-5 are separate paintings.
const gold: Record<string, readonly [number, number, number, number]> = {
  'arrival-1': [-120, 474, -134, 474],
  'arrival-2': [-132, 499, -123, 505],
  'arrival-3': [-153, 539, -150, 531],
  'idle-1': [-131, 552, -138, 549],
  'idle-2': [-129, 580, -129, 582],
  'move-1': [-140, 535, -140, 524],
  'move-2': [-148, 566, -132, 562],
  'move-3': [-141, 531, -141, 540],
  'move-4': [-143, 524, -132, 540],
  'windup-1': [-115, 540, -122, 536],
  'windup-2': [-142, 541, -118, 544],
  'windup-3': [-89, 598, -112, 592],
  'strike-1': [-67, 589, -83, 603],
  'strike-2': [-115, 563, -116, 571],
  'strike-3': [-106, 542, -87, 554],
  'recovery-1': [-93, 451, -92, 466],
  'recovery-2': [-121, 494, -104, 510],
  'recovery-3': [-117, 500, -126, 503],
  'hit-1': [-131, 498, -139, 510],
  'hit-2': [-115, 534, -136, 537],
};

export function chestOver(part: string): RegularBody['over'] {
  const tougher = part === 'body-la1-camp-looter-tougher';
  if (!tougher && part !== 'body-la1-camp-looter') return undefined;
  const hz = stepHz();
  return (item, sink, laid) => {
    const point = gold[laid.frame];
    if (!point) return;
    const [x, y] = laid.at((tougher ? point[2] : point[0]) / 1000, (tougher ? point[3] : point[1]) / 1000);
    // Waver without blinking. Keep the gold marker steady under either accessibility setting.
    const still = (item.flags & FLAG.reduceMotion) !== 0 || sink.flashing === 'off' || sink.flashing === 'reduced';
    const wave = still ? 0 : Math.sin((sink.now ?? 0) * 2 * Math.PI / hz + item.id);
    const s = laid.scale;
    const tilt = wave * 0.24;
    const height = (0.13 + 0.016 * wave) * s;
    sink.add('diamond', x, y, 0.09 * s, height + 0.032 * s, tilt, 0x090704, 1);
    sink.add('diamond', x, y, 0.084 * s, 0.14 * s, tilt + Math.PI / 2, 0x090704, 1);
    sink.add('diamond', x, y, 0.054 * s, height, tilt, 0xffcf37, 1);
    sink.add('diamond', x, y, 0.048 * s, 0.108 * s, tilt + Math.PI / 2, 0xffcf37, 1);
    sink.add('disc', x, y, 0.032 * s, 0.032 * s, 0, 0xfff6bb, 1);
  };
}
