// The items' pictures on the run's screens are the run's own (the lead's BUILD-36B point 5: "their binding to the
// screens (the HUD's slots, the cards, the Victory and Defeat rows, the Codex)"; work/OWED.md O798). A composed
// file shows its sample's items; the binder gives each place the item the run holds there: a card its item and
// its partners, a slot and a row of the build what the knight carries, a row of the damage its weapon. Before
// this the built page drew the sample's picture beside the run's name (SEEN, Dec 3, 2026: Pause's second row
// "Knight's Lance" with the Greatsword's picture; the card "Troll's Heart" with the Whetstone's).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { weapons } from '../../src/data/index';
import { bound } from '../../src/ui/bound';
import { each, kids, named } from '../../src/ui/bind';
import { chosenIn, controlOf, entries, screens as CODEX, tilesOf } from '../../src/ui/binders/codex_armoury';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { partnerItems } from '../../src/ui/card-lines';
import { isFace } from '../../src/ui/hand-face';
import { itemAddress, itemOf, shownItem } from '../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import type { Core } from '../../src/app/core';
import { composed, layoutFile, makeCore, stepTo, toHand, WINDOW_NAMES, toDefeat } from './helpers';
import showcase from '../../config/showcase.json';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const pctOf = (scale: number): number => Math.round(scale * 100);

/** The file of the screen that stands, as it is carried, and as the binder leaves it. */
function files(core: Core): { own: LayoutFile; laid: LayoutFile } {
  const screen = core.screen();
  const scale = textScales().find((s) => pctOf(s) === core.store.textSizePct()) ?? textScales()[0]!;
  const own = layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, scale);
  const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, core.layout().family, scale); } catch { return null; } };
  // The screens are read with no lesson facts of the app: under a lesson's plate a first hand draws no strip of
  // the build (row O2750; src/ui/binders/first-hand-lesson.ts, PICK H10). This file's subject is the pictures.
  const { lesson: _lesson, ...ui } = core.ui() as ReturnType<Core['ui']> & { lesson?: unknown };
  return { own, laid: bound(screen.id, structuredClone(own), core.state(), ui, true, sibling, core.view()) };
}
/** The items the pictures under an element name, in the file's order (a picture of no item is left out). */
const itemsIn = (el: LayoutElement): string[] => [...each([el])].filter((k) => k.hidden !== true && k.picture !== undefined).map((k) => itemOf(k.picture!)).filter((id): id is string => id !== null);
const shown = (elements: LayoutElement[], test: (el: LayoutElement) => boolean): LayoutElement[] => [...each(elements)].filter((el) => el.hidden !== true && test(el));
/** The build as its slots show it: the weapons, then the relics. */
const carried = (core: Core): string[] => { const b = core.state()!.build; return [...b.weapons, ...b.relics].map(shownItem); };
/** The Armoury's screen and the pane of its chosen entry (src/ui/binders/codex_armoury.ts). */
const ARMOURY = CODEX[0];
const DETAIL = 'detail';
const SLOT = /^(weapon|relic) slot \d+$/;
/** The strip of the build over a hand's cards: its slots are its children. */
const STRIP = 'build strip';
const CARD = /^card /;
/** A partner's small picture: at the foot of a carried card; beside the well of a card a script has laid (`<own> evo N`, src/ui/hand-face.ts). */
const FOOT_PICTURE = / foot \d+ picture \d+$| evo \d+$/;

/**
 * What a hand shows: each card's own picture and its partners', and the strip's slots. A HAND A SCRIPT HAS LAID
 * (src/ui/laid/level_up/, served by the page's door on the phone held on its side: the lead's cm260 of Dec 13,
 * 2026) lays no strip of its own: the build's rows are the HUD's own slots, lit over the dim (kit/addenda/037,
 * l.78 and l.132, rule 6; tests/ui/lay-hand.test.ts), and what is carried is asked of them. All that is asked of a carried hand is
 * asked of a laid one.
 */
function handShows(core: Core): { cards: string[][]; feet: string[][]; strip: string[] } {
  const { laid } = files(core);
  const cards = shown(laid.elements, (el) => el.role === 'row' && CARD.test(el.name));
  return {
    cards: cards.map((card) => kids(card).filter((k) => k.hidden !== true && !FOOT_PICTURE.test(k.name)).flatMap(itemsIn)),
    feet: cards.map((card) => kids(card).filter((k) => k.hidden !== true && FOOT_PICTURE.test(k.name)).flatMap(itemsIn)),
    strip: shown(laid.elements, (el) => (cards.some(isFace) ? SLOT.test(el.name) : el.name === STRIP)).flatMap(itemsIn),
  };
}
function handOwes(core: Core): { cards: string[][]; feet: string[][]; strip: string[] } {
  const overlay = core.state()!.run.overlay!;
  if (overlay.kind !== 'hand') throw new Error(overlay.kind);
  const isItem = (c: { kind: string; item: string | null }): c is { kind: 'weapon' | 'relic'; item: string } => c.item !== null && (c.kind === 'weapon' || c.kind === 'relic');
  return {
    cards: overlay.cards.map((c) => (isItem(c) ? [c.item] : [])),
    feet: overlay.cards.map((c) => (isItem(c) ? partnerItems(c.kind, c.item) : [])),
    strip: carried(core),
  };
}

describe('the items\' pictures on the run\'s screens are the run\'s own', () => {
  for (const window of WINDOWS) {
    it(`${window}: the hand's cards show their items and their partners, the strip what is carried; then the HUD's slots, a second hand, Pause's rows and Defeat's rows`, () => {
      const core = makeCore(window);
      toHand(core);
      // The first hand.
      const first = handOwes(core);
      expect(first.cards.flat().length).toBeGreaterThan(0);
      expect(handShows(core)).toEqual(first);
      // RED CONTROL: the file as it is carried shows its sample's items, which are not this hand's (so the binder moved them).
      const sample = shown(files(core).own.elements, (el) => el.role === 'row' && CARD.test(el.name)).map((card) => kids(card).filter((k) => !FOOT_PICTURE.test(k.name)).flatMap(itemsIn));
      expect(sample).not.toEqual(first.cards);
      // A card picked: the HUD's slots show what is carried now.
      const picked = first.cards.findIndex((c) => c.length > 0);
      core.act(`card:${picked}`);
      stepTo(core, 'hud');
      const held = carried(core);
      expect(held).toContain(first.cards[picked]![0]);
      expect(shown(files(core).laid.elements, (el) => SLOT.test(el.name)).flatMap(itemsIn)).toEqual(held);
      // The second hand: the strip shows both, each by its own picture.
      stepTo(core, 'level_up');
      expect(handShows(core)).toEqual(handOwes(core));
      expect(new Set(handShows(core).strip).size).toBe(held.length);
      const overlay = core.state()!.run.overlay!;
      while (core.state()!.run.gateTick < (overlay as { inputFrom: number }).inputFrom) core.step();
      core.act(`card:${handOwes(core).cards.findIndex((c) => c.length > 0)}`);
      stepTo(core, 'hud');
      // Pause: a row for each thing carried, in the build's order.
      core.act('pause');
      core.step();
      expect(core.screen().id).toBe('pause');
      expect(shown(files(core).laid.elements, (el) => el.name.startsWith('row ')).map(itemsIn)).toEqual(carried(core).map((id) => [id]));
      // Defeat: a row for each weapon that dealt damage, the most first.
      toDefeat(core);
      expect(core.screen().id).toBe('defeat');
      const state = core.state()!;
      const dealt = Object.entries(state.stats.damageByWeapon).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([item]) => item);
      expect(dealt.length).toBeGreaterThan(0);
      const rows = shown(files(core).laid.elements, (el) => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0);
      expect(rows.length, 'the damage rows the Defeat shows: more than none').toBeGreaterThan(0); // row O4171: the premise of the line below
      expect(rows.map(itemsIn)).toEqual(dealt.slice(0, rows.length).map((item) => [shownItem(state.build.weapons.find((s) => s.item === item) ?? { item })]));
    });
  }

  it('a weapon that has evolved is shown by its evolved form\'s picture; any other thing by its own', () => {
    const [id, row] = Object.entries(weapons)[0]!;
    const evolved = row.armoury['Evolved ID']!;
    expect(evolved).not.toBe(id);
    expect(itemOf(`art/cache/${evolved}.webp`)).toBe(evolved);
    expect(shownItem({ item: id, form: 'evolved' })).toBe(evolved);
    expect(shownItem({ item: id, form: 'base' })).toBe(id);
    expect(shownItem({ item: id })).toBe(id);
    expect(shownItem({ item: id, form: 'fusion' })).toBe(id);
  });
});

/** A core of an account with Main's earned doors open, after the presses of a road from the Title. */
function atEnd(window: string, presses: readonly string[]): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.openScreen('title', 'returning_main');
  for (const id of presses) core.act(id);
  return core;
}
/** The presses that first lead from the Title to a screen, breadth first over the live controls; null where none does. */
function roadTo(window: string, screen: string): string[] | null {
  const seen = new Set<string>();
  const queue: string[][] = [[]];
  while (queue.length > 0) {
    const path = queue.shift()!;
    const here = atEnd(window, path);
    if (here.state() !== null) continue;
    if (here.screen().id === screen) return path;
    const place = `${here.screen().id}/${here.screen().moment}`;
    if (seen.has(place)) continue;
    seen.add(place);
    for (const c of composed(here).controls) if (c.enabled) queue.push([...path, c.id]);
  }
  return null;
}

describe('the Codex\'s Armoury: a tile shows the picture of the entry its name is, and the detail the chosen entry\'s', () => {
  for (const window of WINDOWS) {
    it(`${window}: every entry has a tile; a tile pressed by its name opens the entry its picture is; the painter is told each one's own file`, () => {
      const road = roadTo(window, ARMOURY);
      expect(road, 'the road of the menus reaches the Armoury').not.toBeNull();
      const core = atEnd(window, road!);
      const tiles = tilesOf(files(core).laid.elements);
      expect(new Set(tiles.map((t) => t.id))).toEqual(new Set(entries()));
      // The painter's side: each picture in sight (a tile scrolled out of the list is not composed) is asked for at
      // the own address of an item the file shows.
      const asked = composed(core).items.flatMap((item) => (item.kind !== 'text' && item.art !== undefined ? [item.art.address] : []));
      const shownHere = new Set(files(core).laid.elements.flatMap(itemsIn).map(itemAddress));
      expect(asked.length).toBeGreaterThan(0);
      for (const address of asked) expect(shownHere.has(address), `${address} is a picture of the file`).toBe(true);
      // A tile is pressed by its NAME (the road finds the entry by it); the entry it opens is the one its PICTURE is.
      const live = new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id));
      const open = tiles.filter((t) => live.has(controlOf(t.tile.name)));
      expect(open.length).toBeGreaterThan(1);
      let opened = 0;
      for (const { tile, id } of open) {
        const one = atEnd(window, road!);
        if (one.act(controlOf(tile.name)) === 'none') continue;
        expect(one.screen().id).toBe(ARMOURY);
        const laid = files(one).laid.elements;
        const detail = named(laid, DETAIL);
        if (detail === null || detail.hidden === true) continue;
        opened += 1;
        expect(chosenIn(laid), `the tile named ${tile.name} is the chosen one`).toBe(id);
        expect(itemsIn(detail)[0], `the detail opened by ${tile.name} leads with its picture`).toBe(id);
      }
      expect(opened).toBeGreaterThan(1);
    });
  }
});
