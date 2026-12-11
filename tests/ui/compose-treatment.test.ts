// A word names the treatment it is drawn in (src/ui/compose.ts, the text item's `treatment`; the lead's mail of
// Dec 3, 2026, 11:34 AM MT: "the dark outline round the numerals that the page does not draw: yours with the
// third screens agent, with a test"; G3's pick, its mail of 11:33 AM MT by its heading: "ONE field on the text
// item, `treatment`, the NAME of the styles.json treatment the word is drawn in (the style's own, or the dead
// label's where a state changes it)"). The painter lays the row's layers; this test holds the name alone.
// research/round7/compose/SCHEMA.md l.265: "The label of a `disabled` or `locked` control is drawn in the
// disabled label colour by the tool, whatever its style". Every name and colour here is read from styles.json.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import styles from '../../src/data/ui/styles.json';
import tailPlates from '../../src/ui/tail-plates.json';
import { compose, DEAD_STATE, DIM_STATES, LINE_HEIGHT, PAINTED_DEAD, parsePaint, textFloor } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { sizeAt } from '../../src/ui/text-size';
import { linesTold } from '../../src/ui/line-break';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';
import { patience } from './fit/patience';

const st = styles as unknown as {
  styles: Record<string, { treatment: string; tracking_em?: number }>;
  treatments: Record<string, { color?: string; fill?: string; halo?: boolean }>;
  states: Record<string, { label?: string } | string>;
};
type Word = Extract<Item, { kind: 'text' }>;

function composed(file: LayoutFile): Item[] {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items;
}
const wordsOf = (items: Item[]): Word[] => items.filter((i): i is Word => i.kind === 'text');
/** The treatment a dim state hands its label, by styles.json; null where the state names none. */
const labelOf = (state: string | undefined): string | null => {
  const row = state !== undefined && DIM_STATES.includes(state) ? st.states[state] : undefined;
  return typeof row === 'object' && row.label !== undefined ? row.label : null;
};
/** The flat colour compose tells for a treatment: its `color`, or the first colour of its `fill`. */
const flatOf = (name: string) => parsePaint(st.treatments[name]!.color ?? st.treatments[name]!.fill!);
const hasWords = (el: LayoutElement): boolean => (el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined) && el.size !== undefined;

/**
 * A child that is words alone (no picture of its own, no control) of a control on a plate that is painted dead:
 * part of that control's label, marked `as_label` or not (src/ui/compose.ts; tests/ui/dead-words.test.ts).
 */
const labelOnDeadPlate = (el: LayoutElement, parent: LayoutElement | undefined): boolean =>
  el.part === undefined && el.role === undefined && parent?.part !== undefined && PAINTED_DEAD.includes(parent.part);
/** The treatment the files ask of a word: the dead label's where its state or its control's state is dim, else its style's. */
function asked(el: LayoutElement, outer: LayoutElement[]): string | null {
  const own = labelOf(el.state);
  if (el.state !== undefined && DIM_STATES.includes(el.state)) { if (own !== null) return own; }
  else if (el.as_label === true || labelOnDeadPlate(el, outer[outer.length - 1])) { const from = labelOf(outer[outer.length - 1]?.state); if (from !== null) return from; }
  const row = el.style !== undefined ? st.styles[el.style] : undefined;
  return row !== undefined && st.treatments[row.treatment] !== undefined ? row.treatment : null;
}

/** A plain word of a carried file, with a style and a box, for the made files below. */
function sample(): { file: LayoutFile; el: LayoutElement } {
  for (const screen of screenFolders()) for (const { file } of layoutsOf(screen)) {
    for (const el of file.elements) {
      if (el.text === undefined || el.size === undefined || el.style === undefined || el.box === undefined || el.state !== undefined || el.hidden === true || el.children !== undefined) continue;
      if (wordsOf(composed({ ...file, elements: [el] })).length === 1) return { file, el };
    }
  }
  throw new Error('No carried file holds a plain word among its own elements.');
}

// The record's line ends (the lead's ruling of Dec 3, 2026, 12:14 PM MT; G3's port src/ui/line-break.ts and its
// seam, turned at 12:48 PM MT: the lines ride beside `text` as a list; the painter does not wrap). The composer calls
// the breaker where the text item is made; that the lines are the record's is G3's test (tests/ui/line-break.test.ts).
describe('a word carries the record\'s line ends', () => {
  it('a word the breaker breaks is told its lines as a list beside its text, which stays the words as given; a word on one line says nothing', async () => {
    await widths();
    let told = 0;
    let wrapped = 0;
    let files = 0;
    let shown: { el: LayoutElement; file: LayoutFile; lines: string[] } | null = null;
    for (const screen of screenFolders()) for (const { file } of layoutsOf(screen)) {
      files += 1;
      for (const word of wordsOf(composed(file))) {
        if (word.told !== undefined) { told += 1; expect(word.told.length).toBeGreaterThan(0); } else { wrapped += 1; expect('told' in word).toBe(false); }
        expect(word.text.includes('\n')).toBe(false);
      }
      if (shown !== null) continue;
      // A word of the file, wherever it stands in it, laid alone at its own box: no state of a parent, no window that cuts it.
      for (const { el } of everyElement(file)) {
        if (el.text === undefined || el.children !== undefined || el.hidden === true || el.icon !== undefined || el.state !== undefined) continue;
        const lines = linesTold(el, file, el.text);
        if (lines !== null && lines.length > 1 && wordsOf(composed({ ...file, elements: [el] })).length === 1) { shown = { el, file, lines }; break; }
      }
    }
    expect(told).toBeGreaterThan(0);
    expect(shown).not.toBeNull();
    const { el, file, lines } = shown!;
    const [word] = wordsOf(composed({ ...file, elements: [el] }));
    expect(word!.told).toEqual(lines);
    expect(word!.text.includes('\n')).toBe(false);
    // The same words set on one line by the file (and at the first Text size): the breaker is not asked, nothing is told.
    const [flat] = wordsOf(composed({ ...file, text_scale: 1, elements: [{ ...el, lines: 1 }] }));
    expect('told' in flat!).toBe(false);
    expect(flat!.text).toBe(word!.text);
    console.log(`compose-treatment: ${files} files, ${told} words told their lines by the record's breaker, ${wrapped} left to the painter; shown on "${el.name}": ${JSON.stringify(lines)}`);
  }, patience('treatmentLinesTold'));
});

describe('a word names its treatment', () => {
  it('in every carried file: each word that is drawn names the treatment the file asks of it, and its colour is that row\'s', () => {
    const seen: Record<string, number> = {};
    let files = 0, drawn = 0, unnamed = 0, halo = 0;
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      files += 1;
      const want: Record<string, number> = {};
      for (const { el, outer } of everyElement(file)) {
        if (!hasWords(el) || el.hidden === true || outer.some((o) => o.hidden === true)) continue;
        const t = asked(el, outer) ?? '(none)';
        want[t] = (want[t] ?? 0) + 1;
      }
      const got: Record<string, number> = {};
      for (const word of wordsOf(composed(file))) {
        drawn += 1;
        const t = word.treatment ?? '(none)';
        got[t] = (got[t] ?? 0) + 1;
        if (word.treatment === undefined) { unnamed += 1; continue; }
        seen[word.treatment] = (seen[word.treatment] ?? 0) + 1;
        expect(st.treatments[word.treatment], `${screen}/${name} "${word.text}": "${word.treatment}" is a row of styles.json treatments`).toBeDefined();
        expect(word.color, `${screen}/${name} "${word.text}": the colour of "${word.treatment}"`).toEqual(flatOf(word.treatment));
        if (st.treatments[word.treatment]!.halo === true) halo += 1;
      }
      // A word the file lays may be drawn as a mark and not as words (a key's cap), so the file asks at least what is drawn.
      for (const [t, n] of Object.entries(got)) expect(n, `${screen}/${name}: ${n} words drawn in "${t}", ${want[t] ?? 0} asked`).toBeLessThanOrEqual(want[t] ?? 0);
    }
    console.log(`compose-treatment: ${files} carried files, ${drawn} words drawn; by treatment: ${tally(seen)}; ${unnamed} with no row; ${halo} in a treatment with a halo (the outlined numerals)`);
    expect(drawn).toBeGreaterThan(0);
    // The outline the page did not draw (the HUD's numerals): its words are among the drawn ones and name it.
    expect(halo).toBeGreaterThan(0);
  }, patience('treatmentEveryWord'));

  it('every style of styles.json, on a word of a carried file: the word names the style\'s treatment', () => {
    const { file, el } = sample();
    const names = Object.keys(st.styles);
    expect(names.length).toBeGreaterThan(0);
    for (const style of names) {
      const [word, ...more] = wordsOf(composed({ ...file, elements: [{ ...el, style }] }));
      expect(more.length, style).toBe(0);
      expect(word?.treatment, `style "${style}"`).toBe(st.styles[style]!.treatment);
      expect(word?.color, `style "${style}"`).toEqual(flatOf(st.styles[style]!.treatment));
    }
    // A style that is no row of styles.json names nothing: the word stays in the light ink, with no field.
    const [bare] = wordsOf(composed({ ...file, elements: [{ ...el, style: `${names.join('')}?` }] }));
    expect(bare).toBeDefined();
    expect('treatment' in bare!).toBe(false);
  });

  // G3's find of Dec 3, 2026, 12:24 PM MT: "the page draws no letter spacing; the record writes
  // letter-spacing:<tracking_em>em (compose.py l.943)". The word tells it; the painter (G3's) draws it.
  it('a word tells the room between its letters: its style\'s `tracking_em`, or its element\'s own; no field where none is given', () => {
    const { file, el } = sample();
    const names = Object.keys(st.styles);
    const spaced = names.filter((n) => st.styles[n]!.tracking_em !== undefined);
    expect(spaced.length).toBeGreaterThan(0);
    expect(spaced.length).toBeLessThan(names.length);
    for (const style of names) {
      const [word] = wordsOf(composed({ ...file, elements: [{ ...el, style }] }));
      const row = st.styles[style]!.tracking_em;
      if (row === undefined) expect('tracking' in word!, `style "${style}"`).toBe(false);
      else expect(word!.tracking, `style "${style}"`).toBe(row);
    }
    // The element's own wins over its style's: here the sum of every style's, which is no style's own.
    const own = spaced.reduce((sum, n) => sum + st.styles[n]!.tracking_em!, 0);
    for (const style of [spaced[0]!, names.find((n) => !spaced.includes(n))!]) {
      const [word] = wordsOf(composed({ ...file, elements: [{ ...el, style, tracking_em: own }] }));
      expect(word!.tracking, `style "${style}"`).toBe(own);
    }
    console.log(`compose-treatment: ${spaced.length} of ${names.length} styles give a tracking_em: ${spaced.join(', ')}`);
  });

  it('a dim state: the word names the dead label\'s treatment, its own and the label of a dead control; a control a binder turned off the same', () => {
    const { file, el } = sample();
    const live = st.styles[el.style!]!.treatment;
    let withLabel = 0;
    for (const state of DIM_STATES) {
      const label = labelOf(state);
      const want = label ?? live;
      if (label !== null) { withLabel += 1; expect(label, `${state}: the dead label is not the sample's own treatment, or the test tells nothing`).not.toBe(live); }
      // The word itself in the state.
      const [own] = wordsOf(composed({ ...file, elements: [{ ...el, state }] }));
      expect(own?.treatment, `a word in "${state}"`).toBe(want);
      if (label !== null) expect(own?.color, `a word in "${state}"`).toEqual(flatOf(label));
      // The label of a control in the state (`as_label`), and a word in it that is no label.
      const control = (child: LayoutElement): LayoutElement => ({ name: `${el.name} control`, box: el.box!, state, children: [{ ...child, box: [0, 0, el.box![2]!, el.box![3]!] }] });
      const [asLabel] = wordsOf(composed({ ...file, elements: [control({ ...el, as_label: true })] }));
      expect(asLabel?.treatment, `the label of a control in "${state}"`).toBe(want);
      const [held] = wordsOf(composed({ ...file, elements: [control(el)] }));
      expect(held?.treatment, `a word a control in "${state}" holds that is no label`).toBe(live);
    }
    expect(withLabel, 'a dim state of styles.json names a label').toBeGreaterThan(0);
    // A control a binder turned off (`off`) asks the kit's dead state.
    const dead = labelOf(DEAD_STATE);
    expect(dead).not.toBeNull();
    const [off] = wordsOf(composed({ ...file, elements: [{ ...el, off: true }] }));
    expect(off?.treatment).toBe(dead);
    const [offLabel] = wordsOf(composed({ ...file, elements: [{ name: `${el.name} control`, box: el.box!, off: true, children: [{ ...el, box: [0, 0, el.box![2]!, el.box![3]!], as_label: true }] }] }));
    expect(offLabel?.treatment).toBe(dead);
  });

  // G3's two asks of Dec 3, 2026, 11:57 AM MT: (a) "the record's line is 1.2 where the file gives none (SCHEMA.md
  // l.134 and l.270)"; (b) "`unit?: number` (px of one layout unit) on the text item" for a treatment's shadow.
  it('a word tells the px of one unit of its layout, and its line\'s height: the file\'s, or the record\'s default where the file gives none', () => {
    const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
    let drawn = 0, byDefault = 0, given = 0, smaller = 0, aGiven: number | null = null;
    const NAMES = new Set(Object.keys((tailPlates as unknown as { names: Record<string, string> }).names));
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      // What the file's words ask: their sizes at the file's text size, and the line heights it gives.
      const sizes: number[] = [], heights = new Set<number>();
      let bare = 0;
      for (const { el } of everyElement(file)) {
        if (!hasWords(el)) continue;
        sizes.push(sizeAt(el, file));
        if (el.line_height === undefined) bare += 1;
        else { heights.add(el.line_height); if (el.line_height !== LINE_HEIGHT) aGiven ??= el.line_height; }
      }
      // A BOSS'S NAME SET SMALLER TO STAND ON ONE LINE (G3, by the lead's order of Dec 7, 2026, 10:39 AM MT: "a boss name too wide for its plate is set
      // smaller on ONE line, down to the floor of the text size and no further"; his yes to this clause of 9:17 AM MT; src/ui/strip-words.ts `namePlates`): a word on a plate that src/ui/tail-plates.json names under `names` may stand under a size
      // its file asks, never under the family's floor of text (`textFloor`). Every other word stands at a size its file asks, as before.
      const items = composed(file);
      const namePlates = items.filter((item) => item.kind !== 'text' && item.piece !== undefined && NAMES.has(item.piece.part)).map((item) => item.rect);
      const onNamePlate = (word: Word): boolean => namePlates.some((r) => word.rect.x >= r.x && word.rect.y >= r.y && word.rect.x + word.rect.width <= r.x + r.width && word.rect.y + word.rect.height <= r.y + r.height);
      for (const word of wordsOf(items)) {
        drawn += 1;
        const where = `${screen}/${name} "${word.text}"`;
        expect(word.unit !== undefined && Number.isFinite(word.unit) && word.unit > 0, `${where}: a unit, ${word.unit}`).toBe(true);
        const asked = sizes.some((size) => near(size * word.unit!, word.sizePx));
        const setSmaller = !asked && onNamePlate(word) && sizes.some((size) => word.sizePx < size * word.unit!) && word.sizePx >= textFloor(file.shape as Family) * word.unit!;
        if (setSmaller) smaller += 1;
        expect(asked || setSmaller, `${where}: ${word.sizePx} px is a size the file asks, times its unit ${word.unit}`).toBe(true);
        if (heights.has(word.lineHeight)) given += 1;
        else {
          expect(word.lineHeight, `${where}: a line height the file does not give is the default`).toBe(LINE_HEIGHT);
          expect(bare, `${where}: the default only where a word of the file gives none`).toBeGreaterThan(0);
          byDefault += 1;
        }
      }
    }
    console.log(`compose-treatment: ${drawn} words drawn, each with its unit; ${given} on a line height their file gives, ${byDefault} on the default ${LINE_HEIGHT}; a boss's names set smaller on their plate: ${smaller}`);
    expect(byDefault).toBeGreaterThan(0);
    expect(given).toBeGreaterThan(0);
    // One word, made from a carried one: with no `line_height` the default, with one its own; its size is its unit times the size asked.
    const { file, el } = sample();
    const { line_height: _dropped, ...bareEl } = el;
    const [plain] = wordsOf(composed({ ...file, elements: [bareEl] }));
    expect(plain?.lineHeight).toBe(LINE_HEIGHT);
    expect(near(plain!.sizePx, sizeAt(bareEl, file) * plain!.unit!)).toBe(true);
    expect(aGiven, 'a carried file gives a line height that is not the default').not.toBeNull();
    const [own] = wordsOf(composed({ ...file, elements: [{ ...bareEl, line_height: aGiven! }] }));
    expect(own?.lineHeight).toBe(aGiven);
    // The unit is the window's: the same file in a window twice as dense tells twice the unit.
    const family = file.shape as Family;
    const ref = referenceSize(family);
    const at = (times: number): Word => {
      const win = { name: null, width: ref.width * ref.pxPerPt * times, height: ref.height * ref.pxPerPt * times, deviceScale: ref.pxPerPt * times, touch: family !== 'computer', insets: referenceInsets(family) };
      return wordsOf(compose({ ...file, elements: [bareEl] }, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items)[0]!;
    };
    const [one, two] = [at(1), at(1 + 1)];
    expect(near(two.unit!, one.unit! + one.unit!), `${one.unit} and ${two.unit}`).toBe(true);
  }, patience('treatmentUnit'));
});
