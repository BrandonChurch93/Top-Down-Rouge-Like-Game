// Touch: the virtual stick (game-plan/BALANCE-feel.md, the touch stick; the settings touch_stick_*). A touch
// that lands in the lower part of the window and on no control is the stick: floating, it is centred where
// the finger landed and comes after a finger dragged far (the chase, below). Its lean, past the dead zone and
// times the sensitivity, is the steering.
import { proseNumber, settingNumber, settingWord } from '../../data/index';
import { touchStickRadiusPt } from '../open';
import { STEER_GRID } from '../../sim/contract/index';
import { flagWords } from '../../ui/settings-rows';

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
  private waiting: { id: number; x: number; y: number; hand: object | null } | null = null;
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
  /** A change of pixel density moves neither endpoint on the glass.
   * Convert them together without treating a fit as a drag. */
  rescaleContact(scale: number): void {
    if (this.origin === null || scale === 1) return;
    this.origin = { x: this.origin.x * scale, y: this.origin.y * scale };
    this.at = { x: this.at.x * scale, y: this.at.y * scale };
  }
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
  waits(id: number, x: number, y: number, hand: object | null = null): void {
    this.off = true;
    this.through = this.pointer;
    if (this.pointer === null && this.waiting === null) this.waiting = { id, x, y, hand };
  }
  /** Only the hand this thumb landed on can treat it as a waiting rider. */
  waitingOn(hand: object): number | null { return this.waiting?.hand === hand ? this.waiting.id : null; }
  /** A finger that is not the stick's moved: the one that waits rests there now. */
  slid(id: number, x: number, y: number): void {
    if (this.waiting !== null && this.waiting.id === id) this.waiting = { ...this.waiting, x, y };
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

/** The name of the setting of the second thumb (kit/addenda/064, rule 6): a flag. */
export const SECOND_THUMB = 'touch_second_thumb_facing';

type Place = { x: number; y: number };
export type GlassAim = Place & { pxPerPt: number };
/**
 * A touch that is down on the field and neither rides nor aims. `landed`: where it came down; `low`: it came
 * down in the low part of the window; `trail`: where it went since it landed, while no step has settled it
 * (null after that step); `passed`: it was passed over and is ignored until it lifts, or it landed on a
 * dimmed control (`Thumbs.lands`): it never comes to aim, and rides if it is the one to ride.
 */
interface Laid { id: number; x: number; y: number; landed: Place; low: boolean; trail: (Place & { aim?: GlassAim })[] | null; passed: boolean }

/**
 * THE THUMBS (kit/addenda/064-on-touch-a-second-thumb-aims-the-forward-weapons.md; the lead's pr482 of Dec 16,
 * 2026, 11:36 AM MT; tests/app/second-thumb.test.ts). The page tells every touch that lands on the ride, on the
 * field and on no button, its moves and its lift, and each step of the game. At the step the touches landed
 * since the step before are settled: one may ride (the stick, as it was), one may aim.
 * WHO CAN RIDE (pr482 (1); BALANCE-feel.md l.270): only a touch that lands in the low part of the window, and
 * only while no thumb rides. Of those landed in one step the left one rides (rule 4: "If two land in the same
 * step of the game, the left one rides"); a touch that rests never comes to ride (l.279).
 * WHO AIMS (rule 3; pr482 (2)): while a thumb rides and none aims, the touch laid first of those down on the
 * field that were not passed over. One that landed in this step is anchored where it landed (rule 2); one laid
 * before, where it lies at this step. It stays the aim thumb until it lifts, also when the riding thumb is up
 * (pr482 (3)), and never rides. The others down at that step are passed over, as a third finger is.
 * PICK (the addendum words no third finger that rests when the aim thumb lifts; l.279 of the stick, by
 * likeness): a touch passed over does not aim later; a new touch does. To undo: clear `passed` where the aim
 * thumb lifts.
 * A lone floating thumb rides immediately, but until its first steer a low thumb landing to its left can
 * take the stick. That keeps the lesson's left/right pairing across frames without delaying a solo ride.
 * OFF (rule 6): the first touch to land in the low part while no thumb rides is the stick, as it was; no touch
 * aims; every other is ignored.
 * The stick's own names for a screen that stands over the ride (`waits`, `slid`, `lifted`, `turns`, `anew`) are
 * the page's to call on `stick`, as they were.
 */
export class Thumbs {
  /** The stick of the riding thumb. */
  readonly stick: TouchStick;
  private laid: Laid[] = [];
  /** A lone low contact beyond the fixed ring may be the aiming thumb arriving first. */
  private parked: Laid | null = null;
  private provisional: number | null = null;
  /** `at`: where the aim thumb is now, for its drawn knob (rule 7); the direction is not read from it. */
  private aimer: { id: number; anchor: Place; at: Place; dir: Place | null } | null = null;
  /** `reachPx`, `read`: as the stick's. `read` is asked the flag of the second thumb too, at each step. */
  constructor(reachPx: number, private readonly read: ReadSetting, private readonly widthPx?: () => number) {
    this.stick = new TouchStick(reachPx, read);
  }
  /** The radius of the player's size of the stick, for both thumbs (rule 5: "Its dead zone and its size are those of the touch control"). */
  fit(pxPerPt: number): void { this.stick.fit(pxPerPt); }
  /**
   * A touch landed on the ride, on no live button and on no list, in a window of this height. `onButton`: a
   * DIMMED control lies under it (the lead's pr508 of Dec 16, 2026, 2:35 PM MT, (1): "It never aims and may
   * ride as today"; "a dimmed button is a button and holds its place; the riding thumb is not changed"):
   * it is passed over from its landing on, and it rides if it is the one to ride, as it did.
   */
  lands(id: number, x: number, y: number, heightPx: number, onButton = false): void {
    // “Left: ride / Right: aim” applies even before the riding thumb lands.
    // Choose by the landing, not later moves across the middle of the glass.
    if (!onButton && this.widthPx && x >= this.widthPx() / 2 && String(this.read(SECOND_THUMB)) === flagWords()[0]) {
      if (!this.aimer) this.aimer = { id, anchor: { x, y }, at: { x, y }, dir: null };
      return;
    }
    this.laid.push({ id, x, y, landed: { x, y }, low: y >= stickZoneTop(heightPx), trail: [], passed: onButton });
  }
  moves(id: number, x: number, y: number, aim?: GlassAim): void {
    if (this.stick.pointer === id) { this.stick.move(x, y); return; }
    if (this.aimer !== null && this.aimer.id === id) { this.tell(aim ?? { x, y }); return; }
    const touch = this.laid.find((t) => t.id === id);
    if (touch === undefined) return;
    // A waiting finger anchors where it lies when it becomes the aim thumb.
    touch.x = aim?.x ?? x;
    touch.y = aim?.y ?? y;
    // A resize between landing and the first reading can precede assignment.
    // Only the aim branch takes the target point; a rider uses the old trail.
    touch.trail?.push({ x, y, aim });
  }
  lifts(id: number): void {
    if (this.parked?.id === id) this.parked = null;
    if (this.stick.pointer === id) { this.provisional = null; this.stick.end(); return; }
    if (this.aimer !== null && this.aimer.id === id) { this.aimer = null; return; }
    this.laid = this.laid.filter((t) => t.id !== id);
  }
  /** Change backing units at fit without replaying a move or telling a new bearing. */
  scaleAim(ratio: number): void {
    if (ratio === 1) return;
    const scale = (p: Place) => { p.x *= ratio; p.y *= ratio; };
    if (this.aimer) {
      scale(this.aimer.anchor);
      scale(this.aimer.at);
    }
    if (this.parked) scale(this.parked.landed);
    for (const t of this.laid) if (!t.passed && t.trail === null) scale(t);
  }
  /**
   * The aim thumb is here now. Inside its dead zone it tells nothing new: none before it left the zone, the
   * last direction after (rule 5). The measure is the stick's radius and the stick's dead zone; the
   * sensitivity is not in it ("an aim has a direction and no strength").
   */
  private tell({ x, y, pxPerPt }: Place & { pxPerPt?: number }): void {
    if (this.aimer === null) return;
    this.aimer.at = { x, y };
    const dx = x - this.aimer.anchor.x, dy = y - this.aimer.anchor.y;
    const far = Math.sqrt(dx * dx + dy * dy);
    // During a physical resize only the aim is measured in the incoming glass.
    // Do not refit the riding stick early or overwrite a direction inside the zone.
    const reach = pxPerPt === undefined ? this.stick.reach() : touchStickRadiusPt(String(this.read(SIZE))) * pxPerPt;
    if (far / reach < Number(this.read(DEAD_ZONE)) || !(far > 0)) return;
    this.aimer.dir = { x: dx / far, y: dy / far };
  }
  /** One step of the game. `restAt`: the place of the fixed stick, as `TouchStick.begin` takes it. */
  step(restAt: Place): void {
    const on = String(this.read(SECOND_THUMB)) === flagWords()[0];
    if (!on) this.aimer = null;
    if (on && !this.aimer && this.provisional !== null && this.stick.pointer === this.provisional && this.laid.length) {
      const anchor = this.stick.middle(), at = this.stick.finger();
      if (anchor && at && this.laid.some(t => t.trail !== null && t.low && !t.passed && t.landed.x < anchor.x)) {
        // Both may have dragged since the last reading. Keep the right thumb's original anchor and
        // let the ordinary landing path replay the left thumb's trail in this same reading.
        this.aimer = { id: this.provisional, anchor, at, dir: null };
        this.tell(at);
        this.stick.end();
      }
    }
    if (this.stick.pointer === null) {
      const can = this.laid.filter((t) => (t.trail !== null || t === this.parked) && t.low);
      const rider = can.length === 0 ? null : on ? can.reduce((left, t) => (t.landed.x < left.landed.x ? t : left)) : can[0]!;
      // A parked thumb far to the right would pin the fixed knob at full tilt. Give a solo drag
      // the usual fixed offset, but let a fresh left landing win before accepting that drag.
      if (rider && on && !rider.passed && this.laid.length === 1 && !this.aimer &&
          this.read(MODE) === 'fixed' && rider.landed.x > restAt.x + this.stick.reach() &&
          this.stick.rests(rider.x - rider.landed.x, rider.y - rider.landed.y)) {
        this.parked = rider;
      } else if (rider !== null) {
        if (this.parked) {
          this.parked.trail = [{ x: this.parked.x, y: this.parked.y }];
          this.parked = null;
        }
        this.laid = this.laid.filter((t) => t !== rider);
        this.stick.begin(rider.id, rider.landed.x, rider.landed.y, restAt);
        this.provisional = on && !rider.passed && this.read(MODE) === 'floating' ? rider.id : null;
        for (const p of rider.trail ?? []) this.stick.move(p.x, p.y);
      }
    }
    if (on && this.stick.pointer !== null && this.aimer === null) {
      const first = this.laid.find((t) => !t.passed);
      if (first !== undefined) {
        this.laid = this.laid.filter((t) => t !== first);
        this.aimer = { id: first.id, anchor: first.trail !== null ? { ...first.landed } : { x: first.x, y: first.y }, at: { x: first.x, y: first.y }, dir: null };
        for (const p of first.trail ?? []) this.tell(p.aim ?? p);
      }
    }
    if (this.provisional !== null) {
      const steer = this.stick.steer();
      if (!on || this.aimer || steer.x || steer.y) this.provisional = null;
    }
    // A touch waits to aim only while the setting is on, no thumb rides and none aims; else it is passed over.
    const waits = on && this.stick.pointer === null && this.aimer === null;
    for (const t of this.laid) {
      t.trail = null;
      if (!waits) t.passed = true;
    }
  }
  /** The touch that rides, the touch that aims; null where none does. */
  rides(): number | null { return this.stick.pointer; }
  aims(): number | null { return this.aimer === null ? null : this.aimer.id; }
  /** A surviving contact can have crossed the midpoint. Keep its role, never its old lean or bearing. */
  regrip(id: number, aim: boolean, at: Place, restAt: Place): boolean {
    if (aim) {
      if (this.aimer || String(this.read(SECOND_THUMB)) !== flagWords()[0]) return false;
      this.aimer = { id, anchor: at, at, dir: null };
    } else {
      if (this.stick.pointer !== null) return false;
      this.stick.begin(id, at.x, at.y, restAt);
    }
    return true;
  }
  /** The riding thumb's steer: the stick's. */
  steer(): { x: number; y: number } { return this.stick.steer(); }
  /** A held thumb may keep its last bearing at rest, but that isn't a new turn after Resume. */
  aim(since?: Place | null): Place | null {
    if (!this.aimer?.dir) return null;
    if (since) {
      const { at, anchor } = this.aimer;
      const moved = Math.min(Math.hypot(at.x - since.x, at.y - since.y), Math.hypot(at.x - anchor.x, at.y - anchor.y));
      if (!(moved > 0) || moved / this.stick.reach() < Number(this.read(DEAD_ZONE))) return null;
    }
    return { ...this.aimer.dir };
  }
  /** Where the aim thumb is anchored, in the px the finger is told in; null with none. For the drawn ring (rule 7) and for the tests. */
  aimMiddle(): { x: number; y: number } | null { return this.aimer === null ? null : { ...this.aimer.anchor }; }
  /** Where the aim thumb is now, in the same px; null with none. For the drawn knob (rule 7: "Under the aim thumb a ring and a knob"). */
  aimFinger(): { x: number; y: number } | null { return this.aimer === null ? null : { ...this.aimer.at }; }
}
