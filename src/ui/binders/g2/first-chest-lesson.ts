// The first chest's lesson on the show (kit/addenda/030-the-chests-show.md, rule 13: "`run.teach.first_chest`
// stands through the moving moments of the first chest, where Skip is (LR313), and its composed moment
// `teach_first_chest_reveal` is carried with the show"; game-plan/GAME-PLAN-text.md l.118). The plate is the
// planning's own, carried for each family and Text size with the box of Skip it stands over
// (first-chest-lesson.json, written by src/ui/carry-first-chest-lesson.mjs). When the lesson is due is said here
// for the binder and for the app, which marks it seen when it stands no longer (src/ui/binders/teach_captions.ts,
// lessonsOver): the moment it is asked is the app's.
import type { State } from '../../../sim/contract/types';
import type { RunUi } from '../../flow';
import type { LayoutElement, LayoutFile } from '../../layouts';
import type { ShowAt, ShowPart } from '../chest';
import { CHEST_MOMENTS, FIRST, FIRST_CHEST } from '../teach_captions';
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
