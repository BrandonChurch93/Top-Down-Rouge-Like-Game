// The plate that stands when the loop throws in a ride (O1168; the manager's BUILD-55, point 2, which the lead
// holds as its own: its order of Dec 4, 2026, 9:11 PM MT).
// BUILD-55 2 (b): "THE LOOP STOPS AND A PLATE STANDS: a plain plate of the game's own kit over the stilled
// picture. It says only what is true at that moment. One action, in focus, reached by every input the game
// takes: back to the Title. That Title is a fresh launch's: nothing of the thrown page's state is carried into
// it. No sound of the ride plays on behind the plate. The fault's own words stay in the console and are not
// shown."
// 2 (c): "THE WORDS, a PROPOSAL of mine until Brandon's: `THE RIDE STOPPED`; under it `The game hit a fault and
// stopped this ride.`; the action `BACK TO TITLE`."
// The lead, 9:11 PM MT: "They enter the data as marked picks by the pipeline builder ... do not write a word
// into a screens file by hand."
import type { Composed } from './compose';
import type { LayoutFile } from './layouts';

/** The screen's id while the plate stands, and its one moment. No layout is carried under this name. */
export const RIDE_STOPPED = 'ride_stopped';
export const FAULT_MOMENT = 'plate';
/** The plate's one action. */
export const FAULT_BACK = 'fault.back_title';
/** The plate's words, each a key of the words' table. */
export const FAULT_WORDS = {
  head: 'menu.fault.head',
  notice: 'menu.fault.notice',
  back: 'menu.fault.back_title',
} as const;

/** RED: not built. */
export const faultView = (form: LayoutFile): LayoutFile => form;
/** RED: not built. */
export const overStilled = (_stilled: Composed | null, plate: Composed): Composed => plate;
