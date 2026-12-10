// EVERY READY CHANGE OF A CHEST CAN BE CHOSEN (the finding of Dec 10, 2026: with three changes ready the choice
// lays two cards, nothing scrolls and the third cannot be chosen).
//   game-plan/LEAD-RULINGS.md LR360: "The choice shows every ready change and `Not now`, with no cap (exact rules
//   D3). ... Three or more are shown whole wherever they fit after the give-ups ...; where they do not, the cards
//   scroll along their own run (down where they are stacked, across where they stand side by side), whole cards
//   with one cut card to show there is more, and `Not now` with its helper stays fixed outside the scroll."
//   The same row, as LR495 changed it: "One or two ready changes never scroll; three or more keep the scroll of
//   this ruling."
// Held here, on the page's own composing (tests/app/helpers.ts `composed`), in the four windows at every Text size,
// for every count of changes from one more than the two-changes file has cards up to the weapons a build holds:
//   1. every choice has a card that takes a press (`card:<place>`, src/app/game.ts `cardOf`);
//   2. a card the window cuts or hides stands in a list that scrolls and stands whole once the list is moved to
//      where the composing says (`Control.reach`), and then it says the name of its change;
//   3. where the cards scroll, a card is cut at rest, so that there is seen to be more;
//   4. NOT NOW stands outside every list and where it stood, wherever the cards stand;
//   5. one and two changes scroll nothing;
//   6. a card laid past the file's own (src/ui/binders/g2/card-run.ts) stands in the lane of the file's cards, the
//      file's gap after the card before it, and no card of the file stands elsewhere on the window than its file
//      lays it.
// No number of the game and no word of it is typed: the changes are the data's, the counts are read from the
// carried two-changes file and from the settings, the windows from the capture's own table.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { fusions, settingNumber, settingNumbers, weapons } from '../../../src/data/index';
import type { DataId } from '../../../src/sim/contract/index';
import { bound } from '../../../src/ui/bound';
import { changeName, changeOf } from '../../../src/ui/binders/evolve_fuse_choice';
import { runOf } from '../../../src/ui/binders/g2/card-run';
import { pctOf } from '../../../src/ui/chest-extras';
import type { Composed, Control } from '../../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { textScales } from '../../../src/ui/window-rule';
import type { Rect } from '../../../src/ui/window-rule';
import { composed, layoutFile, makeCore } from '../../app/helpers';
import { FAMILIES, G2_READS_FILES_MS } from './g2-kit';

const sized = showcase.windows as unknown as Record<string, { width?: number } | string>;
const WINDOWS = Object.keys(sized).filter((name) => typeof sized[name] === 'object');
const SCREEN = 'evolve_fuse_choice';
const TWO = 'choice_two_changes';
const CARD = /^card:(\d+)$/;
const NOT_NOW = 'run.chest.not_now';
/** The changes of the data, an evolution and a fusion by turns while both last. */
const EVOLVED = Object.keys(weapons).map((id) => weapons[id]!.armoury['Evolved ID']).filter((id): id is DataId => id !== undefined && id !== '');
const FUSED = Object.keys(fusions);
const CHANGES: DataId[] = [];
for (let i = 0; i < Math.max(EVOLVED.length, FUSED.length); i++) { if (EVOLVED[i] !== undefined) CHANGES.push(EVOLVED[i]!); if (FUSED[i] !== undefined) CHANGES.push(FUSED[i]!); }
/** The cards the two-changes file lays, by their names (a narrow file names one twice). */
const TWO_CARDS = new Set(layoutFile(SCREEN, TWO, FAMILIES[0]!).elements.filter((el) => el.name.startsWith('card ')).map((el) => el.name)).size;
/** One more than that file holds, the one after, and as many as a build holds weapons. */
const MANY = [...new Set([TWO_CARDS + 1, TWO_CARDS + 2, settingNumbers('slot_counts')[0]!])].filter((n) => n > TWO_CARDS && n <= CHANGES.length);
const FEW = Array.from({ length: TWO_CARDS }, (_, i) => i + 1);

const inside = (a: Rect, b: Rect): boolean => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
const plain = (s: string): string => s.replace(/\s+/g, ' ').trim().toLowerCase();
const cardsOf = (c: Composed, place: number): Control[] => c.controls.filter((k) => CARD.exec(k.id)?.[1] === String(place));
const whole = (k: Control): boolean => k.enabled && !k.unseen && k.stop === undefined;

/** A ride with a chest open on its choice of `choices`. */
function choiceOf(window: string, scale: number, choices: DataId[]): ReturnType<typeof makeCore> {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const id = state.field.chests.length;
  state.field.chests.push({ id, pos: { ...state.rider.pos }, source: 'elite', baseGold: settingNumber('war_chest_gold'), opened: false, touched: true });
  state.run.overlay = { kind: 'chest', chestId: id, stage: 'choice', count: choices.length, choices, places: [], redraws: 0, inputFrom: state.run.gateTick };
  return core;
}

describe('every ready change of a chest can be chosen', () => {
  it('the data holds more changes than the two-changes file has cards', () => {
    expect(TWO_CARDS).toBeGreaterThan(0);
    expect(MANY.length).toBeGreaterThan(0);
    expect(CHANGES.every((id) => changeOf(id) !== null)).toBe(true);
  });

  it.each(WINDOWS)('%s: more changes than two cards, at every Text size', (window) => {
    const faults: string[] = [];
    let seen = 0;
    let moved = 0;
    for (const scale of textScales()) for (const count of MANY) {
      const choices = CHANGES.slice(0, count);
      const core = choiceOf(window, scale, choices);
      const where = `${window} Text ${pctOf(scale)}, ${count} changes ready, on ${core.screen().moment}`;
      const rest = composed(core);
      const skip = rest.controls.filter((k) => k.id === NOT_NOW);
      if (skip.length !== 1 || !whole(skip[0]!) || skip[0]!.list !== undefined) faults.push(`${where}: NOT NOW is ${skip.length} controls, whole ${skip.map(whole).join()}, in the list ${skip.map((k) => k.list).join()}`);
      let cutAtRest = 0;
      choices.forEach((id, place) => {
        const at = cardsOf(rest, place).filter((k) => k.enabled);
        if (at.length === 0) { faults.push(`${where}: the change ${place + 1} of ${count} (${id}) has no card that takes a press`); return; }
        seen += 1;
        const name = plain(changeName(changeOf(id)!));
        const says = (c: Composed, k: Control): boolean => c.items.some((item) => item.kind === 'text' && plain(item.text) === name && inside(item.rect, k.drawn));
        if (at.some((k) => k.stop !== undefined || (k.unseen && rest.scrolls.some((s) => s.name === k.list && inside(k.drawn, s.rect))))) cutAtRest += 1;
        const here = at.find(whole);
        if (here !== undefined) { if (!says(rest, here)) faults.push(`${where}: the card of the change ${place + 1} does not say its name`); return; }
        // Cut or out of sight: its list is moved to where the composing says.
        const far = at.find((k) => k.list !== undefined && k.reach !== undefined);
        if (far === undefined) { faults.push(`${where}: the card of the change ${place + 1} is not whole and no list brings it`); return; }
        moved += 1;
        const then = composed(core, { [far.list!]: far.reach! });
        const now = cardsOf(then, place).find(whole);
        if (now === undefined) { faults.push(`${where}: the card of the change ${place + 1} is not whole with "${far.list}" moved to ${far.reach}`); return; }
        if (!says(then, now)) faults.push(`${where}: the card of the change ${place + 1}, brought into sight, does not say its name`);
        const stays = then.controls.filter((k) => k.id === NOT_NOW)[0];
        if (stays === undefined || skip[0] === undefined || stays.drawn.x !== skip[0].drawn.x || stays.drawn.y !== skip[0].drawn.y) faults.push(`${where}: NOT NOW moves with "${far.list}"`);
      });
      if (rest.scrolls.length > 0 && cutAtRest === 0) faults.push(`${where}: the cards scroll and none is cut at rest`);
      if (rest.scrolls.length === 0 && choices.some((_, place) => !cardsOf(rest, place).some(whole))) faults.push(`${where}: a card is not whole and nothing scrolls`);
    }
    console.log(`many changes ready, ${window}: ${seen} cards, ${moved} brought into sight by their list, ${faults.length} faults`);
    expect(seen).toBeGreaterThan(0);
    expect(faults.length, faults.slice(0, 12).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);

  it.each(WINDOWS)('%s: as many changes as the two-changes file has cards, and fewer, scroll nothing', (window) => {
    const faults: string[] = [];
    for (const scale of textScales()) for (const count of FEW) {
      const core = choiceOf(window, scale, CHANGES.slice(0, count));
      const rest = composed(core);
      const where = `${window} Text ${pctOf(scale)}, ${count} ready, on ${core.screen().moment}`;
      if (rest.scrolls.length > 0) faults.push(`${where}: ${rest.scrolls.map((s) => s.name).join()} scrolls`);
      for (let place = 0; place < count; place++) if (!cardsOf(rest, place).some(whole)) faults.push(`${where}: the card of the change ${place + 1} is not whole`);
    }
    expect(faults.length, faults.slice(0, 12).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);

  it.each(WINDOWS)('%s: the cards laid past the file\'s own keep its lane and its gap, and the file\'s cards their place', (window) => {
    const faults: string[] = [];
    let grown = 0;
    const isCard = (el: LayoutElement): boolean => el.name.startsWith('card ');
    /** The cards of the run with their place on the window: a window's own corner added to its cards'. */
    const placed = (elements: LayoutElement[]): number[][] => {
      const run = runOf(elements, isCard);
      if (run === null) return [];
      const [x, y] = run.window?.box ?? [0, 0];
      return run.cards.map((card) => [card.box![0]! + x!, card.box![1]! + y!, card.box![2]!, card.box![3]!]);
    };
    for (const scale of textScales()) for (const count of MANY) {
      const core = choiceOf(window, scale, CHANGES.slice(0, count));
      const screen = core.screen();
      const family = core.layout().family;
      const file = layoutFile(screen.id, screen.moment!, family, scale);
      const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, family, scale); } catch { return null; } };
      const laid = bound(screen.id, file, core.state(), core.ui(), true, sibling, core.view());
      const was = placed(file.elements);
      const now = placed(laid.elements);
      const where = `${window} Text ${pctOf(scale)}, ${count} changes ready, on ${screen.moment}`;
      if (now.length !== count) { faults.push(`${where}: the run holds ${now.length} cards`); continue; }
      was.forEach((box, i) => { if (box.some((n, k) => n !== now[i]![k])) faults.push(`${where}: the file's card ${i + 1} stands at ${now[i]!.join()}, not at the file's ${box.join()}`); });
      const down = was[1]![1]! >= was[0]![1]! + was[0]![3]!;
      const [at, size, across, breadth] = down ? [1, 3, 0, 2] : [0, 2, 1, 3];
      const gap = was[was.length - 1]![at]! - (was[was.length - 2]![at]! + was[was.length - 2]![size]!);
      for (let i = was.length; i < now.length; i++) {
        grown += 1;
        const has = now[i]![at]! - (now[i - 1]![at]! + now[i - 1]![size]!);
        if (has !== gap) faults.push(`${where}: the card ${i + 1} stands ${has} after the card before it; the file keeps ${gap}`);
        if (!was.some((box) => box[across] === now[i]![across] && box[breadth] === now[i]![breadth] && box[size] === now[i]![size])) faults.push(`${where}: the card ${i + 1} (${now[i]!.join()}) is of no card of the file`);
      }
    }
    console.log(`the cards past the file's own, ${window}: ${grown} cards, ${faults.length} faults`);
    expect(grown).toBeGreaterThan(0);
    expect(faults.length, faults.slice(0, 12).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);
});
