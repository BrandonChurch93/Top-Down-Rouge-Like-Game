// WHERE THE ANSWER OF THE VIEW OF A SAVE THIS BUILD CANNOT READ STANDS (the keeper's row O3134; the lead's ruling
// sb59 (2) of Dec 11, 2026, 8:00 AM MT; src/ui/view-answer.ts, where the pick is written): the view's one
// sentence says the answer in its place. Held here, on every file of the view (two moments, every family, every
// Text size): the answer stands in that element and nowhere else, nothing else of the file is changed, and the
// words of each answer hold in the element's own box by the plan's own measure (tests/ui/fit/measure.ts, `judge`:
// research/round7/compose/dk/measure.py). What the page shows after a press is tests/app/unread-save-answer.test.ts.
// No number and no word of the game is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import type { LocalAccount } from '../../src/app/save/index';
import { RECOVERY_ANSWER, RECOVERY_GROUND, unreadOf } from '../../src/app/trouble';
import { each } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import { SAYS, noticeMoment, screens as NOTICE_SCREENS, shownView } from '../../src/ui/binders/save_notices';
import type { Trouble } from '../../src/ui/binders/save_notices';
import { freshRunUi } from '../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { answerOf, sayAnswer } from '../../src/ui/view-answer';
import { hasWords, words } from '../../src/ui/words';
import { judge } from './fit/measure';
import { layoutsOf } from './fit/walk';

const NOTICE = NOTICE_SCREENS[0];
/** The two troubles with a full view: the ones the save's word of an unread store names (src/app/trouble.ts). */
const LOCALS: Record<LocalAccount, true> = { new: true, loaded: true, migrated: true, invalid: true, newer: true, unreachable: true };
const UNREAD: readonly Trouble[] = [...new Set((Object.keys(LOCALS) as LocalAccount[]).map((local) => unreadOf(local)).filter((trouble): trouble is Trouble => trouble !== null))];
const ANSWERS = Object.values(RECOVERY_ANSWER);
/** The files of a trouble's view: its moment, in every family and at every Text size. */
const filesOf = (trouble: Trouble): { name: string; file: LayoutFile }[] => {
  const moment = noticeMoment(trouble, RECOVERY_GROUND)!;
  return layoutsOf(NOTICE).filter(({ name, file }) => name.startsWith(`${moment}_${file.shape}`));
};
const keyed = (file: LayoutFile, key: string): LayoutElement[] => [...each(file.elements)].filter((el) => el.text_key === key);
/** The file as its binder lays it: with no view, or with the notices' own view and an answer beside it, as the core hands it. */
const laid = (file: LayoutFile, answer?: string): LayoutFile => bound(NOTICE, file, null, freshRunUi(), true, undefined, answer === undefined ? undefined : { ...shownView(), answer });

describe('the two answers of the view (src/app/trouble.ts, RECOVERY_ANSWER)', () => {
  it('each is a line of the data, the two differ, and neither is a sentence a notice says of itself', () => {
    expect(ANSWERS).toHaveLength(new Set(ANSWERS).size);
    expect(new Set(ANSWERS.map((key) => words(key))).size).toBe(ANSWERS.length);
    for (const key of ANSWERS) {
      expect(hasWords(key), key).toBe(true);
      expect(Object.values(SAYS), key).not.toContain(key);
    }
  });
  it('a view names an answer by its key, beside whatever else it holds; no view, and a view that holds none, name none', () => {
    for (const key of ANSWERS) for (const view of [{ answer: key }, { ...shownView(), answer: key }]) expect(answerOf(view)).toBe(key);
    for (const { file } of layoutsOf(NOTICE)) for (const none of [undefined, shownView()]) {
      const elements = structuredClone(file.elements);
      expect(sayAnswer(elements, UNREAD.map((trouble) => SAYS[trouble]), none)).toBe(false);
      expect(elements).toEqual(file.elements);
    }
    for (const none of [undefined, null, {}, { answer: null }, { answer: 1 }, { trouble: 'storage' }, 'answer']) expect(answerOf(none), JSON.stringify(none)).toBeNull();
  });
});

describe('the answer stands in the view\'s one sentence, on every file of the view', () => {
  it('what the test stands on: each trouble with a full view has its files, each holds the view\'s sentence once and no answer', () => {
    expect(UNREAD.length).toBeGreaterThan(0);
    for (const trouble of UNREAD) {
      const files = filesOf(trouble);
      expect(files.length, trouble).toBeGreaterThan(0);
      for (const { name, file } of files) {
        expect(keyed(file, SAYS[trouble]!), name).toHaveLength(1);
        for (const key of ANSWERS) expect(keyed(file, key), name).toHaveLength(0);
      }
    }
  });

  for (const trouble of UNREAD) {
    for (const answer of ANSWERS) {
      it(`${trouble}, ${answer}: the sentence's element says the answer, as composed but for its key; nothing else of the file is changed; the words hold in its box`, () => {
        for (const { name, file } of filesOf(trouble)) {
          const plain = laid(file), said = laid(file, answer);
          // No view, as today: the file's own sentence.
          expect(keyed(plain, SAYS[trouble]!), name).toHaveLength(1);
          expect(keyed(plain, answer), name).toHaveLength(0);
          // The answer: in the sentence's element, once, and the sentence gone.
          expect(keyed(said, SAYS[trouble]!), name).toHaveLength(0);
          const [el] = keyed(said, answer);
          expect(keyed(said, answer), name).toHaveLength(1);
          const [was] = keyed(plain, SAYS[trouble]!);
          expect({ ...el!, text_key: was!.text_key }, `${name}: the element as composed but for its key`).toEqual(was);
          // The same file but for that key.
          was!.text_key = answer;
          expect(said, `${name}: nothing else is changed`).toEqual(plain);
          // The words hold in the box the sentence was composed in.
          const judged = judge(el!, file, words(answer));
          expect(judged.fits, `${name}: "${words(answer)}" in ${judged.roomW} by ${judged.roomH}: ${judged.used} lines of ${judged.allowed}, over by ${judged.overX} and ${judged.overY}`).toBe(true);
        }
      });
    }
  }

  it('a file that says none of the view\'s sentences is left as it is, and the function says so', () => {
    const others = layoutsOf(NOTICE).filter(({ file }) => UNREAD.every((trouble) => keyed(file, SAYS[trouble]!).length === 0));
    expect(others.length).toBeGreaterThan(0);
    for (const { name, file } of others) {
      for (const answer of ANSWERS) {
        const elements = structuredClone(file.elements);
        expect(sayAnswer(elements, UNREAD.map((trouble) => SAYS[trouble]), { answer }), name).toBe(false);
        expect(elements, name).toEqual(file.elements);
        expect(laid(file, answer), name).toEqual(laid(file));
      }
    }
  });
});
