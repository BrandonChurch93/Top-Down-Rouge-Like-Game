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
// THE OPEN CHOICE IS THE APP'S, AND THE PANE TAKES A PRESS (added Dec 10, 2026, on the lead's cm192 of 7:34 PM
// MT; RULES.md l.87, ruling 10: "A tap on a closed choice opens it; a tap on the open one takes it"; ruled:
// "the open one is the whole choice at the right AND the row that wears its rim: a tap on either takes the
// choice it shows"; lent a third time by the second screens helper, 7:47 PM MT). MEASURED before it: the rim
// stood on the file's first row whatever the player did, and no finger reached the pane (it was no control).
// The last tests of this file hold the hand's part: told the place of the open choice it moves the rim there
// before it reads it; it lays one clear thing over a pane by name, pressed as the row that wears its rim (till
// the lead's cm202 of Dec 11, 2026: as the place after the last row, a stop of the focus of its own); and
// it says of a file whether it is one open (the lead's cm194, 8:04 PM MT: every form that is one open by the
// count, the upright phone with it). That a tap then opens and takes is held on the app's
// core by tests/app/hand-open.test.ts.
//
// Nothing of the game is typed here: the files are the carried ones, the cards the rules' own two of supplies.
import { describe, expect, it } from 'vitest';
import { fallbackCard } from '../../../src/sim/cards/hand';
import type { HandCard } from '../../../src/sim/contract/index';
import { kids } from '../../../src/ui/bind';
import * as hand from '../../../src/ui/binders/hand-detail';
import { controlId, takesPress } from '../../../src/ui/compose';
import type { LayoutElement } from '../../../src/ui/layouts';
import { textScales } from '../../../src/ui/window-rule';
import { carried, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

/** The hand's door, read by cast so that this file compiles before the door stands. */
type Lay = (pane: LayoutElement, card: HandCard, pad: number) => void;
const door = hand as unknown as { PANE?: string; handPane?(elements: LayoutElement[], cards: readonly (HandCard | undefined)[], lay: Lay, open?: number | null): LayoutElement | null; oneOpen?(elements: readonly LayoutElement[]): boolean };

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
/**
 * The clear thing that takes the pane's press: it bears the pane's own name and is laid after it, so a reader
 * that leaves the pane out of the hand's count leaves it out too. The pane is the first of the name.
 */
const pressOf = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => el.name === door.PANE && el !== paneOf(elements));
/** How a hand's file names a card (src/ui/binders/level_up.ts, `isCard`). */
const CARD_NAMED = 'card ';
const rowsOf = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => el.role === 'row' && el.name.startsWith(CARD_NAMED) && el.name !== door.PANE);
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

  it('with the rim on each row in turn, the card laid in the pane is that row\'s, once, with the air the file lays over the pane\'s first line; the pane keeps its name and nothing of the file is touched', () => {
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
        // What the hand may add: the one clear thing that takes the pane's press (the tests of the open choice below).
        if (JSON.stringify(elements.filter((el) => !pressOf(elements).includes(el))) !== JSON.stringify(before)) found.push(`${where}: something of the file was changed`);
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
  it('told the place of the open choice, that row takes the pane\'s rim and the row that wore it wears none, a row in a state of its own keeps it, and the card laid in the pane is the open row\'s', () => {
    const found: string[] = [];
    const panes = withPane();
    expect(panes.length).toBeGreaterThan(0);
    let kept = 0;
    for (const of of panes) {
      const count = rowsOf(of.file.elements).length;
      const rim = paneOf(of.file.elements)!.state!;
      const lies = rowsOf(of.file.elements).findIndex((row) => row.state === rim);
      for (let at = 0; at < count; at++) {
        const elements = structuredClone(of.file.elements);
        const cards = cardsFor(count);
        const { lay, calls } = recorder();
        const out = door.handPane!(elements, cards, lay, at);
        const where = `${of.name}, the rim on row ${lies}, row ${at} open`;
        const rows = rowsOf(elements);
        if (calls.length !== 1 || calls[0]!.card !== cards[at]) { found.push(`${where}: laid ${calls.length} times, the card of row ${calls[0] === undefined ? -1 : cards.indexOf(calls[0].card)}`); continue; }
        if (out !== paneOf(elements)) found.push(`${where}: the pane is not what comes back`);
        if (paneOf(elements)!.state !== rim) found.push(`${where}: the pane lost its rim`);
        rows.forEach((row, i) => {
          const was = rowsOf(of.file.elements)[i]!.state;
          const due = i === at ? rim : was === rim ? undefined : was;
          if (row.state !== due) found.push(`${where}: row ${i} wears ${row.state}, due ${due}`);
          if (i !== at && was !== undefined && was !== rim) kept += 1;
        });
      }
    }
    // The walk meets a row in a state of its own (a held card's), which is not the hand's to take away.
    expect(kept).toBeGreaterThan(0);
    expect(found, found.join('\n')).toEqual([]);
  }, READS_PANES_MS);

  it('told no place, or a place that holds no card of the hand, or the place of a hidden row, the rim stands where the file lays it and the card of its row is laid', () => {
    const found: string[] = [];
    const panes = withPane();
    expect(panes.length).toBeGreaterThan(0);
    for (const of of panes) {
      const count = rowsOf(of.file.elements).length;
      const rim = paneOf(of.file.elements)!.state!;
      const lies = rowsOf(of.file.elements).findIndex((row) => row.state === rim);
      const last = count - 1;
      if (lies === last) continue;
      const hidden = structuredClone(of.file.elements);
      rowsOf(hidden)[last]!.hidden = true;
      const cases: [string, LayoutElement[], (HandCard | undefined)[], number | null | undefined][] = [
        ['no place told', structuredClone(of.file.elements), cardsFor(count), undefined],
        ['null told', structuredClone(of.file.elements), cardsFor(count), null],
        ['a place past the rows', structuredClone(of.file.elements), cardsFor(count), count],
        ['a place that holds no card', structuredClone(of.file.elements), cardsFor(last), last],
        ['the place of a hidden row', hidden, cardsFor(count), last],
      ];
      for (const [name, elements, cards, open] of cases) {
        const { lay, calls } = recorder();
        door.handPane!(elements, cards, lay, open);
        if (calls.length !== 1 || calls[0]!.card !== cards[lies]) found.push(`${of.name}, ${name}: laid ${calls.length} times, the card of row ${calls[0] === undefined ? -1 : cards.indexOf(calls[0].card)}, the rim lies on row ${lies}`);
        if (rowsOf(elements).some((row, i) => row.state !== rowsOf(of.file.elements)[i]!.state)) found.push(`${of.name}, ${name}: a row's state was changed`);
      }
    }
    expect(found, found.join('\n')).toEqual([]);
  }, READS_PANES_MS);

  it('the pane takes a press: one clear thing is laid after it under the pane\'s own name, in the pane\'s own place, in a role that takes a press and is not the rows\' (no reader of the cards by their rows counts it), with no part, picture or words of its own, pressed as the row that wears its rim (so the focus finds one stop for the two: the lead\'s cm202); none where the pane is hidden', () => {
    const found: string[] = [];
    const panes = withPane();
    expect(panes.length).toBeGreaterThan(0);
    for (const of of panes) {
      const count = rowsOf(of.file.elements).length;
      const short = count - 1;
      for (const dealt of [count, short]) for (const at of new Set([0, dealt - 1])) {
        if (dealt === 0) continue;
        const elements = rimOn(of, at);
        // A hand one short leaves the last row without a card, hidden, as the hand's binder does.
        if (dealt === short) rowsOf(elements)[short]!.hidden = true;
        const { lay } = recorder();
        door.handPane!(elements, cardsFor(dealt), lay);
        const pane = paneOf(elements)!;
        const press = pressOf(elements);
        const where = `${of.name}, ${dealt} dealt, the rim on row ${at}`;
        if (press.length !== 1) { found.push(`${where}: ${press.length} things take the pane's press`); continue; }
        const [thing] = press;
        if (elements.indexOf(thing!) !== elements.indexOf(pane) + 1) found.push(`${where}: it is not laid after the pane`);
        if (JSON.stringify(thing!.box) !== JSON.stringify(pane.box)) found.push(`${where}: its place is ${JSON.stringify(thing!.box)}, the pane's ${JSON.stringify(pane.box)}`);
        // It takes a press and is no row: a reader of the hand's cards by their rows (the rows' role and the name
        // `card ...`, as the hand's binder, its parts and the app's tests read them) finds the file's rows alone.
        if (!takesPress(thing!)) found.push(`${where}: its role, ${thing!.role}, takes no press`);
        if (thing!.role === rowsOf(elements)[0]!.role) found.push(`${where}: it is in the rows' role`);
        const read = elements.filter((el) => el.role === rowsOf(elements)[0]!.role && el.name.startsWith(CARD_NAMED));
        if (read.length !== count) found.push(`${where}: a reader of the cards by their rows finds ${read.length}, the file lays ${count}`);
        // Nothing of it is drawn: it has a name, a role, a place and the id it is pressed by, and no more.
        if (JSON.stringify(Object.keys(thing!).sort()) !== JSON.stringify(['box', 'control', 'name', 'role'])) found.push(`${where}: it holds ${Object.keys(thing!).sort().join(', ')}`);
        // The id of the row that wears the pane's rim, as the page composes a card's (src/ui/compose.ts `controlId`:
        // "a card by its place"): one control with its row, so one stop of the focus (the lead's cm202).
        const row = rowsOf(elements)[at]!;
        if (thing!.control !== controlId(row, at)) found.push(`${where}: it is pressed as ${thing!.control}, its row as ${controlId(row, at)}`);
        if (pane.role !== paneOf(of.file.elements)!.role) found.push(`${where}: the pane's own role was changed`);
      }
      // Hidden, the pane takes no press.
      const none = rimOn(of, null);
      const { lay } = recorder();
      door.handPane!(none, cardsFor(count), lay);
      if (pressOf(none).length > 0 || none.some((el) => el.control !== undefined && el.name === door.PANE)) found.push(`${of.name}: a hidden pane takes a press`);
    }
    expect(found, found.join('\n')).toEqual([]);
  }, READS_PANES_MS);

  it('a file is said one open where it lays a choice closed: every file with a pane or with one choice laid twice, and files with neither (a stack); none at the first Text size; and every file of a shape at a Text size says the same', () => {
    expect(typeof door.oneOpen, 'oneOpen').toBe('function');
    const found: string[] = [];
    const tally = { pane: 0, twice: 0, stack: 0, whole: 0, wholePast: 0 };
    const said = new Map<string, Set<boolean>>();
    const [first] = textScales();
    for (const of of files()) {
      const rows = rowsOf(of.file.elements);
      const pane = paneOf(of.file.elements) !== undefined;
      // The two halves, read here by the names the file gives its choices: one is laid a second time.
      const twice = rows.some((row, i) => rows.findIndex((other) => other.name === row.name) < i);
      const one = door.oneOpen!(of.file.elements);
      const cell = `${of.file.shape} at ${of.file.text_scale}`;
      said.set(cell, (said.get(cell) ?? new Set()).add(one));
      if ((pane || twice) && !one) found.push(`${of.name}: a pane ${pane}, a choice twice ${twice}, and not said one open`);
      // RULES.md l.88, ruling 11: "never at 100% on any shape".
      if (of.file.text_scale === first && one) found.push(`${of.name}: said one open at the first Text size`);
      tally[pane ? 'pane' : twice ? 'twice' : one ? 'stack' : 'whole'] += 1;
      if (!one && of.file.text_scale !== first) tally.wholePast += 1;
    }
    for (const [cell, says] of said) if (says.size !== [cell].length) found.push(`${cell}: its files do not say the same`);
    expect([tally.pane > 0, tally.twice > 0, tally.stack > 0, tally.whole > 0, tally.wholePast > 0]).toEqual([true, true, true, true, true]);
    expect(found, found.join('\n')).toEqual([]);
  }, READS_PANES_MS);
});
