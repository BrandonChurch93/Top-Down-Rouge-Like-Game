// ONE OPEN ON THE CHEST'S CHOICE OF TWO CHANGES, THE IPAD'S TWO HALVES: A TAP ON THE CLOSED ROW OPENS IT IN THE
// PANE AND TAKES NOTHING (the keeper's row O3083: "on the iPad at Text 150 the choice pane shows the first row's
// choice and a tap on a row chooses it at once"; his line of Dec 11, 2026, 10:57 PM MT: "put the iPad at Text
// 150 into the head of (2) as a second file of the same form, the failing test first"). The upright phone's
// file is tests/lands/la8/change-one-open-tap.test.ts.
//
// THE PLAN: game-plan/LEAD-RULINGS.md l.654, LR495 (b): "on the iPad at 150% and on both phones at 125% and
// 150% one stands open and the other closed, as the Level up has it on that shape (P2C-22)." How the Level up
// has it on the iPad, game-plan/rulings/LR487.md l.241, (d): "two halves ... Left: the choices closed, stacked;
// they never move. Right: the choice in focus. On the iPad the right half is the open choice whole". And the
// tap, l.213, (f): "The first choice is open when the hand arrives. A tap on a closed choice opens it; a tap on
// the open one takes it ... a player's tap means one thing on one device."
// THE READING THIS FILE STANDS ON, said plainly: "as the Level up has it" is read as the tap's meaning too, not
// the look alone. Should the lead read it as the look alone, the three tests of a closed row here fall and the
// controls stay.
//
// HELD HERE, on the page's core, by a tap as the page sends it (src/app/game.ts l.1805 to l.1806: a finger's
// landing is asked of `Core.handRest`; where that holds it back the lift is `Core.handLift`, and a `tap` acts
// the control under the landing; where it does not, the press acts at once): the iPad alone, at every Text size
// whose carried file is two halves. The pane and the row of one change carry one name of control (`card:N`), so
// on the core a tap on either is one act: whether the page's finger reaches the pane is NOT read here.
//
// THE BED, as tests/app/chest-show/choice-badge.test.ts lays its own, made lawful: a ride just begun; its build
// given by hand the first weapons a ride may be dealt that have an evolved form, each at the last rank with its
// relic, so that the rules' own door (src/sim/weapons/recipes.ts `readyIn`) says two Evolutions ready; a chest
// open at its choice of those two, laid on the state by hand. Nothing of the choice is set after that, and the
// rules take the change chosen as they take any (src/sim/chests/index.ts l.273 refuses one that is not ready).
// WHICH FILE IS TWO HALVES is read from the carried file itself, never typed: one change stands in it twice,
// once with the lines that say what the change is (`what it ...`), the pane, and once without, its row; no
// other change holds such a line.
// HOW "OPEN" IS READ ON THE PICTURE, this test's own reading until a cure names a fact: the change in the pane
// is the one whose control the screen lays twice.
// No number of the game is typed: the Text sizes are the rule's (`textScales`), the windows the showcase's.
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
import { SEED, WINDOW_NAMES, composed, layoutFile, windowOf } from '../../app/helpers';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';

const CHOICE = 'evolve_fuse_choice';
const RIDE = 'menu.title.ride';
/** The shape read here, by the name its carried files bear. */
const SHAPE = 'ipad';
const WINDOW = WINDOW_NAMES.find((name) => createCore({ window: windowOf(name), seed: SEED }).layout().family === SHAPE)!;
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
/** Every change of a file, wherever the file holds it. */
const changesOf = (elements: LayoutElement[]): LayoutElement[] => elements.flatMap((el) => (isChange(el) ? [el] : changesOf(el.children ?? [])));
/** The file is two halves: one change stands in it twice, once with the lines that say what it is and once without; no other holds one. */
function twoHalves(elements: LayoutElement[]): boolean {
  const changes = changesOf(elements);
  const said = changes.filter((c) => lines(c) > 0);
  return said.length === 1 && changes.some((c) => c.name === said[0]!.name && lines(c) === 0) && changes.some((c) => c.name !== said[0]!.name);
}
/** The first bed: what the choice of two is called and which files it is laid from. */
const FIRST = atChoice(PLAIN!);
const fileAt = (scale: number) => layoutFile(CHOICE, FIRST.screen().moment ?? CHOICE, FIRST.layout().family, scale);
/** The Text sizes whose carried file is two halves, and those whose file lays both changes whole. */
const HALVES = [PLAIN!, ...LARGER].filter((scale) => twoHalves(fileAt(scale).elements));
const WHOLE = [PLAIN!, ...LARGER].filter((scale) => !HALVES.includes(scale));
/** The changes the rules were told taken, in their order (null is Not now). */
const taken = (core: Core): (string | null)[] => core.replay()!.inputs.flatMap((input) => (input.type === 'prompt' && input.prompt === TAKEN ? [input.choice] : []));
/** The controls of the changes on the screen, by their names, in the screen's order. */
const cardIds = (core: Core): string[] => composed(core).controls.filter((c) => c.id.startsWith(CARD)).map((c) => c.id);
/** The rows: each change once. */
const rows = (core: Core): number => new Set(cardIds(core)).size;
/** The changes in the pane: those whose control the screen lays twice. */
const inPane = (core: Core): string[] => { const ids = cardIds(core); return [...new Set(ids.filter((id) => ids.indexOf(id) !== ids.lastIndexOf(id)))]; };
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

describe('one open on the chest\'s choice of two changes, the iPad\'s two halves: a tap on the closed row opens it in the pane and takes nothing (LR495 (b), LR487 (d) and (f))', () => {
  it('THE CONTROL: the window is the iPad\'s, the data holds two changes, the choice lays them, and a Text size of the rule is two halves by its own file', () => {
    expect(WINDOW).toBeDefined();
    expect(FIRST.layout().family).toBe(SHAPE);
    expect(FIRST.screen().id).toBe(CHOICE);
    expect(CHANGES.length).toBe(TWO);
    expect(rows(FIRST)).toBe(CHANGES.length);
    expect(HALVES.length).toBeGreaterThan(0);
    expect(WHOLE).toContain(PLAIN);
  }, RIDES_LOOP_MS);

  for (const scale of WHOLE) {
    it(`Text size ${pctOf(scale)}, THE CONTROL: the file lays both changes whole, no pane stands, and a tap on the second change takes it at once`, () => {
      const core = atChoice(scale);
      expect(inPane(core)).toEqual([]);
      tap(core, 1);
      expect(taken(core)).toEqual([CHANGES[1]]);
    }, RIDES_LOOP_MS);
  }

  for (const scale of HALVES) {
    const at = `Text size ${pctOf(scale)}`;

    it(`${at}, THE CONTROL: the file is two halves by its own count, the first change stands in the pane, and a tap on it takes it at once`, () => {
      const core = atChoice(scale);
      expect(core.screen().id).toBe(CHOICE);
      expect(inPane(core)).toEqual([`${CARD}0`]);
      tap(core, 0);
      expect(taken(core)).toEqual([CHANGES[0]]);
    }, RIDES_LOOP_MS);

    it(`${at}: a tap on the closed row takes nothing, and the same choice stands`, () => {
      const count = rows(atChoice(scale));
      for (let position = 1; position < count; position++) {
        const core = atChoice(scale);
        const choice = JSON.stringify(core.state()!.run.overlay);
        tap(core, position);
        expect(taken(core), `change ${position}: the changes told taken`).toEqual([]);
        expect(core.screen().id, `change ${position}`).toBe(CHOICE);
        expect(rows(core), `change ${position}: the rows on the screen`).toBe(count);
        expect(JSON.stringify(core.state()!.run.overlay), `change ${position}: the choice the rules hold`).toBe(choice);
      }
    }, RIDES_LOOP_MS);

    it(`${at}: the closed row tapped stands in the pane after it, and the first no more`, () => {
      const count = rows(atChoice(scale));
      for (let position = 1; position < count; position++) {
        const core = atChoice(scale);
        tap(core, position);
        expect(core.screen().id, `change ${position}`).toBe(CHOICE);
        expect(inPane(core), `change ${position} tapped: the pane`).toEqual([`${CARD}${position}`]);
      }
    }, RIDES_LOOP_MS);

    it(`${at}: a second tap on the row, now open, takes it`, () => {
      const count = rows(atChoice(scale));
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
