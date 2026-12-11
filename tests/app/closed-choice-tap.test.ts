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
// HOW IT IS SAID HERE. A real ride on the real rules: an elite's chest is dropped under the rider at the first
// tick with the parents of a fusion at the rank cap, so the rules themselves read the ready changes (two: one
// evolution and the fusion; more: both evolutions and the fusion). The windows are the showcase's, the Text
// sizes the window rule's. Which cells show one open is read from the file the page takes there (a card that
// holds no `uses` line is closed), never typed. THE TAP IS THE PAGE'S (src/app/game.ts, the pointer's landing,
// l.1582 to l.1591 and l.1631 to l.1683): the control under the middle of the card's hit rectangle, the last
// in the list among those live and in sight; the core is asked first whether it holds the finger back
// (`handRest`), and where it does the press acts at the lift of a tap; else the press acts as it lands
// (`core.act(id, along)`). What the ride was sent is read from its own record (`core.replay().inputs`).
// No name and no number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { fusions, settingNumber } from '../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../src/sim/cards/pool';
import { buildModules } from '../../src/sim/index';
import type { Ctx, DataId, Modules, State } from '../../src/sim/index';
import { each } from '../../src/ui/bind';
import { chestOf } from '../../src/ui/binders/chest';
import { changeOf, usesLine } from '../../src/ui/binders/evolve_fuse_choice';
import { SKIP } from '../../src/ui/binders/fusion';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed } from '../../src/ui/compose';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, handLimit, layoutFile, makeCore } from './helpers';

type Control = Composed['controls'][number];

const SCREEN = 'evolve_fuse_choice';
const RIDE = 'menu.title.ride';
const FIRST = 1;
/** The changes of the lesser lot: two. */
const TWO = 2;
/** How the files name a card, and the line only an open card holds. */
const CARD = 'card ';
const USES = 'run.chest.choice_uses_';
/** The words by which a file says of itself that it shows one choice open. */
const SAYS = 'A tap on a closed choice opens it';
const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const sized = showcase.windows as unknown as Record<string, unknown>;
/** The windows of the showcase (config/showcase.json holds a note beside them). */
const WINDOWS = Object.keys(sized).filter((name) => typeof sized[name] === 'object');
/** The lots of ready changes: two (the first parent's evolution and the fusion), and more (the second parent's evolution too). */
const LOTS = [{ name: 'two changes', relics: [PARENT_A] }, { name: 'more than two', relics: [PARENT_A, PARENT_B] }] as const;
type Lot = (typeof LOTS)[number];

/** The rules of the game, whole, with an elite's chest dropped under the rider at the first tick: both parents at the rank cap, and the relic of each parent the lot names. */
function modulesOf(lot: Lot): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          if (state.clock.tick !== FIRST) return;
          for (const parent of [PARENT_A, PARENT_B]) {
            for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < CAP; r++) ctx.modules.cards.grant(state, ctx, parent);
            if ((lot.relics as readonly DataId[]).includes(parent)) ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
          }
          ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
        },
      },
    };
  };
}

/** A ride of a window at a Text size whose chest stands on its choice and takes a press (card_input_delay_s is over). */
function atChoice(window: string, scale: number, lot: Lot): Core {
  const core = makeCore(window, undefined, modulesOf(lot));
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  for (let n = 0; n < handLimit() && core.screen().id !== SCREEN; n++) {
    if (core.screen().id === 'chest') core.act(SKIP);
    core.step();
  }
  expect(core.screen().id, `${window} at ${pctOf(scale)}%`).toBe(SCREEN);
  for (let n = 0; n < handLimit() && core.state()!.run.gateTick < chestOf(core.state()!)!.inputFrom; n++) core.step();
  const overlay = chestOf(core.state()!)!;
  expect(core.state()!.run.gateTick, 'the choice takes a press').toBeGreaterThanOrEqual(overlay.inputFrom);
  expect(overlay.stage).toBe('choice');
  if (lot.relics.length < TWO) expect(overlay.choices, lot.name).toHaveLength(TWO); else expect(overlay.choices.length, lot.name).toBeGreaterThan(TWO);
  return core;
}

/** What the file the page takes for the choice says: the places of its choices that stand open and closed, and whether it says of itself that one stands open. */
function fileOf(core: Core, scale: number): { open: number[]; closed: number[]; says: boolean } {
  const file = layoutFile(SCREEN, core.screen().moment!, core.layout().family, scale);
  const names: string[] = [];
  const lined = new Set<string>();
  for (const card of [...each(file.elements)].filter((el) => el.name.startsWith(CARD))) {
    if (!names.includes(card.name)) names.push(card.name);
    if ([...each([card])].some((el) => el.text_key?.startsWith(USES) === true)) lined.add(card.name);
  }
  const places = names.map((_, place) => place).filter((place) => place < chestOf(core.state()!)!.choices.length);
  const says = ((file as unknown as { proposals?: string[] }).proposals ?? []).some((word) => word.includes(SAYS));
  return { open: places.filter((place) => lined.has(names[place]!)), closed: places.filter((place) => !lined.has(names[place]!)), says };
}

const cardId = (place: number): string => `card:${place}`;
const holds = (c: Control, p: { x: number; y: number }): boolean => p.x >= c.hit.x && p.y >= c.hit.y && p.x < c.hit.x + c.hit.width && p.y < c.hit.y + c.hit.height;
/** The control under a point, as the page finds it (src/app/game.ts `controlAt`): the last in the list among those live and in sight. */
const under = (core: Core, p: { x: number; y: number }): Control | null => [...composed(core).controls].reverse().find((c) => c.enabled && !c.unseen && holds(c, p)) ?? null;
/** The words of a choice's `uses` line, as its open card says them. */
const usesOf = (core: Core, place: number): string => { const line = usesLine(changeOf(chestOf(core.state()!)!.choices[place]!)!); return words(line.key, line.vars); };
/** The text items of the picture that say a line. */
const said = (core: Core, line: string) => composed(core).items.filter((item) => item.kind === 'text' && item.text === line);
/** The card of a choice a finger can land on; where the file lays the choice twice (its row and its pane), the one that holds its lines when it is the open one. */
function cardOf(core: Core, place: number): Control | null {
  const cards = composed(core).controls.filter((c) => c.id === cardId(place) && c.enabled && !c.unseen);
  const lines = said(core, usesOf(core, place));
  return cards.find((c) => lines.some((item) => holds(c, { x: item.rect.x + item.rect.width / 2, y: item.rect.y + item.rect.height / 2 }))) ?? cards[0] ?? null;
}
/** The answers of the chest's choice the ride was sent. */
const answers = (core: Core): (DataId | null)[] => core.replay()!.inputs.flatMap((input) => (input.type === 'prompt' && input.prompt === 'chestChoice' ? [input.choice] : []));

/** A finger's tap on a card, as the page sends it; the step after it is taken. */
function tap(core: Core, card: Control): void {
  const p = { x: card.hit.x + card.hit.width / 2, y: card.hit.y + card.hit.height / 2 };
  const hit = under(core, p);
  expect(hit?.id, 'the card is the control under the finger').toBe(card.id);
  const along = hit!.drawn.width > 0 ? (p.x - hit!.drawn.x) / hit!.drawn.width : undefined;
  // Held back by the core, the press acts at the lift of a tap; else it acts as it lands, or at the lift on the same control of a list.
  if (!core.handRest({ id: hit!.id, name: hit!.name }) || core.handLift() === 'tap') core.act(hit!.id, along);
  core.step();
}

interface Cell { window: string; scale: number; lot: Lot; at: string }
const CELLS: Cell[] = WINDOWS.flatMap((window) => textScales().flatMap((scale) => LOTS.map((lot) => ({ window, scale, lot, at: `${window} at ${pctOf(scale)}%, ${lot.name}` }))));
/** The cells whose file shows one choice open and another closed, and the rest. */
function cells(oneOpen: boolean): { cell: Cell; core: Core; open: number; closed: number[] }[] {
  return CELLS.flatMap((cell) => {
    const core = atChoice(cell.window, cell.scale, cell.lot);
    const { open, closed } = fileOf(core, cell.scale);
    return (closed.length > 0) === oneOpen ? [{ cell, core, open: open[0]!, closed }] : [];
  });
}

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
});
