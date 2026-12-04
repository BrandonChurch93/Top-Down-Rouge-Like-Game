// The words a sentence sets in another colour (the record: research/round7/compose/compose.py l.955 to l.956,
// every occurrence of each `hl` string is drawn in the element's `hl_color`, else styles.json `hl_color`;
// l.949, on the plain treatments only: "\"color\" and \"hl\" work on the plain treatments only; this style is
// drawn in layers"). The fault, G3's finding of Dec 4, 2026, 4:45 AM MT: compose.ts told the painter nothing of
// `hl`, so the found weapon's name stood in the sentence's colour. The lead's ruling of 5:09 AM MT: "compose.ts
// hands the hl strings and hl_color on the word (G's), you draw the runs in the painter".
// This file holds compose's half and the binder's: what the word tells. The drawing is G3's (src/ui/paint.ts).
// Every colour, name and word here is read from styles.json, the data or the carried file.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import styles from '../../src/data/ui/styles.json';
import { weapons } from '../../src/data/index';
import { each } from '../../src/ui/bind';
import { KEY, bind, screens } from '../../src/ui/binders/found_banner';
import { compose, parsePaint } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { rideOn } from './binders/run_screens_helpers';
import { boundBy, everyFile } from './binders/screens3_helpers';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** The time limit of a test here that reads the carried layouts, in ms (the lead's rule of Dec 4, 2026, 1:22 AM MT). Its own, named. */
const READS_FILES_MS = 60_000;

const st = styles as unknown as { hl_color: string; styles: Record<string, { treatment: string }>; treatments: Record<string, { color?: string; fill?: string }> };
type Word = Extract<Item, { kind: 'text' }>;
type Told = LayoutElement & { hl_color?: string };

function composed(file: LayoutFile): Word[] {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: true, words, nameOf, deviceScale: win.deviceScale }).items.filter((i): i is Word => i.kind === 'text');
}
/** A style drawn in one colour (the record's "plain treatments"): its treatment has no fill of layers. */
const plain = (style: string | undefined): boolean => style !== undefined && st.styles[style] !== undefined && st.treatments[st.styles[style]!.treatment]?.fill === undefined;
const SCREEN = screens[0];
const files = everyFile(SCREEN);
/** Two weapons of the data (as tests/ui/binders/found_banner.test.ts). */
const [LOAN, OTHER] = Object.keys(weapons).reverse();

describe('the words of another colour in a sentence (`hl`)', () => {
  it('the found weapon\'s banner tells its word the weapon\'s own name as the run of another colour, in the record\'s colour, whichever weapon is lent', () => {
    expect(nameOf(LOAN!)).not.toBe(nameOf(OTHER!));
    expect(files.length).toBeGreaterThan(0);
    for (const id of [LOAN!, OTHER!]) {
      const state = rideOn({ loan: id }).state;
      const sentence = words(KEY, { weapon: nameOf(id) });
      expect(sentence).toContain(nameOf(id));
      for (const { file } of files) {
        const elements = boundBy(bind, SCREEN, file, state);
        // The element's `hl` is the name shown, not the sample's: the record's breaker keeps it whole on a line too (src/ui/line-break.ts).
        const told = [...each(elements)].filter((el) => el.text_key === KEY);
        expect(told).toHaveLength(1);
        expect(told[0]!.hl).toEqual([nameOf(id)]);
        const word = composed({ ...file, elements }).filter((w) => w.text === sentence);
        expect(word).toHaveLength(1);
        expect(word[0]!.hl).toEqual({ words: [nameOf(id)], color: parsePaint((told[0] as Told).hl_color ?? st.hl_color) });
        // The run's colour is not the sentence's own: the name stands out.
        expect(word[0]!.hl!.color).not.toEqual(word[0]!.color);
      }
    }
  }, READS_FILES_MS);

  it('every carried word: the run is told where the element holds `hl` and its style is one colour, and nowhere else; an element\'s own `hl_color` comes before the styles\'', () => {
    let withHl = 0, toldHl = 0;
    for (const screen of screenFolders()) for (const { file } of layoutsOf(screen)) {
      const holds = everyElement(file).map((e) => e.el).filter((el) => (el.hl ?? []).some((h) => h !== ''));
      const all = composed(file);
      const told = all.filter((w) => w.hl !== undefined);
      withHl += holds.length;
      toldHl += told.length;
      // Never more words with a run than elements that hold one in a plain style.
      expect(told.length).toBeLessThanOrEqual(holds.filter((el) => plain(el.style)).length);
      for (const w of told) {
        expect(w.hl!.words.length).toBeGreaterThan(0);
        expect(holds.some((el) => JSON.stringify(el.hl) === JSON.stringify(w.hl!.words) && parsePaint((el as Told).hl_color ?? st.hl_color) !== null && JSON.stringify(parsePaint((el as Told).hl_color ?? st.hl_color)) === JSON.stringify(w.hl!.color))).toBe(true);
      }
    }
    expect(withHl).toBeGreaterThan(0);
    expect(toldHl).toBeGreaterThan(0);
    console.log(`THE CARRIED WORDS WITH A RUN OF ANOTHER COLOUR, MEASURED: ${withHl} elements hold hl, ${toldHl} words tell it`);
  }, READS_FILES_MS);

  it('a style drawn in layers takes no colour: its word tells no run; an element\'s own colour is the run\'s', () => {
    const { file } = files[0]!;
    const layered = Object.keys(st.styles).find((s) => !plain(s))!;
    expect(layered).toBeDefined();
    const own = st.treatments[st.styles[layered]!.treatment]!.fill!;
    const elements = structuredClone(file.elements);
    const el = [...each(elements)].find((e) => e.text_key === KEY)! as Told;
    const sentence = words(KEY, el.vars);
    el.hl_color = own;
    expect(composed({ ...file, elements }).find((w) => w.text === sentence)!.hl!.color).toEqual(parsePaint(own));
    el.style = layered;
    expect(composed({ ...file, elements }).find((w) => w.text === sentence)!.hl).toBeUndefined();
  }, READS_FILES_MS);
});
