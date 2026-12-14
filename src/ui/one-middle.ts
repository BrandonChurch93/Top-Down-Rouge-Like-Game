// ONE PANEL, ONE MIDDLE (G3, Dec 12, 2026; the kit's row (p), tests/world/kit/ui_kit.lay.test.ts; the lead's
// ruling of Dec 6, 2026, 2:47 AM MT: "the title stands on the window's middle with or without the pill; the pill
// stands beside it (or under it) and moves nothing").
// The files of the Level up hand lay the words of the hand (on the computer and the iPad on their plate, with its
// crest) and the counter of the hands still owed SIDE BY SIDE, the two together in the middle of the window. So
// with the counter shown the title stood left of the middle by half of what the counter and its gap take
// (MEASURED by the kit on its stills: 79.5 px on the computer, 107 on the iPad; without the counter 1 and 2).
// THE RULE: where the counter is shown beside the plate, the plate with all that lies on it is laid with its
// middle on the window's middle, and the counter goes with it, as far from the plate as the file lays it. Every
// length is the file's own box; the window's middle is the middle of the family's design box
// (./window-rule.ts). The files stay byte for byte the carry's.
// AT THE COMPOSER, SO FIXED AND BY THE ROAD ALIKE (the lead's order of Dec 9, 2026, 11:14 AM MT; ./name-middle.ts
// and ./head-room.ts are its kin): a screen opened from outside at a fixed moment is laid as its file carries it
// and no binder is called (./bound.ts), and the kit's stills are drawn so. The hand's own binder is the app
// builder's and is not touched: WITH THE COUNTER HIDDEN (a hand alone) it lays the banner in the middle of what
// the two held together itself (./binders/level_up.ts `bannerToMiddle`), and this pass leaves a file whose
// counter is hidden as it finds it. What is carried with the plate is told as that binder tells it: every piece
// of the plate's list that laps the plate and does not hold the counter.
// THE FILE'S TOP LIST ALONE IS READ (the app builder's term (c) of Dec 12, 2026, 7:40 PM MT). No file of the hand
// holds the plate in an inner list (COUNTED, 288 files: the computer's and the iPad's lay the plate, its word,
// its crest and the counter in the top list; the phone held sideways lays the counter in the top list under the
// words and no plate; the upright phone lays the words and the counter in its panel, on no plate). A file that
// one day holds the plate in an inner list comes back as it is, and tests/ui/title-on-middle.test.ts turns red
// on it by a clause of its own.
// NOT BUILT HERE: where the words stand on no plate (the two phones) nothing moves; their heading is the kit's
// row (q), a row of its own.
// PICK J97 (LR515; the lead's rule 24 (1)): only a file whose counter is shown moves, and the counter keeps the
// gap its file lays; MEASURED on the carried files: after the move no moved piece laps a piece it did not lap
// before, and each stands inside the design box.
// To undo: take the screen out of `TITLES`.
// Pure: no canvas, no state.
import type { LayoutElement } from './layouts';
import { designBox } from './window-rule';
import type { Family } from './window-rule';

/** The screens whose title is laid so, by the ids their files carry, each with the keys its words and its counter say (game-plan/GAME-PLAN-text.md). */
const TITLES: Readonly<Record<string, { words: string; counter: string }>> = { level_up: { words: 'run.card.title', counter: 'run.card.queue' } };
export const MIDDLE_SCREENS: ReadonlySet<string> = new Set(Object.keys(TITLES));

const X = 0, Y = 1, WIDTH = 2, HEIGHT = 3;
const HALVES = 2;
const rightOf = (box: number[]): number => box[X]! + box[WIDTH]!;
const footOf = (box: number[]): number => box[Y]! + box[HEIGHT]!;
const holdsBox = (a: number[], b: number[]): boolean => a[X]! <= b[X]! && a[Y]! <= b[Y]! && rightOf(a) >= rightOf(b) && footOf(a) >= footOf(b);
const lapsBox = (a: number[], b: number[]): boolean => a[X]! < rightOf(b) && b[X]! < rightOf(a) && a[Y]! < footOf(b) && b[Y]! < footOf(a);

/**
 * The pieces of a list that go with the title, and by how much: the plate under the words with all that laps it,
 * and the counter beside it. Null where the list holds no such title, where the counter is hidden or stands
 * under the words, where the words stand on no plate, and where the plate stands on the middle already.
 * `middle` is the window's middle in the list's own units.
 */
function titleMove(list: readonly LayoutElement[], keys: { words: string; counter: string }, middle: number): { moved: ReadonlySet<LayoutElement>; by: number } | null {
  const counter = list.find((el) => el.text_key === keys.counter);
  const words = list.find((el) => el.text_key === keys.words);
  if (counter?.box === undefined || words?.box === undefined || counter.hidden === true) return null;
  // Beside the words, not under them.
  if (!(words.box[Y]! < footOf(counter.box) && counter.box[Y]! < footOf(words.box))) return null;
  const boxed = list.filter((el) => el.box !== undefined && el !== counter && !holdsBox(el.box, counter.box!));
  const plate = boxed.filter((el) => el !== words && el.part !== undefined && holdsBox(el.box!, words.box!)).sort((a, b) => a.box![WIDTH]! * a.box![HEIGHT]! - b.box![WIDTH]! * b.box![HEIGHT]!)[0];
  if (plate === undefined) return null;
  const by = middle - (plate.box![X]! + plate.box![WIDTH]! / HALVES);
  if (by === 0) return null;
  return { moved: new Set([...boxed.filter((el) => lapsBox(el.box!, plate.box!)), counter]), by };
}

/**
 * THE COMPOSER'S PASS, among the first of a file's passes. A file of one of `MIDDLE_SCREENS` whose title's plate
 * stands off the window's middle with its counter beside it is told again with the plate, all that lies on it
 * and the counter moved across by one length; the file given is not changed, and every piece that does not move
 * is the file's own. Any other file comes back as it is, the same object.
 */
export function titleOnMiddle<F extends { screen_id: string; shape: Family; elements: LayoutElement[] }>(file: F): F {
  const keys = TITLES[file.screen_id];
  if (keys === undefined) return file;
  const design = designBox(file.shape);
  const move = titleMove(file.elements, keys, design.x + design.width / HALVES);
  if (move === null) return file;
  return { ...file, elements: file.elements.map((el) => (move.moved.has(el) ? { ...el, box: el.box!.map((v, i) => (i === X ? v + move.by : v)) } : el)) };
}
