// Touch: the virtual stick (game-plan/BALANCE-feel.md, the touch stick; the settings touch_stick_*). A touch
// that lands in the lower part of the window and on no control is the stick: floating, it is centred where
// the finger landed and comes after a finger dragged far (the chase, below). Its lean, past the dead zone and
// times the sensitivity, is the steering.
import { proseNumber, settingNumber, settingWord } from '../../data/index';
import { touchStickRadiusPt } from '../open';
import { STEER_GRID } from '../../sim/contract/index';

const PCT = 100; // per cent: a unit

/** The top of the stick's zone in a window of this height: the lower touch_stick_zone_pct of it. */
export function stickZoneTop(heightPx: number): number {
  return heightPx * (1 - settingNumber('touch_stick_zone_pct') / PCT);
}

const MODE = 'touch_stick_mode', SIZE = 'touch_stick_size', SENSITIVITY = 'touch_stick_sensitivity', DEAD_ZONE = 'touch_stick_deadzone';
/** The name of the setting of the stick's mode, for the page that draws the stick (src/app/game.ts). */
export const STICK_MODE = MODE;

/**
 * The player's value of a setting of the stick, by its name: the app hands the store's (src/app/game.ts), so
 * that the mode, the size, the dead zone and the sensitivity are the ones the Settings' rows set
 * (GAME-PLAN-settings.md l.45 to 48). With no reader handed, the data's start values.
 */
export type ReadSetting = (name: string) => string | number;
const atStart: ReadSetting = (name) => (name === MODE ? settingWord(MODE) : name === SIZE ? settingWord(SIZE) : name === SENSITIVITY ? settingNumber(SENSITIVITY) : settingNumber(DEAD_ZONE));

/**
 * THE CHASE (game-plan/BALANCE-feel.md l.270: "in `floating` mode the anchor softly chases the thumb if
 * dragged beyond `1.35x` radius so sudden reversals trigger immediately"; Brandon's word of Dec 5, 2026,
 * 4:36 PM MT, of his play on a touch screen: "you have to ... really move far to the left or the right for him
 * to change his direction"; the lead's order of 4:46 PM MT). The radii the stick's middle may be left behind
 * the finger.
 * The number is the data's, read from that line of the plan (the value of the prose
 * `touch_stick_chase_beyond_radii`, the data's DV66); tests/app/touch-chase.test.ts holds it to the plan's line too.
 */
export const CHASE_BEYOND_RADII = proseNumber('touch_stick_chase_beyond_radii');

/**
 * How far behind the finger the floating stick's middle may be left, in radii: the plan's distance.
 * PICK (BALANCE-feel.md l.273: the sensitivity "divides the stick distance needed to reach `steer_full_tilt`",
 * range 0.6 to 1.6; l.261: full riding speed at `steer_full_tilt` of the radius. At the range's lowest step
 * the full gallop needs more travel than the chase's distance leaves, and the plan settles neither line
 * against the other): the travel of the full gallop where that is longer, so that a far drag never rides
 * slower than it did. At the data's start and at every step above the lowest it is the plan's distance as
 * written. To undo: return CHASE_BEYOND_RADII alone.
 * PICK, kept by the lead's word of Dec 5, 2026, 7:49 PM MT ("your pick stands"): the chase's reach is the larger
 * of the plan's radii (l.270) and `steer_full_tilt` over the sensitivity (l.261, l.273).
 */
export function chaseRadii(read: ReadSetting = atStart): number {
  return Math.max(CHASE_BEYOND_RADII, settingNumber('steer_full_tilt') / Number(read(SENSITIVITY)));
}

export class TouchStick {
  private origin: { x: number; y: number } | null = null;
  private at = { x: 0, y: 0 };
  private floating = false;
  pointer: number | null = null;
  /** `reachPx`: the stick's radius, how far the finger travels for a full lean at the sensitivity of one. `read`: the player's settings. */
  constructor(private reachPx: number, private readonly read: ReadSetting = atStart) {}
  setReach(px: number): void { this.reachPx = px; }
  /**
   * The radius of the player's size of the stick (BALANCE-feel.md l.271), in the px the finger is told in:
   * `pxPerPt` is the layout's scale times the window's device scale, the app's to hand.
   */
  fit(pxPerPt: number): void { this.reachPx = touchStickRadiusPt(String(this.read(SIZE))) * pxPerPt; }
  /** The stick's radius as it stands, in the px the finger is told in. */
  reach(): number { return this.reachPx; }
  begin(id: number, x: number, y: number, restAt: { x: number; y: number }): void {
    this.pointer = id;
    // floating: the stick is where the finger landed; fixed: it stands at its place and the finger leans from there.
    // The mode is the one that stands as the finger lands, for the whole of its drag.
    this.floating = String(this.read(MODE)) === 'floating';
    this.origin = this.floating ? { x, y } : { ...restAt };
    this.at = { x, y };
  }
  /**
   * The finger moved. Floating, a finger farther from the middle than the chase's distance draws the middle
   * after it on the line between them, to that distance exactly: so a reversal steers the other way after
   * that distance and the dead zone at most, however far the drag went. Fixed, the middle does not move.
   * PICK (the plan says "softly chases" and gives no rate): the STEERING middle follows at once, on the same
   * move; the lean is full at that distance already, so the steer does not jump. "Softly" is for a drawn base
   * to ease after this middle; no base is drawn today. To undo: ease `origin` toward the place set here.
   */
  move(x: number, y: number): void {
    this.at = { x, y };
    if (this.origin === null || !this.floating) return;
    const dx = x - this.origin.x, dy = y - this.origin.y;
    const far = Math.sqrt(dx * dx + dy * dy), held = chaseRadii(this.read) * this.reachPx;
    if (far > held) this.origin = { x: x - (dx / far) * held, y: y - (dy / far) * held };
  }
  end(): void { this.pointer = null; this.origin = null; }
  /** The stick's middle as it stands, in the px the finger is told in; null with no finger on it. For a drawn base and for the tests. */
  middle(): { x: number; y: number } | null { return this.origin === null ? null : { ...this.origin }; }
  /** Where the finger on the stick is, in the same px; null with none on it. For the drawn knob (src/app/stick-look.ts). */
  finger(): { x: number; y: number } | null { return this.origin === null ? null : { ...this.at }; }
  /** The lean of a finger this far from the stick's middle: shares of a full lean, times the sensitivity. */
  private lean(dx: number, dy: number): { x: number; y: number; len: number } {
    const sensitivity = Number(this.read(SENSITIVITY));
    const x = (dx / this.reachPx) * sensitivity;
    const y = (dy / this.reachPx) * sensitivity;
    return { x, y, len: Math.sqrt(x * x + y * y) };
  }
  /**
   * A finger this far from where it landed is inside the stick's dead zone: the stick steers nothing there, and
   * a finger on a control of a list has not left its tap (src/app/inputs/tap.ts). One reading for both.
   */
  rests(dx: number, dy: number): boolean {
    return this.lean(dx, dy).len < Number(this.read(DEAD_ZONE));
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

/**
 * The app's stick, on the player's own settings (`setting`: the store's reader, src/app/game.ts): the four
 * rows of the Settings' Controls that are the stick's (GAME-PLAN-settings.md l.45 to 48). The mode is read as a
 * finger lands, the dead zone and the sensitivity at each reading of the steer, the size at each `fit`.
 */
export function playerStick(setting: ReadSetting): TouchStick {
  return new TouchStick(1, setting);
}
