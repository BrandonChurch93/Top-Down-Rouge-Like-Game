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
  /** The lean of a finger this far from the stick's middle: shares of a full lean, times the sensitivity. */
  private lean(dx: number, dy: number): { x: number; y: number; len: number } {
    const x = (dx / this.reachPx) * settingNumber('touch_stick_sensitivity');
    const y = (dy / this.reachPx) * settingNumber('touch_stick_sensitivity');
    return { x, y, len: Math.sqrt(x * x + y * y) };
  }
  /**
   * A finger this far from where it landed is inside the stick's dead zone: the stick steers nothing there, and
   * a finger on a control of a list has not left its tap (src/app/inputs/tap.ts). One reading for both.
   */
  rests(dx: number, dy: number): boolean {
    return this.lean(dx, dy).len < settingNumber('touch_stick_deadzone');
  }
  steer(): { x: number; y: number } {
    if (this.origin === null) return { x: 0, y: 0 };
    if (this.rests(this.at.x - this.origin.x, this.at.y - this.origin.y)) return { x: 0, y: 0 };
    const lean = this.lean(this.at.x - this.origin.x, this.at.y - this.origin.y);
    const len = lean.len;
    let { x, y } = lean;
    if (len > 1) { x /= len; y /= len; }
    return { x: Math.round(x * STEER_GRID), y: Math.round(y * STEER_GRID) };
  }
}
