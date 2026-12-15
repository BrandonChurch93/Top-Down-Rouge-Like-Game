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
//
// ONE WINDOW LAYS THE PAUSE LESS ITS HEAD'S WORD, AND THAT IS THE BUILD'S OWN LAY TOO (the keeper's row O2659; the
// lead's ruling s2ao of Dec 10, 2026, 1:57 PM MT, as pipeline/compose/lower.py l.3 quotes it: "the build composes
// those twelve prompts lower as files of its own, each named not approved, carried in place of the planning's for
// those windows alone"). Where no lower form of a prompt holds in the room under the dimmed head, the prompt stands
// where its module lays it and the page under it "leaves out whole the word of its head that the seal would cut,
// and the word's rule with it" (pipeline/compose/lower.py l.160, HEAD_OUT; pipeline/compose/moments/leave_prompt.py
// l.8 to l.11: the Leave prompt on the sideways phone at the largest Text size). Held here, and nothing wider:
//  (3) a file may lay the dialog without its head's word only where the ledger of the carried files says it stands
//      in place of the planning's (src/ui/layouts/MANIFEST.json `inPlaceOf`); every other file lays it head and all;
//  (4) on the page of such a window the Pause under the shade is the Pause before the press, in its order, less
//      pieces the prompt's seal would lie on, a word and a piece of its rule among them; in every other window it
//      is the Pause part for part, as (2) says; and after Cancel the Pause stands whole again in every window.
// No number of the game is typed here.
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed, Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import manifest from '../../src/ui/layouts/MANIFEST.json';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_REAL_LOOP_MS, WINDOWS, partOf } from './hand-head';
import { composed, layoutFile, makeCore, stepTo } from './helpers';
import { OVER_PAUSE, inPrompt, laps, overOf, told } from './prompt-over';

/** The time limit of a test that reads carried files alone, by its name. */
const READS_CARRIED_MS = 60_000;
const NONE = [].length;
const TITLE = 'title';
const PAUSE = 'pause';
/** The word the Pause's key legend pairs with the key that resumes, and the word a prompt's file lays in its box (row O3076: under a prompt that key cancels the prompt). */
const RESUME = 'run.pause.resume';
const CANCEL = 'run.pause.leave_cancel';
const isDim = (el: LayoutElement): boolean => { const dim = (el as LayoutElement & { dim?: unknown }).dim; return dim !== undefined && dim !== false && dim !== null; };
const deep = (els: readonly LayoutElement[]): LayoutElement[] => els.flatMap((el) => [el, ...deep(el.children ?? [])]);
const parts = (items: readonly Item[]): string[] => items.map((it) => `${it.kind === 'text' ? `"${it.text}"` : partOf(it) ?? it.kind} ${told(it.rect)}`);
/** The name a carried file of a moment has in its screen's folder, for a shape and a Text size. */
const fileOf = (moment: string, family: string, scale: number): string => `${moment}_${family}${scale === textScales()[NONE] ? '' : `_t${pctOf(scale)}`}.json`;
/** Every carried file of a screen's moment: the four shapes at the three Text sizes. */
function carried(screen: string, moment: string): { name: string; file: LayoutFile }[] {
  const families = [...new Set(WINDOWS.map((w) => makeCore(w).layout().family))];
  const held = new Set(readdirSync(new URL(`../../src/ui/layouts/${screen}/`, import.meta.url)));
  return families.flatMap((family) => textScales().flatMap((scale) => {
    const name = fileOf(moment, family, scale);
    return held.has(name) ? [{ name: `${screen}/${name}`, file: layoutFile(screen, moment, family, scale) }] : [];
  }));
}
/** Whether a carried file stands in place of the planning's, by the ledger of the carried files (row O2659: the build's own, named not approved). */
const standsInPlace = (name: string): boolean => (manifest as unknown as { files: Record<string, { inPlaceOf?: string }> }).files[name]?.inPlaceOf !== undefined;
/** The head words a file lays in sight between its last two dims (the dialog's) and over the last (the prompt's). */
function heads(name: string, file: LayoutFile): { dialog: number; prompt: number } {
  const dims = file.elements.flatMap((el, i) => (isDim(el) ? [i] : []));
  expect(dims.length, `${name}: dims at the file's top`).toBeGreaterThan([name].length);
  const last = dims[dims.length - [name].length]!;
  const before = dims[dims.length - [name, name].length]!;
  const head = (els: readonly LayoutElement[]): number => deep(els).filter((el) => el.style === TITLE && el.hidden !== true).length;
  return { dialog: head(file.elements.slice(before, last)), prompt: head(file.elements.slice(last)) };
}

describe('a prompt over the Pause: the plan lays both, and the page draws what the plan lays', () => {
  it('every carried file of the Leave prompt, the Restart confirm and the discard prompt lays the dialog between two dims and the prompt over the second; the dialog\'s head word is out only in a file that stands in place of the planning\'s', () => {
    const PROMPTS = [...OVER_PAUSE.map((r) => ({ screen: r.screen, moment: r.screen })), { screen: 'resume_panel', moment: 'discard_prompt' }];
    const counted: string[] = [];
    const headOut: string[] = [];
    for (const { screen, moment } of PROMPTS) {
      const files = carried(screen, moment);
      expect(files.length, `${screen}/${moment}: carried files`).toBe(WINDOWS.length * textScales().length);
      for (const { name, file } of files) {
        const { dialog, prompt } = heads(name, file);
        // The planning's own lay holds the dialog head and all; the build's file in its place may leave the word out (row O2659).
        if (!standsInPlace(name)) expect(dialog, `${name}: head words of a dialog between the two dims`).toBeGreaterThan(NONE);
        else if (dialog === NONE) headOut.push(name);
        expect(prompt, `${name}: head words of the prompt over the second dim`).toBeGreaterThan(NONE);
      }
      counted.push(`${screen}/${moment}: ${files.length} files`);
    }
    console.log(`prompt-over-dialog: the plan lays both in ${counted.join('; ')}; the dialog's head word is out in ${headOut.length} that stand in place: ${headOut.join(', ')}`);
  }, READS_CARRIED_MS);

  for (const window of WINDOWS) {
    it(`${window}: the Pause stands under the prompt's shade as it stood, nothing of it live, and stands again when the prompt goes`, () => {
      let n = NONE;
      const left: string[] = [];
      for (const scale of textScales()) {
        for (const road of OVER_PAUSE) {
          const at = `${window} at ${pctOf(scale)}%, ${road.name}`;
          const { core, before } = road.walk(window, scale);
          const o = overOf(core);
          expect(o.shade, `${at}: the prompt's shade`).not.toBeNull();
          // What of the Pause before the press is not under the shade, the two read in their order.
          const under = parts(o.under);
          const out: Item[] = [];
          // Row O3076: the one word of the Pause that reads otherwise under a prompt, in the same box: where the Pause's key
          // legend says RESUME beside its key, the prompt's file says the prompts' Cancel, which is what that key does there.
          const said = (it: Item): Item => (it.kind === 'text' && it.text === words(RESUME) ? { ...it, text: words(CANCEL) } : it);
          const renamed: Item[] = [];
          let met = NONE;
          for (const it of before.items) {
            if (parts([it])[NONE] === under[met]) met += [it].length;
            else if (parts([said(it)])[NONE] === under[met]) { met += [it].length; renamed.push(it); }
            else out.push(it);
          }
          expect(under, `${at}: under the prompt's shade, against the Pause before the press less ${parts(out).join(' | ')}`).toEqual(parts(before.items.filter((it) => !out.includes(it)).map((it) => (renamed.includes(it) ? said(it) : it))));
          // At most the one word of the legend is renamed, and none where the window lays no key legend.
          expect(renamed.length, `${at}: words of the Pause that read otherwise under the prompt (${parts(renamed).join(' | ')})`).toBeLessThanOrEqual([road].length);
          // A piece is out only where the window's carried file leaves the dialog's head word out, and that only in a
          // file that stands in place (row O2659); then each piece out is one the prompt's seal would lie on, a word
          // and a piece of its rule among them. Everywhere else the Pause stands part for part.
          const name = `${road.screen}/${fileOf(road.screen, core.layout().family, scale)}`;
          const wordOut = standsInPlace(name) && heads(name, layoutFile(road.screen, road.screen, core.layout().family, scale)).dialog === NONE;
          if (!wordOut) expect(parts(out), `${at}: of the Pause before the press, not under the shade (${name} lays the head)`).toEqual([]);
          else {
            expect(parts(out.filter((it) => !o.seals.some((seal) => laps(seal, it.rect)))), `${at}: out from under the shade and not under the prompt's seal`).toEqual([]);
            expect(out.filter((it) => it.kind === 'text').length, `${at}: words out with the head (${parts(out).join(' | ')})`).toBeGreaterThan(NONE);
            expect(out.filter((it) => it.kind !== 'text').length, `${at}: pieces of the word's rule out with it (${parts(out).join(' | ')})`).toBeGreaterThan(NONE);
            left.push(`${at}: ${parts(out).join(' | ')}`);
          }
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
      console.log(`prompt-over-dialog: ${window}: the Pause under a prompt less its head's word in ${left.length} of ${n}${left.length > NONE ? `: ${left.join('; ')}` : ''}`);
    }, RIDES_REAL_LOOP_MS);
  }
});
