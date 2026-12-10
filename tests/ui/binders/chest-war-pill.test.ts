// THE WAR CHEST LINE'S PILL IS THE KIT'S DARK PILL (the look sample: the line chest 283 of
// research/round7/compose/STAND-INS.md Part 2, "The war chest line's pill | `chest_war_chest`, all shapes | a dark
// pill drawn by code in the library's `w.gold_block` | the library lays the redrawn `pill.dark` there (1.10
// landed)"; the kit's row `pill.dark`, a plate, asked by the chest, held through a run; NOT JUDGED).
// The carried files hold that pill as the composer's stand-in: an element with no part, a ground and a line by
// code, the war chest's words inside it, and the composer's own mark in its note (`STAND-IN: pill.dark.`). It
// is shown only on a war chest (exact-rules D1; src/ui/binders/chest.ts).
// Held here, on every carried file of the chest, bound as the page binds a WAR chest:
//   1. NO PILL BY CODE IS LEFT where the kit holds the row: each is the kit's dark pill, a plate, in the pill's
//      own box, shown, with no colour, no line and no corner by code of its own, its words inside it.
//   2. NOTHING ELSE MOVES: every other element of the file keeps its box, the words in the pill too.
//   3. IN A TREE WHOSE KIT HOLDS NO SUCH ROW the pill stays as the file lays it.
//   4. A CHEST THAT IS NO WAR CHEST shows no pill, with the row or without it.
// No number of the game is typed: the counts are the files' own.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestPlace, ChestSource, Modules, Sim } from '../../../src/sim/index';
import { each, kids } from '../../../src/ui/bind';
import { bind as bindChest, chestOf, rewardRows, screens as chestScreens } from '../../../src/ui/binders/chest';
import { freshRunUi } from '../../../src/ui/flow';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { carried, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The kit as this file reads it: whole, or without the dark pill's row (clauses 2 and 3). */
const kit = vi.hoisted(() => ({ lacks: false, pill: 'pill.dark' }));
vi.mock('../../../src/ui/kit-register', async (real) => {
  const whole = await real<typeof import('../../../src/ui/kit-register')>();
  const lacking = { ...whole.COMMITTED, parts: Object.fromEntries(Object.entries(whole.COMMITTED.parts).filter(([name]) => name !== kit.pill)) };
  return { ...whole, get COMMITTED() { return kit.lacks ? lacking : whole.COMMITTED; } };
});

/** The kit's name of the dark pill, and the composer's mark on the pill it drew by code in its place. */
const PILL = kit.pill;
const MARK = 'STAND-IN: pill.dark.';
/** The sources of a chest this file opens: the war chest, and one that is none (src/sim/contract/types.ts, ChestSource). */
const [WAR, PLAIN] = ['war', 'elite'] as const;
const FIRST = 1;
const SEED = 1;
/** Less than this of a unit of the layout is the arithmetic's own. */
const HAIR = 1e-3;
/** How many faults a red test shows of all it found. */
const SHOWN = 12;

/** A pill by code: the composer's stand-in of the dark pill, with no part. */
/** The composer's note on an element of a carried file (the layouts' type names none: it is the file's own word). */
const noteOf = (el: LayoutElement): string => (el as LayoutElement & { note?: string }).note ?? '';
const isByCode = (el: LayoutElement): boolean => el.part === undefined && el.fill !== undefined && noteOf(el).startsWith(MARK);

/** A first ride whose first tick drops a chest under the rider: the rules open it (tests/ui/binders/chest-tile.test.ts). */
function firstChest(source: ChestSource): Sim {
  const base = buildModules();
  const modules: Modules = {
    ...base,
    enemies: { ...base.enemies, init() {}, move(state, ctx) { if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, source); } },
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
/** Every carried file of the chest, bound as the page binds it on a chest of that source: a rank of the first place's item on every row the file holds. */
function boundAll(source: ChestSource = WAR): Bound[] {
  const out: Bound[] = [];
  const sim = firstChest(source);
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
/** The pills by code of a file, by their place in the order `each` walks it. */
const placesOf = (file: LayoutElement[]): number[] => [...each(file)].flatMap((el, i) => (isByCode(el) ? [i] : []));
/** An element and all under it are shown: none of its line up to the file's top is hidden. */
function shownIn(elements: LayoutElement[], name: string): LayoutElement | undefined {
  const walk = (list: LayoutElement[]): LayoutElement | undefined => {
    for (const el of list) {
      if (el.hidden === true) continue;
      if (el.name === name) return el;
      const under = walk(kids(el));
      if (under !== undefined) return under;
    }
    return undefined;
  };
  return walk(elements);
}
const sameBox = (a: LayoutElement, b: LayoutElement): boolean => a.box !== undefined && b.box !== undefined && a.box.every((n, i) => Math.abs(n - b.box![i]!) <= HAIR);

describe('the war chest line\'s pill is the kit\'s dark pill', () => {
  beforeAll(async () => { await widths(); });

  it('the kit and the carried files give what this file reads: the row a plate, and pills by code with the war chest\'s words inside', () => {
    expect(COMMITTED.parts[PILL]?.kind).toBe('plate');
    const all = chestScreens.flatMap((screen) => carried(screen)).flatMap((c) => [...each(c.file.elements)].filter(isByCode));
    expect(all.length).toBeGreaterThan(0);
    expect(all.every((el) => el.stroke !== undefined && kids(el).length === FIRST && kids(el)[0]!.text_key !== undefined)).toBe(true);
  });

  it('NO PILL BY CODE IS LEFT on a war chest: each is the kit\'s dark pill in its own box, shown, no colour, line or corner by code, its words inside', () => {
    const faults: string[] = [];
    let files = 0, pills = 0;
    for (const b of boundAll()) {
      const places = placesOf(b.file);
      if (places.length === 0) continue;
      files++;
      const was = [...each(b.file)];
      for (const i of places) {
        pills++;
        const from = was[i]!;
        const to = shownIn(b.elements, from.name);
        const say = (what: string): void => { faults.push(`${b.at}, ${from.name}: ${what}`); };
        if (to === undefined) { say('is not shown'); continue; }
        if (to.part !== PILL) say(`is the part ${String(to.part)}`);
        if (to.fill !== undefined || to.stroke !== undefined || to.stroke_w !== undefined || to.radius !== undefined) say('keeps a colour, a line or a corner by code');
        if (!sameBox(from, to)) say(`stands at ${String(to.box)}, the file's ${String(from.box)}`);
        const [words, held] = [kids(from)[0]!, kids(to)[0]];
        if (held === undefined || held.hidden === true || held.text_key !== words.text_key || !sameBox(words, held)) say('does not hold its words where the file lays them');
      }
    }
    console.log(`the war chest's pill: ${files} files hold ${pills} pills by code; ${faults.length} faults`);
    expect(pills).toBeGreaterThan(0);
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
      const pills = new Set(placesOf(b.file).map((i) => [...each(b.file)][i]!.name));
      if (pills.size === 0) return;
      const other = [...each(without[n]!.elements)];
      [...each(b.elements)].forEach((el, i) => {
        if (pills.has(el.name)) return;
        seen++;
        const was = other[i];
        if (was === undefined || was.name !== el.name) { faults.push(`${b.at}, ${el.name}: stands elsewhere in the tree with the row`); return; }
        if (el.hidden !== was.hidden || (el.box ?? []).some((v, j) => Math.abs(v - (was.box?.[j] ?? NaN)) > HAIR)) faults.push(`${b.at}, ${el.name}: ${String(el.box)} with the row, ${String(was.box)} without`);
      });
    });
    console.log(`the war chest's pill: ${seen} other elements of the files that hold one; ${faults.length} moved`);
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('IN A TREE WHOSE KIT HOLDS NO SUCH ROW the pill stays as the file lays it', () => {
    kit.lacks = true;
    let all: Bound[];
    try { all = boundAll(); } finally { kit.lacks = false; }
    const faults: string[] = [];
    let pills = 0;
    for (const b of all) for (const i of placesOf(b.file)) {
      pills++;
      const from = [...each(b.file)][i]!;
      const to = shownIn(b.elements, from.name);
      if (to === undefined || to.part !== undefined || to.fill !== from.fill || to.stroke !== from.stroke || to.radius !== from.radius) faults.push(`${b.at}, ${from.name}`);
    }
    expect(pills).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('A CHEST THAT IS NO WAR CHEST shows no pill, with the row or without it', () => {
    const shown = (all: Bound[]): string[] => all.flatMap((b) => placesOf(b.file).map((i) => [...each(b.file)][i]!.name).filter((name) => shownIn(b.elements, name) !== undefined).map((name) => `${b.at}, ${name}`));
    const withRow = shown(boundAll(PLAIN));
    kit.lacks = true;
    let without: string[];
    try { without = shown(boundAll(PLAIN)); } finally { kit.lacks = false; }
    expect(withRow.slice(0, SHOWN)).toEqual([]);
    expect(without.slice(0, SHOWN)).toEqual([]);
  });
});
