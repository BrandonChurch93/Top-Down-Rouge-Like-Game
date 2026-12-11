// THE BUY PROMPT'S PICTURE WELL HOLDS THE PICTURE OF THE THING ASKED (work/OWED.md O1724: "The Buy prompt's
// picture well is empty"; floor reader 1's words there, of the stills: "the well is empty on every one" of
// look_banners, look_card_frames, look_dyes and look_horse_cloth; "starter_weapon and the two found_weapon stills
// hold their picture").
//
// WHAT IS HELD, on the real core in each reference window, by the Store's own road (the Title of a returning
// profile, the Main menu, the Store), tab after tab: the first thing of the tab that can be bought is picked by
// its tile, BUY opens the prompt, and the prompt is composed as the page composes it (tests/app/helpers.ts,
// `composed`). In the picture:
//   1. the prompt is the Buy prompt's and asks for the thing picked (a guard);
//   2. the prompt's well stands (the well of the carried file, the part that holds the file's picture) (a guard);
//   3. THE WELL HOLDS A PICTURE: after the well, inside its box, something the painter draws from a file: an
//      item with `art` (a single picture by its address, src/ui/item-art.ts) or a part of the kit (`piece`).
//      A plain plate (a fill and no file) is no picture, and nothing at all is none;
//   4. where the picture is a single file, the file is the thing's own (its name is the thing's id).
//
// ON MAIN 57b00891 BY THE LINES (runner 4, Dec 10, 2026): src/ui/binders/buy_confirm.ts `showPrompt` names the
// thing's picture on the file's picture (`art/cache/<id>.webp`); src/ui/compose.ts tells a picture at a file's
// top level only where src/ui/item-art.ts `artAddress` knows its file (a weapon, an evolved form, a fusion, a
// relic, a card of supply, a stage of a mutation): "Every other picture at a file's top level is not drawn, as
// before." A look (an armour, a dye, a banner, a card frame, a horse cloth) is none of those: its well is empty.
// How the well is filled is the builder's (the cosmetics' own files, a part of the kit): nothing here asks which.
// No number of the game is typed here: the purse is the sum of the catalogue's prices, the lands and the found
// weapons are the data's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { split, thingOf } from '../../src/ui/binders/buy_confirm';
import type { BuyView } from '../../src/ui/binders/buy_confirm';
import { emptyKept, LANDS_KEPT } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { OPENS } from '../../src/ui/binders/g2/deeds';
import { BUY, ITEMS, TABS, tabControl, tileControl } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement } from '../../src/ui/layouts';
import { composed, layoutFile, makeCore, WINDOW_NAMES } from './helpers';

const SHAPES = WINDOW_NAMES.filter((name) => name !== 'note');
const HALF = 1 / 2; // a unit: a rounding to the whole pixel moves an edge by half a pixel at most
type Box = Item['rect'];
const inside = (r: Box, box: Box): boolean => r.x >= box.x - HALF && r.y >= box.y - HALF && r.x + r.width <= box.x + box.width + HALF && r.y + r.height <= box.y + box.height + HALF;
/** The name of a file without its folder and its ending. */
const stem = (address: string): string => /([^/]+)\.[^./]+$/.exec(address)?.[1] ?? address;

/**
 * A profile that can buy every thing the Store sells: a purse of all the catalogue's prices, every land's lord
 * fallen (a land's set opens when its lord falls), every found weapon revealed. Nothing is owned.
 */
const RICH: Kept = {
  ...emptyKept(),
  gold: ITEMS.reduce((sum, item) => sum + (item.price ?? 0), 0),
  clears: Object.fromEntries(LANDS_KEPT.map((land) => [land.code, land.levels.map((l) => l.level)])),
  revealed: ITEMS.filter((item) => item.lock.kind === 'reveal').map((item) => item.id),
};

const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
function press(core: Core, id: string): void {
  expect(live(core), `${core.screen().id}/${core.screen().moment ?? ''}: the control "${id}" is live`).toContain(id);
  expect(core.act(id), `${core.screen().id}: "${id}" is taken`).toBe('screen');
}

/** The Store of the rich profile in a window, by its own road from the Title of a returning profile (tests/app/reveal-flag.test.ts). */
function atStore(shape: string): Core {
  const core = makeCore(shape, undefined, undefined, RICH);
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'menu.main.store']) press(core, id);
  expect(core.screen().id).toBe(OPENS.store);
  return core;
}

/** The part of the well of the prompt's picture in the carried file showing: the last part before the picture, from the dim on, whose box holds the picture's. */
function wellPart(core: Core): string | undefined {
  const screen = core.screen();
  const { over } = split(layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family).elements);
  const at = over.findIndex((el) => el.picture !== undefined);
  if (at < 0) return undefined;
  const holds = (el: LayoutElement): boolean => {
    const [a, b] = [el.box, over[at]!.box];
    return a !== undefined && b !== undefined && a[0] <= b[0] && a[1] <= b[1] && a[0] + a[2] >= b[0] + b[2] && a[1] + a[3] >= b[1] + b[3];
  };
  return over.slice(0, at).filter((el) => el.part !== undefined && holds(el)).at(-1)?.part;
}

type Shape = Exclude<Item, { kind: 'text' }>;
const shapes = (items: Item[]): Shape[] => items.filter((item): item is Shape => item.kind !== 'text');

describe('O1724: the Buy prompt\'s picture well holds the picture of the thing asked', () => {
  for (const shape of SHAPES) {
    for (const tab of TABS) {
      it(`${shape}, the tab ${tab}: the first thing that can be bought, its prompt composed: the well holds its picture`, () => {
        const core = atStore(shape);
        if ((core.view() as StoreView).tab !== tab) press(core, tabControl(tab));
        expect((core.view() as StoreView).tab).toBe(tab);
        // The first thing of the tab that can be bought: its tile picks it, and BUY is live.
        const thing = ITEMS.filter((item) => item.tab === tab).find((item) => live(core).includes(tileControl(item.id)) && core.act(tileControl(item.id)) !== 'none' && live(core).includes(BUY));
        expect(thing, `a thing of the tab ${tab} can be bought`).toBeDefined();
        press(core, BUY);
        // 1. The prompt is the Buy prompt's, of the thing picked.
        expect(core.screen().id).toBe(OPENS.buy);
        expect(thingOf(core.view() as BuyView)).toBe(thing!.id);
        const at = `${shape}, ${core.screen().id}/${core.screen().moment ?? ''}, ${thing!.id}`;
        // 2. The prompt's well stands: the last piece of the well's part in the picture (the prompt is laid over the dim, after the Store).
        const part = wellPart(core);
        expect(part, `${at}: the carried file holds a part about its picture`).toBeDefined();
        const items = shapes(composed(core).items);
        const wellAt = items.reduce((last, item, i) => (item.piece !== undefined && item.piece.part.startsWith(part!) ? i : last), -1);
        expect(wellAt, `${at}: the well (${part}) is in the picture`).toBeGreaterThanOrEqual(0);
        const well = items[wellAt]!;
        // 3. The well holds a picture: after it, inside its box, an item's file or a part of the kit. A plain plate is none.
        const held = items.slice(wellAt + 1).filter((item) => inside(item.rect, well.rect) && (item.art !== undefined || item.piece !== undefined));
        expect(held.map((item) => item.art?.address ?? item.piece?.part), `${at}: what the well holds (a picture's file or a part of the kit)`).not.toEqual([]);
        // 4. A single file in the well is the thing's own.
        const files = held.flatMap((item) => (item.art === undefined ? [] : [stem(item.art.address)]));
        expect(files, `${at}: the single files in the well are the thing's`).toEqual(files.map(() => thing!.id));
      });
    }
  }
});
