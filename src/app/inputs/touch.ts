// Touch: the virtual stick (game-plan/BALANCE-feel.md, the touch stick; the settings touch_stick_*). A touch
// that lands in the lower part of the window and on no control is the stick: floating, it is centred where
// the finger landed. Its lean, past the dead zone and times the sensitivity, is the steering.
import { settingNumber, settingWord } from '../../data/index';
import { STEER_GRID } from '../../sim/contract/index';

const PCT = 100; // per cent: a unit

/** The top of the stick's zone in a window of this height: the lower touch_stick_zone_pct of it. */
export function stickZoneTop(heightPx: number): number {
  return heightPx * (1 - settingNumber('touch_stick_zone_pct') / PCT);
}

export class TouchStick {
  private origin: { x: number; y: number } | null = null;
  private at = { x: 0, y: 0 };
  pointer: number | null = null;
  /** `reachPx`: how far the finger travels for a full lean. */
  constructor(private reachPx: number) {}
  setReach(px: number): void { this.reachPx = px; }
  begin(id: number, x: number, y: number, restAt: { x: number; y: number }): void {
    this.pointer = id;
    // floating: the stick is where the finger landed; fixed: it stands at its place and the finger leans from there.
    this.origin = settingWord('touch_stick_mode') === 'floating' ? { x, y } : { ...restAt };
    this.at = { x, y };
  }
  move(x: number, y: number): void { this.at = { x, y }; }
  end(): void { this.pointer = null; this.origin = null; }
  steer(): { x: number; y: number } {
    if (this.origin === null) return { x: 0, y: 0 };
    let x = ((this.at.x - this.origin.x) / this.reachPx) * settingNumber('touch_stick_sensitivity');
    let y = ((this.at.y - this.origin.y) / this.reachPx) * settingNumber('touch_stick_sensitivity');
    const len = Math.sqrt(x * x + y * y);
    if (len < settingNumber('touch_stick_deadzone')) return { x: 0, y: 0 };
    if (len > 1) { x /= len; y /= len; }
    return { x: Math.round(x * STEER_GRID), y: Math.round(y * STEER_GRID) };
  }
}
