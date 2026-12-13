// UNDER A PROMPT THE SHADE IS WHOLE (row O1749 of the keeper's list: floor reader 3's rows 92, 93, 94 and 98 of the
// sideways phone, Dec 6: "The cards stand FULL BRIGHT; only the slot row, hint line and right column are dimmed";
// "the wallet pill stands undimmed in every one"; "The shade is not even"; "The panel ... stands over the HUD").
//
// MEASURED here, and held, on the four windows at the three Text sizes, each prompt reached by its own road:
//  (1) the page lays a shade of the styles over the WHOLE window, and all that stands over it is the prompt (its
//      panel and the seal over its top) and what the plan's carried file itself lays over its dim beside the
//      prompt (the wallet of a Buy: the file names it `wallet above the dim`); so every card of a hand, every
//      row and every word of the page beneath is composed UNDER the shade; each card of a hand stands under the
//      shade of Banish as it stood before, part for part, and nothing of the page beneath is live;
//  (2) nothing the painter seats by a depth's name (a guest of the page beneath) is seated over the shade;
//  (3) the lost controller over live play lays NO shade, and that is the plan's: its carried file holds no dim
//      (src/ui/layouts/controller_lost/ctrl_lost_live_*; src/ui/flow.ts `lostOverLive`), so the HUD stands lit;
//  (4) the Credits opened from a paused run: the carried file's dim is laid after every part of the HUD.
// What is NOT held here: the painter's own drawing of the shade (no still of the real page is made).
// No number of the game is typed here: the shades are the styles', the files are the carried ones.
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pctOf } from '../../src/ui/chest-extras';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS, WINDOWS, partOf } from './hand-head';
import type { Rect } from './hand-head';
import { composed, layoutFile, makeCore } from './helpers';
import { BANISH, CARD, LOST_OVER, ROADS, inPrompt, inside, laps, lostOverPlay, overOf, shadeOf, told } from './prompt-over';

const ALL = [...ROADS, ...LOST_OVER];

/** The time limit of a test that reads carried files alone, by its name. */
const READS_CARRIED_MS = 60_000;
const NONE = [].length;
const isDim = (el: LayoutElement): boolean => { const dim = (el as LayoutElement & { dim?: unknown }).dim; return dim !== undefined && dim !== false && dim !== null; };
const boxPx = (el: LayoutElement, px: number): Rect | null => (el.box === undefined ? null : { x: el.box[0]! * px, y: el.box[1]! * px, width: el.box[2]! * px, height: el.box[3]! * px });
/** What a carried file lays at its top over its last dim, each with its name and its box in px. */
function overTheDim(elements: readonly LayoutElement[], px: number): { name: string; rect: Rect }[] {
  const last = elements.map(isDim).lastIndexOf(true);
  return last < NONE ? [] : elements.slice(last + [last].length).flatMap((el) => { const rect = boxPx(el, px); return rect === null || el.hidden === true ? [] : [{ name: el.name, rect }]; });
}

describe('under a prompt the shade is whole: all of the page beneath is composed under it', () => {
  for (const window of WINDOWS) {
    it(`${window}: over the shade stand the prompt and what the carried file lays beside it, nothing of the page beneath`, () => {
      const seen = new Map<string, Set<string>>();
      let n = NONE;
      for (const scale of textScales()) {
        for (const road of ALL) {
          const at = `${window} at ${pctOf(scale)}%, ${road.name}`;
          const { core, before } = road.walk(window, scale);
          expect(core.screen().id, at).toBe(road.screen);
          const o = overOf(core);
          expect(o.shade, `${at}: a shade of the styles over the whole window`).not.toBeNull();
          expect(o.frame, `${at}: the prompt's panel`).not.toBeNull();
          // What the plan's file lays over its dim beside the prompt (no part of its box on the prompt), told in px as the page tells the file's boxes.
          const lay = core.layout();
          const file = layoutFile(core.screen().id, core.screen().moment ?? core.screen().id, lay.family, scale);
          const beside = overTheDim(file.elements, lay.pxPerUnit).filter((el) => !laps(el.rect, o.frame!));
          const stray = o.over.filter((it) => !inPrompt(o, it.rect) && !beside.some((el) => inside(it.rect, el.rect)));
          expect(stray.map((it) => `${it.kind === 'text' ? `"${it.text}"` : partOf(it) ?? it.kind} at ${told(it.rect)}`), `${at}: over the shade and outside the prompt (${told(o.frame!)}), not laid there by the carried file`).toEqual([]);
          for (const el of beside) if (o.over.some((it) => !inPrompt(o, it.rect) && inside(it.rect, el.rect))) seen.set(road.name, (seen.get(road.name) ?? new Set()).add(el.name));
          // Nothing the painter seats by a depth's name stands over the shade.
          expect((o.out.depths ?? []).filter((d) => d.at > o.at).map((d) => `${d.name} at ${d.at}`), `${at}: seated over the shade (it is item ${o.at})`).toEqual([]);
          // The cards of the hand are not gone and not lifted: each stands under the shade as it stood, part for part.
          if (road === BANISH) {
            const cards = before.controls.filter((c) => c.id.startsWith(CARD));
            expect(cards.length, `${at}: cards of the hand`).toBeGreaterThan(NONE);
            for (const card of cards) {
              const parts = (items: readonly Item[]): string[] => items.filter((it) => inside(it.rect, card.drawn)).map((it) => `${it.kind === 'text' ? it.text : partOf(it) ?? it.kind} ${told(it.rect)}`);
              expect(parts(before.items).length, `${at}: ${card.id}: parts of the card`).toBeGreaterThan(NONE);
              expect(parts(o.under), `${at}: ${card.id}: the card under the shade`).toEqual(parts(before.items));
            }
          }
          // And none of them is pressed through the shade.
          const pressed = o.out.controls.filter((c) => c.enabled && !inPrompt(o, c.drawn) && !beside.some((el) => inside(c.drawn, el.rect)));
          expect(pressed.map((c) => `${c.id} at ${told(c.drawn)}`), `${at}: live outside the prompt`).toEqual([]);
          n += [road].length;
        }
      }
      expect(n).toBe(textScales().length * ALL.length);
      console.log(`prompt-shade-whole: ${window}: ${n} prompts; laid over the dim beside the prompt by the carried file: ${[...seen].map(([road, names]) => `${road}: ${[...names].join(', ')}`).join('; ') || 'nothing'}`);
    }, RIDES_REAL_LOOP_MS);

    it(`${window}: the lost controller over live play lays no shade, by the plan's own file`, () => {
      for (const scale of textScales()) {
        const core = lostOverPlay(window, scale);
        const at = `${window} at ${pctOf(scale)}%`;
        const file = layoutFile(core.screen().id, core.screen().moment!, core.layout().family, scale);
        expect(file.elements.some(isDim), `${at}: ${core.screen().moment}: the carried file holds a dim`).toBe(false);
        expect(composed(core).items.filter((it) => shadeOf(it, core) !== null).length, `${at}: shades composed`).toBe(NONE);
      }
    }, RIDES_REAL_LOOP_MS);
  }

  it('the Credits opened from a run: every carried file lays its dim after all it lays of the page beneath, and the composer keeps that order', () => {
    const CREDITS = 'credits';
    const names = readdirSync(new URL(`../../src/ui/layouts/${CREDITS}/`, import.meta.url));
    let n = NONE;
    const beside = new Set<string>();
    for (const window of WINDOWS) {
      const family = makeCore(window).layout().family;
      for (const scale of textScales()) {
        const tail = `_${family}${scale === textScales()[NONE] ? '' : `_t${pctOf(scale)}`}.json`;
        for (const name of names.filter((f) => f.endsWith(tail))) {
          const moment = name.slice(NONE, -tail.length);
          const file = layoutFile(CREDITS, moment, family, scale);
          if (!file.elements.some(isDim)) continue;
          const core = makeCore(window);
          core.setTextSize(pctOf(scale));
          core.openScreen(CREDITS, moment);
          const o = overOf(core);
          const at = `${window} at ${pctOf(scale)}%, ${CREDITS}/${moment}`;
          expect(o.shade, `${at}: a shade of the styles over the whole window`).not.toBeNull();
          const lay = core.layout();
          const over = overTheDim(file.elements, lay.pxPerUnit);
          const stray = o.over.filter((it) => !inPrompt(o, it.rect) && !over.some((el) => inside(it.rect, el.rect)));
          expect(stray.map((it) => `${it.kind === 'text' ? `"${it.text}"` : partOf(it) ?? it.kind} at ${told(it.rect)}`), `${at}: over the shade, not laid over the dim by the carried file`).toEqual([]);
          for (const el of over) beside.add(`${family}: ${el.name}`);
          n += [name].length;
        }
      }
    }
    expect(n).toBeGreaterThan(NONE);
    console.log(`prompt-shade-whole: credits: ${n} carried files with a dim; laid over it: ${[...beside].join('; ') || 'nothing'}`);
  }, READS_CARRIED_MS);
});
