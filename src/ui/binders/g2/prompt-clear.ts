// A PROMPT'S SEAL DOES NOT STAND ON THE HEAD OF THE PANEL DIMMED UNDER IT (the lead's order of Dec 9, 2026, 4:11 AM
// MT: "A FAULT OF THE LOOK (a bright seal over a word reads as a slip even where the word is dimmed) ... where the
// prompts seal laps the head word of the dimmed panel, the whole prompt moves down by the lap, read from the files
// own boxes, no number typed").
// THE FAULT: the carried files lay a prompt in the middle of the window and its crest over its top. The prompt grows
// with the Text size, so over Upgrades on the computer the seal of its crest climbs into the head of the panel under
// the dim: on the diamond of its rule, then on the feet of its word, then on the word's middle.
// THE CURE, at the bind, in the file's own units: where a seal of the prompt laps the word or the rule of a dimmed
// panel's head, the prompt moves down WHOLE (its panel and all the file lays in it over the dim: its words, its
// price, its buttons) by the lap, so that the seal's top stands on the head's foot. Where nothing laps nothing
// moves; what else stands over the dim (the lit wallet) is left where it is.
// PICK (the order names the head's word): the lap is told to the foot of the HEAD, its word and the rule under it:
// the rule's diamond stands under the word's foot in the seal's own column, and told to the word alone the seal
// would still lie on it.
// The names are the carried files' own; the numbers here are the layout tool's own.
import type { Binder } from '../../bind';
import type { LayoutElement } from '../../layouts';

const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** A seal, as the kit names it (public/assets/ui/kit/register.json). */
const SEAL = 'seal';
/** The word of a panel's head and the rule under it, as every carried file of these screens ends their names. */
const HEAD = [' head word', ' head rule'] as const;

type Box = readonly number[];
interface Placed { el: LayoutElement; box: Box }
const right = (box: Box): number => box[X]! + box[W]!;
const footOf = (box: Box): number => box[Y]! + box[H]!;
const laps = (a: Box, b: Box): boolean => a[X]! < right(b) - HAIR && b[X]! < right(a) - HAIR && a[Y]! < footOf(b) - HAIR && b[Y]! < footOf(a) - HAIR;
const inside = (a: Box, b: Box): boolean => a[X]! >= b[X]! - HAIR && a[Y]! >= b[Y]! - HAIR && right(a) <= right(b) + HAIR && footOf(a) <= footOf(b) + HAIR;

/** Every element in sight with its box told from the file's corner: a child's box is told from its parent's. */
function placed(elements: readonly LayoutElement[], x = 0, y = 0, out: Placed[] = []): Placed[] {
  for (const el of elements) {
    if (el.hidden === true) continue;
    const box = el.box === undefined ? undefined : [el.box[X]! + x, el.box[Y]! + y, el.box[W]!, el.box[H]!];
    if (box !== undefined) out.push({ el, box });
    placed(el.children ?? [], box?.[X] ?? x, box?.[Y] ?? y, out);
  }
  return out;
}
const sealsOf = (el: LayoutElement): Placed[] => placed([el]).filter((p) => p.el.part === SEAL);

/**
 * THE PROMPT CLEAR OF THE HEAD: in a file that holds a dim, the prompt is the first thing over it that holds a
 * seal. Where one of its seals laps the word or the rule of a panel's head under the dim, the prompt and every
 * thing over the dim whose box the file lays inside the prompt's move down by the greatest such lap: from the
 * seal's top to the foot of what it laps. A prompt that has been moved laps nothing and is left. Returns what moved.
 */
export function layClear(elements: LayoutElement[]): LayoutElement[] {
  const dim = elements.findIndex((el) => (el as LayoutElement & { dim?: boolean }).dim === true);
  if (dim < 0) return [];
  const over = elements.slice(dim + 1);
  const prompt = over.find((el) => el.hidden !== true && el.box !== undefined && sealsOf(el).length > 0);
  if (prompt === undefined) return [];
  const head = placed(elements.slice(0, dim)).filter((p) => HEAD.some((end) => p.el.name.endsWith(end)));
  const by = Math.max(0, ...sealsOf(prompt).flatMap((seal) => head.filter((part) => laps(seal.box, part.box)).map((part) => footOf(part.box) - seal.box[Y]!)));
  if (by < HAIR) return [];
  const panel = prompt.box!;
  const moved = over.filter((el) => el.box !== undefined && inside(el.box, panel));
  for (const el of moved) el.box = el.box!.map((n, i) => (i === Y ? n + by : n));
  return moved;
}

/** A binder with its prompt set clear of the dimmed head after it has laid the screen (`layClear`). */
export const cleared = (bind: Binder): Binder => (elements, ctx) => {
  bind(elements, ctx);
  layClear(elements);
};
