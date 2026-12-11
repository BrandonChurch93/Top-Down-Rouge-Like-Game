// THE PAGE'S HANDS FOR THE BOX OF IMPORT SAVE (the lead's row of Dec 10, 2026, 7:00 PM MT, on floor reader 7's
// finding: "Settings, Import save code takes no code: the box opens, nothing can enter, CONTINUE never lights";
// game-plan/GAME-PLAN-settings.md l.69: "Opens paste box"; game-plan/SCREENS-menus.md l.547: "a paste box";
// "`CONTINUE`, dimmed while the box is empty").
//
// The core's door is whole (`Core.paste`, the scaffold builder's: the words laid in the box of Import Save, "by
// a paste or from the clipboard (the page's own to hear)"). This file is the page's hearing, kept apart from
// src/app/game.ts so that a test under Node holds it with a made clipboard (tests/app/import-paste-hand.test.ts):
// game.ts lays these on the browser's own paste, on its keys and on every press of a control, and holds no more
// than the calls and the listener (the app's builder's yes of Dec 10, 2026, 7:06 PM MT).
// No number of the game stands here.
import { BOX_CONTROL } from '../ui/binders/import_save';
import { CODE_SCREEN } from './code-in';

/** What the hands ask of the core: the screen that stands, its view, and the door of the box. */
export interface CodeTaker { screen(): { id: string }; view(): unknown; paste(text: string): boolean }
/** The words of a paste, as the browser's event bears them (`ClipboardEvent.clipboardData`). */
export interface Pasted { getData(kind: string): string }
/** The clipboard as a browser gives it to a page (`navigator.clipboard`): a browser may give none, or one that cannot be read. */
export interface ClipReader { readText?: () => Promise<string> }
/** A key as the browser tells it down (`KeyboardEvent`): its place on the board and the two keys that make a chord of it. */
export interface KeyDown { code: string; ctrlKey: boolean; metaKey: boolean }
/** The kind of a paste's words that the box takes: plain words. */
export const PLAIN_WORDS = 'text/plain';
/** The key of a paste, by its place on the board: with Ctrl, or with the Mac's Command, it is the browser's paste. */
export const PASTE_KEY = 'KeyV';

/** NOT BUILT IN THIS COMMIT (the red's own stand-in, so that the test fails by what it asks and the line compiles alone). */
export function boxTakes(core: CodeTaker): boolean { void core; void CODE_SCREEN; return false; }
/** NOT BUILT IN THIS COMMIT (the red's own stand-in). */
export function asksAtLift(core: CodeTaker, control: string): boolean { void core; void control; void BOX_CONTROL; return false; }
/** NOT BUILT IN THIS COMMIT (the red's own stand-in). */
export function pasteKeys(core: CodeTaker, key: KeyDown): boolean { void core; void key; return false; }
/** NOT BUILT IN THIS COMMIT (the red's own stand-in): no paste is taken. */
export function pasteHeard(core: CodeTaker, data: Pasted | null | undefined): boolean { void core; void data; return false; }
/** NOT BUILT IN THIS COMMIT (the red's own stand-in): no press asks the clipboard. */
export function boxPressed(core: CodeTaker, control: string, clip: ClipReader | undefined): Promise<boolean> { void core; void control; void clip; return Promise.resolve(false); }
