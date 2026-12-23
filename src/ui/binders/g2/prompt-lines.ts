// A PROMPT'S WORDS OF A FIGURE STAND AT THEIR FULL SIZE ON THE LINES THEY NEED (the map's row O2284; floor reader
// 3's red of Dec 10, 2026, tests/ui/binders/gold-words-bound.test.ts; game-plan/GAME-PLAN-text.md l.34: "never
// smaller type"; LEAD-RULINGS.md LR363: rows and text never shrink).
// THE FAULT: the carried files give the words that say the gold a ride keeps the lines of their sample figure.
// With a figure as long as the most a wallet keeps the words ask a line more, their box has it not, and the
// painter draws words taller than their box smaller (src/ui/paint.ts `fit`).
// THE CURE, at the bind, in the file's own units, as the composer lays a prompt of a line more: the words' box
// takes the height of its lines; what the prompt lays at the words' foot or under it (its buttons, a line
// after) goes down by as much; the prompt's panel grows by as much; and the whole prompt goes up by half of it,
// so that it stands about the middle it was composed on.
// THE PROMPT STAYS IN THE DESIGN BOX (the pick of ./prompt-clear.ts; LR302 (1); src/data/ui/rules.json
// `shapes.design_box`): it goes up further where its foot would pass the box's foot, and never over the box's top.
// Large Leave columns reserve their gutter before the figure is laid, even when it is short.
// The names are the carried files' own; the numbers here are the layout tool's own.
import { settingNumber } from '../../../data/index';
import { coins } from '../../bind';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { lineMeasure, needOf, saidBy, widestPiece } from '../../own-words';
import { BANNER_PART } from '../../save-banner';
import { sizeAt } from '../../text-size';
import { designBox } from '../../window-rule';
import { layClear } from './prompt-clear';

const [X, Y, W, H] = [0, 1, 2, 3] as const;
const HALF = 2;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** A seal, as the kit names it (public/assets/ui/kit/register.json). */
const SEAL = 'seal';
/** A dim, by its mark: `true` on a menu, a word in a ride (what it dims). */
const isDim = (el: LayoutElement): boolean => el.dim !== undefined && el.dim !== false;

type Box = readonly number[];
const right = (box: Box): number => box[X]! + box[W]!;
const footOf = (box: Box): number => box[Y]! + box[H]!;
const inside = (a: Box, b: Box): boolean => a[X]! >= b[X]! - HAIR && a[Y]! >= b[Y]! - HAIR && right(a) <= right(b) + HAIR && footOf(a) <= footOf(b) + HAIR;
const holdsSeal = (el: LayoutElement): boolean => el.part === SEAL || (el.children ?? []).some(holdsSeal);
/** The top and the foot of all a thing shows, told from the file's corner: its box and what of its own stands out of it (a prompt's crest over its top). */
function reach(el: LayoutElement, y = 0): [number, number] {
  if (el.box === undefined || el.hidden === true) return [Infinity, -Infinity];
  const top = y + el.box[Y]!;
  return (el.children ?? []).reduce<[number, number]>((ends, kid) => { const [a, b] = reach(kid, top); return [Math.min(ends[0], a), Math.max(ends[1], b)]; }, [top, top + el.box[H]!]);
}
const move = (el: LayoutElement, by: number): void => { el.box = el.box!.map((n, i) => (i === Y ? n + by : n)); };

const riseOf = (growth: number, top: number, foot: number, design: ReturnType<typeof designBox>): number =>
  Math.min(Math.max(Math.round(growth) / HALF, foot - design.y - design.height), Math.max(0, top - design.y));

type PromptFile = Pick<LayoutFile, 'shape' | 'text_scale'>;
const halfUp = (n: number): number => Math.ceil(n * HALF) / HALF;
const centre = (box: Box): number => box[X]! + box[W]! / HALF;
function widenFrame(prompt: LayoutElement, by: number): void {
  prompt.box![X]! -= by;
  prompt.box![W]! += by * HALF;
  for (const child of prompt.children ?? []) if (child.box) child.box[X]! += by;
}

// The least extension per side on the composer's half-unit grid that pays for the whole line.
function extension(word: LayoutElement, file: PromptFile, room: number, sides: number): number | null {
  const b = word.box!;
  const piece = widestPiece(word, file);
  if (room <= HAIR || piece === null) return null;
  const fits = (extra: number): boolean => {
    const width = b[W]! + extra * sides;
    const need = needOf({ ...word, box: [b[X]!, b[Y]!, width, b[H]!] }, file);
    return piece <= width && need !== null && need.height <= b[H]! + HAIR;
  };
  let lo = 0;
  let hi = Math.floor(room * HALF);
  if (!fits(hi / HALF)) return null;
  if (fits(0)) return 0;
  while (hi - lo > 1) {
    const mid = Math.floor((hi + lo) / HALF);
    if (fits(mid / HALF)) hi = mid;
    else lo = mid;
  }
  return hi / HALF;
}

// Use the same centres before and after a warning. Reserve the widest blocked End, not the current
// figure, and let Save break at the sentence. Only the actual blocked figure spends the extra width.
function spaceLeave(prompt: LayoutElement, things: LayoutElement[], end: LayoutElement, file: PromptFile): boolean {
  if (file.shape !== 'sideways_phone' || file.text_scale <= 1) return false;
  const save = things.find((el) => el.text_key === 'run.pause.leave_save_desc');
  const left = things.find((el) => el.text_key === 'run.pause.leave_save_btn')?.box;
  const rightButton = things.find((el) => el.text_key === 'run.pause.leave_end_btn')?.box;
  const a = save?.box, b = end.box!;
  if (!save || !a || !left || !rightButton || a[Y] !== b[Y] || right(a) > b[X]!) return false;
  const measure = lineMeasure(save.style);
  if (!measure) return false;
  const size = sizeAt(save, file);
  const width = halfUp(Math.max(...saidBy(save).split(/(?<=\.) +/).map((line) => measure(line, size))));
  const design = designBox(file.shape);
  const panel = prompt.box!;
  const room = Math.min(panel[X]! - design.x, design.x + design.width - right(panel));
  const amount = coins(settingNumber('wallet_gold_max'));
  const extra = extension({ ...end, vars: { ...end.vars, amount } }, file, room, 1);
  if (extra === null) return false;
  const required = (width + b[W]! + extra) / HALF + 2 * measure(' ', size);
  const shift = halfUp(Math.max(0, required - (centre(rightButton) - centre(left))) / HALF);
  const by = shift + halfUp(Math.max(0, width - left[W]!) / HALF);
  if (by + extra > room) return false;
  left[X]! -= shift;
  rightButton[X]! += shift;
  a[W] = width;
  a[X] = centre(left) - width / HALF;
  b[X]! += shift;
  widenFrame(prompt, by);
  return true;
}

// A Pause prompt has one retained amount. Its frame and crest are its vertical limits.
// Probe the normal growth on a detached frame. With no design cap layClear moves that
// frame by the full lap of the actual dimmed head (word AND rule). If its foot then
// fits and the crest clears the save warning (LR365), keep the normal layout.
function widenIfBlocked(elements: LayoutElement[], dim: number, prompt: LayoutElement, things: LayoutElement[], word: LayoutElement, file: PromptFile, growth: number, spaced: boolean): boolean {
  const panel = prompt.box!;
  const design = designBox(file.shape);
  const [top, foot] = reach(prompt);
  const rise = riseOf(growth, top, foot + growth, design);
  const trial = { ...prompt, box: [panel[X]!, panel[Y]! - rise, panel[W]!, panel[H]! + growth] };
  layClear([...elements.slice(0, dim + 1), trial]);
  const banner = elements.find((el) => el.part === BANNER_PART && el.hidden !== true)?.box;
  if (footOf(trial.box) <= design.y + design.height + HAIR && (!banner || reach(trial)[0] >= footOf(banner) - HAIR)) return false;

  // Leave may have two side-by-side columns or two stacked descriptions.
  const save = things.find((el) => el.text_key === 'run.pause.leave_save_desc' && el.hidden !== true);
  const a = save?.box;
  const b = word.box!;
  const columns = a !== undefined && a[Y] === b[Y];
  if (a && ((!spaced && a[W] !== b[W]) || (columns ? right(a) > b[X]! : a[X] !== b[X]))) return false;
  const sides = columns ? 1 : HALF;
  const room = Math.min(panel[X]! - design.x, design.x + design.width - right(panel));
  const by = extension(word, file, room, sides);
  if (by === null) return false;
  if (spaced) {
    b[X]! -= by / HALF;
    b[W]! += by;
  } else if (columns && save) {
    // The buttons stay put. Widen End equally about its button; reclaim as much
    // of the original gutter as Save can spare without taking another line.
    const left = things.find((el) => el.text_key === 'run.pause.leave_save_btn')?.box;
    const rightButton = things.find((el) => el.text_key === 'run.pause.leave_end_btn')?.box;
    const unbroken = widestPiece(save, file);
    if (!left || !rightButton || unbroken === null) return false;
    const endWidth = b[W]! + by;
    const endX = centre(rightButton) - endWidth / HALF;
    // Search half-units of contraction, capped by End's extension.
    let keep = 0;
    let limit = by * HALF + 1;
    while (limit - keep > 1) {
      const mid = Math.floor((keep + limit) / HALF);
      const width = a[W]! - mid / HALF;
      const need = needOf({ ...save, box: [a[X]!, a[Y]!, width, a[H]!] }, file);
      if (width >= unbroken && need !== null && need.height <= a[H]! + HAIR) keep = mid;
      else limit = mid;
    }
    const saveWidth = a[W]! - keep / HALF;
    const saveX = centre(left) - saveWidth / HALF;
    if (saveX + saveWidth >= endX || saveX < panel[X]! - by || endX + endWidth > right(panel) + by) return false;
    a[X] = saveX;
    a[W] = saveWidth;
    b[X] = endX;
    b[W] = endWidth;
  } else {
    if (a) { a[X]! -= by; a[W]! += by * HALF; }
    b[X]! -= by;
    b[W]! += by * HALF;
  }
  widenFrame(prompt, by);
  return true;
}

/**
 * THE LINES OF A PROMPT'S WORDS: in a file that holds a dim, the prompt is the first thing over its LAST dim that
 * holds a seal, and its things are all the file lays over that dim inside the prompt's box. Every word of them
 * that says one of `keys` and asks more height than its box takes that height; what stands at its foot or under
 * it, of the prompt's things and of the panel's own, goes down by as much and the panel grows by as much; then
 * the prompt goes up by half of what it grew, further where its foot would pass the foot of the design box of
 * the file's family, and never over the box's top. Returns the words that grew.
 */
export function layPromptLines(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, keys: readonly string[]): LayoutElement[] {
  const dim = elements.reduce((last, el, i) => (isDim(el) ? i : last), -1);
  if (dim < 0) return [];
  const over = elements.slice(dim + 1);
  const prompt = over.find((el) => el.hidden !== true && el.box !== undefined && holdsSeal(el));
  if (prompt === undefined) return [];
  const things = over.filter((el) => el.box !== undefined && inside(el.box, prompt.box!));
  // From the prompt's foot up, so that a word's line stands where the file wrote it when its turn comes.
  const words = things.filter((el) => el !== prompt && el.hidden !== true && keys.includes(el.text_key ?? '')).sort((a, b) => b.box![Y]! - a.box![Y]!);
  const grown: LayoutElement[] = [];
  let all = 0;
  for (const word of words) {
    const spaced = word.text_key === 'run.pause.leave_end_desc' && spaceLeave(prompt, things, word, file);
    const need = needOf(word, file);
    if (need === null || need.height <= word.box![H]! + HAIR) continue;
    const [by, foot] = [need.height - word.box![H]!, footOf(word.box!)];
    if ((word.text_key === 'run.pause.leave_end_desc' || word.text_key === 'run.pause.restart_desc')
        && widenIfBlocked(elements, dim, prompt, things, word, file, by, spaced)) continue;
    for (const el of things) if (el !== prompt && el !== word && el.box![Y]! >= foot - HAIR) move(el, by);
    for (const kid of prompt.children ?? []) if (kid.box !== undefined && prompt.box![Y]! + kid.box[Y]! >= foot - HAIR) move(kid, by);
    word.box = word.box!.map((n, i) => (i === H ? n + by : n));
    prompt.box = prompt.box!.map((n, i) => (i === H ? n + by : n));
    if (need.lines > (word.lines ?? 1)) word.lines = need.lines;
    grown.push(word);
    all += by;
  }
  if (grown.length === 0) return grown;
  // Up by half of what it grew, to the half unit the composed boxes stand on; further where its foot would pass the design box's foot; never over its top.
  const design = designBox(file.shape);
  const [top, foot] = things.map((el) => reach(el)).reduce((ends, [a, b]) => [Math.min(ends[0], a), Math.max(ends[1], b)], [Infinity, -Infinity]);
  const up = riseOf(all, top, foot, design);
  if (up > HAIR) for (const el of things) move(el, -up);
  return grown;
}
