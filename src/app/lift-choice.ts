// A CARD OF THE OPEN HAND IS CHOSEN AT THE LIFT OF THE KEY OR OF THE CONTROLLER'S BUTTON, NOT AT ITS PRESS
// (kit/addenda/037-level-up-is-a-moment.md l.112, rule 10: "A choice needs a press and a release on the same
// card"; the lead's ruling of Dec 7, 2026, 3:33 AM MT, on floor reader 6's table 28, row 9: "A key chooses at
// its lift, on the card that had the focus at its press; a repeat chooses nothing; a key already down when the
// gate opens is no press until it has lifted and is pressed anew ... The same for a controller button").
//
// What is kept here is the press that waits for its lift: which key or button went down, on which card, of
// which hand. The page (src/app/game.ts) says when a press lands on a card of a hand that takes a press and
// when the key or the button lifts; it chooses the card this file gives back. A press made while the hand
// takes none is never kept, so a key that was down when the gate opened chooses nothing at its lift.
// No number of the game, no word of it.

/** A press that waits for its lift: the card it landed on and the hand that stood. */
interface Waiting { card: string; hand: string }

// @internal A presentation may observe only this exact waiting object.
// Drop, clear and re-press all detach it without changing the input path.
type Notice = (card: string, hand: string) => void;
const notices = new WeakMap<Waiting, Notice>();
export let observeLift: (lifts: LiftChoice, source: string, notice: Notice) => void;

export class LiftChoice {
  private readonly waiting = new Map<string, Waiting>();
  static {
    observeLift = (lifts, source, notice) => {
      const press = lifts.waiting.get(source);
      if (press) notices.set(press, notice);
    };
  }

  /**
   * A key or a button went down on a card. `source`: the key's code or the button's name; `card`: the control
   * the press chooses (the card in focus, or the card of a number key); `hand`: a word of the hand that stands
   * (the page's: the screen and the hand's own opening). Nothing is chosen. A second press of the same source
   * that has not lifted (the browser's repeat is dropped before this) takes the place of the first.
   */
  press(source: string, card: string, hand: string): void { this.waiting.set(source, { card, hand }); }

  /** True while a press of this source waits for its lift. */
  holds(source: string): boolean { return this.waiting.has(source); }

  /** A snapshot, including keys remapped since the press. No card or hand is exposed. */
  sources(): ReadonlySet<string> { return new Set(this.waiting.keys()); }

  /**
   * The key or the button lifted: the card to choose, or null where no press of it waited or another hand
   * stands now (the hand closed, or the next of a chain opened under the held key). The press waits no more.
   */
  lift(source: string, hand: string): string | null {
    const was = this.waiting.get(source);
    if (was === undefined) return null;
    if (was.hand === hand && this.waiting.size === 1) {
      // Check currency before removing the key. No visual failure vetoes a lift.
      try { notices.get(was)?.(was.card, hand); } catch { /* ordinary presentation */ }
    }
    this.waiting.delete(source);
    return was.hand === hand ? was.card : null;
  }

  /** The source is gone (a controller taken away): its press waits no more and chooses nothing. */
  drop(source: string): void { this.waiting.delete(source); }

  /** No lift will be heard, or a choice was made: every press that waited is dropped and chooses nothing. */
  clear(): void { this.waiting.clear(); }
}
