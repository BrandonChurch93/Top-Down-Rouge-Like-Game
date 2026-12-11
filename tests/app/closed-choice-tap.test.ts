// A TAP ON A CLOSED CHOICE OF THE CHEST'S CHOICE (the keeper's row O2926, laid in rev 273; asked Dec 10, 2026,
// 7:50 PM MT: "a tap on a closed choice of that screen, as the page sends it, in the windows and Text sizes
// where one choice stands open. If it takes at once, the test is the row's red").
//
// THE PLAN. research/round7/compose/look/evolve_fuse_choice/RULES.md, ruling 9 (l.81, P2C-22): "Upright phone
// at 125% and 150% and iPad at 150%: one open, as the Level up has it on that shape. Sideways phone, every Text
// size: the sideways Level up's form; [...] the choices are rows at the left, closed or one open by the count."
// The Level up's rule, research/round7/compose/look/level_up/RULES.md l.87 (ruling 10) and game-plan/rulings/
// LR487.md l.213 (f): "The first choice is open when the hand arrives. A tap on a closed choice opens it; a tap
// on the open one takes it [...]; with a controller or keys, moving the focus opens and confirm takes. Whether
// a shape at a Text size is one open is fixed by the count for that shape and size, never by the hand: a
// player's tap means one thing on one device." Each carried file of this screen that shows one choice open
// says the same of itself in its `proposals`: "A tap on a closed choice opens it, a tap on the open one takes
// it; with a controller or keys, moving the focus opens and confirm takes."
// (The two RULES.md are files this clone does not hold in its tree: read as one blob each of main caf5e0f3.)
//
// THE GAME AS FOUND on main caf5e0f3: src/app/core.ts l.1575 to l.1580, a press on `card:N` of a chest at its
// choice sends the rules `chestChoice` with that choice, whichever card it is; src/ui/binders/
// evolve_fuse_choice.ts l.150: "STAND-IN (ui.choice-focus): which card's words are set apart is the focus of
// the screen, which the run's state does not hold; the file sets apart its first card's, and so does this."
//
// HOW IT IS SAID HERE. The ride, the cells and the reading of the files are tests/app/closed-choice.ts (a real
// ride on the real rules; the cells that show one open are read from the files, never typed). THE TAP IS THE
// PAGE'S (src/app/game.ts, the pointer's landing, l.1582 to l.1591 and l.1631 to l.1683): the control under the
// middle of the card's hit rectangle, the last in the list among those live and in sight; the core is asked
// first whether it holds the finger back (`handRest`), and where it does the press acts at the lift of a tap;
// else the press acts as it lands (`core.act(id, along)`). What the ride was sent is read from its own record
// (`core.replay().inputs`). No name and no number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { rideForms } from '../../src/app/forms';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { chestOf } from '../../src/ui/binders/chest';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { CELLS, SCREEN, answers, atChoice, cardId, cardOf, cells, fileOf, said, tap, usesOf } from './closed-choice';
import { composed } from './helpers';

describe('a tap on a closed choice of the chest\'s choice (row O2926)', () => {
  it('the files tell where one choice stands open: there one card holds its lines and the rest none, the file says so of itself, and no file of the first Text size does', () => {
    const one: string[] = [];
    for (const cell of CELLS) {
      const core = atChoice(cell.window, cell.scale, cell.lot);
      const { open, closed, says } = fileOf(core, cell.scale);
      expect(says, `${cell.at}: the file says one open where a choice of it is closed, and nowhere else`).toBe(closed.length > 0);
      if (closed.length === 0) continue;
      expect(open, `${cell.at}: one choice stands open, the first`).toEqual([0]);
      expect(cell.scale, `${cell.at}: never at the first Text size`).not.toBe(textScales()[0]);
      // The open choice's lines stand in the picture, and a closed choice's do not.
      expect(said(core, usesOf(core, open[0]!)).length, `${cell.at}: the open choice's line is drawn`).toBeGreaterThan(0);
      for (const place of closed) expect(said(core, usesOf(core, place)), `${cell.at}: a closed choice's line is not drawn`).toHaveLength(0);
      one.push(cell.at);
    }
    expect(one.length, 'some window at some Text size shows one open').toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('where one choice stands open, a tap on a closed choice takes nothing: the ride is sent no answer and the chest still asks', () => {
    const took: string[] = [];
    let taps = 0;
    for (const { cell, core, closed } of cells(true)) {
      const place = closed.find((at) => cardOf(core, at) !== null);
      expect(place, `${cell.at}: a closed choice stands where a finger reaches it`).toBeDefined();
      const choice = chestOf(core.state()!)!.choices[place!]!;
      expect(answers(core), `${cell.at}: nothing was answered before the tap`).toEqual([]);
      tap(core, cardOf(core, place!)!);
      taps += 1;
      const sent = answers(core);
      const stage = chestOf(core.state()!)?.stage ?? 'no chest';
      if (sent.length > 0 || stage !== 'choice' || core.screen().id !== SCREEN) took.push(`${cell.at}: the tap on the closed ${choice} sent [${sent.join(', ')}], the chest stands at ${stage}, the screen is ${core.screen().id}`);
    }
    expect(taps).toBeGreaterThan(0);
    expect(took, 'the cells where the one tap on a closed choice took it').toEqual([]);
  }, RIDES_LOOP_MS);

  it('where one choice stands open, a tap on a closed choice opens it: its lines stand in the picture, and the lines of the choice that was open do not', () => {
    const shut: string[] = [];
    let taps = 0;
    for (const { cell, core, open, closed } of cells(true)) {
      const place = closed.find((at) => cardOf(core, at) !== null)!;
      const [mine, was] = [usesOf(core, place), usesOf(core, open)];
      tap(core, cardOf(core, place)!);
      taps += 1;
      const now = core.state()!.run.overlay === null ? [] : composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
      if (!now.includes(mine) || now.includes(was)) shut.push(`${cell.at}: after the tap the screen is ${core.screen().id}; the tapped choice's line is ${now.includes(mine) ? 'drawn' : 'not drawn'}, the first choice's ${now.includes(was) ? 'still drawn' : 'gone'}`);
    }
    expect(taps).toBeGreaterThan(0);
    expect(shut, 'the cells where the tapped choice did not open as the one open').toEqual([]);
  }, RIDES_LOOP_MS);

  it('where one choice stands open, a tap on the open one takes it: the ride is sent that choice and the chest makes it', () => {
    let taps = 0;
    for (const { cell, core, open } of cells(true)) {
      const choice = chestOf(core.state()!)!.choices[open]!;
      const card = cardOf(core, open);
      expect(card, `${cell.at}: the open choice stands where a finger reaches it`).not.toBeNull();
      tap(core, card!);
      taps += 1;
      expect(answers(core), cell.at).toEqual([choice]);
      expect(chestOf(core.state()!)!.stage, cell.at).toBe('summary');
      expect(chestOf(core.state()!)!.places[0], cell.at).toMatchObject({ item: choice });
    }
    expect(taps).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('where every choice stands whole, one tap on any of them takes it, as it did (LR487 (f): "fixed by the count for that shape and size, never by the hand")', () => {
    let taps = 0;
    for (const cell of CELLS) {
      const first = atChoice(cell.window, cell.scale, cell.lot);
      if (fileOf(first, cell.scale).closed.length > 0) continue;
      const places = chestOf(first.state()!)!.choices.map((_, place) => place).filter((place) => cardOf(first, place) !== null);
      expect(places.length, `${cell.at}: a choice stands where a finger reaches it`).toBeGreaterThan(0);
      for (const place of places) {
        const core = atChoice(cell.window, cell.scale, cell.lot);
        const choice = chestOf(core.state()!)!.choices[place]!;
        tap(core, cardOf(core, place)!);
        taps += 1;
        expect(answers(core), `${cell.at}, the choice ${choice}`).toEqual([choice]);
        expect(chestOf(core.state()!)!.stage, cell.at).toBe('summary');
      }
    }
    expect(taps).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  // ONE PATTERN WITH THE LEVEL UP (the core math builder's src/app/core.ts, `tapped`: "a closed choice is opened
  // by a finger's tap alone ...; acted bare, a card is taken as it was"). The page tells the core of every finger
  // that lands on a control before it acts (src/app/game.ts, the pointer's landing: `core.handRest`), and of no
  // other device; keys, a controller and the mouse tell their focus first, and the focus opens.
  it('where one choice stands open, a card acted bare, with no finger landed on it (a rider, a test, the play proof), is taken as it always was: one act sends that choice', () => {
    let acts = 0;
    for (const { cell } of cells(true)) {
      const count = chestOf(atChoice(cell.window, cell.scale, cell.lot).state()!)!.choices.length;
      for (let place = 0; place < count; place++) {
        const core = atChoice(cell.window, cell.scale, cell.lot);
        const choice = chestOf(core.state()!)!.choices[place]!;
        core.act(cardId(place));
        core.step();
        acts += 1;
        expect(answers(core), `${cell.at}, the choice ${choice} at place ${place} acted bare`).toEqual([choice]);
      }
    }
    expect(acts).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  // THE REASON OF ITS TWO HALVES. The tap's mark is spent by the finger's own act, so the act after it is no
  // tap and opens nothing. That act is not taken either, by the lead's ruling of Dec 10, 2026, 11:56 PM MT (row
  // O2995: "after a finger opened a choice, the first confirm of keys or controller takes nothing and shows the
  // ring; the next one takes. Ground: a chest change cannot be taken back"): the core cannot tell a bare act
  // from that confirm, and holds it until a picture has told the focus (tests/app/closed-choice-mixed.test.ts).
  it('a finger marks its own act alone: after its tap opened a closed choice, a bare act on another closed choice is no tap and does not open that one, and takes nothing while no picture has shown a ring since the finger opened (a chest change cannot be taken back); after a picture that tells the focus, the same bare act takes that choice as a bare act always did', () => {
    let seen = 0;
    const opened = (core: Core): number[] => chestOf(core.state()!)!.choices.map((_, place) => place).filter((place) => said(core, usesOf(core, place)).length > 0);
    for (const { cell, core, closed } of cells(true)) {
      const reached = closed.find((at) => cardOf(core, at) !== null)!;
      const other = closed.find((at) => at !== reached);
      if (other === undefined) continue;
      tap(core, cardOf(core, reached)!);
      expect(answers(core), `${cell.at}: the tap opened and sent nothing`).toEqual([]);
      core.act(cardId(other));
      core.step();
      expect(opened(core), `${cell.at}: the bare act after the tap opened nothing: the choice the finger opened is still the one open`).toEqual([reached]);
      expect(answers(core), `${cell.at}: the bare act after the tap, before any picture told a focus, sent nothing`).toEqual([]);
      const card = cardOf(core, reached)!;
      core.handFocus({ id: card.id, name: card.name });
      core.step();
      core.act(cardId(other));
      core.step();
      expect(answers(core), `${cell.at}: the bare act after the picture`).toEqual([chestOf(core.state()!)!.choices[other]]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  // ON THE PAGE A CARD OF A LIST THAT SCROLLS ACTS AT THE FINGER'S LIFT, NOT AT ITS LANDING (src/app/game.ts, the
  // pointer's landing: "A finger on a control inside a list that scrolls does not act at the press ... The press
  // waits for the lift"; the lot of more than two changes lays its choices in such a list). The page steps
  // between the landing and the lift: the finger's mark waits through them. The stretch ridden is the rest of
  // a long press, the longest a finger is named to stay in the game's own numbers (`level_up_long_press_s`).
  it('the finger\'s mark waits for the lift: a finger lands on a closed choice, the steps of a long press pass, and its act at the lift opens that choice and sends nothing; the same again takes it', () => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const place = closed.find((at) => cardOf(core, at) !== null)!;
      const choice = chestOf(core.state()!)!.choices[place]!;
      for (const sent of [[], [choice]]) {
        const card = cardOf(core, place)!;
        expect(core.handRest({ id: card.id, name: card.name }), `${cell.at}: the chest holds no finger back`).toBe(false);
        for (let n = 0; n < ticksOf(settingNumber('level_up_long_press_s')); n++) core.step();
        expect(answers(core), `${cell.at}: the steps before the lift send nothing`).toEqual([]);
        core.act(card.id);
        core.step();
        expect(answers(core), `${cell.at}: the act at the lift on the choice ${choice} at place ${place}, ${sent.length > 0 ? 'open' : 'closed'}`).toEqual(sent);
        if (sent.length === 0) {
          expect(said(core, usesOf(core, place)).length, `${cell.at}: the lines of the choice the finger lifted on are drawn`).toBeGreaterThan(0);
          expect(said(core, usesOf(core, 0)), `${cell.at}: the lines of the first choice are not`).toHaveLength(0);
        }
      }
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('a finger landed on a control that is no card marks nothing: a bare act on a closed choice after it takes that choice', () => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const cards = chestOf(core.state()!)!.choices.map((_, place) => cardId(place));
      const others = composed(core).controls.filter((control) => !cards.includes(control.id));
      expect(others.length, `${cell.at}: a control that is no card is laid`).toBeGreaterThan(0);
      for (const other of others) core.handRest({ id: other.id, name: other.name });
      const place = closed[0]!;
      core.act(cardId(place));
      core.step();
      expect(answers(core), `${cell.at}: the bare act`).toEqual([chestOf(core.state()!)!.choices[place]]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  // In the built page the core reads that file where the page holds it (src/app/chest-open.ts; a file not held
  // says "not one open", and the tap takes). The page holds every layout of `rideForms` before a ride steps
  // (src/app/forms.ts), so the file must be one of them.
  it('the file that says whether one choice stands open is among the layouts the page holds before a ride steps, in every cell', () => {
    for (const cell of CELLS) {
      const core = atChoice(cell.window, cell.scale, cell.lot);
      const moment = core.screen().moment;
      const held = rideForms(core.layout().family, pctOf(cell.scale)).some(([id, at]) => id === SCREEN && at === moment);
      expect(held, `${cell.at}: ${SCREEN}/${moment}`).toBe(true);
    }
  }, RIDES_LOOP_MS);

  it('the core holds no finger back on the chest\'s choice: asked of every control laid there, where one choice stands open and where all stand whole, it answers as it did, no', () => {
    let asked = 0;
    for (const cell of CELLS) {
      const core = atChoice(cell.window, cell.scale, cell.lot);
      for (const control of composed(core).controls) {
        expect(core.handRest({ id: control.id, name: control.name }), `${cell.at}: ${control.id}`).toBe(false);
        asked += 1;
      }
      expect(answers(core), `${cell.at}: asking sends nothing`).toEqual([]);
      expect(chestOf(core.state()!)!.stage, `${cell.at}: asking moves nothing`).toBe('choice');
    }
    expect(asked).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
