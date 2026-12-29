import type { WorldItem, WorldSink } from '../../../contracts/world';
import type { BossFight } from '../../../sim/contract';
import { kitCardNumber, settingNumber } from '../../../data/index';
import { splitInlay } from '../../marks/breach-la8';

// Opening is a move in Enemy.act, so it drops the card even while the
// Lancer is pulling on the planted weapon. Keep a fallback Ram distinct.
export function lockLance(item: { card?: string | undefined; angle: number; facing: 1 | -1 }, fight: BossFight): void {
  if (fight.own.attack !== 'wallbreaker' || typeof fight.own.aim !== 'number' ||
      (item.card !== 'G3' && fight.pose !== 'opening')) return;
  item.card = 'G3';
  item.angle = fight.own.aim;
  const dx = Math.cos(item.angle);
  if (Math.abs(dx) > .5) item.facing = dx < 0 ? -1 : 1;
}

// Horizontal point positions in the trimmed bronze lance keys. The third
// recovery key pulls free and deliberately returns to the feet anchor.
export function plantLance(item: WorldItem, sink: WorldSink, frame: string, ax: number, width: number): WorldItem {
  const point = frame === 'breaker-strike-2' ? 101 / 137
    : frame === 'open-2' ? 88 / 106 : frame === 'open-1' ? 91 / 107
    : frame === 'breaker-recovery-1' ? 71 / 81 : frame === 'breaker-recovery-2' ? 94 / 104 : 0;
  if (!point) return item;
  const front = settingNumber('enemy_giant_hurt_radius_L');
  const x = item.x + front * Math.cos(item.angle), y = item.y + front * Math.sin(item.angle);
  // Once the damage ring lifts, keep only a broken marble joint where
  // the point struck. No red wash or second impact during the heave.
  if (item.state !== 'slam') {
    splitInlay(sink, x, y, kitCardNumber('G3', 'Tell', 'radius_L'));
  }
  return { ...item, x: x - (point - ax) * width * item.facing, y };
}
