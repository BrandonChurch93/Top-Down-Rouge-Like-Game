// THE WIRE OF THE THUMBS: what the page (src/app/game.ts) does with a touch on the ride, in one small file that
// a test can ride under Node (tests/app/thumb-wire.test.ts). The thumbs themselves, who rides and who aims, are
// src/app/inputs/touch.ts (`Thumbs`; kit/addenda/064-on-touch-a-second-thumb-aims-the-forward-weapons.md).
//
// THE STEP OF THE THUMBS ON THE PAGE (the lead's pr506 (2) of Dec 16, 2026, his pick P1): "one reading of the
// devices by the page, once a picture, the idle picture too; two thumbs that land within one picture land
// together"; "where a picture runs several steps of the rules the thumbs are settled once before the first of
// them, as the stick is read today". So `read` is called once a picture, by `steerAll` at its head (before the
// stick's steer is told and before a thumb on the stick is asked) and by the picture that steps nothing.
//
// WHAT STAYS AT A TOUCH'S OWN EVENT, as the page had it before this file: the rest told at a low landing while
// no thumb rides, and the rest told at the lift of the riding thumb. The first ends the wait after Controller
// lost (src/app/core.ts `steerWaits`: "every steering device steer[s] only after that device has been at rest
// once since the clearing"); both are what the page remembers of a steer that stands (src/app/steer-rest.ts).
// The rules take a steer only where a step gathers it, so a steer told at the next reading is, for them, the
// steer told at the event: the setting off rides as it did (rule 6 of the addendum).
//
// NOT THIS FILE'S: which touch is told here at all, and whether a dimmed control lies under it (the page: a
// touch on the ride, on no live control and on no list); the stick's own names for a screen that stands over
// the ride (`waits`, `slid`, `lifted`,
// `turns`, `anew`), which the page calls on the thumbs' stick as it did; the rest the page tells when it lets
// every held input go. This file holds no number of the game.

import { stickZoneTop } from './inputs/touch';
import type { GlassAim, Thumbs } from './inputs/touch';

/** What the wire asks of the page. */
export interface ThumbPage {
  /** The page's own telling of a rest (`steerTo(0, 0)`). */
  rest(): void;
  /** The place of the fixed stick (src/app/stick-look.ts `stickRest`). */
  restAt(): { x: number; y: number };
  /** The px of one pt, for the stick's size: the layout's scale times the window's. */
  pxPerPt(): number;
}

export class ThumbWire {
  /** The touches told and not lifted. */
  private readonly down = new Set<number>();
  private readonly interrupted = new Map<number, { aim: boolean; at: { x: number; y: number } }>();
  /** A low touch landed since the last reading while no thumb rode: its rest is told, once. */
  private landedLow = false;
  /** O4498: the count of the core's layings that asked the Pause, as it was told last (`turned`). */
  private turns = 0;

  constructor(private readonly thumbs: Thumbs, private readonly page: ThumbPage) {}

  /**
   * A touch (no mouse) landed on the ride, on no live control and on no list, in a window so high. `onButton`:
   * a dimmed control lies under it: the thumbs never let it aim, and it may ride as it did (the lead's pr508
   * (1) of Dec 16, 2026; src/app/inputs/touch.ts `Thumbs.lands`).
   */
  landed(id: number, x: number, y: number, heightPx: number, onButton = false): void {
    this.interrupted.delete(id);
    this.down.add(id);
    this.thumbs.lands(id, x, y, heightPx, onButton);
    if (y < stickZoneTop(heightPx) || this.thumbs.rides() !== null || this.landedLow) return;
    this.landedLow = true;
    // The size is the one that stands as the finger lands: a row of Controls set since the window was last fitted counts.
    this.thumbs.fit(this.page.pxPerPt());
    this.page.rest();
  }

  moved(id: number, x: number, y: number, aim?: GlassAim): void {
    this.thumbs.moves(id, x, y, aim);
  }

  /** Only an existing contact can supply an aim sample across a physical fit. */
  mayAim(id: number): boolean {
    return this.down.has(id) && this.thumbs.rides() !== id
      && (this.thumbs.aims() === id || this.thumbs.aims() === null);
  }

  /** A touch is up. The riding thumb's lift tells a rest; a finger that waited for the ride and has the stick is that thumb. */
  lifted(id: number): void {
    this.interrupted.delete(id);
    this.down.delete(id);
    const rode = this.thumbs.rides() === id;
    this.thumbs.lifts(id);
    if (rode) this.page.rest();
  }

  /** One reading of the devices by the page: the step of the thumbs. */
  read(): void {
    this.landedLow = false;
    this.thumbs.step(this.page.restAt());
    for (const [id, held] of this.interrupted) {
      if ((held.aim ? this.thumbs.aims() : this.thumbs.rides()) !== null) this.interrupted.delete(id);
    }
  }

  interruptedContact(id: number): boolean { return this.interrupted.has(id); }
  /** Includes gameplay contacts still waiting for the next frame to assign their roles. */
  hasContact(id: number): boolean { return this.down.has(id); }
  forgetContact(id: number): void { this.interrupted.delete(id); }

  /** A thumb resting on the aim side of Pause waits for a fresh drag, not the movement stick. */
  waitForAim(id: number, at: { x: number; y: number }): void {
    if (this.thumbs.aims() !== null) return;
    for (const held of this.interrupted.values()) if (held.aim) return;
    this.interrupted.set(id, { aim: true, at });
  }

  /** Pause motion only updates the baseline. Only a deliberate post-Resume drag owns input again. */
  recover(id: number, at: { x: number; y: number }, live: boolean): boolean {
    const held = this.interrupted.get(id);
    if (!held) return false;
    if (!live) { held.at = at; return false; }
    if (this.thumbs.stick.rests(at.x - held.at.x, at.y - held.at.y)) return false;
    this.interrupted.delete(id);
    if (!this.thumbs.regrip(id, held.aim, held.at, this.page.restAt())) return false;
    this.down.add(id);
    return true;
  }

  /** No finger is held any more (the page's `letGo`): every touch is lifted. The rest is the page's to tell. */
  letGo(recoverTouches: boolean | 'retain' = false): void {
    const rides = this.thumbs.rides();
    if (!recoverTouches) this.interrupted.clear();
    if (recoverTouches === true) {
      const aims = this.thumbs.aims(), left = this.thumbs.stick.finger(), right = this.thumbs.aimFinger();
      if (rides !== null && left) this.interrupted.set(rides, { aim: false, at: left });
      if (aims !== null && right) this.interrupted.set(aims, { aim: true, at: right });
    }
    if (rides !== null) this.thumbs.lifts(rides);
    for (const id of this.down) this.thumbs.lifts(id);
    this.down.clear();
    this.landedLow = false;
  }

  /**
   * O4498: THE WINDOW WAS LAID ANEW BY A CHANGE THAT ASKS THE PAUSE. Told the core's count of such layings
   * (src/app/core.ts `Core.turnsLaid`): where it has moved since it was told last, every touch that is down
   * and the finger that waits for the ride are AT AN END, once, as if lifted: they were made on the layout that
   * is no more. The rest is told where a thumb rode, as its lift tells it. A touch that is still down then
   * moves nothing and its lift is nothing; a touch that lands afterwards is a fresh one. Keys, the mouse and
   * the controller are not this wire's and are not moved. It answers whether the count had moved, so that the
   * page lets go what it holds of a press in the making.
   */
  turned(count: number): boolean {
    if (count === this.turns) return false;
    this.turns = count;
    const rode = this.thumbs.rides() !== null;
    this.letGo();
    this.thumbs.stick.lifted();
    if (rode) this.page.rest();
    return true;
  }
}
