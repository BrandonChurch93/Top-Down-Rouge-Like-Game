// THE ANSWER OF THE FULL VIEW OF A SAVE THIS BUILD CANNOT READ TO A PRESS ON EXPORT CODE (the keeper's row O3134;
// the lead's ruling sb59 (2) of Dec 11, 2026, 8:00 AM MT: "the button stays as drawn and the press on EXPORT CODE
// is answered in words on the view (the line of menu.save.export_done where a code was made, one new sentence
// where nothing reads; his sentence is a working pick of words)").
//
// WHICH ANSWER STANDS is the core's word (src/app/core.ts, `recoveryPress`, `exported`; the keys are the table
// `RECOVERY_ANSWER` of src/app/trouble.ts), handed to the view's binder in the screen's view (`Answered`). This
// file is WHERE THE WORDS STAND on the view's file, and nothing else. Its one call in the binder is lent by the
// screens' helper 3 (his YES of Dec 11, 2026, 8:23 AM MT: the import and the call after `show`).
//
// PICK (the ruling names the view and no place on it; one line here to undo, `sayAnswer`): THE VIEW'S ONE
// SENTENCE SAYS THE ANSWER. The view's files (src/ui/layouts/save_notices, the moments `unreadable` and
// `incompatible`, every family and Text size) hold a panel, one sentence and three buttons, and no room and no
// part for another line (READ: no `tooltip` part in any of them). So the element that says the view's own
// sentence says the answer's key in its place while the answer stands: its box, its style, its size and its
// lines are the file's own, nothing is added, nothing moves and nothing is laid over a button. That the two
// answers hold in that box in every family and Text size is MEASURED by tests/ui/view-answer.test.ts.
// NOT BUILT, the plan's other form: rulings/LR508.md l.21 (g) lays "Save code copied." in the `tooltip` part
// over the Settings' Export, "and a tap or 3 seconds put it away". The Settings' composed tip holds two lines of
// its own width; the view composes none, and a tip over EXPORT CODE would lie on the view's sentence.
import { find } from './bind';
import type { LayoutElement } from './layouts';

/**
 * What the core adds to the view it hands the binder while an answer stands: the key of the answer's words. The
 * view is the notices' own beside it (src/ui/binders/save_notices.ts, `shownView`: the one the binder shows
 * where the road hands none), so the binder lays the file as it does today and then the answer.
 */
export interface Answered { answer: string }
/** The answer a view names, or null: a view that names none, and no view. */
export function answerOf(view: unknown): string | null {
  if (view === null || typeof view !== 'object') return null;
  const answer = (view as { answer?: unknown }).answer;
  return typeof answer === 'string' ? answer : null;
}
/**
 * Say the answer a view names on the view's file: the element that says one of the view's own sentences (`own`,
 * the keys the notices say of a save that cannot be read) says the answer's key in its place. False, with
 * nothing changed, for a view that names no answer and on a file that holds no such element.
 */
export function sayAnswer(elements: LayoutElement[], own: readonly (string | null)[], view: unknown): boolean {
  const answer = answerOf(view);
  if (answer === null) return false;
  const notice = find(elements, (el) => el.text_key !== undefined && own.includes(el.text_key));
  if (notice === null) return false;
  notice.text_key = answer;
  return true;
}
