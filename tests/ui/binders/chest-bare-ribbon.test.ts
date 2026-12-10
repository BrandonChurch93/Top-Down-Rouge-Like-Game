// THE NAME'S RIBBON OF A VIEW OF FIVE IS THE KIT'S BARE TALL RIBBON (the look sample, Borderland Keep level 1:
// the line chest 282 of research/round7/compose/STAND-INS.md Part 2, "The name's ribbon with no rivets on a view
// of five | `chest_peak_five` on the sideways phone; `chest_war_chest` on the iPad and the computer | a ribbon
// drawn by code, plain cut ends | a take of `section.strip` with no rivets"; the kit's row
// `section.strip.iron.tall.bare`, KIT 120, a WORKING PICTURE, NOT APPROVED; the lead's yes of Dec 9, 2026,
// 4:26 PM MT; the kit builder's word of 3:36 PM MT: "the binder lays the row by name on the five-view ribbons;
// the tall table stays").
// The carried files hold that ribbon as the composer's stand-in: an element with no part, a ground and a line
// by code, one hairline by code inside it, and the composer's own mark in its note (`STAND-IN: section.strip.`).
// Held here, on every carried file of the chest, bound as the page binds it:
//   1. NO RIBBON BY CODE IS LEFT where the kit holds the row: each is the kit's bare tall ribbon, a plate, in
//      the ribbon's own box, with no colour and no line by code of its own and no hairline by code inside it.
//   2. NOTHING ELSE MOVES: every other element of the file keeps its box, the name over the ribbon too.
//   3. IN A TREE WHOSE KIT HOLDS NO SUCH ROW the ribbon stays as the file lays it.
// No number of the game is typed: the counts are the files' own.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestPlace, Modules, Sim } from '../../../src/sim/index';
import { each, kids } from '../../../src/ui/bind';
import { bind as bindChest, chestOf, rewardRows, screens as chestScreens } from '../../../src/ui/binders/chest';
import { freshRunUi } from '../../../src/ui/flow';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { carried, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The kit as this file reads it: whole, or without the bare tall ribbon's row (clause 3). */
const kit = vi.hoisted(() => ({ lacks: false, bare: 'section.strip.iron.tall.bare' }));
vi.mock('../../../src/ui/kit-register', async (real) => {
  const whole = await real<typeof import('../../../src/ui/kit-register')>();
  const lacking = { ...whole.COMMITTED, parts: Object.fromEntries(Object.entries(whole.COMMITTED.parts).filter(([name]) => name !== kit.bare)) };
  return { ...whole, get COMMITTED() { return kit.lacks ? lacking : whole.COMMITTED; } };
});

/** The kit's names: the bare tall ribbon, and the strip the composer's mark names as stood in for. */
const BARE = kit.bare;
const MARK = 'STAND-IN: section.strip.';
const FIRST = 1;
const SEED = 1;
/** Less than this of a unit of the layout is the arithmetic's own. */
const HAIR = 1e-3;
/** How many faults a red test shows of all it found. */
const SHOWN = 12;

const isLine = (el: LayoutElement): boolean => el.fill !== undefined && el.part === undefined && kids(el).length === 0 && el.text === undefined && el.text_key === undefined;
/** A ribbon by code: the composer's stand-in of the strip, with no part. */
/** The composer's note on an element of a carried file (the layouts' type names none: it is the file's own word). */
const noteOf = (el: LayoutElement): string => (el as LayoutElement & { note?: string }).note ?? '';
const isByCode = (el: LayoutElement): boolean => el.part === undefined && el.fill !== undefined && noteOf(el).startsWith(MARK);

/** A first ride whose first tick drops a chest under the rider: the rules open it (tests/ui/binders/chest-tile.test.ts). */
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

interface Bound { at: string; file: LayoutElement[]; elements: LayoutElement[] }
const at = (screen: string, c: Carried): string => `${screen} ${c.moment} ${c.family}${c.size}`;
/** Every carried file of the chest, bound as the page binds it: a rank of the first place's item on every row the file holds. */
function boundAll(): Bound[] {
  const out: Bound[] = [];
  const sim = firstChest();
  for (const screen of chestScreens) for (const c of carried(screen)) {
    const state = structuredClone(sim.state);
    const overlay = chestOf(state)!;
    const pattern = overlay.places.find((p) => p.kind === 'rank') ?? overlay.places[0]!;
    const elements = structuredClone(c.file.elements);
    overlay.places = Array.from({ length: Math.max(FIRST, rewardRows(elements).length) }, (): ChestPlace => ({ ...pattern }));
    overlay.count = overlay.places.length;
    bindChest(elements, { screen, state, ui: freshRunUi(), file: c.file });
    out.push({ at: at(screen, c), file: c.file.elements, elements });
  }
  return out;
}
/** The elements of a tree in the order `each` walks them, with the ribbons by code of the file marked by their place. */
const placesOf = (file: LayoutElement[]): number[] => [...each(file)].flatMap((el, i) => (isByCode(el) ? [i] : []));

describe('the name\'s ribbon of a view of five is the kit\'s bare tall ribbon', () => {
  beforeAll(async () => { await widths(); });

  it('the kit and the carried files give what this file reads: the row a plate, and ribbons by code with one hairline inside', () => {
    expect(COMMITTED.parts[BARE]?.kind).toBe('plate');
    const all = carried(chestScreens[0]).flatMap((c) => [...each(c.file.elements)].filter(isByCode));
    expect(all.length).toBeGreaterThan(0);
    expect(all.every((el) => el.stroke !== undefined && kids(el).length === FIRST && kids(el).every(isLine))).toBe(true);
  });

  it('NO RIBBON BY CODE IS LEFT: each is the kit\'s bare tall ribbon in its own box, no colour or line by code, no hairline inside', () => {
    const faults: string[] = [];
    let files = 0, ribbons = 0;
    for (const b of boundAll()) {
      const places = placesOf(b.file);
      if (places.length === 0) continue;
      files++;
      const [was, now] = [[...each(b.file)], [...each(b.elements)]];
      for (const i of places) {
        ribbons++;
        const [from, to] = [was[i]!, now.find((el) => el.name === was[i]!.name)];
        const say = (what: string): void => { faults.push(`${b.at}, ${from.name}: ${what}`); };
        if (to === undefined) { say('is gone'); continue; }
        if (to.part !== BARE) say(`is the part ${String(to.part)}`);
        if (to.fill !== undefined || to.stroke !== undefined || to.stroke_w !== undefined) say('keeps a colour or a line by code');
        if (kids(to).some((k) => k.hidden !== true && isLine(k))) say('keeps a hairline by code inside it');
        if (to.box === undefined || from.box!.some((n, at) => Math.abs(n - to.box![at]!) > HAIR)) say(`stands at ${String(to.box)}, the file's ${String(from.box)}`);
      }
    }
    console.log(`the bare ribbon: ${files} files hold ${ribbons} ribbons by code; ${faults.length} faults`);
    expect(ribbons).toBeGreaterThan(0);
    expect(faults.length).toBe(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('NOTHING ELSE MOVES for it: bound with the row and bound without it, every other element stands in the same box', () => {
    const withRow = boundAll();
    kit.lacks = true;
    let without: Bound[];
    try { without = boundAll(); } finally { kit.lacks = false; }
    const faults: string[] = [];
    let seen = 0;
    withRow.forEach((b, n) => {
      const ribbons = new Set(placesOf(b.file).map((i) => [...each(b.file)][i]!.name));
      if (ribbons.size === 0) return;
      const other = new Map([...each(without[n]!.elements)].map((el) => [el.name, el]));
      for (const el of each(b.elements)) {
        if (ribbons.has(el.name) || [...ribbons].some((name) => el.name.startsWith(`${name} `))) continue;
        seen++;
        const was = other.get(el.name);
        if (was === undefined) { faults.push(`${b.at}, ${el.name}: stands only with the row`); continue; }
        if ((el.box ?? []).some((v, at) => Math.abs(v - (was.box?.[at] ?? NaN)) > HAIR)) faults.push(`${b.at}, ${el.name}: ${String(el.box)} with the row, ${String(was.box)} without`);
      }
    });
    console.log(`the bare ribbon: ${seen} other elements of the files that hold one; ${faults.length} moved`);
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('IN A TREE WHOSE KIT HOLDS NO SUCH ROW the ribbon stays as the file lays it', () => {
    kit.lacks = true;
    let all: Bound[];
    try { all = boundAll(); } finally { kit.lacks = false; }
    const faults: string[] = [];
    let ribbons = 0;
    for (const b of all) for (const i of placesOf(b.file)) {
      ribbons++;
      const from = [...each(b.file)][i]!;
      const to = [...each(b.elements)].find((el) => el.name === from.name);
      if (to === undefined || to.part !== undefined || to.fill !== from.fill || to.stroke !== from.stroke || kids(to).filter(isLine).length !== kids(from).length) faults.push(`${b.at}, ${from.name}`);
    }
    expect(ribbons).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });
});
