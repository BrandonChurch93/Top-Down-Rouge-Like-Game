// THE CHOICE A FILE LAYS A SECOND TIME, WHOLE BESIDE ITS LIST, IS HANDED THE CARD OF THE ROW THAT WEARS ITS RIM
// (the keeper's row O2768, Dec 10, 2026: "the iPad at Text 150 hides the whole choice"; floor reader 10's two
// failing files, tests/ui/level-ipad-open-choice.test.ts and tests/ui/banish-ipad-open-choice.test.ts; lent by
// the second screens helper beside ./hand-pane.test.ts, the row O2755).
//
// The rule: research/round7/compose/look/level_up/RULES.md l.74, 150% Text size, "iPad: two halves, the three
// closed choices stacked at the left ..., the choice in focus whole at the right"; l.88, rule 11, "one open ...
// on the iPad at 150%".
//
// WHAT WAS FOUND: such a file names no `card pane`. It lays the choice in focus as one more row of cards, the
// last, under the rim of its row in the list. The hand's binder gives each row the card of its place and hides
// a row it has no card for, so the whole choice of a hand of three is hidden.
//
// This file holds the hand of src/ui/binders/hand-detail.ts alone (`handPane`), on every carried file of the
// hand and of the Banish prompt that lays one choice twice, as the hand's binder leaves its rows: which row it
// shows, which card it hands to the hand's own way of laying a card, with what air, and what it leaves as it
// found it. That the page then SAYS the card is held by floor reader 10's two files, which turn green where the
// hand's binder calls this hand (src/ui/binders/level_up.ts, its owner's line, the same as for the pane).
//
// THE WHOLE CHOICE IS NAMED AS A PANE (added Dec 10, 2026, after the first hand-in, cad0f3af): RULES.md l.23
// calls it one, "Where one choice is open in a pane (the sideways phone at 125% and 150%, the iPad at 150%)".
// Shown under the name of its card it stood as one more card of the hand to every reader that counts a hand's
// cards by their rows (MEASURED with the call laid: 11 tests of 7 files turned red, a hand of three with four
// cards). Under the pane's name, `PANE`, one word tells it from the cards, whatever cards the hand holds: a
// hand may hold the same card in two places, so its card's name cannot.
//
// Nothing of the game is typed here: the files are the carried ones, the cards the rules' own two of supplies.
import { describe, expect, it } from 'vitest';
import { fallbackCard } from '../../../src/sim/cards/hand';
import type { HandCard } from '../../../src/sim/contract/index';
import { kids } from '../../../src/ui/bind';
import { PANE, handPane } from '../../../src/ui/binders/hand-detail';
import type { LayoutElement } from '../../../src/ui/layouts';
import { carried, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

type Lay = (pane: LayoutElement, card: HandCard, pad: number) => void;
/** The hand told the place of the open choice (the lead's cm192; ./hand-pane.test.ts, its head), read by cast so that this file compiles before the hand takes it. */
const handOpen = handPane as unknown as (elements: LayoutElement[], cards: readonly (HandCard | undefined)[], lay: Lay, open?: number | null) => LayoutElement | null;

/** The time each walk below may take, in ms: each reads every carried file of two screens; none rides the loop. */
const READS_WHOLES_MS = G2_READS_FILES_MS;
/** The places of a box's top and height among its four numbers. */
const TOP = 1;
const HEIGHT = 3;
/** The screens whose files lay a hand (src/ui/binders/level_up.ts, `screens`). */
const SCREENS = ['level_up', 'banish_confirm'];
const SUPPLIES = ['heal', 'gold'] as const;

/** A carried file and the screen it is a file of. */
type Filed = Carried & { screen: string };
const files = (): Filed[] => SCREENS.flatMap((screen) => carried(screen).map((of) => ({ ...of, screen })));
const rowsOf = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => el.role === 'row' && el.name.startsWith('card '));
/** The places among a file's rows of the choices it lays a second time: the same choice, by its name in the file, as a row before it. */
const again = (rows: LayoutElement[]): number[] => rows.map((row, i) => (rows.findIndex((other) => other.name === row.name) < i ? i : -1)).filter((i) => i >= 0);
/** The files that lay one choice twice and name no pane: the two halves. */
const twoHalves = (): Filed[] => files().filter((of) => again(rowsOf(of.file.elements)).length === 1 && of.file.elements.every((el) => el.name !== PANE));
/** As many cards as asked, each its own thing: the rules' two cards of supplies by turns, copied. */
const cardsFor = (count: number): HandCard[] => Array.from({ length: count }, (_, i) => structuredClone(fallbackCard(i % SUPPLIES.length === 0 ? SUPPLIES[0] : SUPPLIES[1])));
/** The air a row keeps under the lowest thing it holds; null where it holds none. */
function footAir(row: LayoutElement): number | null {
  const height = row.box?.[HEIGHT];
  const ends = kids(row).filter((k) => k.box !== undefined).map((k) => k.box![TOP]! + k.box![HEIGHT]!);
  return height === undefined || ends.length === 0 ? null : height - Math.max(...ends);
}
/**
 * A file's elements as the hand's binder leaves its rows for a hand of as many cards as the list has rows: the
 * rows of the list shown, the whole choice hidden (no card is dealt for its place), the whole choice's rim on
 * one row of the list alone (`at`), or on none.
 */
function left(of: Carried, at: number | null): { elements: LayoutElement[]; whole: LayoutElement; list: LayoutElement[] } {
  const elements = structuredClone(of.file.elements);
  const rows = rowsOf(elements);
  const twice = again(rowsOf(of.file.elements));
  const whole = rows[twice[0]!]!;
  const list = rows.filter((_, i) => !twice.includes(i));
  const rim = whole.state!;
  list.forEach((row, i) => { if (i === at) row.state = rim; else if (row.state === rim) delete row.state; });
  whole.hidden = true;
  return { elements, whole, list };
}
/** A way of laying that lays nothing and keeps what it was handed; it renames the card as the hand's own does. */
function recorder(): { lay: Lay; calls: { pane: LayoutElement; card: HandCard; pad: number; hidden: boolean }[] } {
  const calls: { pane: LayoutElement; card: HandCard; pad: number; hidden: boolean }[] = [];
  return { calls, lay: (pane, card, pad) => { calls.push({ pane, card, pad, hidden: pane.hidden === true }); pane.name = `card ${card.kind}`; } };
}

describe('the choice a file lays a second time, whole beside its list, is handed the card of the row that wears its rim', () => {
  it('the bed: files of the hand and of the Banish prompt lay one choice twice and name no pane; the second is the last row, under a rim a row of the list wears, and no row holds a thing that ends under its own foot', () => {
    const halves = twoHalves();
    for (const screen of SCREENS) expect(halves.filter((of) => of.screen === screen).length, screen).toBeGreaterThan(0);
    for (const of of halves) {
      const rows = rowsOf(of.file.elements);
      const at = again(rows)[0]!;
      const whole = rows[at]!;
      expect([of.name, at === rows.length - 1, whole.state !== undefined, rows.filter((row) => row !== whole && row.state === whole.state).length]).toEqual([of.name, true, true, 1]);
      // No row holds a thing that ends under its own foot: the least air of a file is never under nothing.
      expect(rows.map(footAir).every((air) => air !== null && air >= 0), of.name).toBe(true);
    }
  }, READS_WHOLES_MS);

  it('with the rim on each row of the list in turn, the whole choice is shown, laid with that row\'s card, once, with the least air a row of the file keeps under its lowest thing, and named as a pane; nothing else is touched', () => {
    const found: string[] = [];
    const halves = twoHalves();
    expect(halves.length).toBeGreaterThan(0);
    for (const of of halves) {
      const air = Math.min(...rowsOf(of.file.elements).map((row) => footAir(row)!));
      const count = left(of, null).list.length;
      for (let at = 0; at < count; at++) {
        const { elements, whole } = left(of, at);
        const before = structuredClone(elements);
        const cards = cardsFor(count);
        const { lay, calls } = recorder();
        const out = handPane(elements, cards, lay);
        const where = `${of.name} row ${at}`;
        if (calls.length !== 1) { found.push(`${where}: laid ${calls.length} times`); continue; }
        if (calls[0]!.pane !== whole) found.push(`${where}: another element was laid`);
        if (calls[0]!.card !== cards[at]) found.push(`${where}: the card of row ${cards.indexOf(calls[0]!.card)} was laid`);
        if (calls[0]!.pad !== air) found.push(`${where}: air ${calls[0]!.pad}, the file's ${air}`);
        if (calls[0]!.hidden) found.push(`${where}: the whole choice was laid while hidden`);
        if (out !== whole) found.push(`${where}: the whole choice is not what comes back`);
        if (whole.hidden === true) found.push(`${where}: the whole choice is hidden`);
        if (whole.name !== PANE) found.push(`${where}: the whole choice is named ${whole.name}, not as a pane`);
        if (rowsOf(elements).some((row) => row !== whole && row.name === PANE)) found.push(`${where}: a row of the list is named as a pane`);
        // What the hand may change: the whole choice is shown, and it is named anew.
        const now = structuredClone(elements);
        for (const [all, own] of [[now, rowsOf(now)], [before, rowsOf(before)]] as const) { const row = own[own.length - 1]!; delete row.hidden; row.name = ''; void all; }
        if (JSON.stringify(now) !== JSON.stringify(before)) found.push(`${where}: something else of the file was changed`);
      }
    }
    expect(found, found.join('\n')).toEqual([]);
  }, READS_WHOLES_MS);

  it('a hand one short of the list: the list\'s last row is left without a card and stays hidden, and the whole choice is still shown and laid with the card of the row that wears its rim', () => {
    const found: string[] = [];
    const halves = twoHalves();
    expect(halves.length).toBeGreaterThan(0);
    for (const of of halves) {
      const short = left(of, null).list.length - 1;
      for (let at = 0; at < short; at++) {
        const { elements, whole, list } = left(of, at);
        const empty = list[short]!;
        empty.hidden = true;
        const cards = cardsFor(short);
        const { lay, calls } = recorder();
        const out = handPane(elements, cards, lay);
        const where = `${of.name} row ${at} of ${short}`;
        if (calls.length !== 1 || calls[0]!.pane !== whole || calls[0]!.card !== cards[at]) found.push(`${where}: laid ${calls.length} times, the whole choice ${calls[0]?.pane === whole}, the card of row ${calls[0] === undefined ? -1 : cards.indexOf(calls[0].card)}`);
        if (out !== whole || whole.hidden === true) found.push(`${where}: the whole choice is not shown or does not come back`);
        if (empty.hidden !== true) found.push(`${where}: the empty place of the list is shown`);
      }
    }
    expect(found, found.join('\n')).toEqual([]);
  }, READS_WHOLES_MS);

  it('where no row of the list wears the rim, or the row that does is hidden or holds no card of the hand, nothing is laid and the whole choice stays hidden: it never says a card that is not dealt', () => {
    const found: string[] = [];
    const halves = twoHalves();
    expect(halves.length).toBeGreaterThan(0);
    for (const of of halves) {
      const count = left(of, null).list.length;
      const last = count - 1;
      const hiddenRim = left(of, last);
      hiddenRim.list[last]!.hidden = true;
      const cases: [string, { elements: LayoutElement[]; whole: LayoutElement }, (HandCard | undefined)[]][] = [
        ['no row in the rim', left(of, null), cardsFor(count)],
        ['the row of the rim holds no card', left(of, last), cardsFor(last)],
        ['the row of the rim is hidden', hiddenRim, cardsFor(count)],
      ];
      for (const [name, { elements, whole }, cards] of cases) {
        const before = JSON.stringify(elements);
        const { lay, calls } = recorder();
        const out = handPane(elements, cards, lay);
        if (calls.length !== 0) found.push(`${of.name}, ${name}: a card was laid`);
        if (out !== null) found.push(`${of.name}, ${name}: a row came back`);
        if (whole.hidden !== true) found.push(`${of.name}, ${name}: the whole choice is shown`);
        if (JSON.stringify(elements) !== before) found.push(`${of.name}, ${name}: something of the file was changed`);
      }
    }
    expect(found, found.join('\n')).toEqual([]);
  }, READS_WHOLES_MS);

  it('a row left without a card that wears no shown row\'s rim is no whole choice: a short hand on a file of whole cards is left as it is', () => {
    // Every file that names no pane and lays no choice twice, its last row left without a card as a hand one short leaves it.
    const plain = files().filter((of) => of.file.elements.every((el) => el.name !== PANE) && again(rowsOf(of.file.elements)).length === 0 && rowsOf(of.file.elements).length > 1);
    expect(plain.length).toBeGreaterThan(0);
    const found: string[] = [];
    for (const of of plain) {
      const elements = structuredClone(of.file.elements);
      const rows = rowsOf(elements);
      rows[rows.length - 1]!.hidden = true;
      const before = JSON.stringify(elements);
      const { lay, calls } = recorder();
      const out = handPane(elements, cardsFor(rows.length - 1), lay);
      if (out !== null || calls.length !== 0 || JSON.stringify(elements) !== before) found.push(of.name);
    }
    expect(found, found.join('\n')).toEqual([]);
  }, READS_WHOLES_MS);
  it('told the place of the open choice, that row of the list takes the whole choice\'s rim and the row that wore it wears none, the whole choice keeps its own, and it is laid with the open row\'s card; no other thing is laid to take its press', () => {
    const found: string[] = [];
    const halves = twoHalves();
    expect(halves.length).toBeGreaterThan(0);
    for (const of of halves) {
      const count = left(of, null).list.length;
      for (let lies = 0; lies < count; lies++) for (let at = 0; at < count; at++) {
        const { elements, whole, list } = left(of, lies);
        const rim = whole.state!;
        const was = list.map((row) => row.state);
        const size = elements.length;
        const cards = cardsFor(count);
        const { lay, calls } = recorder();
        const out = handOpen(elements, cards, lay, at);
        const where = `${of.name}, the rim on row ${lies}, row ${at} open`;
        if (calls.length !== 1 || calls[0]!.pane !== whole || calls[0]!.card !== cards[at]) { found.push(`${where}: laid ${calls.length} times, the whole choice ${calls[0]?.pane === whole}, the card of row ${calls[0] === undefined ? -1 : cards.indexOf(calls[0].card)}`); continue; }
        if (out !== whole || whole.hidden === true || whole.state !== rim) found.push(`${where}: the whole choice does not come back, shown, in its rim`);
        list.forEach((row, i) => {
          const due = i === at ? rim : was[i] === rim ? undefined : was[i];
          if (row.state !== due) found.push(`${where}: row ${i} wears ${row.state}, due ${due}`);
        });
        // The whole choice is a row of the file: it takes a press as one, and nothing is laid beside it.
        if (elements.length !== size) found.push(`${where}: ${elements.length - size} more things are laid`);
      }
    }
    expect(found, found.join('\n')).toEqual([]);
  }, READS_WHOLES_MS);

  it('told a place that holds no card of the hand, or none, the rim stands where the binder left it and the card of its row is laid', () => {
    const found: string[] = [];
    const halves = twoHalves();
    expect(halves.length).toBeGreaterThan(0);
    for (const of of halves) {
      const count = left(of, null).list.length;
      const short = count - 1;
      for (const open of [undefined, null, short, count]) {
        const { elements, whole, list } = left(of, 0);
        list[short]!.hidden = true;
        const was = list.map((row) => row.state);
        const cards = cardsFor(short);
        const { lay, calls } = recorder();
        handOpen(elements, cards, lay, open);
        const where = `${of.name}, ${short} dealt, told ${open}`;
        if (calls.length !== 1 || calls[0]!.pane !== whole || calls[0]!.card !== cards[0]) found.push(`${where}: laid ${calls.length} times, the card of row ${calls[0] === undefined ? -1 : cards.indexOf(calls[0].card)}`);
        if (list.some((row, i) => row.state !== was[i])) found.push(`${where}: a row's state was changed`);
      }
    }
    expect(found, found.join('\n')).toEqual([]);
  }, READS_WHOLES_MS);
});
