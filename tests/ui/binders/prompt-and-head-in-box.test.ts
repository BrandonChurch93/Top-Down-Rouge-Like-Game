// A PROMPT AND THE HEAD DIMMED UNDER IT STAND TOGETHER IN THE DESIGN BOX (the map's row O2659, the second screens'
// helper's; lent by him, his line of Dec 10, 2026, 10:06 AM MT).
// THE RULE BEFORE IT (the lead's order of Dec 9, 2026, 4:11 AM MT; row O1750 (a); src/ui/binders/g2/prompt-clear.ts,
// tests/ui/binders/prompt-over-head.test.ts): where a prompt's seal laps the word or the rule of the head of the
// panel dimmed under it, the whole prompt moves down by the lap, and it stays in the design box of its family
// (src/data/ui/rules.json `shapes.design_box`).
// THE FAULT, a layout's (the row, by its owner: "12 keep a part of the lap because prompt and head are together
// higher than the safe box ... They need a lower composed prompt"): in some carried files the lap is longer than
// the room the design box leaves under the prompt, so no move clears the seal of the head: either a part of the
// lap is kept or a button of the prompt goes under the box's foot.
// HELD HERE, on the carried files alone, with no binder (the cure is the composed files'): in every carried file
// of a screen that lays a prompt over a dimmed page (Buy and Refund; Leave, End the run and Restart over the
// Pause; the listening prompt over Remap keys), the lap of the prompt's seal on the dimmed head is no longer than
// the room the design box leaves under the prompt's lowest thing.
// The names are the files' own (a panel's head is named "<panel> head word", "<panel> head rule", or is a word of
// the files' style of a head; a seal is the kit's part; a dim is told by its mark); every box is read from the
// files and the design box from the data. No word and no number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import * as buy from '../../../src/ui/binders/buy_confirm';
import * as pause from '../../../src/ui/binders/pause';
import * as refund from '../../../src/ui/binders/refund_confirm';
import * as remap from '../../../src/ui/binders/remap_keys';
import type { LayoutElement } from '../../../src/ui/layouts';
import { designBox } from '../../../src/ui/window-rule';
import { G2_READS_FILES_MS, carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const NONE = [].length;
const ONE = [buy].length;
/**
 * The screens of a prompt over a dimmed page, each with the fewest dims a file of it lays under a prompt: Buy and
 * Refund (one: the page), the prompts over the Pause (every screen of its binder after the Pause itself) and
 * Remap keys, whose list is itself a panel over a dimmed page and no prompt: its listening prompt lies over a second dim.
 */
const PROMPTS: readonly { screen: string; dims: number }[] = [
  ...[buy, refund].map((m) => ({ screen: m.screens[NONE], dims: ONE })),
  ...pause.screens.slice(ONE).map((screen) => ({ screen, dims: ONE })),
  { screen: remap.screens[NONE], dims: ONE + ONE },
];
const [X, Y, W, H] = [NONE, ONE, ONE + ONE, ONE + ONE + ONE];
/** A seal, as the kit names it (public/assets/ui/kit/register.json). */
const SEAL = 'seal';
/** The word of a panel's head and the rule under it, as the carried files end their names. */
const HEAD = [' head word', ' head rule'] as const;
/** The style the carried files give the word of a head (src/data/ui/styles.json). */
const HEAD_STYLE = 'title';
const isHead = (el: LayoutElement): boolean => HEAD.some((end) => el.name.endsWith(end)) || el.style === HEAD_STYLE;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
const PLACES = ONE;

type Box = number[];
interface Placed { el: LayoutElement; box: Box }
const right = (b: Box): number => b[X]! + b[W]!;
const foot = (b: Box): number => b[Y]! + b[H]!;
const laps = (a: Box, b: Box): boolean => a[X]! < right(b) - HAIR && b[X]! < right(a) - HAIR && a[Y]! < foot(b) - HAIR && b[Y]! < foot(a) - HAIR;
const inside = (a: Box, b: Box): boolean => a[X]! >= b[X]! - HAIR && a[Y]! >= b[Y]! - HAIR && right(a) <= right(b) + HAIR && foot(a) <= foot(b) + HAIR;
/** A dim, by its mark: `true` on a menu, a word in a ride (what it dims). */
const isDim = (el: LayoutElement): boolean => { const dim = (el as LayoutElement & { dim?: unknown }).dim; return dim !== undefined && dim !== false; };
/** Every element in sight with its box told from the file's corner: a child's box is told from its parent's. */
function placed(elements: readonly LayoutElement[], x = NONE, y = NONE, out: Placed[] = []): Placed[] {
  for (const el of elements) {
    if (el.hidden === true) continue;
    const box = el.box === undefined ? undefined : [el.box[X]! + x, el.box[Y]! + y, el.box[W]!, el.box[H]!];
    if (box !== undefined) out.push({ el, box });
    placed(el.children ?? [], box?.[X] ?? x, box?.[Y] ?? y, out);
  }
  return out;
}
const sealsOf = (el: LayoutElement): Placed[] => placed([el]).filter((p) => p.el.part === SEAL);

/** A carried file as the row reads it: the lap of the prompt's seal on the dimmed head, and the room the design box leaves under the prompt. */
interface Read { where: string; window: string; lap: number; room: number }

/** Every carried file of the screens that lays a prompt over a dim; `untold` names a file whose prompt is not found. */
function read(): { files: Read[]; untold: string[] } {
  const files: Read[] = [];
  const untold: string[] = [];
  for (const { screen, dims } of PROMPTS) {
    for (const of of carried(screen)) {
      const elements = of.file.elements;
      // A file with fewer dims than a prompt of its screen lies over lays no prompt (the lists of Remap keys).
      if (elements.filter(isDim).length < dims) continue;
      const where = `${screen}/${of.name}`;
      // The prompt is what stands over the LAST dim: the first thing there that holds a seal.
      const dim = elements.reduce((last, el, i) => (isDim(el) ? i : last), -ONE);
      const prompt = elements.find((el, i) => i > dim && el.hidden !== true && el.box !== undefined && sealsOf(el).length > NONE);
      if (prompt === undefined) { untold.push(where); continue; }
      const head = placed(elements.slice(NONE, dim)).filter((p) => isHead(p.el));
      const lap = Math.max(NONE, ...sealsOf(prompt).flatMap((seal) => head.filter((part) => laps(seal.box, part.box)).map((part) => foot(part.box) - seal.box[Y]!)));
      // The prompt's things: all the file lays over the dim inside the prompt's own panel (its words, its price, its buttons).
      const own = elements.filter((el, i) => i > dim && el.box !== undefined && inside(el.box, prompt.box!));
      const design = designBox(of.file.shape);
      const room = Math.max(NONE, design.y + design.height - Math.max(...placed(own).map((p) => foot(p.box))));
      files.push({ where, window: `${of.family}${of.size}`, lap, room });
    }
  }
  return { files, untold };
}

describe('a prompt and the head dimmed under it stand together in the design box (O2659)', () => {
  it('the files are read: every screen of a prompt holds files with a dim and a prompt over it, and some lay the prompt\'s seal on the dimmed head', () => {
    const { files, untold } = read();
    expect(untold).toEqual([]);
    for (const { screen } of PROMPTS) expect(files.filter((r) => r.where.startsWith(`${screen}/`)).length, screen).toBeGreaterThan(NONE);
    const lapped = files.filter((r) => r.lap > HAIR);
    expect(lapped.length).toBeGreaterThan(NONE);
    expect(lapped.length).toBeLessThan(files.length);
  });

  // The cure (row O2659; the lead's ruling s2ao of Dec 10, 2026, 1:57 PM MT, a working pick): the twelve prompts of Buy, Refund and
  // Leave that stood so are composed anew by the build with the seal clear of the head (pipeline/compose/lower.py), each a file of
  // the build's own named not approved, carried in place of the planning's for its window alone (CARRY.json `inPlace`;
  // tests/ui/carry.test.ts). No file of the planning is changed. The clause stood as an expected fail until those files were carried.
  it('in every carried file the lap of the prompt\'s seal on the dimmed head is no longer than the room the design box leaves under the prompt', () => {
    const { files } = read();
    const lapped = files.filter((r) => r.lap > HAIR);
    const short = lapped.filter((r) => r.lap > r.room + HAIR);
    expect(
      short.map((r) => `${r.where}: the lap ${r.lap.toFixed(PLACES)}, the room ${r.room.toFixed(PLACES)}`),
      `${short.length} of the ${lapped.length} carried prompts that lay a seal on a dimmed head (${files.length} files read) are with that head higher than the design box`,
    ).toEqual([]);
  });
});
