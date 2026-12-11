// THE CHEST'S CHOICE WHERE ONE CHOICE STANDS OPEN: what the tests of row O2926 share (tests/app/
// closed-choice-tap.test.ts, the finger; tests/app/closed-choice-focus.test.ts, the keys and a controller).
//
// A real ride on the real rules: an elite's chest is dropped under the rider at the first tick with the parents
// of a fusion at the rank cap, so the rules themselves read the ready changes (two: one evolution and the
// fusion; more: both evolutions and the fusion). The windows are the showcase's, the Text sizes the window
// rule's. Which cells show one open is read from the file the page takes there (a card that holds no `uses`
// line is closed), never typed. What the ride was sent is read from its own record (`core.replay().inputs`).
// No name and no number of the game is typed.
import { expect } from 'vitest';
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
import { composed, handLimit, layoutFile, makeCore } from './helpers';

export type Control = Composed['controls'][number];

export const SCREEN = 'evolve_fuse_choice';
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
export const LOTS = [{ name: 'two changes', relics: [PARENT_A] }, { name: 'more than two', relics: [PARENT_A, PARENT_B] }] as const;
export type Lot = (typeof LOTS)[number];

/** A chest more, asked of a ride by its test: dropped under the rider at the next tick of the rules after `drop` is set, once. */
export interface More { drop: boolean }

/** The rules of the game, whole, with an elite's chest dropped under the rider at the first tick: both parents at the rank cap, and the relic of each parent the lot names. */
function modulesOf(lot: Lot, more?: More): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          if (more !== undefined && more.drop && state.clock.tick !== FIRST) { more.drop = false; ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); }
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

/** A ride stepped on until its chest stands on its choice and takes a press (card_input_delay_s is over); the chest's reveal is skipped. */
export function toChoice(core: Core, lot: Lot, at: string): void {
  for (let n = 0; n < handLimit() && core.screen().id !== SCREEN; n++) {
    if (core.screen().id === 'chest') core.act(SKIP);
    core.step();
  }
  expect(core.screen().id, at).toBe(SCREEN);
  for (let n = 0; n < handLimit() && core.state()!.run.gateTick < chestOf(core.state()!)!.inputFrom; n++) core.step();
  const overlay = chestOf(core.state()!)!;
  expect(core.state()!.run.gateTick, 'the choice takes a press').toBeGreaterThanOrEqual(overlay.inputFrom);
  expect(overlay.stage).toBe('choice');
  if (lot.relics.length < TWO) expect(overlay.choices, lot.name).toHaveLength(TWO); else expect(overlay.choices.length, lot.name).toBeGreaterThan(TWO);
}

/** A ride of a window at a Text size whose chest stands on its choice and takes a press; `more`, a chest more where the test asks one. */
export function atChoice(window: string, scale: number, lot: Lot, more?: More): Core {
  const core = makeCore(window, undefined, modulesOf(lot, more));
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  toChoice(core, lot, `${window} at ${pctOf(scale)}%`);
  return core;
}

/** What the file the page takes for the choice says: the places of its choices that stand open and closed, and whether it says of itself that one stands open. */
export function fileOf(core: Core, scale: number): { open: number[]; closed: number[]; says: boolean } {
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

export const cardId = (place: number): string => `card:${place}`;
const holds = (c: Control, p: { x: number; y: number }): boolean => p.x >= c.hit.x && p.y >= c.hit.y && p.x < c.hit.x + c.hit.width && p.y < c.hit.y + c.hit.height;
/** The control under a point, as the page finds it (src/app/game.ts `controlAt`): the last in the list among those live and in sight. */
export const under = (core: Core, p: { x: number; y: number }): Control | null => [...composed(core).controls].reverse().find((c) => c.enabled && !c.unseen && holds(c, p)) ?? null;
/** The words of a choice's `uses` line, as its open card says them. */
export const usesOf = (core: Core, place: number): string => { const line = usesLine(changeOf(chestOf(core.state()!)!.choices[place]!)!); return words(line.key, line.vars); };
/** The text items of the picture that say a line. */
export const said = (core: Core, line: string) => composed(core).items.filter((item) => item.kind === 'text' && item.text === line);
/** The card of a choice a finger can land on; where the file lays the choice twice (its row and its pane), the one that holds its lines when it is the open one. */
export function cardOf(core: Core, place: number): Control | null {
  const cards = composed(core).controls.filter((c) => c.id === cardId(place) && c.enabled && !c.unseen);
  const lines = said(core, usesOf(core, place));
  return cards.find((c) => lines.some((item) => holds(c, { x: item.rect.x + item.rect.width / 2, y: item.rect.y + item.rect.height / 2 }))) ?? cards[0] ?? null;
}
/** The answers of the chest's choice the ride was sent. */
export const answers = (core: Core): (DataId | null)[] => core.replay()!.inputs.flatMap((input) => (input.type === 'prompt' && input.prompt === 'chestChoice' ? [input.choice] : []));

/** A finger's tap on a card, as the page sends it; the step after it is taken. */
export function tap(core: Core, card: Control): void {
  const p = { x: card.hit.x + card.hit.width / 2, y: card.hit.y + card.hit.height / 2 };
  const hit = under(core, p);
  expect(hit?.id, 'the card is the control under the finger').toBe(card.id);
  const along = hit!.drawn.width > 0 ? (p.x - hit!.drawn.x) / hit!.drawn.width : undefined;
  // Held back by the core, the press acts at the lift of a tap; else it acts as it lands, or at the lift on the same control of a list.
  if (!core.handRest({ id: hit!.id, name: hit!.name }) || core.handLift() === 'tap') core.act(hit!.id, along);
  core.step();
}

export interface Cell { window: string; scale: number; lot: Lot; at: string }
export const CELLS: Cell[] = WINDOWS.flatMap((window) => textScales().flatMap((scale) => LOTS.map((lot) => ({ window, scale, lot, at: `${window} at ${pctOf(scale)}%, ${lot.name}` }))));
/** The cells whose file shows one choice open and another closed, and the rest. */
export function cells(oneOpen: boolean): { cell: Cell; core: Core; open: number; closed: number[] }[] {
  return CELLS.flatMap((cell) => {
    const core = atChoice(cell.window, cell.scale, cell.lot);
    const { open, closed } = fileOf(core, cell.scale);
    return (closed.length > 0) === oneOpen ? [{ cell, core, open: open[0]!, closed }] : [];
  });
}
