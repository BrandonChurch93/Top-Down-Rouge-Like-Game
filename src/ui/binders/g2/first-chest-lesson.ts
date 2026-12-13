// The first chest's lesson on the show (kit/addenda/030-the-chests-show.md, rule 13: "`run.teach.first_chest`
// stands through the moving moments of the first chest, where Skip is (LR313), and its composed moment
// `teach_first_chest_reveal` is carried with the show"; game-plan/GAME-PLAN-text.md l.118). The plate is the
// planning's own, carried for each family and Text size with the box of Skip it stands over
// (first-chest-lesson.json, written by src/ui/carry-first-chest-lesson.mjs). When the lesson is due is said here
// for the binder and for the app, which marks it seen when it stands no longer (src/ui/binders/teach_captions.ts,
// lessonsOver): the moment it is asked is the app's.
import type { State } from '../../../sim/contract/types';
import { pctOf } from '../../chest-extras';
import type { RunUi } from '../../flow';
import { heldLayout, layoutPath } from '../../layouts';
import type { LayoutElement, LayoutFile } from '../../layouts';
import type { ShowAt, ShowPart } from '../chest';
import { CHEST_COLLECT, CHEST_MOMENTS, FIRST, FIRST_CHEST, platesOf, screens as LESSON_SCREENS } from '../teach_captions';
import type { GivenFacts, LessonNow } from '../teach_captions';
import record from './first-chest-lesson.json';

/** A carried plate: the family and Text size of the file it was composed in, Skip's box there, and the plate. */
interface Carried { shape: string; text_scale: number; skip: number[]; plate: LayoutElement }
const PLATES = record.plates as unknown as readonly Carried[];
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** The frame of Reduce Motion (src/ui/binders/chest.ts, ShowPart; addendum 030, rule 10: "No moment moves"). */
const CALM: ShowPart = 'calm';
/** What the app gives of the show and of the lessons on the run's own words (src/ui/flow.ts, RunUi; src/ui/run-moments.ts, RunFacts). */
type Given = RunUi & GivenFacts & { chestShow?: (ShowAt & { part?: ShowPart }) | null };

/**
 * The first chest's lesson while it stands, or null. It stands while a moving part of the show of the run's
 * first chest stands (the app's word, `chestShow`), on a ride whose app gives the lessons' facts, until the
 * account has seen it.
 * PICK L1 (addendum 030, rule 13, "through the moving moments ... where Skip is"; rule 10, "No moment moves.
 * The chest stands as the calm open-chest frame"): on the calm frame of Reduce Motion no plate stands. The
 * frame fades in a fifth of a second into the next decision and is no moving moment; the lesson is of a show
 * that player is not shown.
 * PICK L2 (src/ui/flow.ts, lessonStands: "with none given no lesson stands"): with no lesson facts of the app,
 * or no word of the show, no plate stands: a ride played back, a file bound by hand.
 */
export function firstChestLesson(state: State, ui: RunUi): LessonNow | null {
  const given = ui as Given;
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'chest' || state.stats.chests > FIRST) return null;
  const show = given.chestShow ?? null;
  if (given.lesson === undefined || show === null || show.part === CALM) return null;
  if ((given.lessonsSeen ?? []).includes(FIRST_CHEST)) return null;
  return { moment: CHEST_MOMENTS.reveal, keys: [FIRST_CHEST] };
}

/** The plate carried for a file's family and Text size, or undefined. */
const carriedFor = (file: Pick<LayoutFile, 'shape' | 'text_scale'>): Carried | undefined => PLATES.find((p) => p.shape === file.shape && p.text_scale === file.text_scale);
/** Whether the lesson's plate is carried for a file's family and Text size (the app's `holds`, LR497: a lesson with no plate is not marked as shown). */
export const holdsFirstChestLesson = (file: Pick<LayoutFile, 'shape' | 'text_scale'>): boolean => carriedFor(file) !== undefined;

/**
 * Where the lesson's plate stands on a file of the show: as far from Skip as the planning composed it. Null
 * where none is carried for the file or it holds no Skip with a box. The chest's foot line reads it too
 * (src/ui/binders/chest.ts, `footOn`): the chest ends clear of the plate's place, the lesson standing or not.
 */
export function firstChestLessonBox(file: Pick<LayoutFile, 'shape' | 'text_scale'>, skip: LayoutElement | undefined): number[] | null {
  const carried = carriedFor(file);
  if (carried === undefined || skip === undefined || skip.box === undefined) return null;
  const at = carried.plate.box!;
  return [skip.box[X]! + at[X]! - carried.skip[X]!, skip.box[Y]! + at[Y]! - carried.skip[Y]!, at[W]!, at[H]!];
}

/**
 * Lay the lesson's plate over Skip on a file of the show: as far from Skip as the planning composed it, on
 * the page's top, pinned as Skip is. Returns the plate, or null where none is carried for the file or Skip
 * does not stand on its page.
 */
export function layFirstChestLesson(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, skip: LayoutElement | undefined): LayoutElement | null {
  const carried = carriedFor(file);
  const box = firstChestLessonBox(file, skip);
  if (carried === undefined || box === null || skip === undefined || !elements.includes(skip)) return null;
  const plate = structuredClone(carried.plate);
  plate.box = box;
  if (skip.pin !== undefined) plate.pin = skip.pin;
  elements.push(plate);
  return plate;
}

// THE SUMMARY'S LESSON (row O1054 of the keeper's list, the chest's half; game-plan/GAME-PLAN-text.md l.119:
// `run.teach.first_chest_collect`, "First chest opened, on the summary before Collect (LR313)";
// game-plan/SCREENS-run.md l.900, l.907; addendum 030, rule 13: "`run.teach.first_chest_collect` stays on the
// summary as built"). The cards and chests' builder's lines, under the second screens helper's yes of Dec 10,
// 2026, 6:49 PM MT and the app builder's order of 6:51 PM MT: "the plate of the carried moment
// teach_first_chest_summary as its twelve files lay it, drawn while the summary stands and until Collect".
// The plate is the planning's own, read from the carried file of the lessons' screen of the page's family and
// Text size, and laid as far from Collect as that file lays it; no word and no box is typed here.

/** The rules' stage of a chest whose rewards stand to be collected (src/sim/contract/types.ts, ChestOverlay). */
const SUMMARY = 'summary';
/** The lessons' screen (src/ui/binders/teach_captions.ts `screens`). */
const [LESSONS] = LESSON_SCREENS;
/**
 * PICK C1 (as src/ui/binders/first-hand-lesson.ts, H2, reads the hand's lessons): the summary's lesson files
 * are on hand under Node and in the dev page; in the built page they are read where the page holds them
 * (src/ui/layouts.ts `heldLayout`; src/app/forms.ts holds every moment of the ride's screens, the lessons'
 * among them, of the family at the Text size). A file that is not held lays no plate. THE UNDO: carry the
 * plate in a record of its own beside first-chest-lesson.json, as the reveal's is carried.
 */
const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;
const summaryFiles: Record<string, LayoutFile> = WHOLE ? import.meta.glob<LayoutFile>('../../layouts/teach_captions/teach_first_chest_summary_*.json', { import: 'default', eager: true }) : {};
/** A path of `layoutPath` begins at src/ui (`./layouts/...`); the same file's name from this folder is two steps further up. */
const fromHere = (path: string): string => `../..${path.slice('.'.length)}`;
/** The lessons' file of the summary for a file's family and Text size, or null where none is on hand. */
function summaryLessonFile(file: Pick<LayoutFile, 'shape' | 'text_scale'>): LayoutFile | null {
  const path = layoutPath(LESSONS, CHEST_MOMENTS.summary, file.shape, pctOf(file.text_scale));
  return summaryFiles[fromHere(path)] ?? heldLayout(path);
}

/**
 * The first chest's lesson of Collect while it stands, or null. It stands on the summary of the run's first
 * chest, no part of the show standing over it, on a ride whose app gives the lessons' facts, until the account
 * has seen it (the app marks it at Collect: src/app/core.ts, chestLessonStep).
 * PICK C2 (as L2 above): with no lesson facts of the app no plate stands: a ride played back, a file bound by
 * hand.
 */
export function firstChestCollectLesson(state: State, ui: RunUi): LessonNow | null {
  const given = ui as Given;
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'chest' || overlay.stage !== SUMMARY || state.stats.chests > FIRST) return null;
  if (given.lesson === undefined || (given.chestShow ?? null) !== null) return null;
  if ((given.lessonsSeen ?? []).includes(CHEST_COLLECT)) return null;
  return { moment: CHEST_MOMENTS.summary, keys: [CHEST_COLLECT] };
}

/** A window that cuts what it holds (src/ui/layouts.ts, `clip`): the cards' pane of the upright phone at the larger Text sizes. */
const isPane = (el: LayoutElement): boolean => el.clip !== undefined && el.clip !== false;
const bottomOf = (box: number[]): number => box[Y]! + box[H]!;
const besideX = (a: number[], b: number[]): boolean => a[X]! < b[X]! + b[W]! && b[X]! < a[X]! + a[W]!;
/** The pane of a page that stands over a plate's place: it begins above the plate, across its span. */
const paneOver = (elements: LayoutElement[], plate: number[]): LayoutElement | undefined => elements.find((el) => isPane(el) && el.pin === undefined && el.hidden !== true && el.box !== undefined && besideX(el.box, plate) && el.box[Y]! < plate[Y]!);

/** What the lessons' file of a family and Text size lays: the plate of Collect's lesson, Collect's own box, and the foot of the cards' pane over the plate where the file holds one. */
interface ComposedCollect { plate: LayoutElement; collect: number[]; paneFoot: number | null }
function composedCollect(file: Pick<LayoutFile, 'shape' | 'text_scale'>, collect: LayoutElement | undefined): ComposedCollect | null {
  const lesson = summaryLessonFile(file);
  if (lesson === null || collect === undefined || collect.text_key === undefined) return null;
  const plate = platesOf(lesson.elements).find((p) => p.lines.some((line) => line.text_key === CHEST_COLLECT))?.plate;
  const there = lesson.elements.find((el) => el.text_key === collect.text_key);
  if (plate === undefined || plate.box === undefined || !lesson.elements.includes(plate) || there === undefined || there.box === undefined) return null;
  const pane = paneOver(lesson.elements, plate.box);
  return { plate, collect: there.box, paneFoot: pane === undefined ? null : bottomOf(pane.box!) };
}

/** Where the plate of Collect's lesson stands on a summary: as far from Collect as the lessons' file lays it. Null where no file of the lesson is on hand or Collect stands on the page with no box. */
function collectLessonBox(composed: ComposedCollect | null, collect: LayoutElement | undefined): number[] | null {
  if (composed === null || collect === undefined || collect.box === undefined) return null;
  const at = composed.plate.box!;
  return [collect.box[X]! + at[X]! - composed.collect[X]!, collect.box[Y]! + at[Y]! - composed.collect[Y]!, at[W]!, at[H]!];
}

/**
 * The room of Collect's lesson in a pane of cards, made before the summary's rows are laid: a pane of the page
 * that stands over the plate's place and ends lower than the lessons' file ends its own (the upright phone at
 * the larger Text sizes: the planning composed the summary under its lesson with a shorter pane) ends where
 * that file ends it, measured from Collect. The pane cuts and moves what it holds, so no card is lost, and the
 * binder rests its rows in the pane as it then stands. Returns the pane it shortened, or null.
 */
export function roomForFirstChestCollectLesson(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, collect: LayoutElement | undefined): LayoutElement | null {
  const composed = composedCollect(file, collect);
  const plate = collectLessonBox(composed, collect);
  if (composed === null || plate === null || composed.paneFoot === null || collect === undefined || !elements.includes(collect)) return null;
  const pane = paneOver(elements, plate);
  const foot = collect.box![Y]! + composed.paneFoot - composed.collect[Y]!;
  if (pane === undefined || !(foot < bottomOf(pane.box!)) || !(foot > pane.box![Y]!)) return null;
  pane.box = [pane.box![X]!, pane.box![Y]!, pane.box![W]!, foot - pane.box![Y]!];
  return pane;
}

/**
 * Lay the plate of Collect's lesson on a summary: as far from Collect as the lessons' file lays it, on the
 * page's top, pinned as Collect is. Returns the plate, or null where no file of the lesson is on hand for the
 * page's family and Text size or Collect does not stand on its page with a box.
 */
export function layFirstChestCollectLesson(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, collect: LayoutElement | undefined): LayoutElement | null {
  const composed = composedCollect(file, collect);
  const box = collectLessonBox(composed, collect);
  if (composed === null || box === null || collect === undefined || !elements.includes(collect)) return null;
  const plate = structuredClone(composed.plate);
  plate.box = box;
  if (collect.pin !== undefined) plate.pin = collect.pin;
  elements.push(plate);
  return plate;
}
