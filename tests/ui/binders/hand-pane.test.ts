// THE PANE BESIDE THE ROWS IS HANDED THE CARD OF THE ROW THAT WEARS ITS RIM (the keeper's row O2755, Dec 10,
// 2026; lent by the second screens helper: "on the sideways phone at Text 125 and 150 the hand's files lay the
// open choice in an element `card pane` ...; no binder binds it, so it shows the file's sample (a Greatsword)
// beside three other cards dealt"). The rule: research/round7/compose/look/level_up/RULES.md l.72, "one pane
// ... with the stat lines and foot lines of the choice in focus; the row in focus and the pane wear the same
// gold rim"; l.23, rule 10, "the pane's first line is the open choice's name".
//
// This file holds the hand of src/ui/binders/hand-detail.ts alone (`handPane`), over every carried file of the
// hand and of the Banish prompt: which card it hands to the hand's own way of laying a card, with what air, and
// what it leaves as it found it. That the page then SAYS the card is held by floor reader 10's two files
// (tests/ui/level-pane-own-card.test.ts, tests/ui/banish-pane-own-card.test.ts), which turn green where the
// hand's binder calls this hand (src/ui/binders/level_up.ts, its owner's line).
//
// Nothing of the game is typed here: the files are the carried ones, the cards the rules' own two of supplies.
import { describe, expect, it } from 'vitest';
import { fallbackCard } from '../../../src/sim/cards/hand';
import type { HandCard } from '../../../src/sim/contract/index';
import { kids } from '../../../src/ui/bind';
import * as hand from '../../../src/ui/binders/hand-detail';
import type { LayoutElement } from '../../../src/ui/layouts';
import { carried, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

/** The hand's door, read by cast so that this file compiles before the door stands. */
type Lay = (pane: LayoutElement, card: HandCard, pad: number) => void;
const door = hand as unknown as { PANE?: string; handPane?(elements: LayoutElement[], cards: readonly (HandCard | undefined)[], lay: Lay): LayoutElement | null };

/** The time each walk below may take, in ms: each reads every carried file of two screens; none rides the loop. */
const READS_PANES_MS = G2_READS_FILES_MS;
/** The place of a box's top among its four numbers. */
const TOP = 1;
/** The screens whose files lay a hand (src/ui/binders/level_up.ts, `screens`). */
const SCREENS = ['level_up', 'banish_confirm'];

/** A carried file and the screen it is a file of. */
type Filed = Carried & { screen: string };
const files = (): Filed[] => SCREENS.flatMap((screen) => carried(screen).map((of) => ({ ...of, screen })));
const paneOf = (elements: LayoutElement[]): LayoutElement | undefined => elements.find((el) => el.name === door.PANE);
const rowsOf = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => el.role === 'row' && el.name.startsWith('card '));
/** The files that lay a pane, and those that lay none. */
const withPane = (): Filed[] => files().filter((of) => paneOf(of.file.elements) !== undefined);
/** As many cards as a file has rows, each its own thing: the rules' two cards of supplies by turns, copied. */
const cardsFor = (rows: number): HandCard[] => Array.from({ length: rows }, (_, i) => structuredClone(fallbackCard(i % SUPPLIES.length === 0 ? SUPPLIES[0] : SUPPLIES[1])));
const SUPPLIES = ['heal', 'gold'] as const;
/** The file's elements with the pane's rim on one row alone (`at`), or on none. */
function rimOn(of: Carried, at: number | null): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  const rim = paneOf(elements)!.state!;
  rowsOf(elements).forEach((row, i) => { if (i === at) row.state = rim; else if (row.state === rim) delete row.state; });
  return elements;
}
/** A way of laying that lays nothing and keeps what it was handed; it renames the card as the hand's own does. */
function recorder(): { lay: Lay; calls: { pane: LayoutElement; card: HandCard; pad: number }[] } {
  const calls: { pane: LayoutElement; card: HandCard; pad: number }[] = [];
  return { calls, lay: (pane, card, pad) => { calls.push({ pane, card, pad }); pane.name = `card ${card.kind}`; } };
}

describe('the pane beside the rows is handed the card of the row that wears its rim', () => {
  it('the hand names the pane and opens its door, and files of the hand and of the Banish prompt lay a pane, each with a rim and rows', () => {
    expect(typeof door.PANE, 'PANE').toBe('string');
    expect(typeof door.handPane, 'handPane').toBe('function');
    const panes = withPane();
    for (const screen of SCREENS) expect(panes.filter((of) => of.screen === screen).length, screen).toBeGreaterThan(0);
    for (const of of panes) {
      const pane = paneOf(of.file.elements)!;
      expect(pane.state, of.name).toBeDefined();
      expect(rowsOf(of.file.elements).length, of.name).toBeGreaterThan(0);
      expect(kids(pane).filter((k) => k.box !== undefined).length, of.name).toBeGreaterThan(0);
    }
  }, READS_PANES_MS);

  it('with the rim on each row in turn, the card laid in the pane is that row\'s, once, with the air the file lays over the pane\'s first line; the pane keeps its name and nothing else is touched', () => {
    const found: string[] = [];
    const panes = withPane();
    expect(panes.length).toBeGreaterThan(0);
    for (const of of panes) {
      const count = rowsOf(of.file.elements).length;
      for (let at = 0; at < count; at++) {
        const elements = rimOn(of, at);
        const before = structuredClone(elements);
        const cards = cardsFor(count);
        const { lay, calls } = recorder();
        const pane = paneOf(elements)!;
        const air = Math.min(...kids(pane).filter((k) => k.box !== undefined).map((k) => k.box![TOP]!));
        const out = door.handPane!(elements, cards, lay);
        const where = `${of.name} row ${at}`;
        if (calls.length !== 1) { found.push(`${where}: laid ${calls.length} times`); continue; }
        if (calls[0]!.pane !== pane) found.push(`${where}: another element was laid`);
        if (calls[0]!.card !== cards[at]) found.push(`${where}: the card of row ${cards.indexOf(calls[0]!.card)} was laid`);
        if (calls[0]!.pad !== air) found.push(`${where}: air ${calls[0]!.pad}, the file's ${air}`);
        if (out !== pane) found.push(`${where}: the pane is not what comes back`);
        if (pane.name !== door.PANE) found.push(`${where}: the pane is named ${pane.name}`);
        if (pane.hidden === true) found.push(`${where}: the pane is hidden`);
        if (JSON.stringify(elements) !== JSON.stringify(before)) found.push(`${where}: something of the file was changed`);
      }
    }
    expect(found, found.join('\n')).toEqual([]);
  }, READS_PANES_MS);

  it('where no row wears the rim, or the row that does is hidden or holds no card of the hand, nothing is laid and the pane is hidden: it never says a card that is not dealt', () => {
    const found: string[] = [];
    const panes = withPane();
    expect(panes.length).toBeGreaterThan(0);
    for (const of of panes) {
      const count = rowsOf(of.file.elements).length;
      const last = count - 1;
      const cases: [string, LayoutElement[], (HandCard | undefined)[]][] = [
        ['no row in the rim', rimOn(of, null), cardsFor(count)],
        ['the row of the rim holds no card', rimOn(of, last), cardsFor(last)],
        ['the row of the rim is hidden', rimOn(of, last).map((el, _, all) => (el === rowsOf(all)[last] ? { ...el, hidden: true } : el)), cardsFor(count)],
      ];
      for (const [name, elements, cards] of cases) {
        const { lay, calls } = recorder();
        const out = door.handPane!(elements, cards, lay);
        const pane = paneOf(elements);
        if (calls.length !== 0) found.push(`${of.name}, ${name}: a card was laid`);
        if (out !== null) found.push(`${of.name}, ${name}: a pane came back`);
        if (pane === undefined || pane.hidden !== true) found.push(`${of.name}, ${name}: the pane is not hidden`);
      }
    }
    expect(found, found.join('\n')).toEqual([]);
  }, READS_PANES_MS);

  it('a file that lays no pane is left as it is, and nothing is laid', () => {
    const none = files().filter((of) => paneOf(of.file.elements) === undefined);
    expect(none.length).toBeGreaterThan(0);
    const found: string[] = [];
    for (const of of none) {
      const elements = structuredClone(of.file.elements);
      const { lay, calls } = recorder();
      const out = door.handPane!(elements, cardsFor(rowsOf(elements).length), lay);
      if (out !== null || calls.length !== 0 || JSON.stringify(elements) !== JSON.stringify(of.file.elements)) found.push(of.name);
    }
    expect(found, found.join('\n')).toEqual([]);
  }, READS_PANES_MS);
});
