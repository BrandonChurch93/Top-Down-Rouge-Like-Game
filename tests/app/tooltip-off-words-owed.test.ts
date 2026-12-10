// A TILE'S NAME PLATE AND THE WORDS UNDER IT (row O1750 of the keeper's list, its first half: floor reader 1's P18
// of the sideways phone, Dec 6: "the tooltip lies over the end of the gold line").
//
// MEASURED here on the plan's own moment of it, the carried files `resume_panel/tile_name_*` (the Resume panel
// with the name of its first weapon tile shown; opened at the fixed moment, so the words are the plan's sample:
// the road to a saved run's panel is not walked here): the name's plate (the kit's part `tooltip`) is laid over
// the panel, and the words the panel laid before it are told by their INK across (the letters as the breaker
// measures them, src/ui/own-words.ts `lineMeasure`, set in the word's box as its own alignment sets them) and by
// their box down. THE RULE: the plate lies on no letter of a word laid under it.
// Where it is red the red lists each word, with the px of ink under the plate. THE CURE IS NOT LAID HERE (tests
// only): the plate's place is the carried file's (`tile name, <id>`: the plan's lay) and, live, the binder's
// (src/ui/binders/resume_panel.ts). No number of the game is typed here.
import { readdirSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { pctOf } from '../../src/ui/chest-extras';
import type { Item } from '../../src/ui/compose';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { HAIR, HALVES, WINDOWS, partOf } from './hand-head';
import type { Rect } from './hand-head';
import { composed, layoutFile, makeCore } from './helpers';
import { inside, lapOf, laps, overOf, placedPx, round as px, right, same, told } from './prompt-over';

/** The time limit of a test that reads carried files alone, by its name. */
const READS_CARRIED_MS = 60_000;
const NONE = [].length;
const SCREEN = 'resume_panel';
const MOMENT = 'tile_name';
/** The plate of a name over a tile, as the kit names it (public/assets/ui/kit/register.json). */
const TOOLTIP = 'tooltip';
type Word = Extract<Item, { kind: 'text' }>;

beforeAll(async () => { await widths(); }, READS_CARRIED_MS);

describe('OWED where red: a tile\'s name plate lies on no letter of a word laid under it', () => {
  it('the Resume panel with a tile\'s name shown, on every shape the plan carries the moment for, at the three Text sizes', () => {
    const held = new Set(readdirSync(new URL(`../../src/ui/layouts/${SCREEN}/`, import.meta.url)));
    const faults: string[] = [];
    const clear: string[] = [];
    const families = new Set<string>();
    let n = NONE;
    for (const window of WINDOWS) {
      for (const scale of textScales()) {
        const core = makeCore(window);
        core.setTextSize(pctOf(scale));
        const lay = core.layout();
        const at = `${window} at ${pctOf(scale)}%`;
        // The plan carries the moment for the families it shows a name's plate on (the sideways phone alone today); the others have none to measure.
        if (!held.has(`${MOMENT}_${lay.family}${scale === textScales()[NONE] ? '' : `_t${pctOf(scale)}`}.json`)) continue;
        families.add(lay.family);
        core.openScreen(SCREEN, MOMENT);
        const items = composed(core).items;
        const plateAt = items.findIndex((it) => partOf(it) === TOOLTIP);
        expect(plateAt, `${at}: the name's plate`).toBeGreaterThan(NONE);
        const plate = items[plateAt]!.rect;
        const file = placedPx(layoutFile(SCREEN, MOMENT, lay.family, scale).elements, lay.pxPerUnit);
        let worst = Infinity;
        // The words of the panel itself: laid over the panel's shade and before the plate (what lies under the shade lies under the panel too).
        const shadeAt = overOf(core).at;
        expect(shadeAt, `${at}: the panel's shade`).toBeLessThan(plateAt);
        for (const w of items.slice(shadeAt + [at].length, plateAt).filter((it): it is Word => it.kind === 'text' && laps(it.rect, plate))) {
          const styled = file.filter((p) => p.el.style !== undefined);
          const el = (styled.find((p) => same(p.rect, w.rect)) ?? styled.filter((p) => inside(w.rect, p.rect)).sort((a, b) => a.rect.width * a.rect.height - b.rect.width * b.rect.height)[NONE])?.el;
          expect(el, `${at}: the file's element of "${w.text}" ${told(w.rect)}`).toBeDefined();
          const measure = lineMeasure(el!.style, (el as { weight?: number }).weight, el!.tracking_em);
          expect(measure, `${at}: a measure for the style ${el!.style}`).not.toBeNull();
          const fit = (w as { fit?: number }).fit ?? [w].length;
          const lines = (w as { told?: string[] }).told ?? [w.text];
          const wide = Math.max(...lines.map((line) => measure!(line, w.sizePx) * fit));
          const left = w.align === 'left' ? w.rect.x : w.align === 'right' ? right(w.rect) - wide : w.rect.x + (w.rect.width - wide) / HALVES;
          const ink: Rect = { x: left, y: w.rect.y, width: wide, height: w.rect.height };
          const under = lapOf(ink, plate);
          if (under.across > HAIR && under.down > HAIR) faults.push(`${at}: "${w.text}" (${el!.name}, ${el!.style}) ink ${px(ink.x)}..${px(right(ink))} in its box ${told(w.rect)} under the plate ${told(plate)}: ${px(under.across)} px of ink across, ${px(under.down)} px down`);
          else worst = Math.min(worst, -under.across);
        }
        if (Number.isFinite(worst)) clear.push(`${at}: ${px(worst)} px`);
        n += [scale].length;
      }
    }
    expect(n).toBe(families.size * textScales().length);
    expect(n).toBeGreaterThan(NONE);
    console.log(`tooltip-off-words: ${n} files (${[...families].join(', ')}); ${faults.length} words with ink under the plate${faults.map((f) => `\n  ${f}`).join('')}\n  a word's box under the plate and its ink clear of it by: ${clear.join('; ') || 'none'}`);
    expect(faults, 'ink of a word under the name\'s plate').toEqual([]);
  }, READS_CARRIED_MS);
});
