// What a file of the chest's summary takes from another composed file (src/ui/chest-extras.ts): Redraw on a
// chest of five, the overflow's note under the rows shown, the note alone where no position ranks, and the
// lone COLLECT where Redraw is not owned. On the rides of the chests' own fixtures, on every shape at every
// Text size. No number of the game is typed: every box is a composed file's.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import type { State } from '../../src/sim/contract/index';
import { count, kids } from '../../src/ui/bind';
import { bind, chestOf, credited, KEY_COLLECT, KEY_GOLD, KEY_OVERFLOW, KEY_REDRAW, REDRAW_DIM_NONE, REDRAW_DIM_USED, redrawDim, rewardRows, spareGold } from '../../src/ui/binders/chest';
import { chestFile, LONE_FILE, NOTE_FILE, pctOf } from '../../src/ui/chest-extras';
import { freshRunUi, runScreen } from '../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { FAMILIES, referenceSize, textScales } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { chestOfFive, fiveWithOverflow, noRankChest, overflowChest, warChest } from '../sim/chests/fixtures';
import { standInPart } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { RELIC_IDS, partnerRelic } from '../../src/sim/cards/pool';
import { STEER_GRID } from '../../src/sim/contract/index';
import { slots } from '../sim/cards/helpers';

/** One of a count; the first of a list. */
const ONE = 1;
/** The composer lays a box on half points: two boxes that agree to less than that are one place. */
const GRID = ONE / (ONE + ONE);

const fileOf = (moment: string, family: Family, scale: number): LayoutFile => {
  const tail = scale === textScales()[0] ? '' : `_t${pctOf(scale)}`;
  return JSON.parse(readFileSync(new URL(`../../src/ui/layouts/chest/${moment}_${family}${tail}.json`, import.meta.url), 'utf8')) as LayoutFile;
};

interface Placed { el: LayoutElement; x: number; y: number; w: number; h: number }
/** Every element shown with its box on the page (a child's box is laid from its parent's corner). */
function onPage(elements: LayoutElement[]): Placed[] {
  const out: Placed[] = [];
  const walk = (list: LayoutElement[], ox: number, oy: number): void => {
    for (const el of list) {
      if (el.hidden === true) continue;
      const [x, y, w, h] = (el.box ?? [0, 0, 0, 0]) as [number, number, number, number];
      out.push({ el, x: x + ox, y: y + oy, w, h });
      walk(kids(el), x + ox, y + oy);
    }
  };
  walk(elements, 0, 0);
  return out;
}
const cross = (a: Placed, b: Placed): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The summary a state shows on one shape at one Text size, as the page lays it: the flow's file, what it takes, bound. */
function laid(state: State, family: Family, scale: number) {
  const moment = runScreen(state, freshRunUi()).moment!;
  const own = fileOf(moment, family, scale);
  const file = chestFile(own, state, (from, at) => fileOf(from, family, at))!;
  const elements = structuredClone(file.elements);
  const rows = rewardRows(elements);
  bind(elements, { screen: 'chest', state, ui: freshRunUi(), file });
  const placed = onPage(elements);
  const by = (key: string): Placed[] => placed.filter((p) => p.el.text_key === key);
  const shownRows = placed.filter((p) => rows.includes(p.el));
  // The top-level thing an element stands in: a plate with its words, the gold block.
  const plateOf = (p: Placed): Placed => placed.find((q) => elements.includes(q.el) && (q.el === p.el || onPage([q.el]).some((d) => d.el === p.el)))!;
  const size = referenceSize(family);
  const inside = (p: Placed): boolean => p.x >= 0 && p.y >= 0 && p.x + p.w <= size.width && p.y + p.h <= size.height;
  return { moment, own, file, elements, placed, by, rows, shownRows, plateOf, inside };
}

/** Run on every shape at every Text size; every shape that fails is told, not the first alone. */
const every = (run: (family: Family, scale: number, label: string) => void): void => {
  const faults: string[] = [];
  for (const family of FAMILIES) for (const scale of textScales()) {
    try { run(family, scale, `${family} at ${pctOf(scale)}%`); } catch (fault) { faults.push(String((fault as Error).message).split('\n')[0]!); }
  }
  expect(faults).toEqual([]);
};
const text = (p: Placed): string => words(p.el.text_key!, p.el.vars);

it('pays the full-build elite chest once and rides out of the gold-only summary', () => {
  const start = firstRideStart();
  const weapons = [start.loadout.starter, 'longbow', 'pyre_nova', 'censer', 'blight_curse', 'rime_glaive'];
  // No partner evolution can take a place. Seed 3 rolls three places on this elite.
  const partners = weapons.map(partnerRelic);
  const relics = RELIC_IDS.filter(id => !partners.includes(id)).slice(0, slots().relics);
  const seed = 3;
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: weapons }, seed, 'computer', buildModules());
  const { ctx, state } = sim;
  const { cards, enemies } = ctx.modules;
  for (const id of [...weapons, ...relics]) {
    const rank = [...state.build.weapons, ...state.build.relics].find(s => s.item === id)?.rank ?? 0;
    for (let i = rank; i < settingNumber('rank_cap'); i++) cards.grant(state, ctx, id);
  }
  expect(state.build.weapons).toHaveLength(slots().weapons);
  expect(state.build.relics).toHaveLength(slots().relics);
  const elite = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'elite',
    pos: { x: 3, y: 0 }, hp: 1, hpMult: 1, slot: -1 });
  elite.stunUntil = ctx.ticks(2);
  const ride = () => sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
  for (let i = 0; i < ctx.ticks(2) && !state.field.chests.length; i++) sim.step([]);
  const chest = state.field.chests[0]!;
  expect(chest.source).toBe('elite');
  let picks = 0;
  for (let i = 0; i < ctx.ticks(5) && !chestOf(state); i++) {
    const hand = state.run.overlay;
    if (hand?.kind === 'hand') {
      if (state.run.gateTick < hand.inputFrom) { sim.step([]); continue; }
      const position = hand.cards.findIndex(c => c.kind === 'gold');
      expect(position).toBeGreaterThanOrEqual(0);
      sim.step([{ type: 'pick', position }]);
      picks++;
    } else ride();
  }
  expect(picks).toBeGreaterThan(0);
  expect(state.gold.lines.full_build_gold).toBe(picks * settingNumber('full_build_gold'));
  const o = chestOf(state)!;
  expect(o.count).toBe(3);
  const before = state.gold.collected;
  const guard = () => {
    for (let i = 0; i < ctx.ticks(2) && state.run.gateTick < o.inputFrom; i++) sim.step([]);
  };
  guard();
  sim.step([{ type: 'skip' }]);
  guard();
  expect(o.stage).toBe('summary');
  const spare = settingNumber('chest_overflow_gold') * o.count;
  const total = chest.baseGold + spare;
  const page = laid(state, 'computer', textScales()[0]!);
  const cut = (part: string) => Object.hasOwn(COMMITTED.parts, part);
  expect(page.placed.some(p => page.inside(p) && standInPart(p.el.picture, cut) === 'chest.front.open')).toBe(true);
  const counter = page.plateOf(page.by(KEY_GOLD)[0]!);
  expect(onPage([counter.el]).some(p => p.el.icon === 'icon.coin' && cut(p.el.icon))).toBe(true);
  expect(page.shownRows).toHaveLength(0);
  expect(page.by(KEY_OVERFLOW).map(text)).toEqual([words(KEY_OVERFLOW, { amount: count(spare) })]);
  expect(page.by(KEY_GOLD).map(text)).toEqual([words(KEY_GOLD, { amount: count(total) })]);
  expect(state.gold.collected).toBe(before);
  const collect = () => sim.step([{ type: 'prompt', prompt: 'chestCollect' }]);
  const events = [...collect().events, ...collect().events];
  expect(events.filter(e => e.type === 'chestCollected')).toMatchObject([{ id: chest.id, gold: total }]);
  expect(state.run.overlay).toBeNull();
  expect(state.gold.lines).toMatchObject({ chest_gold: chest.baseGold, chest_overflow_gold: spare });
  expect(state.gold.collected - before).toBe(total);
  const tick = state.clock.tick;
  const x = state.rider.pos.x;
  for (let i = 0; i < ctx.ticks(.5); i++) ride();
  expect(state.clock.tick).toBeGreaterThan(tick);
  expect(state.rider.pos.x).toBeGreaterThan(x);
  expect(state.gold.collected - before).toBe(total);
});

describe('Redraw on a chest of five', () => {
  for (const [name, make] of [['a chest of five', chestOfFive], ['a war chest', warChest]] as const) {
    it(`${name} with Redraw owned shows the pair on every shape and Text size, clear of the rows, the gold and each other`, () => {
      const ride = make('summary', true);
      const state = ride.sim.state;
      expect(redrawDim(state, ride.overlay)).toBeNull();
      every((family, scale, label) => {
        const page = laid(state, family, scale);
        expect(page.moment, label).toBe('chest_war_chest');
        // The composed file holds no Redraw: it is the one taken.
        expect(page.own.elements.some((el) => el.text_key === KEY_REDRAW), label).toBe(false);
        const redraw = page.by(KEY_REDRAW);
        const collect = page.by(KEY_COLLECT);
        expect(redraw.map(text), label).toEqual([words(KEY_REDRAW, { n: state.charges.redraw })]);
        expect(redraw[0]!.el.off, label).not.toBe(true);
        expect(collect.length, label).toBe(ONE);
        expect([...page.by(REDRAW_DIM_USED), ...page.by(REDRAW_DIM_NONE)], label).toEqual([]);
        expect(cross(redraw[0]!, collect[0]!), label).toBe(false);
        expect(page.inside(redraw[0]!) && page.inside(collect[0]!), label).toBe(true);
        const gold = page.plateOf(page.by(KEY_GOLD)[0]!);
        for (const button of [redraw[0]!, collect[0]!]) {
          expect(cross(button, gold), label).toBe(false);
          // A list that scrolls is cut to its window: the rows are held to the window, the cards to themselves.
          for (const row of page.shownRows) {
            const holder = page.plateOf(row);
            const clipped = holder.el.clip !== undefined && holder.el.clip !== false;
            expect(cross(button, clipped ? holder : row), `${label}: ${button.el.name} over ${row.el.name}`).toBe(false);
          }
        }
        expect(page.shownRows.length, label).toBe(ride.overlay.places.length);
      });
    });
  }

  it('on the sideways phone Redraw stands over COLLECT on the rail, as wide as it, at every Text size', () => {
    const ride = chestOfFive('summary', true);
    for (const scale of textScales()) {
      const page = laid(ride.sim.state, 'sideways_phone', scale);
      const redraw = page.by(KEY_REDRAW)[0]!;
      const collect = page.by(KEY_COLLECT)[0]!;
      expect([redraw.x, redraw.w]).toEqual([collect.x, collect.w]);
      expect(redraw.y + redraw.h).toBeLessThanOrEqual(collect.y);
      // COLLECT is the file's own, where it was composed.
      expect(collect.el.box).toEqual(page.own.elements.find((el) => el.text_key === KEY_COLLECT)!.box);
    }
  });

  it('the press is the rules\': five new places, the charge spent; then Redraw is dim with the line "used this run", clear of the rest', () => {
    const ride = chestOfFive('summary', true);
    const state = ride.sim.state;
    const charges = state.charges.redraw;
    const before = structuredClone(ride.overlay.places);
    ride.sim.step([{ type: 'prompt', prompt: 'chestRedraw' }]);
    const overlay = chestOf(state)!;
    expect(overlay.redraws).toBe(ONE);
    expect(state.charges.redraw).toBe(charges - ONE);
    expect(overlay.places.length).toBe(before.length);
    expect(redrawDim(state, overlay)).toBe(REDRAW_DIM_USED);
    every((family, scale, label) => {
      const page = laid(state, family, scale);
      expect(page.moment, label).toBe('chest_war_chest');
      const redraw = page.by(KEY_REDRAW);
      expect(redraw.map(text), label).toEqual([words(KEY_REDRAW, { n: state.charges.redraw })]);
      expect(redraw[0]!.el.off, label).toBe(true);
      const reason = [...page.by(REDRAW_DIM_USED), ...page.by(REDRAW_DIM_NONE)];
      expect(reason.map(text), label).toEqual([words(REDRAW_DIM_USED)]);
      const collect = page.by(KEY_COLLECT)[0]!;
      const gold = page.plateOf(page.by(KEY_GOLD)[0]!);
      for (const other of [redraw[0]!, collect, gold]) expect(cross(reason[0]!, other), `${label}: the reason over ${other.el.name}`).toBe(false);
      expect(page.inside(reason[0]!), label).toBe(true);
    });
  });
});

describe('The overflow\'s note', () => {
  it('five positions with one overflow: four rows, no row of gold, the note once under the last row shown, clear of the foot', () => {
    const ride = fiveWithOverflow();
    const state = ride.sim.state;
    const ranks = ride.overlay.places.filter((p) => p.kind === 'rank').length;
    const note = words(KEY_OVERFLOW, { amount: count(credited(state, spareGold(ride.overlay))) });
    every((family, scale, label) => {
      const page = laid(state, family, scale);
      expect(page.moment, label).toBe('chest_war_chest');
      expect(page.shownRows.length, label).toBe(ranks);
      const notes = page.by(KEY_OVERFLOW);
      expect(notes.map(text), label).toEqual([note]);
      const plate = page.placed.find((p) => kids(p.el).includes(notes[0]!.el))!;
      // Under the last row shown, by the gap the same shape's composed overflow keeps under its rows.
      const from = fileOf(NOTE_FILE, family, scale);
      const composedNote = from.elements.find((el) => kids(el).some((k) => k.text_key === KEY_OVERFLOW))!;
      const composedRows = onPage(from.elements).filter((p) => rewardRows(from.elements).includes(p.el));
      const composedPlaces = from.elements.filter((el) => composedRows.some((r) => r.el === el || onPage([el]).some((d) => d.el === r.el)));
      const gap = composedNote.box![ONE]! - Math.max(...composedPlaces.map((el) => el.box![ONE]! + el.box![ONE + ONE + ONE]!));
      expect(gap, label).toBeGreaterThan(0);
      const last = Math.max(...page.shownRows.map((r) => r.y + r.h));
      const holder = page.plateOf(page.shownRows[0]!);
      const list = holder.el !== page.shownRows[0]!.el;
      const scrolls = holder.el.clip !== undefined && holder.el.clip !== false;
      // Cards: gap under the lowest card. A list in a frame: gap under the frame, which ends under its last line.
      const over = list && !scrolls ? holder.y + holder.h : last;
      expect(plate.y - over, label).toBeCloseTo(gap, ONE);
      expect([plate.w, plate.h], label).toEqual([composedNote.box![ONE + ONE], composedNote.box![ONE + ONE + ONE]]);
      for (const row of page.shownRows) expect(cross(plate, row), `${label}: the note over ${row.el.name}`).toBe(false);
      if (!scrolls) {
        expect(page.inside(plate), label).toBe(true);
        const feet = [page.by(KEY_COLLECT)[0]!, page.plateOf(page.by(KEY_GOLD)[0]!)];
        for (const foot of feet) expect(cross(plate, foot), `${label}: the note over ${foot.el.name}`).toBe(false);
      } else {
        // Inside the scroll (rule 27): the note is the window's own child, after its last row.
        expect(kids(holder.el).includes(plate.el), label).toBe(true);
      }
    });
  });

  it('a chest where no position gives a rank shows no row, and the note alone in the cards\' place', () => {
    for (const redraw of [false, true]) {
      // The chest as the rules roll it on a build with no rank left to give: every place of gold, Redraw's charge kept.
      const ride = noRankChest('summary', redraw);
      const state = ride.sim.state;
      const paid = settingNumber('chest_overflow_gold');
      expect(ride.overlay.places.map((p) => p.kind)).toEqual(ride.overlay.places.map(() => 'gold'));
      expect(spareGold(ride.overlay)).toBe(paid * ride.overlay.places.length);
      // Where nothing ranks the rules take no Redraw: the dim one shows, with the reason that nothing can be redrawn.
      if (redraw) expect(redrawDim(state, ride.overlay)).toBe(REDRAW_DIM_NONE);
      const note = words(KEY_OVERFLOW, { amount: count(credited(state, paid * ride.overlay.places.length)) });
      every((family, scale, label) => {
        const page = laid(state, family, scale);
        expect(page.shownRows, label).toEqual([]);
        const notes = page.by(KEY_OVERFLOW);
        expect(notes.map(text), label).toEqual([note]);
        const plate = page.placed.find((p) => kids(p.el).includes(notes[0]!.el))!;
        // The cards' place: the place of every row the file was composed with.
        const rows = onPage(page.own.elements).filter((p) => rewardRows(page.own.elements).includes(p.el));
        const places = rows.map((r) => onPage(page.own.elements).find((q) => page.own.elements.includes(q.el) && (q.el === r.el || onPage([q.el]).some((d) => d.el === r.el)))!);
        const top = Math.min(...places.map((p) => p.y));
        const low = Math.max(...places.map((p) => p.y + p.h));
        expect(plate.y, label).toBeGreaterThanOrEqual(top);
        expect(plate.y + plate.h, label).toBeLessThanOrEqual(low);
        expect(page.by(KEY_COLLECT).length, label).toBe(ONE);
        expect(cross(plate, page.by(KEY_COLLECT)[0]!), label).toBe(false);
        // Redraw shows where it is owned, dim: nothing can be redrawn.
        expect(page.by(KEY_REDRAW).length, label).toBe(redraw ? ONE : 0);
        if (redraw) expect(page.by(KEY_REDRAW)[0]!.el.off, label).toBe(true);
      });
    }
  });

  it('the composed overflow stands as composed while every row of it is shown; taken away and laid by the rule, the note comes back to its composed place', () => {
    const ride = overflowChest();
    const state = ride.sim.state;
    every((family, scale, label) => {
      const own = fileOf(NOTE_FILE, family, scale);
      expect(runScreen(state, freshRunUi()).moment, label).toBe(NOTE_FILE);
      expect(chestFile(own, state, (from, at) => fileOf(from, family, at)), label).toBe(own);
      const composedNote = own.elements.find((el) => kids(el).some((k) => k.text_key === KEY_OVERFLOW))!;
      const bare: LayoutFile = { ...own, elements: own.elements.filter((el) => el !== composedNote) };
      const again = chestFile(bare, state, (from, at) => fileOf(from, family, at))!;
      const note = again.elements.find((el) => kids(el).some((k) => k.text_key === KEY_OVERFLOW))!;
      note.box!.forEach((v, i) => expect(Math.abs(v - composedNote.box![i]!), `${label}: ${note.box} against ${composedNote.box}`).toBeLessThan(GRID));
    });
  });
});

describe('COLLECT alone', () => {
  it('a summary composed with Redraw, shown to a save that does not own it, has COLLECT where the summary without Redraw has it', () => {
    const ride = chestOfFive('summary', false);
    const state = ride.sim.state;
    // One place: the file of one card, composed with Redraw beside COLLECT.
    ride.overlay.places = ride.overlay.places.slice(0, ONE);
    ride.overlay.count = ONE;
    every((family, scale, label) => {
      const page = laid(state, family, scale);
      expect(page.moment, label).toBe('chest_summary_one');
      expect(page.by(KEY_REDRAW), label).toEqual([]);
      const lone = fileOf(LONE_FILE, family, scale).elements.find((el) => el.text_key === KEY_COLLECT)!;
      expect(page.by(KEY_COLLECT).map((p) => p.el.box), label).toEqual([lone.box]);
      expect(page.by(KEY_COLLECT)[0]!.el.size, label).toBe(lone.size);
    });
  });
});
