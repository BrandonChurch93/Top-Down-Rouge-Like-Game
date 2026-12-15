// Touch: the virtual stick (game-plan/BALANCE-feel.md, the touch stick; the settings touch_stick_*). A touch
// that lands in the lower part of the window and on no control is the stick: floating, it is centred where
// the finger landed and comes after a finger dragged far (the chase, below). Its lean past the dead zone is the
// steering, by the one rule of a stick's tilt (./stick-tilt).
import { proseNumber, settingNumber, settingWord } from '../../data/index';
import { touchStickRadiusPt } from '../open';
import { stickSteer } from './stick-tilt';
import type { StickRamp } from './stick-tilt';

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
  /** A finger that landed off the ride and waits for it (`waits`): which it is, and where it rests. */
  private waiting: { id: number; x: number; y: number } | null = null;
  /** No step of a ride has been told since a step with none, or since a finger began to wait (`turns`). */
  private off = true;
  /** The finger that held the stick while a screen stood over the ride, as last told (`turns`, `waits`); null where none did. */
  private through: number | null = null;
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
  /**
   * THE STICK ANEW WHEN THE RIDE GOES ON (rows O1874 and O1929 of the keeper's list; the screens app builder's
   * pick of Dec 6, 2026, 6:48 PM MT, and his order of Dec 10, 2026, 5:25 AM MT: "when the ride goes on after a
   * Level Up hand (ground turns to 'ride' from a screen), (A) a thumb that held the stick and still rests has
   * the stick's middle anew where it rests, leaning nothing until it moves; (B) a finger landed on the hand on
   * no control and still down, in the stick's zone, with no stick held, begins the stick where it rests (the
   * first such finger alone; a second is ignored, l.279)"; game-plan/BALANCE-feel.md l.270, l.279). The plan
   * words no finger that stays down through a screen; the pick does. Five names, each the page's to call
   * (src/app/game.ts); `begin`, `move`, `steer` and `end` are as they were.
   * (A) IS NARROWED (the lead's sa142 of Dec 12, 2026, 9:57 PM MT, row O3400): "A steering thumb that was
   * anchored BEFORE the hand opened and is still down when live play starts again KEEPS ITS ANCHOR. It steers
   * from the first live step by its offset from that anchor, with the Floating stick and with the fixed one,
   * as a held key does"; the pick of Dec 6 stands for (B) alone. See `anew`.
   *
   * `waits`: a finger landed off the ride, in the stick's zone, on no control and on no list (the page says
   * which). It waits for the ride if no finger holds the stick and none waits yet: the first such finger
   * alone. A second is never the stick, also once the first has lifted (l.279: no "snapping to a resting
   * second finger until a new touch lands").
   */
  waits(id: number, x: number, y: number): void {
    this.off = true;
    this.through = this.pointer;
    if (this.pointer === null && this.waiting === null) this.waiting = { id, x, y };
  }
  /** A finger that is not the stick's moved: the one that waits rests there now. */
  slid(id: number, x: number, y: number): void {
    if (this.waiting !== null && this.waiting.id === id) this.waiting = { id, x, y };
  }
  /** A finger that is not the stick's lifted: the one that waits, waits no more. With none named, no finger is held any more. */
  lifted(id?: number): void {
    if (this.waiting !== null && (id === undefined || this.waiting.id === id)) this.waiting = null;
  }
  /**
   * Told at every step whether the ride goes (the page's ground is 'ride'). True at the step the ride goes on:
   * the first of a ride after a step with none, after a finger began to wait (a screen with no ride under it
   * runs no step), and the first step of all. The page then fits the stick and calls `anew`.
   */
  turns(riding: boolean): boolean {
    const on = riding && this.off;
    this.off = !riding;
    if (!riding) this.through = this.pointer;
    return on;
  }
  /**
   * The ride goes on.
   * A THUMB THAT HELD THE STICK WHILE THE SCREEN STOOD KEEPS ITS ANCHOR (sa142 (a)): floating, the middle
   * stays where it was and the thumb leans from it as it rests now, so it steers from the first step of the
   * ride; fixed, the middle is the stick's place, `restAt`, as the page hands it now (the fixed stick's anchor
   * is its place, also where the window was turned while the screen stood), and the thumb leans from it.
   * With no finger on the stick, the finger that waits begins it where it rests (sa142 (b)): `begin` of that
   * finger at that place: floating, the middle is there and the lean nothing until it moves; fixed, the middle
   * is `restAt` and the finger leans from it.
   * A finger that landed on the ride itself, after the screen and before this telling, is the stick as `begin`
   * made it and is left so: it held nothing while the screen stood. No finger waits after this.
   * PICK (the order of Dec 10 says "as `begin` has it"): the mode is read anew, the one that stands as the ride
   * goes on, as it is the one that stands as a finger lands. To undo: keep `floating` as it was for a held stick.
   * PICK (sa142 names the hand): the same after every screen that stood over the ride (a chest, a Pause), the
   * stick's one telling of a ride that goes on. After Controller lost the core takes no steer until one at rest
   * was told (`Core.steerWaits`, I5), whatever the stick says. To undo: the page tells which screen stood.
   * Whether a finger holds the stick then.
   */
  anew(restAt: { x: number; y: number }): boolean {
    const waited = this.waiting;
    this.waiting = null;
    if (this.pointer !== null) {
      if (this.pointer === this.through) {
        this.floating = String(this.read(MODE)) === 'floating';
        if (!this.floating) this.origin = { ...restAt };
      }
    } else if (waited !== null) this.begin(waited.id, waited.x, waited.y, restAt);
    this.through = null;
    return this.pointer !== null;
  }
  /** The stick's middle as it stands, in the px the finger is told in; null with no finger on it. For a drawn base and for the tests. */
  middle(): { x: number; y: number } | null { return this.origin === null ? null : { ...this.origin }; }
  /** Where the finger on the stick is, in the same px; null with none on it. For the drawn knob (src/app/stick-look.ts). */
  finger(): { x: number; y: number } | null { return this.origin === null ? null : { ...this.at }; }
  /**
   * A finger this far from where it landed is inside the stick's dead zone: the stick steers nothing there, and
   * a finger on a control of a list has not left its tap (src/app/inputs/tap.ts). One reading for both.
   * The dead zone is the finger's share of the stick's radius, BEFORE the sensitivity (GAME-PLAN-settings.md
   * l.47, "Inner neutral zone as share of touch stick radius"; BALANCE-feel.md l.272; the lead's ruling of
   * Dec 11, 2026, 11:57 AM MT, clause (e), row O3153): the sensitivity moves the drag to the full tilt (l.273)
   * and leaves the neutral place of the finger where the player set it.
   */
  rests(dx: number, dy: number): boolean {
    return Math.hypot(dx, dy) / this.reachPx < Number(this.read(DEAD_ZONE));
  }
  /**
   * The places of the stick, shares of its radius (./stick-tilt): the dead zone the player's; the full tilt at
   * `steer_full_tilt` of the radius over the sensitivity (BALANCE-feel.md l.261, l.273); the whole tilt at the
   * radius over the sensitivity.
   */
  private ramp(): StickRamp {
    const sensitivity = Number(this.read(SENSITIVITY)), fullTilt = settingNumber('steer_full_tilt');
    return { dead: Number(this.read(DEAD_ZONE)), full: fullTilt / sensitivity, whole: 1 / sensitivity, fullTilt };
  }
  /** The steer of the finger on the stick, by the one rule of a stick's tilt (./stick-tilt). */
  steer(): { x: number; y: number } {
    if (this.origin === null) return { x: 0, y: 0 };
    return stickSteer((this.at.x - this.origin.x) / this.reachPx, (this.at.y - this.origin.y) / this.reachPx, this.ramp());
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
