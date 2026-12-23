// A PROMPT'S SEAL DOES NOT STAND ON THE HEAD OF THE PANEL DIMMED UNDER IT (the lead's order of Dec 9, 2026, 4:11 AM
// MT, on my stills of the first buy on the computer: "A FAULT OF THE LOOK (a bright seal over a word reads as a slip
// even where the word is dimmed) ... where the prompts seal laps the head word of the dimmed panel, the whole prompt
// moves down by the lap, read from the files own boxes, no number typed").
// THE FAULT: the carried files of Buy confirm and Refund confirm lay the prompt in the middle of the window and its
// crest over its top. The prompt grows with the Text size, so over Upgrades on the computer its seal climbs into the
// head of the panel under the dim: on its rule's diamond, then on the feet of the word, then on its middle.
// THE RULE HELD HERE, on every carried file of the two screens, bound as the page binds it for a new save:
//  (1) no seal of the prompt laps the word or the rule of a dimmed panel's head;
//  (2) the prompt moves WHOLE and by the lap alone: the panel and all that the file lays in it over the dim (its
//      words, its price, its buttons) stand lower than the file lays them by one and the same length, the file's
//      own lap; where nothing laps that length is nought and every one of them stands on the file's own row; what
//      else stands over the dim (the lit wallet) stands on the file's own row everywhere;
//  (3) the prompt whole, its buttons with it, stands inside the window in every window at every Text size.
// PICK (the order names the head's word): the lap is told to the foot of the HEAD, its word and the rule under it.
// The rule's diamond stands under the word's foot in the seal's own column; told to the word alone the seal would
// still lie on the diamond.
// The names are the files' own (a panel's head is named "<panel> head word", "<panel> head rule"; a seal is the
// kit's part); every box is read from the files. No word and no number of the game is typed here.
//
// EVERY PROMPT (row O1750 (a); floor reader 7's red of Dec 10, 2026, on the composed page, and the screens app
// builder's line of 3:51 AM MT: "the lead's order of Dec 9 (prompt-over-head) governs every prompt"). The rule is
// held here on every screen of mine that lays a prompt over a dimmed page: Buy and Refund over Upgrades, the
// Store and the Loadout; Leave, End the run and Restart over the Pause; the listening prompt over Remap keys.
// Three things the first telling missed, each read in the carried files:
//  - off the computer the head of Upgrades is a word of the files' style of a head with no panel's name
//    (`screen title`): a head's word is told by that style as well as by its name;
//  - a prompt over the Pause, and the listening prompt, lie over TWO dims (the page under the Pause, then the
//    Pause): the prompt is what stands over the LAST dim, and the head is of what stands under it;
//  - a dim is told by its mark whatever it names (the files write `true` on a menu and a word in a ride).
// AND THE PROMPT STAYS IN THE DESIGN BOX of its family (src/data/ui/rules.json `shapes.design_box`, in which every
// carried prompt stands): it moves by the lap or by the room the design box leaves under it, the lesser. So:
//  (1') a lap is left only where no room is left: the prompt's lowest thing then stands on the design box's foot,
//       and what is left is the file's lap less the room the file had;
//  (2') the length every thing of the prompt moves is that lesser one;
//  (3') no thing of the prompt stands under the design box's foot.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Binder } from '../../../src/ui/bind';
import * as buy from '../../../src/ui/binders/buy_confirm';
import * as pause from '../../../src/ui/binders/pause';
import * as refund from '../../../src/ui/binders/refund_confirm';
import * as remap from '../../../src/ui/binders/remap_keys';
import type { LayoutElement } from '../../../src/ui/layouts';
import { lineMeasure, saidBy, widths } from '../../../src/ui/own-words';
import { sizeAt } from '../../../src/ui/text-size';
import { designBox } from '../../../src/ui/window-rule';
import type { Carried } from './g2-kit';
import { G2_READS_FILES_MS, boundOf, carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const NONE = [].length;
const ONE = [buy].length;
/**
 * The screens of a prompt over a dimmed page, each with its binder and the fewest dims a file of it lays under a
 * prompt: Buy and Refund (one: the page), the prompts over the Pause (every screen of its binder after the Pause
 * itself, which is the first) and Remap keys, whose list is itself a panel over a dimmed page and no prompt: its
 * listening prompt lies over a second dim.
 */
const PROMPTS: readonly { screen: string; bind: Binder; dims: number }[] = [
  ...[buy, refund].map((m) => ({ screen: m.screens[NONE], bind: m.bind, dims: ONE })),
  ...pause.screens.slice(ONE).map((screen) => ({ screen, bind: pause.bind, dims: ONE })),
  { screen: remap.screens[NONE], bind: remap.bind, dims: ONE + ONE },
];
const [X, Y, W, H] = [NONE, ONE, ONE + ONE, ONE + ONE + ONE];
/** A seal, as the kit names it (public/assets/ui/kit/register.json). */
const SEAL = 'seal';
/** The word of a panel's head and the rule under it, as the carried files end their names. */
const HEAD = [' head word', ' head rule'] as const;
/** The style the carried files give the word of a head (src/data/ui/styles.json). */
const HEAD_STYLE = 'title';
const isHead = (el: LayoutElement, ends: readonly string[]): boolean => ends.some((end) => el.name.endsWith(end)) || (ends.includes(HEAD[NONE]) && el.style === HEAD_STYLE);
/** The buttons of a prompt, by the roles the files give them. */
const BUTTONS = ['primary', 'secondary'];
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
const PLACES = ONE + ONE;

type Box = number[];
interface Placed { el: LayoutElement; box: Box }
const right = (b: Box): number => b[X]! + b[W]!;
const foot = (b: Box): number => b[Y]! + b[H]!;
const laps = (a: Box, b: Box): boolean => a[X]! < right(b) - HAIR && b[X]! < right(a) - HAIR && a[Y]! < foot(b) - HAIR && b[Y]! < foot(a) - HAIR;
const inside = (a: Box, b: Box): boolean => a[X]! >= b[X]! - HAIR && a[Y]! >= b[Y]! - HAIR && right(a) <= right(b) + HAIR && foot(a) <= foot(b) + HAIR;
/** A dim, by its mark: `true` on a menu, a word in a ride (what it dims). */
const isDim = (el: LayoutElement): boolean => el.dim !== undefined && el.dim !== false;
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

/** A file's elements as the rule reads them: the last dim, the prompt over it (the first panel that holds a seal) and the head parts under it. */
interface Told { dim: number; prompt: number; window: Box; lap: number; word: number }
function tell(elements: LayoutElement[]): Told | null {
  const dim = elements.reduce((last, el, i) => (isDim(el) ? i : last), -ONE);
  const prompt = elements.findIndex((el, i) => i > dim && el.hidden !== true && el.box !== undefined && sealsOf(el).length > NONE);
  if (dim < NONE || prompt < NONE || elements[dim]!.box === undefined) return null;
  const under = placed(elements.slice(NONE, dim));
  const lapOn = (ends: readonly string[]): number => {
    const head = under.filter((p) => isHead(p.el, ends));
    return Math.max(NONE, ...sealsOf(elements[prompt]!).flatMap((seal) => head.filter((part) => laps(seal.box, part.box)).map((part) => foot(part.box) - seal.box[Y]!)));
  };
  return { dim, prompt, window: elements[dim]!.box!, lap: lapOn(HEAD), word: lapOn(HEAD.slice(NONE, ONE)) };
}

interface Read {
  where: string; file: string; window: string;
  /** The lap as the file lays it, on the head and on its word alone, and the lap left once bound. */
  lap: number; word: number; left: number;
  /** How far down each thing of the prompt stands of its row in the file, and each other thing over the dim. */
  moved: { name: string; by: number }[]; others: { name: string; by: number }[];
  /** What the bind changed of the prompt's own panel but its row. */
  reshaped: boolean;
  /** The buttons over the dim that are not of the prompt's things, and what of the prompt stands outside the window. */
  strays: string[]; outside: string[];
  footAt: number; windowFoot: number;
  /** The room the design box of the file's family left under the prompt's lowest thing as the file lays it, and the lesser of it and the lap. */
  room: number; by: number;
  /** How far the prompt's lowest thing stands over the design box's foot once bound; under nought where it stands under it. */
  spare: number;
}
const READ: Read[] = [];
const UNTOLD: string[] = [];
const WIDER: string[] = [];

// Leave reserves a gutter before the prompt moves down. Work from the untouched file, including
// Save's assurance even when storage trouble will hide it. Never follow the bound buttons.
function expectedFrame(screen: string, of: Carried, panel: Box): Box {
  const { file } = of;
  if (screen !== 'leave_prompt' || file.shape !== 'sideways_phone' || ![1.25, 1.5].includes(file.text_scale)) return panel;
  const named = (key: string) => file.elements.find((el) => el.text_key === key)!;
  const left = named('run.pause.leave_save_btn').box!;
  const rightButton = named('run.pause.leave_end_btn').box!;
  const save = named('run.pause.leave_save_desc');
  const end = named('run.pause.leave_end_desc');
  const measure = (el: LayoutElement, line: string) => lineMeasure(el.style)!(line, sizeAt(el, file));
  const halfUp = (length: number) => Math.ceil(length * 2) / 2;
  const room = (el: LayoutElement, lines: string[]) => halfUp(Math.max(...lines.map((s) => measure(el, s))));
  // Save breaks between sentences. End keeps the maximum figure with its unit, and the
  // first word of the second sentence on that same line (five words in all).
  const saveWidth = room(save, saidBy(save).split(/(?<=\.) +/));
  const amount = settingNumber('wallet_gold_max').toLocaleString('en-US');
  const words = saidBy({ ...end, vars: { ...end.vars, amount } }).split(/\s+/);
  const endWidth = room(end, [words.slice(0, 5).join(' '), words.slice(5).join(' ')]);
  const centre = (box: Box) => box[X]! + box[W]! / 2;
  const gap = centre(rightButton) - endWidth / 2 - (centre(left) + saveWidth / 2);
  // Each pair of outward half-steps buys one unit of clear space. Keep the file's
  // frame inset outside Save, even where its sentence is wider than its button.
  const steps = Math.max(NONE, Math.ceil(measure(save, '  ') - gap));
  const by = steps / 2 + halfUp(Math.max(NONE, saveWidth - left[W]!) / 2);
  if (by > NONE) WIDER.push(of.name);
  return [panel[X]! - by, panel[Y]!, panel[W]! + 2 * by, panel[H]!];
}

describe('a prompt\'s seal does not stand on the head of the panel dimmed under it', () => {
  // The hook binds the carried files, as the tests read them: the named limit of a test that reads them.
  beforeAll(async () => {
    await widths();
    for (const { screen, bind, dims } of PROMPTS) {
      for (const of of carried(screen)) {
        const was = of.file.elements;
        // A file with fewer dims than a prompt of its screen lies over lays no prompt (the lists of Remap keys).
        if (was.filter(isDim).length < dims) continue;
        const now = boundOf(bind, screen, of);
        const [file, bound] = [tell(was), tell(now)];
        const where = `${screen}/${of.name}`;
        if (file === null || bound === null || now.length !== was.length || bound.prompt !== file.prompt) { UNTOLD.push(where); continue; }
        const panel = was[file.prompt]!.box!;
        const frame = expectedFrame(screen, of, panel);
        const over = was.map((el, i) => ({ el, i })).filter(({ el, i }) => i > file.dim && el.box !== undefined);
        const own = over.filter(({ el }) => inside(el.box!, panel));
        const down = ({ el, i }: { el: LayoutElement; i: number }): { name: string; by: number } => ({ name: el.name, by: (now[i]!.box?.[Y] ?? Number.NaN) - el.box![Y]! });
        const things = placed(own.map(({ i }) => now[i]!));
        const design = designBox(of.file.shape);
        const designFoot = design.y + design.height;
        const room = Math.max(NONE, designFoot - Math.max(...placed(own.map(({ el }) => el)).map((p) => foot(p.box))));
        READ.push({
          room, by: Math.min(file.lap, room), spare: designFoot - Math.max(...things.map((p) => foot(p.box))),
          where, file: of.name, window: `${of.family}${of.size}`,
          lap: file.lap, word: file.word, left: bound.lap,
          moved: own.map(down), others: over.filter(({ el }) => !inside(el.box!, panel)).map(down),
          reshaped: [X, W, H].some((at) => !(Math.abs(now[file.prompt]!.box![at]! - frame[at]!) <= HAIR)),
          strays: over.filter(({ el }) => BUTTONS.includes(el.role ?? '') && !inside(el.box!, panel)).map(({ el }) => el.name),
          outside: things.filter((p) => !inside(p.box, bound.window)).map((p) => `${p.el.name} [${p.box.map((n) => n.toFixed(ONE)).join(', ')}]`),
          footAt: Math.max(...things.map((p) => foot(p.box))), windowFoot: foot(bound.window),
        });
      }
    }
  }, G2_READS_FILES_MS);

  it('the files are read: every file read of these screens holds a dim and over it a prompt with a seal and its buttons, in every window at every Text size, and some files lay the seal on a dimmed head', () => {
    const windows = [...new Set(READ.map((r) => r.window))].sort();
    const lapped = READ.filter((r) => r.lap > HAIR);
    console.log(`prompt-over-head: ${READ.length} files read of ${PROMPTS.map((p) => p.screen).join(' and ')} in ${windows.length} windows and sizes (${windows.join(', ')}); as carried, ${lapped.length} lay a prompt's seal on a dimmed head, ${READ.filter((r) => r.word > HAIR).length} of them on its word:${lapped.map((r) => `\n  ${r.where}: ${r.lap.toFixed(ONE)} units on the head, ${r.word.toFixed(ONE)} on its word`).join('')}`);
    expect(UNTOLD).toEqual([]);
    expect(WIDER.slice().sort()).toEqual(['leave_prompt', 'cannot_save_leave_prompt_not_approved', 'other_tab_leave_prompt_not_approved']
      .flatMap((moment) => ['125', '150'].map((pct) => `${moment}_sideways_phone_t${pct}.json`)).sort());
    for (const { screen } of PROMPTS) expect(READ.filter((r) => r.where.startsWith(`${screen}/`)).length, screen).toBeGreaterThan(NONE);
    expect(windows.length).toBe(new Set(READ.map((r) => r.window.replace(/_t\d+$/, ''))).size * new Set(READ.map((r) => /_t\d+$/.exec(r.window)?.[NONE] ?? '')).size);
    expect(READ.filter((r) => r.moved.length < PLACES || r.strays.length > NONE).map((r) => r.where)).toEqual([]);
    expect(lapped.length).toBeGreaterThan(NONE);
    expect(lapped.length).toBeLessThan(READ.length);
  });

  it('bound, no seal of a prompt laps the word or the rule of the head of the panel dimmed under it, but where the design box leaves the prompt no room: there it stands on the design box\'s foot and what is left is the lap less the room', () => {
    const on = READ.filter((r) => r.left > HAIR);
    // A lap left with room still under the prompt, or one that is not the file's lap less its room, is a fault.
    const wrong = on.filter((r) => r.spare > HAIR || !(Math.abs(r.left - (r.lap - r.room)) < HAIR));
    const cleared = READ.filter((r) => r.lap > HAIR && r.left <= HAIR);
    console.log(`prompt-over-head: bound, ${cleared.length} of the ${READ.filter((r) => r.lap > HAIR).length} files that lay a seal on a dimmed head stand clear of it; ${on.length} of ${READ.length} files keep a part of the lap, each on the design box's foot:${on.map((r) => `\n  ${r.where}: ${r.left.toFixed(ONE)} units left of ${r.lap.toFixed(ONE)}, the room was ${r.room.toFixed(ONE)}`).join('')}`);
    expect(wrong.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.left.toFixed(ONE)} units left of ${r.lap.toFixed(ONE)}, the room was ${r.room.toFixed(ONE)}, ${r.spare.toFixed(ONE)} still under it`)).toEqual([]);
    expect(cleared.length).toBeGreaterThan(on.length);
  });

  it('the prompt moves whole and by the lap alone, or by the room where that is less: the panel and all the file lays in it stand lower by one length, on the file\'s own rows where nothing laps, and what else stands over the dim stands on its row', () => {
    const off = READ.filter((r) => r.reshaped || r.moved.some((m) => !(Math.abs(m.by - r.by) < HAIR)) || r.others.some((m) => !(Math.abs(m.by) < HAIR)));
    const still = READ.filter((r) => r.lap <= HAIR);
    const down = READ.filter((r) => r.lap > HAIR && !off.includes(r));
    console.log(`prompt-over-head: ${down.length} prompts stand lower by their file's lap or their room (${down.map((r) => `${r.file} ${r.by.toFixed(ONE)}`).join(', ')}); ${still.filter((r) => !off.includes(r)).length} of ${still.length} files where nothing laps lay every thing over the dim on the file's own row; ${off.length} files do neither`);
    expect(off.slice(NONE, SHOWN).map((r) => `${r.where}: the lap ${r.lap.toFixed(ONE)}, the room ${r.room.toFixed(ONE)}, moved ${[...new Set(r.moved.map((m) => m.by.toFixed(ONE)))].join(' and ')}, others ${[...new Set(r.others.map((m) => m.by.toFixed(ONE)))].join(' and ')}${r.reshaped ? ', the panel reshaped' : ''}`)).toEqual([]);
  });

  it('the prompt whole, its buttons with it, stands inside the window and over the foot of its family\'s design box in every window at every Text size', () => {
    const under = READ.filter((r) => r.spare < -HAIR);
    expect(under.slice(NONE, SHOWN).map((r) => `${r.where}: ${(-r.spare).toFixed(ONE)} units under the design box's foot`)).toEqual([]);
    const out = READ.filter((r) => r.outside.length > NONE);
    const lowest = READ.reduce((a, b) => (b.windowFoot - b.footAt < a.windowFoot - a.footAt ? b : a));
    console.log(`prompt-over-head: ${out.length} of ${READ.length} prompts hold a thing outside the window; the least room under a prompt: ${(lowest.windowFoot - lowest.footAt).toFixed(ONE)} units of ${lowest.windowFoot.toFixed(ONE)} (${lowest.where})`);
    expect(out.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.outside.slice(NONE, PLACES).join('; ')}`)).toEqual([]);
  });
});
