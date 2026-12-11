// THE WORDS THAT HOLD A RIDE'S GOLD, ON THE BOUND PAGE (the map's row O2284; lent by the screens' helper, his line
// of Dec 10, 2026, 10:06 AM MT: "each at its full size on the lines it needs (abandon_confirm, pause's confirms
// ..., upgrades `why BUY is dead`)").
// THE FAULT (tests/ui/binders/words-with-gold.test.ts holds it on the carried files as OWED, an expected fail:
// 94 words): with a figure as long as the most a wallet keeps (the data's `wallet_gold_max`), the words a prompt
// says of the gold a ride keeps ask a line their box has not, and the painter draws words taller than their box
// smaller (src/ui/paint.ts, `fit`; LEAD-RULINGS.md LR363: rows and text never shrink; game-plan/GAME-PLAN-text.md
// l.34: "never smaller type").
// HELD HERE, through the binders as the page calls them, on every carried file of the Abandon prompt and of the
// three prompts over the Pause (Leave, End the run, Restart), each moment, family and Text size: with the gold
// the ride keeps as long as the wallet's longest, the words the binder lays ask no more height than the box the
// binder leaves them, and no piece of them that no line can break is wider than it. The cure is the binders':
// a line more where the words ask one.
// THE FORGE IS NOT IN THE RED, and why (the last test): what `why BUY is dead` says is the gold a price is short
// by, a price less the wallet (src/ui/binders/upgrades.ts), never more than the dearest price of the data, and
// that has fewer digits than the wallet's longest. With fewer digits the carried words stand (the sweep of
// words-with-gold.test.ts, its second test). It is held here with an empty wallet on every carried file of the
// forge that shows a price not paid.
// No number of the game is typed: the figures are the test's own digits, the widest of the face; the prices are
// the data's.
import '../fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { count, each, named } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import * as abandon from '../../../src/ui/binders/abandon_confirm';
import * as pause from '../../../src/ui/binders/pause';
import * as forge from '../../../src/ui/binders/upgrades';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, over, widestPiece, widths, wordWidth } from '../../../src/ui/own-words';
import { makeCore } from '../../app/helpers';
import { boundOf, carried, forgeOn, said } from './g2-kit';
import type { Carried } from './g2-kit';

const NONE = [].length;
const ONE = [abandon].length;
const DIGITS = '0123456789';
const [W, H] = [2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-6;
/** How many faults a red test shows of all it found. */
const SHOWN = 4;
/** The digits of the most a wallet keeps. */
const most = (): number => String(settingNumber('wallet_gold_max')).length;

/** The figure of `digits` digits made of the widest digit of an element's face at a file's size (as tests/ui/binders/words-with-gold.test.ts makes it). */
function figure(el: LayoutElement, file: LayoutFile, digits: number): number {
  const wide = [...DIGITS].sort((a, b) => wordWidth(el, file, b)! - wordWidth(el, file, a)!)[NONE]!;
  return Number(wide === DIGITS[NONE] ? DIGITS[ONE] + wide.repeat(digits - ONE) : wide.repeat(digits));
}

/** The words of a tree that say one of the keys and stand in a box at a size. */
const wordsOf = (elements: LayoutElement[], keys: readonly string[]): LayoutElement[] =>
  [...each(elements)].filter((el) => keys.includes(el.text_key ?? '') && el.box !== undefined && el.size !== undefined);

/** What a word bound lacks, or null: a line its box has not, or a piece wider than its box. */
function shortOf(el: LayoutElement, file: LayoutFile): string | null {
  const need = needOf(el, file)!;
  if (need.height > el.box![H]! + NEAR) return `${need.lines} lines ask ${need.height} of height in a box of ${el.box![H]} (${(el.box![H]! / need.height).toFixed(2)} of its size)`;
  const piece = widestPiece(el, file, said(el))!;
  return over(piece, el.box![W]!) ? `its widest piece ${piece.toFixed(2)} in a box of ${el.box![W]}` : null;
}

/** A ride paused: the state the prompts over the Pause are bound with. */
function paused() {
  const core = makeCore();
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  return core;
}

/** A prompt that says the gold a ride keeps: its screen, the keys of those words, and its carried file bound with that gold. */
interface Prompt { screen: string; keys: readonly string[]; lay: (of: Carried, gold: number) => LayoutElement[] }

/** The Abandon prompt: the road's view of the file's own road, with the saved run's kept gold. */
const ABANDON: Prompt = {
  screen: abandon.screens[NONE],
  keys: [abandon.BODY],
  lay: (of, gold) => {
    const view = abandon.shownView(abandon.roadOf(of.file.elements));
    return boundOf(abandon.bind, abandon.screens[NONE], of, { ...view, run: { ...view.run, kept: gold } });
  },
};

/** The words of the prompts over the Pause that say the gold the ride keeps (src/ui/binders/pause.ts sets the figure of each). */
const PAUSE_KEYS = ['run.pause.leave_end_desc', 'run.pause.restart_desc'] as const;
let ride: ReturnType<typeof paused> | null = null;
/** The prompts over the Pause: every screen of its binder after the Pause itself, bound with a ride paused and the gold its end keeps. */
const OVER_PAUSE: Prompt[] = pause.screens.slice(ONE).map((screen) => ({
  screen,
  keys: PAUSE_KEYS,
  lay: (of, gold) => {
    ride ??= paused();
    const elements = structuredClone(of.file.elements);
    const ui = { ...ride.ui(), endKeeps: gold } as RunUi;
    pause.bind(elements, { screen, state: ride.state()!, ui, file: { ...of.file, elements } } as BindContext);
    return elements;
  },
}));

interface Walked { files: number; words: number; unlaid: string[]; short: string[] }
/** Every carried file of a prompt, bound with the longest gold: the words that hold it, and those that lack a line or are too wide. */
function walk(prompt: Prompt): Walked {
  const out: Walked = { files: NONE, words: NONE, unlaid: [], short: [] };
  for (const of of carried(prompt.screen)) {
    const first = wordsOf(of.file.elements, prompt.keys)[NONE];
    if (first === undefined) continue;
    out.files += ONE;
    const gold = figure(first, of.file, most());
    const bound = prompt.lay(of, gold);
    for (const el of wordsOf(bound, prompt.keys)) {
      if (el.hidden === true) continue;
      out.words += ONE;
      const at = `${prompt.screen}/${of.name}: ${el.name} with ${count(gold)}`;
      // The binder laid the gold it was handed: else the test holds the file's sample and no figure of its own.
      if (!said(el).includes(count(gold))) { out.unlaid.push(`${at}: says "${said(el)}"`); continue; }
      const lacks = shortOf(el, of.file);
      if (lacks !== null) out.short.push(`${at}: ${lacks}`);
    }
  }
  return out;
}

describe('the words that hold a ride\'s gold, bound with a figure as long as the most a wallet keeps (O2284)', () => {
  beforeAll(async () => { await widths(); });

  it.each([ABANDON, ...OVER_PAUSE].map((prompt) => [prompt.screen, prompt] as const))('%s: the words stand at their full size on the lines they need, in every carried file', (_screen, prompt) => {
    const { files, words, unlaid, short } = walk(prompt);
    expect(files).toBeGreaterThan(NONE);
    expect(words).toBeGreaterThanOrEqual(files);
    expect(unlaid).toEqual([]);
    expect(short.slice(NONE, SHOWN), `${short.length} of ${words} words in ${files} files ask a line their box has not, or are wider than it`).toEqual([]);
  });

  it('the forge: the gold a price is short by is never as long as the wallet\'s longest, and with an empty wallet its words stand in every carried file that shows a price not paid', () => {
    const ranks = Array.from({ length: forge.rankCap() }, (_, i) => i + ONE);
    const dearest = Math.max(...forge.KINDS.flatMap((kind) => ranks.map((rank) => forge.rankPrice(kind.id, rank))), ...forge.SINGLES.map(forge.singlePrice));
    expect(Number.isFinite(dearest)).toBe(true);
    expect(String(dearest).length).toBeLessThan(most());
    const WHY = 'why BUY is dead';
    let files = NONE;
    const short: string[] = [];
    for (const of of carried(forge.screens[NONE])) {
      if (named(of.file.elements, WHY) === null) continue;
      const own = forgeOn(of.file.elements);
      if (forge.formOf(own) !== 'short') continue;
      files += ONE;
      // An empty wallet: the whole price is the gold it is short by, the most this row can say.
      const view = { ...own, gold: NONE };
      const why = named(boundOf(forge.bind, forge.screens[NONE], of, view), WHY)!;
      const price = forge.priceOf(view, view.selected)!;
      const at = `${forge.screens[NONE]}/${of.name}: ${why.name} with ${count(price)}`;
      if (why.hidden === true || !said(why).includes(count(price))) { short.push(`${at}: says "${said(why)}"${why.hidden === true ? ', hidden' : ''}`); continue; }
      const lacks = shortOf(why, of.file);
      if (lacks !== null) short.push(`${at}: ${lacks}`);
    }
    expect(files).toBeGreaterThan(NONE);
    expect(short).toEqual([]);
  });
});
