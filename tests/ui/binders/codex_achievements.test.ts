// The Achievements' binder: the nine tasks with their targets of the data, how far each has got, the done
// mark and the count of the granted. Every expectation is read from the data, the fixture or the layout as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { NO_VALUE, count, each, named, share } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { saveA, saveB } from '../../../src/ui/binders/fixtures/account';
import { achievementIds, achievementsMoment, bind, chosenIn, isDone, rewardOf, rowsOf, screens, show, shownView, targetOf, viewOf } from '../../../src/ui/binders/codex_achievements';
import type { AchievementsView } from '../../../src/ui/binders/codex_achievements';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import type { Kept } from '../../../src/ui/binders/g2/account';
import { freshRunUi } from '../../../src/ui/flow';
import { nameOf, words } from '../../../src/ui/words';
import { WINDOWS, asCarried, boundBy, everyFile, fileOf, inWindow, momentsOf, said, wordFaults } from './screens3_helpers';
import * as reducer from '../../../src/ui/binders/codex_achievements';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';
import { TABS as TAB_SCREENS, controlOf } from '../../../src/ui/binders/codex_armoury';
import { ruled } from './g3-rules';

const SCREEN = 'codex_achievements';
const files = everyFile(SCREEN);
const TABS = ['menu.codex.tab_armoury', 'menu.codex.tab_bestiary', 'menu.codex.tab_achievements'];
const viewOfA = shownView();
const b = saveB();
const viewOfB: AchievementsView = { wallet: b.wallet, done: b.achievements, granted: b.granted };
const plain = achievementsMoment(viewOfA);
const laid = (file: { elements: Parameters<typeof show>[0] }, view: AchievementsView): Parameters<typeof show>[0] => {
  const elements = structuredClone(file.elements);
  show(elements, view);
  return elements;
};
/** The achievement a file's done row shows. */
const doneIn = (elements: Parameters<typeof show>[0]): string[] => rowsOf(elements).filter(isDone).map((r) => r.id);

describe('the binder of the Achievements', () => {
  it('is found by its file; every file lists the catalogue\'s achievements, each once, with the target and the reward of the data', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    for (const { file } of files) {
      const rows = rowsOf(file.elements);
      expect(rows.map((r) => r.id).sort()).toEqual(achievementIds().sort());
      for (const r of rows) {
        // The target as the lists composed it is the target the data gives.
        expect(named([r.row], `${r.head} count`)!.vars!.count).toBe(count(targetOf(r.id)));
        // The rows of the sideways phone name no reward: its panel does, for the chosen task.
        const reward = named([r.row], `${r.head} reward`);
        if (reward !== null) expect(reward.name_id).toBe(rewardOf(r.id));
        else expect(named(file.elements, 'chosen reward')!.name_id).toBe(rewardOf(chosenIn(file.elements)!));
        expect(r.head).toBe(nameOf(r.id));
      }
    }
  });

  it('the moment of a view: the plain list with none done, the done list with one; the folder\'s other moments are the other fixture\'s and the scroll\'s', () => {
    expect(viewOfA.granted).toEqual([]);
    const granted = { ...viewOfA, granted: [achievementIds()[0]!] };
    expect(momentsOf(SCREEN)).toContain(plain);
    expect(momentsOf(SCREEN)).toContain(achievementsMoment(granted));
    expect(achievementsMoment(granted)).not.toBe(plain);
    for (const { file, moment } of files) expect(doneIn(file.elements).length > 0).toBe(moment === achievementsMoment(granted));
  });

  it('Save A laid over its files is the files as carried; so is Save B over its own, and Save B with the composed task granted over the done list', () => {
    expect(saveA().achievements).toEqual(viewOfA.done);
    for (const { file } of files) {
      const wallet = said(named(file.elements, 'wallet')!);
      const done = doneIn(file.elements);
      const view = done.length > 0 ? { ...viewOfB, granted: done } : wallet === count(viewOfA.wallet) ? viewOfA : viewOfB;
      expect(wallet).toBe(count(view.wallet));
      expect(laid(file, view)).toEqual(file.elements);
    }
    for (const c of files.filter((f) => f.moment === plain)) expect(boundBy(bind, SCREEN, c.file)).toEqual(ruled(asCarried(c.file.elements)));
  });

  it('each row says how far its task has got: the tally of the account, the mark of no value where none is known, the bar by the share', () => {
    for (const { file } of files) {
      for (const view of [viewOfA, viewOfB]) {
        const elements = laid(file, view);
        for (const r of rowsOf(elements)) {
          const done = view.done[r.id];
          const target = targetOf(r.id);
          expect(said(named([r.row], `${r.head} count`)!)).toBe(words('menu.achievements.progress', { done: done === undefined ? NO_VALUE : count(done), count: count(target) }));
          expect(named([r.row], `${r.head} bar fill`)!.amount).toBe(share(done ?? 0, target));
          expect(isDone(r)).toBe(false);
        }
        expect(said(named(elements, 'count')!)).toBe(words('menu.achievements.count', { granted: count(view.granted.length), total: count(achievementIds().length) }));
        expect(said(named(elements, 'wallet')!)).toBe(count(view.wallet));
      }
    }
  });

  it('the done mark follows the account: the done list with none granted is the plain list; another task granted wears the mark, the tick and the open reward', () => {
    const doneFiles = files.filter((f) => doneIn(f.file.elements).length > 0);
    expect(doneFiles.length).toBeGreaterThan(0);
    for (const c of doneFiles) {
      // With nothing granted the done list is the plain list of the same shape and text size, row for row
      // (where the list stands is the app's, and the sideways phone's panel holds one look a file: see the binder).
      const twin = fileOf(SCREEN, plain, c.family, c.size).elements;
      const back = laid(c.file, { ...viewOfA, ...(chosenIn(twin) === null ? {} : { chosen: chosenIn(twin)! }) });
      expect(named(back, 'tasks')!.children).toEqual(named(twin, 'tasks')!.children);
      if (chosenIn(twin) === null) {
        delete (named(back, 'tasks') as unknown as Record<string, unknown>).scroll;
        expect(back).toEqual(twin);
      }
      const was = doneIn(c.file.elements);
      const other = achievementIds().find((id) => !was.includes(id))!;
      const elements = laid(c.file, { ...viewOfB, granted: [other] });
      const rows = rowsOf(elements);
      expect(doneIn(elements)).toEqual([other]);
      const [now, sample] = [rows.find((r) => r.id === other)!, rowsOf(c.file.elements).find((r) => r.id === was[0])!];
      const tile = (r: typeof now): ReturnType<typeof named> => (r.row.children ?? []).find((k) => k.name.startsWith(`tile ${r.head} prize `)) ?? null;
      const mark = (r: typeof now): ReturnType<typeof named> => named([r.row], `${r.head} done`);
      expect(tile(now) === null).toBe(tile(sample) === null);
      if (tile(now) !== null) {
        expect(tile(now)!.part).toBe(tile(sample)!.part);
        expect((tile(now)!.children ?? []).some((k) => k.name.endsWith(' padlock'))).toBe(false);
        expect(mark(now)!.text_key).toBe(mark(sample)!.text_key);
        // The mark stands by its own row's tile as the sample's stands by its.
        for (const axis of [0, 1]) expect(mark(now)!.box![axis]! - tile(now)!.box![axis]!).toBe(mark(sample)!.box![axis]! - tile(sample)!.box![axis]!);
      }
      expect(named([now.row], `${now.head} count`)!.icon).toBe(named([sample.row], `${sample.head} count`)!.icon);
      expect(said(named([now.row], `${now.head} count`)!)).toBe(words('menu.achievements.progress', { done: count(targetOf(other)), count: count(targetOf(other)) }));
      expect(named([now.row], `${now.head} bar fill`)!.amount).toBe(share(targetOf(other), targetOf(other)));
      expect(said(named(elements, 'count')!)).toBe(words('menu.achievements.count', { granted: count([other].length), total: count(rows.length) }));
    }
    // A list composed with no task done holds no sample of the mark: a granted task is refused there, not drawn by guess.
    expect(() => laid(fileOf(SCREEN, plain), { ...viewOfA, granted: [achievementIds()[0]!] })).toThrow();
  });

  it('the sideways phone\'s panel shows the chosen task whole: its name, its goal and tally, its bar and its reward, with its row selected', () => {
    const panelled = files.filter((f) => chosenIn(f.file.elements) !== null);
    expect(new Set(panelled.map((f) => f.family)).size).toBeGreaterThan(0);
    for (const c of panelled) {
      const granted = doneIn(c.file.elements);
      for (const chosen of achievementIds()) {
        const view = { ...viewOfB, granted, chosen };
        const done = granted.includes(chosen) ? targetOf(chosen) : view.done[chosen];
        const elements = laid(c.file, view);
        expect(chosenIn(elements)).toBe(chosen);
        expect(rowsOf(elements).filter((r) => r.row.state !== undefined).length).toBe(1);
        expect(said(named(elements, 'chosen name')!)).toBe(nameOf(chosen));
        expect(said(named(elements, 'chosen reward')!)).toBe(nameOf(rewardOf(chosen)));
        expect(said(named(elements, 'chosen goal and count')!)).toBe(words(named(c.file.elements, 'chosen goal and count')!.text_key!, {
          goal: words(`achievement.${chosen}.task`, { count: count(targetOf(chosen)) }), done: done === undefined ? NO_VALUE : count(done), count: count(targetOf(chosen)),
        }));
        expect(named(elements, 'chosen bar fill')!.amount).toBe(share(done ?? 0, targetOf(chosen)));
        expect(named(elements, `chosen prize ${rewardOf(chosen)}`)!.picture).toContain(rewardOf(chosen));
        // The done badge shows for a chosen task that is done and for no other.
        const badge = named(elements, 'chosen done');
        if (badge !== null) expect(badge.hidden === true).toBe(!granted.includes(chosen));
      }
      // A file composed with the panel locked holds no done badge: a chosen task done is refused there.
      if (granted.length === 0) expect(() => laid(c.file, { ...viewOfB, granted: [achievementIds()[0]!], chosen: achievementIds()[0]! })).toThrow();
    }
  });

  it('with a sibling to hand the panel wears the other look whole: a chosen task done on a locked file takes the done moment\'s panel, a task not done on a done file the locked one\'s', () => {
    const panelled = files.filter((f) => chosenIn(f.file.elements) !== null);
    const [locked, done] = [panelled.filter((f) => doneIn(f.file.elements).length === 0), panelled.filter((f) => doneIn(f.file.elements).length > 0)];
    expect(locked.length).toBeGreaterThan(0);
    expect(done.length).toBeGreaterThan(0);
    const boxes = (elements: Parameters<typeof show>[0], name: string): unknown => [...each([named(elements, name)!])].map((el) => [el.name.startsWith('chosen prize ') ? 'chosen prize' : el.name, el.box]);
    const first = achievementIds()[0]!;
    for (const c of locked) {
      // ROW O4090: the tree handed is kept, one a moment and the same at every call, so that what the laying did to it is asked.
      const handed = new Map<string, Parameters<typeof show>[0]>();
      const twinOf = (moment: string): Parameters<typeof show>[0] => handed.get(moment) ?? handed.set(moment, fileOf(SCREEN, moment, c.family, c.size).elements).get(moment)!;
      const twin = done.find((d) => d.family === c.family && d.size === c.size)!;
      const elements = structuredClone(c.file.elements);
      show(elements, { ...viewOfB, granted: [first], chosen: first }, twinOf);
      expect(named(elements, 'chosen done')!.hidden).toBeUndefined();
      expect(named(elements, 'chosen prize locked')).toBeNull();
      for (const name of ['chosen task', 'chosen task words']) expect(boxes(elements, name)).toEqual(boxes(twin.file.elements, name));
      expect(said(named(elements, 'chosen name')!)).toBe(nameOf(first));
      expect(chosenIn(elements)).toBe(first);
      // The sibling is never changed by the binder.
      expect([...handed.keys()]).toContain(twin.moment);
      expect(twinOf(twin.moment)).toEqual(twin.file.elements);
      // A sibling that has not come yet: no throw, the padlock hidden, and no badge until the screen is laid again.
      const early = structuredClone(c.file.elements);
      show(early, { ...viewOfB, granted: [first], chosen: first }, () => null);
      expect(named(early, 'chosen prize locked')!.hidden).toBe(true);
      expect(named(early, 'chosen done')).toBeNull();
    }
    for (const c of done) {
      const handed = new Map<string, Parameters<typeof show>[0]>();
      const twinOf = (moment: string): Parameters<typeof show>[0] => handed.get(moment) ?? handed.set(moment, fileOf(SCREEN, moment, c.family, c.size).elements).get(moment)!;
      const twin = locked.find((d) => d.family === c.family && d.size === c.size && d.moment === plain)!;
      const open = achievementIds().find((id) => !doneIn(c.file.elements).includes(id))!;
      const elements = structuredClone(c.file.elements);
      show(elements, { ...viewOfB, granted: doneIn(c.file.elements), chosen: open }, twinOf);
      // ROW O4090: the sibling handed here is asked the same way.
      expect([...handed.keys()]).toContain(twin.moment);
      expect(twinOf(twin.moment)).toEqual(twin.file.elements);
      expect(named(elements, 'chosen done')).toBeNull();
      expect(named(elements, 'chosen prize locked')!.hidden).toBeUndefined();
      for (const name of ['chosen task', 'chosen task words']) expect(boxes(elements, name)).toEqual(boxes(twin.file.elements, name));
      expect(said(named(elements, 'chosen reward')!)).toBe(nameOf(rewardOf(open)));
    }
  });

  it('every word is a text key the data holds; it composes in the four windows with the three tabs as controls', () => {
    for (const { file } of files) expect(wordFaults(boundBy(bind, SCREEN, file))).toEqual([]);
    for (const window of WINDOWS) {
      for (const moment of momentsOf(SCREEN)) {
        const made = inWindow(bind, SCREEN, moment, window);
        if (made === null) continue;
        expect(made.items.length).toBeGreaterThan(0);
        for (const id of TABS) expect(made.controls.filter((k) => k.id === id).length).toBe(1);
      }
      expect(inWindow(bind, SCREEN, plain, window)).not.toBeNull();
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = fileOf(SCREEN, plain);
    const before = JSON.stringify(file);
    expect(bound(SCREEN, file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound(SCREEN, file, null, freshRunUi(), false)).toBe(file);
  });
});

// The keeper's row O3257 (floor reader 3's find, his red tests/app/achievements-unmoved-task-reads-nought.test.ts):
// on a player's own save every task not yet moved read the mark of no value, `– of 18`, where the plan reads 0
// (game-plan/GAME-PLAN-exact-rules.md I3, "Achievements shows tasks and progress before the first achievement";
// LEAD-RULINGS.md LR139, "Every count shown to the player reads `{done} of {count}`"; game-plan/SCREENS-menus.md,
// "Rider of Every Beast is 0 of 9 in A"). A new save holds no figure of any task and the settlement writes a
// figure only when it rose (src/app/deeds.ts `layDeeds`, which reads a missing one as 0). The one line held with
// the app's builder (7:51 PM MT, Dec 11, 2026): the view of an account takes a missing record as 0, for every
// task of the catalogue; `show` keeps the mark for a view that holds no figure (a page with no save).
describe('the Achievements of a player\'s own account: a task that has not moved reads 0 of its target, never the mark of no value (O3257)', () => {
  /** The count of a thing that has not happened. */
  const NOUGHT = 0;
  const account = (achievements: Record<string, number>): Kept => ({ ...emptyKept(), records: { ...emptyKept().records, achievements } });
  /** The first task of the catalogue with room to move and not be done. */
  const moved = achievementIds().find((id) => targetOf(id) - 1 > NOUGHT)!;
  const tally = (id: string, done: number | string): string => words('menu.achievements.progress', { done: typeof done === 'number' ? count(done) : done, count: count(targetOf(id)) });
  /** The rows of a file under a view whose tally is not the one named, by the task's name. */
  const rowsNot = (elements: Parameters<typeof show>[0], line: (id: string) => string): string[] => rowsOf(elements).filter((r) => said(named([r.row], `${r.head} count`)!) !== line(r.id)).map((r) => r.head);

  it('the view of an account with no record of any task, as a new save holds it, holds a nought for every task of the catalogue', () => {
    expect(viewOf(account({})).done).toEqual(Object.fromEntries(achievementIds().map((id) => [id, NOUGHT])));
    expect(viewOf(account({})).granted).toEqual([]);
  });

  it('the view of an account with one task moved holds that task\'s own figure and a nought for every other', () => {
    const figure = targetOf(moved) - 1;
    expect(viewOf(account({ [moved]: figure })).done).toEqual(Object.fromEntries(achievementIds().map((id) => [id, id === moved ? figure : NOUGHT])));
  });

  it('in every file each row of such an account reads 0 of its target, and its bar stands empty', () => {
    const wrong: string[] = [];
    for (const { moment, family, size, file } of files) {
      const elements = laid(file, viewOf(account({})));
      const off = rowsNot(elements, (id) => tally(id, NOUGHT));
      if (off.length > 0) wrong.push(`${moment} ${family}${size}: ${off.join(', ')}`);
      for (const r of rowsOf(elements)) expect(named([r.row], `${r.head} bar fill`)!.amount).toBe(share(NOUGHT, targetOf(r.id)));
    }
    expect(wrong).toEqual([]);
  });

  it('in every file with the panel each task chosen of such an account reads 0 of its target there too', () => {
    const panelled = files.filter((f) => chosenIn(f.file.elements) !== null && doneIn(f.file.elements).length === 0);
    expect(panelled.length).toBeGreaterThan(0);
    const wrong: string[] = [];
    for (const { moment, family, size, file } of panelled) {
      for (const chosen of achievementIds()) {
        const elements = laid(file, { ...viewOf(account({})), chosen });
        const goal = named(elements, 'chosen goal and count')!;
        const want = words(named(file.elements, 'chosen goal and count')!.text_key!, { goal: words(`achievement.${chosen}.task`, { count: count(targetOf(chosen)) }), done: count(NOUGHT), count: count(targetOf(chosen)) });
        if (said(goal) !== want) wrong.push(`${moment} ${family}${size} ${nameOf(chosen)}: ${said(goal)}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it('beside a task that moved, every other row reads 0 of its target and the moved one its own figure', () => {
    const figure = targetOf(moved) - 1;
    for (const { file } of files) expect(rowsNot(laid(file, viewOf(account({ [moved]: figure }))), (id) => tally(id, id === moved ? figure : NOUGHT))).toEqual([]);
  });

  it('GUARD: a view that holds no figure of a task (a page with no save) keeps the mark of no value in its row', () => {
    const bare: AchievementsView = { wallet: viewOfA.wallet, done: {}, granted: [] };
    for (const { file } of files) expect(rowsNot(laid(file, bare), (id) => tally(id, NO_VALUE))).toEqual([]);
  });
});

describe('the Achievements\' reducer', () => {
  const DEAD: Dead[] = [];

  it('takes every control a composed moment leaves live', () => {
    for (const moment of momentsOf(SCREEN)) {
      const ids = liveControls(bind, SCREEN, moment);
      expect(ids.length, moment).toBeGreaterThan(0);
      expect(pressFaults((id) => reducer.press(viewOfA, id) !== null, ids, DEAD), moment).toEqual([]);
    }
  });

  it('a tab stays or opens its sibling; a task\'s row is chosen', () => {
    for (const [tab, screen] of Object.entries(TAB_SCREENS)) {
      const step = reducer.press(viewOfA, tab)!;
      if (screen === SCREEN) expect(step).toEqual({ kind: 'stay', view: viewOfA });
      else expect(step).toEqual({ kind: 'swap', view: viewOfA, screen });
    }
    for (const id of achievementIds()) expect(reducer.press(viewOfA, controlOf(`row ${nameOf(id)}`)), id).toEqual({ kind: 'stay', view: { ...viewOfA, chosen: id } });
    expect(reducer.press(viewOfA, SCREEN)).toBeNull();
  });
});
