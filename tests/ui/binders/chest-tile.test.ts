// The picture's field of a chest's card (the lead's row of Dec 6, 2026, 1:04 PM MT): "the tile (the element
// item picture tile of src/ui/layouts/chest/*.json, a flat fill today [...]) is drawn as the part
// well.art.field of the kit (nine slices [...]); [...] in the binder chest.ts [...], where the item is known: a
// WEAPON whose picture is more than a named measure as high as wide is laid on its side in the broad tile; NO
// relic is ever turned (the Reliquary and the Hourglass stand). [...] no size of the card changes, no chest
// moves".
//   1. In every carried file of the chest whose rows hold a picture in a field, bound with a rank of every item
//      the data can pay: the field is the kit's part, it keeps no fill or line of its own, and its
//      band is as thick as the file's own line asks, by the kit's own measure (the register's row: its band at
//      the line of the tile it was held to, tests/world/kit/ui_kit.offered.test.ts).
//   2. A picture that is not turned stands in its field as the file lays it: the file's own room about it on
//      every side, upright.
//   3. A weapon whose picture's file is more than the named measure as high as wide
//      (`chest_reward_weapon_laid_on_side_ratio_min`, the data's pick), in a field broader than high: laid on
//      its side, a quarter turn clockwise about the middle of the room the file gives a picture, in the room
//      turned, so that on the page it fills the very room an upright picture has.
//   4. No relic is turned, whatever its picture; no weapon is turned in a field that is not broader than high;
//      the data holds a weapon that is turned somewhere and a relic as tall that stands.
// No number of the game is typed: the measure is the data's, the pictures' sizes are the items' pack's own.
import '../fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pickNumber, rankCards, relics, settingNumber } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestPlace, DataId, Modules, Sim } from '../../../src/sim/index';
import { each, find, kids } from '../../../src/ui/bind';
import { bind, chestOf, rewardRows } from '../../../src/ui/binders/chest';
import { relicTags } from '../../../src/ui/card-lines';
import { freshRunUi } from '../../../src/ui/flow';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { carried } from './g2-kit';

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

function boundWith(file: LayoutFile, sim: Sim, item: DataId, rank: number): (Held | null)[] {
  const state = structuredClone(sim.state);
  const overlay = chestOf(state)!;
  const pattern = overlay.places.find((p) => p.kind === 'rank')!;
  const elements = structuredClone(file.elements);
  const rows = rewardRows(elements);
  overlay.places = Array.from({ length: rows.length }, (): ChestPlace => ({ ...pattern, item, rank }));
  overlay.count = overlay.places.length;
  bind(elements, { screen: SCREEN, state, ui: freshRunUi(), file });
  return rows.map((row) => (row.hidden === true ? null : heldIn(row)));
}

describe('the picture\'s field of a chest\'s card', () => {
  const sim = firstChest();
  const all = pays();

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
      boundWith(c.file, sim, pay.item, pay.rank).forEach((now, i) => {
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

  it('A WEAPON WHOSE PICTURE IS TALLER THAN THE MEASURE LIES ON ITS SIDE in a field broader than high, in the very room an upright picture has; every other picture stands as the file lays it; no relic is turned', () => {
    const told: string[] = [];
    const turned = new Set<string>();
    const stood = new Set<string>();
    let seen = 0;
    for (const c of FILES) for (const pay of all) {
      boundWith(c.file, sim, pay.item, pay.rank).forEach((now, i) => {
        const was = c.held[i];
        if (now === null || was === null || was === undefined) return;
        seen += FIRST;
        const at = `${c.name}, ${pay.item}, ${now.art.name}`;
        const room = roomIn(was, now.field);
        const broad = room[W]! > room[H]! + NEAR;
        const lies = !isRelic(pay.item) && tallness(pay.item) > ON_SIDE && broad;
        const want = lies ? [room[X]! + (room[W]! - room[H]!) / HALVES, room[Y]! + (room[H]! - room[W]!) / HALVES, room[H]!, room[W]!] : room;
        if (!want.every((v, n) => Math.abs(v - now.art.box![n]!) < NEAR)) told.push(`${at}: stands at [${now.art.box!.join(', ')}], ${lies ? 'on its side' : 'upright'} it has [${want.join(', ')}]`);
        if ((now.art.rotate ?? 0) !== (lies ? QUARTER_TURN : 0)) told.push(`${at}: turned by ${String(now.art.rotate)}`);
        if (lies) turned.add(pay.item);
        else if (isRelic(pay.item) && tallness(pay.item) > ON_SIDE && broad) stood.add(pay.item);
      });
    }
    expect(told.length, told.slice(0, 20).join('\n')).toBe(0);
    expect(seen).toBeGreaterThan(0);
    // The data holds both: a weapon that lies somewhere, a relic as tall that stands in a broad field.
    expect(turned.size).toBeGreaterThan(0);
    expect(stood.size).toBeGreaterThan(0);
  });
});
