// The first chest's lesson of Collect on its summary (row O1054 of the keeper's list, the chest's half;
// game-plan/GAME-PLAN-text.md l.119: `run.teach.first_chest_collect`, "First chest opened, on the summary before
// Collect (LR313)"; game-plan/SCREENS-run.md l.900, l.907; kit/addenda/030-the-chests-show.md, rule 13:
// "`run.teach.first_chest_collect` stays on the summary as built"). The cards and chests' builder's file, under
// the second screens helper's yes of Dec 10, 2026, 6:49 PM MT ("with their tests under tests/ui/binders if a
// case must follow"). The app's half (the ride, the marking at Collect) is tests/app/chest-collect-lesson.test.ts.
//   1. On the summary of the run's first chest, in the four families at the three Text sizes, one lesson plate
//      stands with the lesson's words: where the lessons' file of the family and Text size lays it from Collect,
//      or lower by the cards' foot that stands under its top and no lower; inside the window; on no word, card
//      or pane of the chest.
//   2. Where the lessons' file holds a pane of cards over the plate, the page's pane ends where that file ends
//      it from Collect; with the lesson seen the pane is the summary's own.
//   3. No plate: a lesson seen, a later chest, a ride whose app gives no lesson facts, a part of the show
//      standing over the summary, the reveal.
//   4. Where Redraw is bought the plate lies on nothing and inside the window, or is not laid.
//   5. What the app asks (`firstChestCollectLaid`) is what the page shows, on every file of 1 and of 4.
// No number of the game and no English is typed: the chest is the one the rules open on a first ride.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Modules, Sim, State } from '../../../src/sim/index';
import { find } from '../../../src/ui/bind';
import { KEY_COLLECT, bind, chestOf, firstChestCollectLaid, rewardRows, screens, summaryMoment } from '../../../src/ui/binders/chest';
import type { ShowAt, ShowPart } from '../../../src/ui/binders/chest';
import { firstChestCollectLesson } from '../../../src/ui/binders/g2/first-chest-lesson';
import { CHEST_COLLECT, CHEST_MOMENTS, FIRST, platesOf, screens as LESSON_SCREENS } from '../../../src/ui/binders/teach_captions';
import type { LessonPlate } from '../../../src/ui/binders/teach_captions';
import { pctOf } from '../../../src/ui/chest-extras';
import { freshRunUi } from '../../../src/ui/flow';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { words } from '../../../src/ui/words';
import { G2_READS_FILES_MS, carried, said } from './g2-kit';
import type { Carried } from './g2-kit';

const SEED = 1;
const [SCREEN] = screens;
const [LESSONS] = LESSON_SCREENS;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
const PEAK: ShowPart = 'peak';

/** A first ride whose first tick drops a chest under the rider (as tests/ui/binders/chest-lesson.test.ts lays one), taken on to its summary. */
function summaryOfFirst(): State {
  const base = buildModules();
  const modules: Modules = {
    ...base,
    enemies: { ...base.enemies, init() {}, move(state, ctx) { if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); } },
  };
  const sim: Sim = createSim(firstRideStart(), SEED, 'computer', modules);
  while (sim.state.run.overlay === null) sim.step([]);
  // The summary: the rules' own stage after the show (tests/ui/binders/chest-lesson.test.ts, its last case).
  chestOf(sim.state)!.stage = 'summary';
  return sim.state;
}

/** What the app gives on a ride beside the rules' state: the lessons' facts, what the save has seen, where the show stands. */
type Given = RunUi & { lesson?: unknown; lessonsSeen?: readonly string[]; chestShow?: (ShowAt & { part?: ShowPart }) | null };
const FACTS = { device: 'touch', paletteDefault: true } as const;
const given = (more: Partial<Given> = {}): Given => ({ ...freshRunUi(), lesson: FACTS, lessonsSeen: [], ...more });

const box = (el: LayoutElement): number[] => el.box ?? [0, 0, 0, 0];
const bottom = (el: LayoutElement): number => box(el)[Y]! + box(el)[H]!;
const right = (el: LayoutElement): number => box(el)[X]! + box(el)[W]!;
const cross = (a: LayoutElement, b: LayoutElement): boolean => box(a)[X]! < right(b) - NEAR && box(b)[X]! < right(a) - NEAR && box(a)[Y]! < bottom(b) - NEAR && box(b)[Y]! < bottom(a) - NEAR;
const isPane = (el: LayoutElement): boolean => el.clip !== undefined && el.clip !== false;
function bound(state: State, file: LayoutFile, ui: Given): LayoutElement[] {
  const elements = structuredClone(file.elements);
  bind(elements, { screen: SCREEN, state, ui, file });
  return elements;
}
/** The plates of Collect's lesson a bound file shows. */
const plates = (elements: LayoutElement[]): LessonPlate[] => platesOf(elements).filter((p) => p.plate.hidden !== true && p.lines.some((l) => l.hidden !== true && l.text_key === CHEST_COLLECT));
/** The window of a file: the layer that dims the run under the chest fills it. */
const windowOf = (elements: LayoutElement[]): LayoutElement => elements.find((el) => el.dim !== undefined && el.dim !== false)!;
const holdsWords = (el: LayoutElement): boolean => find([el], (d) => d.text_key !== undefined || d.text !== undefined || d.name_id !== undefined) !== null;
/** What of the chest stands on the page over the dim: every shown thing that is not pinned to the window (the HUD) and holds words, a card or a pane. */
function ofChest(elements: LayoutElement[], but: LayoutElement): LayoutElement[] {
  const from = elements.indexOf(windowOf(elements));
  return elements.filter((el, i) => i > from && el !== but && el.hidden !== true && el.pin === undefined && el.box !== undefined && (holdsWords(el) || isPane(el) || rewardRows([el]).length > 0));
}
/** The files of a summary's moment. */
const filesOf = (state: State): Carried[] => carried(SCREEN).filter((c) => c.moment === summaryMoment(state, chestOf(state)!));
/** The lessons' file of the summary, of a file's family and Text size. */
const lessonOf = (c: Carried): Carried | undefined => carried(LESSONS).find((l) => l.moment === CHEST_MOMENTS.summary && l.family === c.family && l.size === c.size);
/** What the lessons' file lays: its plate, its Collect, and the pane of cards over the plate where it holds one. */
function composedOf(c: Carried): { plate: LayoutElement; collect: LayoutElement; pane: LayoutElement | undefined } | null {
  const lesson = lessonOf(c);
  const plate = lesson === undefined ? undefined : plates(lesson.file.elements)[0]?.plate;
  const collect = lesson?.file.elements.find((el) => el.text_key === KEY_COLLECT);
  if (lesson === undefined || plate === undefined || collect === undefined) return null;
  return { plate, collect, pane: lesson.file.elements.find((el) => isPane(el) && box(el)[Y]! < box(plate)[Y]! && box(el)[X]! < right(plate) && box(plate)[X]! < right(el)) };
}
const asked = (state: State, ui: Given, c: Carried): boolean | null => firstChestCollectLaid(state, ui, { id: SCREEN, moment: c.moment }, c.file.shape, pctOf(c.file.text_scale));

describe('the first chest\'s lesson of Collect on its summary', () => {
  let summary: State;
  beforeAll(async () => { await widths(); summary = summaryOfFirst(); }, G2_READS_FILES_MS);

  it('the chest the rules open on a first ride is the run\'s first, and its summary and the lessons\' file of it are carried for every family and Text size', () => {
    expect(summary.stats.chests).toBe(FIRST);
    const files = filesOf(summary);
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((c) => composedOf(c) === null).map((c) => c.name)).toEqual([]);
    expect(firstChestCollectLesson(summary, given())).toEqual({ moment: CHEST_MOMENTS.summary, keys: [CHEST_COLLECT] });
  }, G2_READS_FILES_MS);

  it('THE PLATE STANDS on the summary of the first chest: one plate with the lesson\'s words, where the lessons\' file lays it from Collect or lower by the cards\' foot alone, inside the window, on nothing of the chest; and the app is told so', () => {
    const faults: string[] = [];
    /** The files whose plate the cards' foot pushed down. */
    const pushed: string[] = [];
    for (const c of filesOf(summary)) {
      const elements = bound(structuredClone(summary), c.file, given());
      const shown = plates(elements);
      if (shown.length !== FIRST) { faults.push(`${c.name}: ${shown.length} plates of the lesson`); continue; }
      const { plate, lines } = shown[0]!;
      if (!lines.some((line) => said(line) === words(CHEST_COLLECT))) faults.push(`${c.name}: the plate says ${JSON.stringify(lines.map(said))}`);
      const composed = composedOf(c)!;
      const collect = elements.find((el) => el.text_key === KEY_COLLECT);
      if (collect === undefined) { faults.push(`${c.name}: no Collect on the page`); continue; }
      const dx = box(plate)[X]! - box(collect)[X]! - (box(composed.plate)[X]! - box(composed.collect)[X]!);
      const dy = box(plate)[Y]! - box(collect)[Y]! - (box(composed.plate)[Y]! - box(composed.collect)[Y]!);
      if (Math.abs(dx) > NEAR || box(plate)[W] !== box(composed.plate)[W] || box(plate)[H] !== box(composed.plate)[H]) faults.push(`${c.name}: the plate ${JSON.stringify(box(plate))} is not the lessons' file's ${JSON.stringify(box(composed.plate))} from Collect`);
      const others = ofChest(elements, plate);
      if (dy < -NEAR) faults.push(`${c.name}: the plate stands ${-dy} higher than the lessons' file lays it`);
      if (dy > NEAR) {
        pushed.push(`${c.name} by ${dy}`);
        if (!others.some((el) => Math.abs(bottom(el) - box(plate)[Y]!) < NEAR && box(el)[X]! < right(plate) && box(plate)[X]! < right(el))) faults.push(`${c.name}: the plate stands ${dy} lower than the lessons' file lays it, on no card's foot`);
      }
      const window = windowOf(elements);
      if (box(plate)[X]! < box(window)[X]! - NEAR || right(plate) > right(window) + NEAR || box(plate)[Y]! < box(window)[Y]! - NEAR || bottom(plate) > bottom(window) + NEAR) faults.push(`${c.name}: the plate ${JSON.stringify(box(plate))} leaves the window`);
      for (const el of others) if (cross(plate, el)) faults.push(`${c.name}: the plate ${JSON.stringify(box(plate))} lies on "${el.name}" ${JSON.stringify(box(el))}`);
      if (asked(structuredClone(summary), given(), c) !== true) faults.push(`${c.name}: the app is not told the plate is laid`);
    }
    console.log(`the lesson of Collect: ${filesOf(summary).length} files; pushed down by the cards' foot: ${JSON.stringify(pushed)}; ${faults.length} faults`);
    expect(faults, faults.slice(0, 16).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('THE PANE: where the lessons\' file holds a pane of cards over the plate, the page\'s pane ends where that file ends it from Collect; with the lesson seen the pane is the summary\'s own', () => {
    const faults: string[] = [];
    let panes = 0;
    for (const c of filesOf(summary)) {
      const composed = composedOf(c)!;
      if (composed.pane === undefined) continue;
      panes++;
      const paneOf = (elements: LayoutElement[]): LayoutElement | undefined => elements.find((el) => isPane(el) && el.pin === undefined);
      const under = bound(structuredClone(summary), c.file, given());
      const plain = bound(structuredClone(summary), c.file, given({ lessonsSeen: [CHEST_COLLECT] }));
      const collect = under.find((el) => el.text_key === KEY_COLLECT)!;
      const pane = paneOf(under);
      const own = paneOf(plain);
      if (pane === undefined || own === undefined) { faults.push(`${c.name}: the page holds no pane`); continue; }
      const want = box(collect)[Y]! + bottom(composed.pane) - box(composed.collect)[Y]!;
      if (Math.abs(bottom(pane) - want) > NEAR) faults.push(`${c.name}: the pane under the lesson ends at ${bottom(pane)}; the lessons' file ends it at ${want}`);
      if (box(pane)[Y] !== box(own)[Y] || bottom(pane) > bottom(own) + NEAR) faults.push(`${c.name}: the pane under the lesson ${JSON.stringify(box(pane))} against the summary's own ${JSON.stringify(box(own))}`);
      const file = c.file.elements.find((el) => isPane(el) && el.pin === undefined);
      if (file === undefined || bottom(own) !== bottom(file)) faults.push(`${c.name}: with the lesson seen the pane ${JSON.stringify(box(own))} is not the file's`);
    }
    expect(panes).toBeGreaterThan(0);
    expect(faults, faults.slice(0, 16).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('NO PLATE: a lesson seen, a later chest, no lesson facts, a part of the show standing, the reveal', () => {
    const faults: string[] = [];
    const none = (why: string, state: State, c: Carried, ui: Given): void => {
      const shown = plates(bound(state, c.file, ui));
      if (shown.length > 0) faults.push(`${why}, ${c.name}: ${shown.length} plates of the lesson`);
      if (firstChestCollectLesson(state, ui) !== null) faults.push(`${why}, ${c.name}: the lesson is said to stand`);
      if (asked(state, ui, c) !== null) faults.push(`${why}, ${c.name}: the app is given an answer`);
    };
    const later = structuredClone(summary);
    later.stats.chests += FIRST;
    const reveal = structuredClone(summary);
    chestOf(reveal)!.stage = 'reveal';
    const bare = given();
    delete bare.lesson;
    for (const c of filesOf(summary)) {
      none('a lesson seen', structuredClone(summary), c, given({ lessonsSeen: [CHEST_COLLECT] }));
      none('a later chest', structuredClone(later), c, given());
      none('no lesson facts', structuredClone(summary), c, bare);
      none('a part of the show standing', structuredClone(summary), c, given({ chestShow: { part: PEAK, locked: 0, gold: null } }));
      none('the reveal', structuredClone(reveal), c, given());
    }
    expect(faults, faults.slice(0, 12).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('WHERE REDRAW IS BOUGHT the plate lies on nothing and inside the window, or is not laid; and the app is told which', () => {
    const faults: string[] = [];
    const bought = structuredClone(summary);
    bought.meta.start.purchases.chestRedraw = true;
    const files = filesOf(bought);
    expect(files.length).toBeGreaterThan(0);
    let laid = 0;
    for (const c of files) {
      const elements = bound(structuredClone(bought), c.file, given());
      const shown = plates(elements);
      if (asked(structuredClone(bought), given(), c) !== (shown.length > 0)) faults.push(`${c.name}: the app is told ${String(asked(structuredClone(bought), given(), c))} of ${shown.length} plates`);
      if (shown.length === 0) continue;
      laid++;
      const plate = shown[0]!.plate;
      const window = windowOf(elements);
      if (box(plate)[X]! < box(window)[X]! - NEAR || right(plate) > right(window) + NEAR || box(plate)[Y]! < box(window)[Y]! - NEAR || bottom(plate) > bottom(window) + NEAR) faults.push(`${c.name}: the plate ${JSON.stringify(box(plate))} leaves the window`);
      for (const el of ofChest(elements, plate)) if (cross(plate, el)) faults.push(`${c.name}: the plate ${JSON.stringify(box(plate))} lies on "${el.name}" ${JSON.stringify(box(el))}`);
    }
    console.log(`the lesson of Collect where Redraw is bought: ${files.length} files of ${summaryMoment(bought, chestOf(bought)!)}, the plate laid on ${laid}; ${faults.length} faults`);
    expect(faults, faults.slice(0, 12).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);
});
