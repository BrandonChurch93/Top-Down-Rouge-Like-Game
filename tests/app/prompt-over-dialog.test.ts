// A PROMPT OVER THE PAUSE: BOTH ARE DRAWN, AND THAT IS THE PLAN'S OWN LAY (row O1720 of the keeper's list; the
// lead's ruling of Dec 6, 2026, 2:20 AM MT, as floor reader 3 quotes it: "one panel at a time: while a prompt
// stands over a dialog (leave over Pause, restart over Pause, resume over the Title), the dialog under it is not
// drawn, and it stands again when the prompt goes; the apps builder builds it red first for T51 unless a layout
// of the plan shows both on purpose (he says which, if any)").
//
// MEASURED here, and held:
//  (1) THE PLAN SHOWS BOTH: every carried file of the Leave prompt and of the Restart confirm (four shapes, three
//      Text sizes) lays the Pause dialog itself, head and all, between two dims, and the prompt over the second
//      (game-plan/LEAD-RULINGS.md LR498 (1): each screen's arrangement "is that of its composed layouts";
//      game-plan/rulings/LR511.md l.177 (ah), "A prompt over its parent": "the prompt's parts share the air").
//      The Resume panel's discard prompt likewise lays the Title, the panel and the prompt, with two dims.
//  (2) THE PAGE DRAWS WHAT THE FILE LAYS: with a prompt up, the Pause stands under the prompt's shade as it stood
//      before the press, part for part; nothing of it is live; and when the prompt goes (Cancel) the Pause stands
//      again as it stood.
// Which of the two the game shall show was the app's builder's to say (the ruling's own exception), and he said it
// (his mail of Dec 10, 2026, 3:51 AM MT): "THE PLAN SHOWS BOTH ON PURPOSE". The red of the ruling's other reading
// is dropped and stands in no head; it is kept as its sha, 5edf722e.
// No number of the game is typed here.
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed, Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS, WINDOWS, partOf } from './hand-head';
import { composed, layoutFile, makeCore, stepTo } from './helpers';
import { OVER_PAUSE, inPrompt, overOf, told } from './prompt-over';

/** The time limit of a test that reads carried files alone, by its name. */
const READS_CARRIED_MS = 60_000;
const NONE = [].length;
const TITLE = 'title';
const PAUSE = 'pause';
const isDim = (el: LayoutElement): boolean => { const dim = (el as LayoutElement & { dim?: unknown }).dim; return dim !== undefined && dim !== false && dim !== null; };
const deep = (els: readonly LayoutElement[]): LayoutElement[] => els.flatMap((el) => [el, ...deep(el.children ?? [])]);
const parts = (items: readonly Item[]): string[] => items.map((it) => `${it.kind === 'text' ? `"${it.text}"` : partOf(it) ?? it.kind} ${told(it.rect)}`);
/** Every carried file of a screen's moment: the four shapes at the three Text sizes. */
function carried(screen: string, moment: string): { name: string; file: LayoutFile }[] {
  const families = [...new Set(WINDOWS.map((w) => makeCore(w).layout().family))];
  const held = new Set(readdirSync(new URL(`../../src/ui/layouts/${screen}/`, import.meta.url)));
  return families.flatMap((family) => textScales().flatMap((scale) => {
    const name = `${moment}_${family}${scale === textScales()[NONE] ? '' : `_t${pctOf(scale)}`}.json`;
    return held.has(name) ? [{ name: `${screen}/${name}`, file: layoutFile(screen, moment, family, scale) }] : [];
  }));
}

describe('a prompt over the Pause: the plan lays both, and the page draws what the plan lays', () => {
  it('every carried file of the Leave prompt, the Restart confirm and the discard prompt lays the dialog between two dims and the prompt over the second', () => {
    const PROMPTS = [...OVER_PAUSE.map((r) => ({ screen: r.screen, moment: r.screen })), { screen: 'resume_panel', moment: 'discard_prompt' }];
    const counted: string[] = [];
    for (const { screen, moment } of PROMPTS) {
      const files = carried(screen, moment);
      expect(files.length, `${screen}/${moment}: carried files`).toBe(WINDOWS.length * textScales().length);
      for (const { name, file } of files) {
        const dims = file.elements.flatMap((el, i) => (isDim(el) ? [i] : []));
        expect(dims.length, `${name}: dims at the file's top`).toBeGreaterThan([name].length);
        const last = dims[dims.length - [name].length]!;
        const before = dims[dims.length - [name, name].length]!;
        const head = (els: readonly LayoutElement[]): number => deep(els).filter((el) => el.style === TITLE && el.hidden !== true).length;
        expect(head(file.elements.slice(before, last)), `${name}: head words of a dialog between the two dims`).toBeGreaterThan(NONE);
        expect(head(file.elements.slice(last)), `${name}: head words of the prompt over the second dim`).toBeGreaterThan(NONE);
      }
      counted.push(`${screen}/${moment}: ${files.length} files`);
    }
    console.log(`prompt-over-dialog: the plan lays both in ${counted.join('; ')}`);
  }, READS_CARRIED_MS);

  for (const window of WINDOWS) {
    it(`${window}: the Pause stands under the prompt's shade as it stood, nothing of it live, and stands again when the prompt goes`, () => {
      let n = NONE;
      for (const scale of textScales()) {
        for (const road of OVER_PAUSE) {
          const at = `${window} at ${pctOf(scale)}%, ${road.name}`;
          const { core, before } = road.walk(window, scale);
          const o = overOf(core);
          expect(o.shade, `${at}: the prompt's shade`).not.toBeNull();
          expect(parts(o.under), `${at}: under the prompt's shade, against the Pause before the press`).toEqual(parts(before.items));
          const liveNow = o.out.controls.filter((c) => c.enabled);
          expect(liveNow.length, `${at}: live controls`).toBeGreaterThan(NONE);
          expect(liveNow.filter((c) => !inPrompt(o, c.drawn)).map((c) => c.id), `${at}: live outside the prompt`).toEqual([]);
          expect(liveNow.filter((c) => before.controls.some((b) => b.id === c.id)).map((c) => c.id), `${at}: controls of the Pause still live`).toEqual([]);
          // The prompt goes by its Cancel: the one live control that ends nothing and leaves the Pause.
          const back = liveNow.filter((c) => c.id.endsWith('cancel'));
          expect(back.length, `${at}: the prompt's Cancel among ${liveNow.map((c) => c.id).join(', ')}`).toBe([road].length);
          core.act(back[NONE]!.id);
          stepTo(core, PAUSE);
          const again: Composed = composed(core);
          expect(parts(again.items), `${at}: the Pause again`).toEqual(parts(before.items));
          n += [road].length;
        }
      }
      expect(n).toBe(textScales().length * OVER_PAUSE.length);
    }, RIDES_REAL_LOOP_MS);
  }
});
