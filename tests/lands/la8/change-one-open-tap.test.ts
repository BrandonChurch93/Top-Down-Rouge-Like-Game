// ONE OPEN ON THE CHEST'S CHOICE OF TWO CHANGES, THE UPRIGHT PHONE: A TAP ON THE CLOSED CHANGE OPENS IT AND TAKES
// NOTHING (the keeper's row O2926: "a tap on a closed choice of the screen evolve_fuse_choice at the two larger
// text sizes: UNKNOWN, measured by nobody"; his lot of Dec 11, 2026, 10:52 PM MT: "the failing test first, in
// your own folder, on a head one over main, the same form as hand-one-open-tap").
//
// THE PLAN: game-plan/LEAD-RULINGS.md l.654, LR495 (b): "One or two ready changes never scroll. Two stand whole
// on the computer at every Text size, on the iPad at 100% and 125% and on both phones at 100%; on the iPad at
// 150% and on both phones at 125% and 150% one stands open and the other closed, as the Level up has it on that
// shape (P2C-22)." And how the Level up has it, game-plan/rulings/LR487.md l.213, (f): "The first choice is open
// when the hand arrives. A tap on a closed choice opens it; a tap on the open one takes it ... Whether a shape at
// a Text size is one open is fixed by the count for that shape and size, never by the hand: a player's tap means
// one thing on one device."
// THE READING THIS FILE STANDS ON, said plainly: "as the Level up has it" is read as the tap's meaning too, not
// the look alone. Should the lead read it as the look alone, the three tests of a closed change here fall and
// the controls stay.
//
// HELD HERE, on the page's core, by a tap as the page sends it (src/app/game.ts l.1805 to l.1806: a finger's
// landing is asked of `Core.handRest`; where that holds it back the lift is `Core.handLift`, and a `tap` acts
// the control under the landing; where it does not, the press acts at once): the upright phone alone, at each
// Text size past the first. The iPad's halves and the sideways phone's rail are not read here.
//
// THE BED, as tests/app/chest-show/choice-badge.test.ts lays its own, made lawful: a ride just begun; its build
// given by hand the first weapons a ride may be dealt that have an evolved form, each at the last rank with its
// relic, so that the rules' own door (src/sim/weapons/recipes.ts `readyIn`) says two Evolutions ready; a chest
// open at its choice of those two, laid on the state by hand. Nothing of the choice is set after that, and the
// rules take the change chosen as they take any (src/sim/chests/index.ts l.273 refuses one that is not ready).
// WHICH FILE IS ONE OPEN is read from the carried file itself, never typed: its first change holds the lines
// that say what the change is (`what it ...`) and no later change holds one.
// HOW "OPEN" IS READ ON THE PICTURE, this test's own reading until a cure names a fact: the change tapped is
// drawn higher than it stood closed, and the first change lower than it stood open.
// No number of the game is typed: the Text sizes are the rule's (`textScales`), the window the showcase's.
import { describe, expect, it } from 'vitest';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { settingNumber, weapons } from '../../../src/data/index';
import { ALWAYS_OPEN } from '../../../src/sim/cards/pool';
import { dropOdds } from '../../../src/sim/chests/index';
import type { ChestOverlay, Slot } from '../../../src/sim/contract/index';
import { factsOf, readyIn } from '../../../src/sim/weapons/recipes';
import { pctOf } from '../../../src/ui/chest-extras';
import type { LayoutElement } from '../../../src/ui/layouts';
import { textScales } from '../../../src/ui/window-rule';
import { SEED, composed, layoutFile, windowOf } from '../../app/helpers';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';

const CHOICE = 'evolve_fuse_choice';
const RIDE = 'menu.title.ride';
const WINDOW = 'phoneUpright';
const CARD = 'card:';
/** Whose chest the bed lays; its places are the fewest the data's odds name for it (`dropOdds`). */
const SOURCE = 'elite';
/** The prompt of the contract a change taken is told by (src/app/core.ts: `chestChoice`). */
const TAKEN = 'chestChoice';
/** A change of a carried file, by the composing's own names: `card <name>`, a row. */
const isChange = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
/** A line that says what a change is, by the composing's own names: `what it uses`, `what it does`, `what it closes or keeps`. */
const SAYS = /^what it /;
const lines = (el: LayoutElement): number => (el.children ?? []).filter((c) => SAYS.test(c.name)).length;
const [PLAIN, ...LARGER] = textScales();
/** The changes of the choice: two, the moment's own name (`choice_two_changes`), as tests/app/chest-show/choice-badge.test.ts has it. */
const TWO = 2;
/** The first weapons a ride may be dealt that have an evolved form, by the catalogue: one for each change. */
const BASES = ALWAYS_OPEN.filter((id) => weapons[id]?.armoury['Evolved ID'] !== undefined && factsOf(id) !== undefined).slice(0, TWO);
/** The changes of the choice, as the rules say them ready in the bed's build: read at the first bed laid. */
let CHANGES: string[] = [];

/** A first ride with a chest open at its choice of the two changes, taking presses, at a Text size. */
function atChoice(scale: number): Core {
  const core = createCore({ window: windowOf(WINDOW), seed: SEED });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  core.step();
  const state = core.state()!;
  const since = state.build.weapons[0]!.since;
  const held = (item: string): Slot => ({ item, rank: settingNumber('rank_cap'), form: 'base', since, own: {} });
  state.build.weapons = BASES.map(held);
  state.build.relics = BASES.map((base) => held(factsOf(base)!.relic));
  CHANGES = readyIn(state.build).map((recipe) => recipe.into);
  const id = state.field.chests.length;
  state.field.chests.push({ id, pos: { ...state.rider.pos }, source: SOURCE, baseGold: 0, opened: true, touched: false });
  const overlay: ChestOverlay = { kind: 'chest', chestId: id, stage: 'choice', count: dropOdds(state, SOURCE)[0]!.count, choices: [...CHANGES], places: [], redraws: 0, inputFrom: state.run.gateTick };
  state.run.overlay = overlay;
  return core;
}
/** The file the choice that stands is laid from. */
const fileOf = (core: Core, scale: number) => layoutFile(CHOICE, core.screen().moment ?? CHOICE, core.layout().family, scale);
/** Every change of a file, wherever the file holds it. */
const changesOf = (elements: LayoutElement[]): LayoutElement[] => elements.flatMap((el) => (isChange(el) ? [el] : changesOf(el.children ?? [])));
/** The file lays one change open: its first holds the lines that say what it is, no later one does, and it holds more than one. */
function oneOpen(core: Core, scale: number): boolean {
  const changes = changesOf(fileOf(core, scale).elements);
  return changes.length > 1 && lines(changes[0]!) > 0 && changes.slice(1).every((c) => lines(c) === 0);
}
/** The changes the rules were told taken, in their order (null is Not now). */
const taken = (core: Core): (string | null)[] => core.replay()!.inputs.flatMap((input) => (input.type === 'prompt' && input.prompt === TAKEN ? [input.choice] : []));
const cards = (core: Core): number => composed(core).controls.filter((c) => c.id.startsWith(CARD)).length;
const height = (core: Core, position: number): number => {
  const found = composed(core).controls.find((c) => c.id === `${CARD}${position}`);
  if (found === undefined) throw new Error(`The choice lays no change ${position}: ${composed(core).controls.map((c) => c.id).join(', ')}`);
  return found.drawn.height;
};
/**
 * A tap as the page sends it: the landing asked of the core; held back, its lift is a tap; the control under it
 * acted; then one step. Returns what the act said.
 */
function tap(core: Core, position: number): string {
  const found = composed(core).controls.find((c) => c.id === `${CARD}${position}`)!;
  if (core.handRest({ id: found.id, name: found.name })) expect(core.handLift(), 'lifted at once it is a tap').toBe('tap');
  const said = core.act(found.id);
  core.step();
  return said;
}

describe('one open on the chest\'s choice of two changes, the upright phone: a tap on the closed change opens it and takes nothing (LR495 (b), LR487 (f))', () => {
  it('THE CONTROL: the rule holds Text sizes past the first, the data holds two changes, and the choice lays them', () => {
    expect(LARGER.length).toBeGreaterThan(0);
    const core = atChoice(PLAIN!);
    expect(CHANGES.length).toBe(TWO);
    expect(core.screen().id).toBe(CHOICE);
    expect(cards(core)).toBe(CHANGES.length);
  }, RIDES_LOOP_MS);

  it('THE CONTROL, the first Text size: the file is not one open, and a tap on the second change takes it at once', () => {
    const core = atChoice(PLAIN!);
    expect(oneOpen(core, PLAIN!), JSON.stringify(core.screen())).toBe(false);
    tap(core, 1);
    expect(taken(core)).toEqual([CHANGES[1]]);
  }, RIDES_LOOP_MS);

  for (const scale of LARGER) {
    const at = `Text size ${pctOf(scale)}`;

    it(`${at}, THE CONTROL: the file is one open by its own count, the first change stands higher than each other, and a tap on it takes it at once`, () => {
      const core = atChoice(scale);
      expect(core.screen().id).toBe(CHOICE);
      expect(oneOpen(core, scale), JSON.stringify(core.screen())).toBe(true);
      for (let position = 1; position < cards(core); position++) expect(height(core, 0), `change ${position}`).toBeGreaterThan(height(core, position));
      tap(core, 0);
      expect(taken(core)).toEqual([CHANGES[0]]);
    }, RIDES_LOOP_MS);

    it(`${at}: a tap on the closed change takes nothing, and the same choice stands`, () => {
      const count = cards(atChoice(scale));
      for (let position = 1; position < count; position++) {
        const core = atChoice(scale);
        const choice = JSON.stringify(core.state()!.run.overlay);
        tap(core, position);
        expect(taken(core), `change ${position}: the changes told taken`).toEqual([]);
        expect(core.screen().id, `change ${position}`).toBe(CHOICE);
        expect(cards(core), `change ${position}: the changes on the screen`).toBe(count);
        expect(JSON.stringify(core.state()!.run.overlay), `change ${position}: the choice the rules hold`).toBe(choice);
      }
    }, RIDES_LOOP_MS);

    it(`${at}: the closed change tapped is open after it, and the first is closed`, () => {
      const count = cards(atChoice(scale));
      for (let position = 1; position < count; position++) {
        const core = atChoice(scale);
        const before = { first: height(core, 0), tapped: height(core, position) };
        tap(core, position);
        expect(core.screen().id, `change ${position}`).toBe(CHOICE);
        expect(height(core, position), `change ${position} stands higher than it stood closed`).toBeGreaterThan(before.tapped);
        expect(height(core, 0), `change ${position} tapped: the first stands lower than it stood open`).toBeLessThan(before.first);
      }
    }, RIDES_LOOP_MS);

    it(`${at}: a second tap on the change, now open, takes it`, () => {
      const count = cards(atChoice(scale));
      for (let position = 1; position < count; position++) {
        const core = atChoice(scale);
        tap(core, position);
        expect(taken(core), `change ${position}: after the first tap`).toEqual([]);
        tap(core, position);
        expect(taken(core), `change ${position}: after the second tap`).toEqual([CHANGES[position]]);
      }
    }, RIDES_LOOP_MS);
  }
});
