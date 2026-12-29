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
import type { ImportView } from '../ui/binders/import_save';
import { CODE_SCREEN } from './code-in';

/** What the hands ask of the core: the screen that stands, its view, and the door of the box. */
export interface CodeTaker { screen(): { id: string }; view(): unknown; paste(text: string): boolean }
/** The words of a paste, as the browser's event bears them (`ClipboardEvent.clipboardData`). */
export interface Pasted { getData(kind: string): string }
/** The clipboard as a browser gives it to a page (`navigator.clipboard`): a browser may give none, or one that cannot be read. */
export interface ClipReader { readText?: () => Promise<string> }

// A browser may leave a permission prompt unanswered. Race the native request
// itself, before any paste or copy confirmation, so a late answer cannot take
// over from the manual field. The request still starts in the user's gesture.
export function clipboardReply<T>(request: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('Clipboard did not respond')), 1500);
  });
  return Promise.race([request, timeout]).finally(() => clearTimeout(timer));
}

/** A key as the browser tells it down (`KeyboardEvent`): its place on the board and the two keys that make a chord of it. */
export interface KeyDown { code: string; ctrlKey: boolean; metaKey: boolean }
/** The kind of a paste's words that the box takes: plain words. */
export const PLAIN_WORDS = 'text/plain';
/** The key of a paste, by its place on the board: with Ctrl, or with the Mac's Command, it is the browser's paste. */
export const PASTE_KEY = 'KeyV';

/** True while the box of Import Save takes words: the screen stands, and its preview does not (`Core.paste` takes none then: what IMPORT brings is what was shown). */
export function boxTakes(core: CodeTaker): boolean {
  if (core.screen().id !== CODE_SCREEN) return false;
  const view = core.view() as Partial<ImportView> | null | undefined;
  return (view?.facts ?? null) === null;
}

/**
 * True where a finger on this control is answered at its lift and not at its landing: the box, while it takes
 * words.
 * PICK (no line of the plan says when a finger's press of the box acts; game-plan/SCREENS-menus.md l.547 names
 * the box alone). WHY: a browser lets a page read the clipboard only in the task of a deed of the player, and
 * by the browsers' common rule (the HTML standard, "activation triggering input event") a finger's landing is
 * no such deed and its lift is one; the mouse's press and a key's are. STATED from that rule, NOT MEASURED on
 * any phone. THE UNDO: this function answers false, and the finger acts at its landing as on every button.
 */
export function asksAtLift(core: CodeTaker, control: string): boolean {
  return control === BOX_CONTROL && boxTakes(core);
}

/**
 * True where a key told down is the browser's paste and the box takes words: the page then takes the key for
 * nothing and stops nothing of it, so that the browser sends its paste (a key the page stops brings none).
 * Everywhere else the key is the page's as it was.
 */
export function pasteKeys(core: CodeTaker, key: KeyDown): boolean {
  return key.code === PASTE_KEY && (key.ctrlKey || key.metaKey) && boxTakes(core);
}

/** The words as the box takes them, or null where there are none: a paste of spaces alone is no code, and the box stands as it was. */
const wordsOf = (text: unknown): string | null => (typeof text === 'string' && text.trim() !== '' ? text : null);

/**
 * A paste on the page (the browser's `paste`): its plain words go to the box while Import Save stands. True
 * where the box took them; false, and nothing changed, on every other screen, while the preview stands, and for
 * a paste that bears no words.
 */
export function pasteHeard(core: CodeTaker, data: Pasted | null | undefined): boolean {
  if (!boxTakes(core) || data === null || data === undefined) return false;
  const words = wordsOf(data.getData(PLAIN_WORDS));
  return words !== null && core.paste(words);
}

/**
 * A press of a control: where it is the box and the box takes words, the clipboard is asked for its words, in
 * the press's own task, and they are laid as a paste's are. Answers true where the box took them.
 * PICK (the app's builder's, Dec 10, 2026, 7:01 PM MT: "on a phone there is no Ctrl+V ... the press asks the
 * clipboard's text and hands it the same way; a refusal of the browser leaves the box as it was"; the plan
 * names "a paste box" and no way into it, game-plan/SCREENS-menus.md l.547). A browser that gives no
 * clipboard, one that refuses or throws, and a clipboard without words leave the box as it was, and so does an
 * answer that comes after the player left the screen (`Core.paste` refuses it). THE UNDO: this function
 * answers `Promise.resolve(false)`, and `asksAtLift` false; the paste on the page stays.
 */
export function boxPressed(core: CodeTaker, control: string, clip: ClipReader | undefined): Promise<boolean> {
  const none = Promise.resolve(false);
  if (control !== BOX_CONTROL || !boxTakes(core)) return none;
  let asked: Promise<string> | undefined;
  try { asked = clip?.readText?.(); } catch { return none; }
  if (!asked) return none;
  return clipboardReply(asked).then((text) => { const words = wordsOf(text); return words !== null && core.paste(words); }, () => false);
}
