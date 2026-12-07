// The picture's field of a chest's card (the lead's row of Dec 6, 2026, 1:04 PM MT): "the tile (the element
// item picture tile of src/ui/layouts/chest/*.json, a flat fill today [...]) is drawn as the part
// well.art.field of the kit (nine slices [...]); [...] in the binder chest.ts [...], where the item is known: a
// WEAPON whose picture is more than a named measure as high as wide is laid on its side in the broad tile; NO
// relic is ever turned (the Reliquary and the Hourglass stand). [...] no size of the card changes, no chest
// moves".
//   1. In every carried file of the chest whose rows hold a picture in a field, bound with a rank of an item:
//      the field is the kit's part, it keeps no fill and no line of its own, and its band is as thick as the
//      file's own line asks, by the kit's own measure (the register's row: its band at the line of the tile it
//      was held to, tests/world/kit/ui_kit.offered.test.ts).
//   2. A picture that is not turned stands in its field as the file lays it: the file's own room about it on
//      every side, upright.
//   3. A weapon whose picture's file is more than the named measure as high as wide
//      (`chest_reward_weapon_laid_on_side_ratio_min`, the data's pick), in a room broader than high: laid on its
//      side, a quarter turn clockwise. Its box is the picture's own shape upright; lying, it is inside the room,
//      reaches the room on one axis and stands on the room's middle. On a card of the fan (a card that is turned
//      itself) the picture carries the card's turn too, about the place the card's turn takes its room's middle to.
//   4. No relic is turned, whatever its picture; no weapon is turned in a room that is not broader than high.
//      NOT BUILT, and held here as it stands: in a window that cuts, a tall weapon stands too (the composer cuts
//      a turned item by its upright box).
//   5. With no picture turned at all (the shapes told as unknown), every box of every file but the picture's own
//      is where it is with the turn: no card changes its size, nothing moves.
// No number of the game is typed: the measure is the data's, the pictures' sizes are the items' pack's own.
import '../fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { pickNumber, rankCards, relics, settingNumber } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestPlace, DataId, Modules, Sim } from '../../../src/sim/index';
import { each, find, kids } from '../../../src/ui/bind';
import { bind, chestOf, rewardRows } from '../../../src/ui/binders/chest';
import { relicTags } from '../../../src/ui/card-lines';
import { freshRunUi } from '../../../src/ui/flow';
import { inkAslantOf } from '../../../src/ui/item-shapes';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { carried } from './g2-kit';

/** Told true, no picture has a shape: the binder turns none (test 5). */
const shapeless = vi.hoisted(() => ({ on: false }));
vi.mock('../../../src/ui/item-shapes', async (real) => {
  const shapes = await real<typeof import('../../../src/ui/item-shapes')>();
  return { ...shapes, tallnessOf: (id: string): number | null => (shapeless.on ? null : shapes.tallnessOf(id)), inkAslantOf: (id: string): ReturnType<typeof shapes.inkAslantOf> => (shapeless.on ? null : shapes.inkAslantOf(id)) };
});

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
const HALVES = 2;
/** The kit's name of the picture's field as nine slices (public/assets/ui/kit/register.json, KIT 24). */
const FIELD = 'well.art.field';
/** The tile the kit held the field's band to (tests/world/kit/ui_kit.offered.test.ts: its line is the band's). */
const HELD_TO = { layout: '../../../src/ui/layouts/teach_captions/teach_first_chest_summary_computer.json', element: /picture tile$/ };
/** The data's pick: a weapon whose picture is MORE than this as high as wide is laid on its side. */
const ON_SIDE = pickNumber('chest_reward_weapon_laid_on_side_ratio_min');
/** A quarter of a whole turn, in the layouts' degrees clockwise (src/ui/layouts.ts `rotate`): geometry, no number of the game. */
const QUARTER_TURN = 90; // eslint-disable-line @typescript-eslint/no-magic-numbers

/** The pictures of the items as the pack ships them: a file's width and height, by the item's id. */
const PICTURES = new Map((JSON.parse(readFileSync(new URL('../../../public/assets/items/pack.json', import.meta.url), 'utf8')) as { sheets: { file: string; width: number; height: number }[] })
  .sheets.map((s) => [s.file.replace(/\.\w+$/, ''), s] as const));
const tallness = (item: string): number => PICTURES.get(item)!.height / PICTURES.get(item)!.width;
const isRelic = (item: string): boolean => (relics.order as readonly string[]).includes(item);

type RankCard = { weaponId: string; rank: number };
/** One rank of every item the data can pay: each weapon's first rank card, each relic's first rank with a tag. */
function pays(): { item: DataId; rank: number }[] {
  const out = new Map<string, number>();
  for (const card of Object.values(rankCards as unknown as Record<string, RankCard>)) if (!out.has(card.weaponId)) out.set(card.weaponId, card.rank);
  for (const item of relics.order as readonly string[]) for (let rank = FIRST + FIRST; rank <= settingNumber('rank_cap') && !out.has(item); rank++) if (relicTags(item, rank).length > 0) out.set(item, rank);
  return [...out].map(([item, rank]) => ({ item, rank }));
}

/** A first ride whose first tick drops a chest under the rider: the rules open it (tests/ui/binders/chest-lines.test.ts). */
function firstChest(): Sim {
  const base = buildModules();
  const modules: Modules = {
    ...base,
    enemies: { ...base.enemies, init() {}, move(state, ctx) { if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); } },
  };
  const sim = createSim(firstRideStart(), SEED, 'computer', modules);
  const wait = (): void => { for (let o = sim.state.run.overlay; o !== null && sim.state.run.gateTick < o.inputFrom; o = sim.state.run.overlay) sim.step([]); };
  while (sim.state.run.overlay === null) sim.step([]);
  wait();
  if (chestOf(sim.state)?.stage === 'reveal') { sim.step([{ type: 'skip' }]); wait(); }
  return sim;
}

/** A row's picture and the field that holds it; null where the row holds a picture in no field of its own. */
interface Held { field: LayoutElement; art: LayoutElement }
function heldIn(row: LayoutElement): Held | null {
  const art = find(kids(row), (el) => el.picture !== undefined);
  if (art === null) return null;
  const field = [...each(kids(row))].find((el) => kids(el).includes(art));
  return field === undefined ? null : { field, art };
}
/** The files of the chest whose rows hold a picture in a field, each with those rows' fields as carried. */
const FILES = carried(SCREEN).map((c) => ({ ...c, held: rewardRows(c.file.elements).map(heldIn) })).filter((c) => c.held.some((h) => h !== null));
/** The room a file gives a picture in its field of this size: the file's own room about it on every side. */
function roomIn(was: Held, field: LayoutElement): number[] {
  const [left, top] = [was.art.box![X]!, was.art.box![Y]!];
  const [right, foot] = [was.field.box![W]! - left - was.art.box![W]!, was.field.box![H]! - top - was.art.box![H]!];
  return [left, top, field.box![W]! - left - right, field.box![H]! - top - foot];
}

/** The way from a list down to an element: every element that holds it, the outermost first, and itself last. */
function wayTo(list: readonly LayoutElement[], to: LayoutElement): LayoutElement[] {
  for (const el of list) {
    if (el === to) return [el];
    const under = wayTo(kids(el), to);
    if (under.length > 0) return [el, ...under];
  }
  return [];
}
/** A point turned about the origin by degrees clockwise on the page (y grows downward: the layouts' `rotate`). */
function turnedBy(at: readonly [number, number], degrees: number): [number, number] {
  const by = (degrees * Math.PI) / (QUARTER_TURN + QUARTER_TURN);
  return [at[X] * Math.cos(by) - at[Y] * Math.sin(by), at[X] * Math.sin(by) + at[Y] * Math.cos(by)];
}

interface Bound { elements: LayoutElement[]; held: (Held | null)[] }
function boundWith(file: LayoutFile, sim: Sim, item: DataId, rank: number): Bound {
  const state = structuredClone(sim.state);
  const overlay = chestOf(state)!;
  const pattern = overlay.places.find((p) => p.kind === 'rank')!;
  const elements = structuredClone(file.elements);
  const rows = rewardRows(elements);
  overlay.places = Array.from({ length: rows.length }, (): ChestPlace => ({ ...pattern, item, rank }));
  overlay.count = overlay.places.length;
  bind(elements, { screen: SCREEN, state, ui: freshRunUi(), file });
  return { elements, held: rows.map((row) => (row.hidden === true ? null : heldIn(row))) };
}

describe('the picture\'s field of a chest\'s card', () => {
  const sim = firstChest();
  const all = pays();
  beforeAll(async () => { await widths(); });

  it('the data and the carried files give what this file reads: fields in rows, the kit\'s row of the field, a picture of every item paid', () => {
    expect(FILES.length).toBeGreaterThan(0);
    expect(all.length).toBeGreaterThan(0);
    for (const pay of all) expect(PICTURES.has(pay.item), pay.item).toBe(true);
    const row = COMMITTED.parts[FIELD];
    expect(row?.kind).toBe('frame');
    expect(row?.slice_pt).toBeGreaterThan(0);
    expect(ON_SIDE).toBeGreaterThan(FIRST);
  });

  it('THE FIELD IS THE KIT\'S PART on every card of every carried file: no fill or line of its own, its band as thick as the file\'s own line asks', () => {
    const heldTo = ((): LayoutElement => {
      const file = JSON.parse(readFileSync(new URL(HELD_TO.layout, import.meta.url), 'utf8')) as LayoutFile;
      return [...each(file.elements)].find((el) => HELD_TO.element.test(el.name))!;
    })();
    expect(heldTo.stroke_w).toBeGreaterThan(0);
    /** The band of the field, in units of the layout, to a line of one unit. */
    const aLine = COMMITTED.parts[FIELD]!.slice_pt! / heldTo.stroke_w!;
    const told: string[] = [];
    let fields = 0;
    for (const c of FILES) for (const pay of [all[0]!, all[all.length - FIRST]!]) {
      boundWith(c.file, sim, pay.item, pay.rank).held.forEach((now, i) => {
        const was = c.held[i];
        if (now === null || was === null || was === undefined) return;
        fields += FIRST;
        const at = `${c.name}, ${pay.item}, ${now.field.name}`;
        if (now.field.part !== FIELD) told.push(`${at}: part ${String(now.field.part)}`);
        for (const key of ['fill', 'stroke', 'stroke_w'] as const) if (now.field[key] !== undefined) told.push(`${at}: keeps its ${key}`);
        if (!(Math.abs((now.field.slice_pt ?? Number.NaN) - was.field.stroke_w! * aLine) < NEAR)) told.push(`${at}: a band of ${String(now.field.slice_pt)} to a line of ${String(was.field.stroke_w)}, the kit's ${aLine} to a line of one`);
        if (now.field.box![X] !== was.field.box![X] || now.field.box![W] !== was.field.box![W]) told.push(`${at}: stands at [${now.field.box!.join(', ')}], the file's [${was.field.box!.join(', ')}] (its place across and its width are the file's)`);
      });
    }
    expect(told.length, told.slice(0, 20).join('\n')).toBe(0);
    expect(fields).toBeGreaterThan(0);
  });

  // THE ASLANT (the lead's ruling of Dec 6, 2026, 3:56 PM MT, on my sheet of three: "THE THIRD, aslant and 1.2 times
  // as long [...] no number typed"): in a room not broader than high the picture stands aslant, its file's diagonal
  // at the half of a quarter turn, as large as its ink (src/ui/item-ink.json) fills the room.
  it('A WEAPON WHOSE PICTURE IS TALLER THAN THE MEASURE LIES ON ITS SIDE in a room broader than high (its own shape, inside the room, on the room\'s middle) AND STANDS ASLANT in a room not broader (its ink inside the room, reaching it, about its middle), with the card\'s turn on a card of the fan; every other picture stands as the file lays it; no relic is turned', () => {
    const told: string[] = [];
    const lain = new Set<string>();
    const leant = new Set<string>();
    const stood = new Set<string>();
    const longer = new Set<string>();
    let [seen, fanned, windowed, aslants] = [0, 0, 0, 0];
    for (const c of FILES) for (const pay of all) {
      const bound = boundWith(c.file, sim, pay.item, pay.rank);
      bound.held.forEach((now, i) => {
        const was = c.held[i];
        if (now === null || was === null || was === undefined) return;
        seen += FIRST;
        const at = `${c.name}, ${pay.item}, ${now.art.name}`;
        const room = roomIn(was, now.field);
        const above = wayTo(bound.elements, now.art).slice(0, -FIRST);
        const holders = above.filter((el) => el.rotate !== undefined && Math.abs(el.rotate) > NEAR);
        const cut = above.some((el) => el.clip !== undefined && el.clip !== false);
        const broad = room[W]! > room[H]! + NEAR;
        const tall = !isRelic(pay.item) && tallness(pay.item) > ON_SIDE && broad;
        const lies = tall && !cut && holders.length <= FIRST;
        const leans = !isRelic(pay.item) && tallness(pay.item) > ON_SIDE && !broad && !cut && holders.length <= FIRST;
        if (tall && cut) windowed += FIRST;
        if (isRelic(pay.item) && tallness(pay.item) > ON_SIDE && room[W]! > room[H]! + NEAR) stood.add(pay.item);
        const box = now.art.box!;
        if (leans) {
          aslants += FIRST;
          leant.add(pay.item);
          const holder = holders[0];
          // The turn: the half of a quarter turn less the lean of the file's own diagonal, and the card's on a card of the fan.
          const turn = QUARTER_TURN / HALVES - (Math.atan(FIRST / tallness(pay.item)) * (QUARTER_TURN + QUARTER_TURN)) / Math.PI;
          if (Math.abs((now.art.rotate ?? 0) - (holder?.rotate ?? 0) - turn) > NEAR) told.push(`${at}: turned by ${String(now.art.rotate)} on a card turned by ${String(holder?.rotate ?? 0)}, aslant is ${turn}`);
          if (Math.abs(box[H]! / box[W]! - tallness(pay.item)) > NEAR) told.push(`${at}: a box of ${box[W]!} by ${box[H]!}, the picture is ${tallness(pay.item)} as high as wide`);
          const ink = inkAslantOf(pay.item);
          if (ink === null) { told.push(`${at}: the table tells no ink of it`); return; }
          // The ink in the room's units: a pixel of the picture is as large as its box makes it.
          const per = box[W]! / PICTURES.get(pay.item)!.width;
          const [wide, high] = [(ink[X] + ink[W]) * per, (ink[Y] + ink[H]) * per];
          if (wide > room[W]! + NEAR || high > room[H]! + NEAR) told.push(`${at}: its ink is ${wide} by ${high} in a room of ${room[W]!} by ${room[H]!}`);
          if (Math.abs(wide - room[W]!) > NEAR && Math.abs(high - room[H]!) > NEAR) told.push(`${at}: its ink is ${wide} by ${high} and reaches the room of ${room[W]!} by ${room[H]!} on no axis`);
          // The ink's middle is the room's: the picture's own middle stands off it by the half of what the ink
          // lies further to one side than the other; on a card of the fan that middle is carried by the card's turn.
          const off = [((ink[W] - ink[X]) / HALVES) * per, ((ink[H] - ink[Y]) / HALVES) * per];
          const between = holder === undefined ? [] : above.slice(above.indexOf(holder) + FIRST);
          const corner: [number, number] = holder === undefined ? [0, 0] : [-holder.box![W]! / HALVES, -holder.box![H]! / HALVES];
          for (const el of between) { corner[X] += el.box![X]!; corner[Y] += el.box![Y]!; }
          const want = turnedBy([corner[X] + room[X]! + room[W]! / HALVES - off[X]!, corner[Y] + room[Y]! + room[H]! / HALVES - off[Y]!], holder?.rotate ?? 0);
          const has = [corner[X] + box[X]! + box[W]! / HALVES, corner[Y] + box[Y]! + box[H]! / HALVES];
          if (Math.abs(want[X] - has[X]!) > NEAR || Math.abs(want[Y] - has[Y]!) > NEAR) told.push(`${at}: its middle at [${has.join(', ')}], its ink's middle on the room's asks [${want.join(', ')}]`);
          longer.add(`${pay.item} ${(box[H]! / room[H]!).toFixed(HALVES + FIRST)}`);
          return;
        }
        if (!lies) {
          if (!room.every((v, n) => Math.abs(v - box[n]!) < NEAR)) told.push(`${at}: stands at [${box.join(', ')}], the file gives it [${room.join(', ')}]`);
          if ((now.art.rotate ?? 0) !== 0) told.push(`${at}: turned by ${String(now.art.rotate)}`);
          return;
        }
        lain.add(pay.item);
        const holder = holders[0];
        if (holder !== undefined) fanned += FIRST;
        if (Math.abs((now.art.rotate ?? 0) - (holder?.rotate ?? 0) - QUARTER_TURN) > NEAR) told.push(`${at}: turned by ${String(now.art.rotate)} on a card turned by ${String(holder?.rotate ?? 0)}`);
        // Lying, the picture is as long as its box is high and as high as its box is wide.
        const [long, high] = [box[H]!, box[W]!];
        if (Math.abs(long / high - tallness(pay.item)) > NEAR) told.push(`${at}: a box of ${high} by ${long}, the picture is ${tallness(pay.item)} as high as wide`);
        if (long > room[W]! + NEAR || high > room[H]! + NEAR) told.push(`${at}: lying it is ${long} by ${high} in a room of ${room[W]!} by ${room[H]!}`);
        if (Math.abs(long - room[W]!) > NEAR && Math.abs(high - room[H]!) > NEAR) told.push(`${at}: lying it is ${long} by ${high} and reaches the room of ${room[W]!} by ${room[H]!} on no axis`);
        // The middle: the room's, carried by the card's turn about the card's own middle where the card is turned.
        const between = holder === undefined ? [] : above.slice(above.indexOf(holder) + FIRST);
        const corner: [number, number] = holder === undefined ? [0, 0] : [-holder.box![W]! / HALVES, -holder.box![H]! / HALVES];
        for (const el of between) { corner[X] += el.box![X]!; corner[Y] += el.box![Y]!; }
        const want = turnedBy([corner[X] + room[X]! + room[W]! / HALVES, corner[Y] + room[Y]! + room[H]! / HALVES], holder?.rotate ?? 0);
        const has = [corner[X] + box[X]! + box[W]! / HALVES, corner[Y] + box[Y]! + box[H]! / HALVES];
        if (Math.abs(want[X] - has[X]!) > NEAR || Math.abs(want[Y] - has[Y]!) > NEAR) told.push(`${at}: its middle at [${has.join(', ')}] from the card's, the room's is carried to [${want.join(', ')}]`);
      });
    }
    console.log(`chest tile: ${seen} pictures bound; lying ${[...lain].join(', ')}; aslant in ${aslants} rooms not broader than high: ${[...leant].join(', ')}; as long as the room is high, times: ${[...longer].join(', ')}; ${told.length} faults`);
    expect(told.length, told.slice(0, 20).join('\n')).toBe(0);
    expect(seen).toBeGreaterThan(0);
    expect(leant.size).toBeGreaterThan(0);
    // The data and the files hold each case: a weapon that lies, one on a card of the fan, a relic as tall that
    // stands in a broad room, and a tall weapon in a window that cuts.
    expect(lain.size).toBeGreaterThan(0);
    expect(fanned).toBeGreaterThan(0);
    expect(stood.size).toBeGreaterThan(0);
    expect(windowed).toBeGreaterThan(0);
  });

  it('NO CARD CHANGES ITS SIZE AND NOTHING MOVES: with no picture turned at all, every box but the picture\'s own is where it is with the turn', () => {
    const tall = all.filter((pay) => !isRelic(pay.item) && tallness(pay.item) > ON_SIDE);
    expect(tall.length).toBeGreaterThan(0);
    const told: string[] = [];
    let [boxes, moved] = [0, 0];
    for (const c of FILES) for (const pay of tall) {
      const turned = boundWith(c.file, sim, pay.item, pay.rank);
      shapeless.on = true;
      const plain = ((): Bound => { try { return boundWith(c.file, sim, pay.item, pay.rank); } finally { shapeless.on = false; } })();
      const arts = new Set(turned.held.filter((h) => h !== null).map((h) => h!.art));
      const [a, b] = [[...each(turned.elements)], [...each(plain.elements)]];
      if (a.length !== b.length) { told.push(`${c.name}, ${pay.item}: ${a.length} elements with the turn, ${b.length} without`); continue; }
      a.forEach((el, n) => {
        const other = b[n]!;
        if (arts.has(el)) { if (el.rotate !== undefined) moved += FIRST; return; }
        boxes += FIRST;
        if (el.name !== other.name || JSON.stringify(el.box) !== JSON.stringify(other.box) || el.rotate !== other.rotate || el.hidden !== other.hidden) told.push(`${c.name}, ${pay.item}, ${el.name}: [${String(el.box)}] with the turn, ${other.name} [${String(other.box)}] without`);
      });
    }
    expect(told.length, told.slice(0, 20).join('\n')).toBe(0);
    expect(boxes).toBeGreaterThan(0);
    expect(moved).toBeGreaterThan(0);
  });
});
