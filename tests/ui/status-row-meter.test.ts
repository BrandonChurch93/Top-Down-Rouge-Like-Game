// THE METER OF CHILL IN THE ROW UNDER A BOSS'S BAR ON THE COMPUTER (the keeper's row O2170; the lead's ruling sh3bo
// of Dec 13, 2026, 9:31 AM MT, on the marks painter's sheet of the pip, his form C: "YES TO C, A WORKING LOOK for
// the Chill mark in the row under a boss bar on the computer at 24 ... as many parts as statusPipMost gives, read
// by name, no count typed into code; the mark itself is not turned; the iPad and both phones keep the pip of today
// (sh3bn (4)), and so does a mark over a foe without a bar; nothing of C goes into a kit picture, it is drawn by
// code as the pip of today is"). The measures are the marks painter's (his mail of 9:32:22 AM MT): a dark bar as
// broad as the mark, a part and a rim above and below high, its foot on the mark's foot, over the mark; a rim at
// the ends and between the parts; a part lit from the left for each stack. src/ui/status-row.ts (PIP_FORM,
// meterOf, layRow, rowElements) and the one line of src/ui/status-row-bar.ts where the game's row takes its form.
// Addendum 062 (kit/addenda), rules 1, 5 and 6, says the same of where the meter is, what it counts and what it is not.
// Every expectation is read from the data, the code's own names or the carried layouts; no number of the game is typed.
import './fit/limit-loop';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SimCtx, buildData, levelId } from '../../src/sim/contract/index';
import type { LevelId, Modules } from '../../src/sim/contract/index';
import { addChill, statusRow } from '../../src/sim/weapons/frame';
import type { Fire } from '../../src/sim/weapons/frame';
import { bind } from '../../src/ui/binders/boss_bar';
import { freshRunUi, runScreen } from '../../src/ui/flow';
import { barKindOf } from '../../src/ui/hud-top';
import type { LayoutElement } from '../../src/ui/layouts';
import { chipPx, markName, PIP_KIND, pipCount, pipMost, pipName, pipSize, ROW_KINDS, ROW_LOOK, rowElements } from '../../src/ui/status-row';
import type { MarkShapes, RowKind } from '../../src/ui/status-row';
import { FAMILIES, layoutWindow, pinnedRect, TOUCH_FAMILIES } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { statusPipMost } from '../../src/world/marks/status';
import { WINDOW_NAMES, windowOf } from '../app/helpers';
import { TEXT_SIZES, layout, runState, stand } from './binders/boss_helpers';
import { layRow, METER_LOOK, meterName, meterOf, partName, PIP_FORM, pipForm } from './status-row-meter-names';
import type { MeterMark, MeterRow } from './status-row-meter-names';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const lays = (): [string, WindowLayout][] => WINDOWS.map((name) => [name, layoutWindow(windowOf(name))]);
/** Shapes of the test's own: five different ones, none a square. */
const SHAPES: MarkShapes = { bleed: [2, 3], burn: [4, 5], chill: [9, 10], rot: [1, 1], shock: [7, 6] };
const HALF_PX = 0.5;
const LEFT = 100 + HALF_PX;
const FOOT = 200 + HALF_PX;
const TWO = 2; // a rim at either side
const EPS = 1e-6; // the rounding of a place turned to the layout's units and back
const SETS: RowKind[][] = Array.from({ length: 1 << ROW_KINDS.length }, (_, mask) => ROW_KINDS.filter((_kind, i) => (mask & (1 << i)) !== 0));
const whole = (n: number): boolean => Number.isInteger(n);
/** A row laid at a window's chip as a meter, and the same as rounds. */
const meterRow = (lay: WindowLayout, shown: readonly string[], stacks: Record<string, number> = {}): MeterRow => layRow(LEFT, FOOT, chipPx(lay), shown, stacks, SHAPES, 'meter');
const roundsRow = (lay: WindowLayout, shown: readonly string[], stacks: Record<string, number> = {}): MeterRow => layRow(LEFT, FOOT, chipPx(lay), shown, stacks, SHAPES, 'rounds');
/** The stacks a body may be told to bear: none told, each whole count to the most, and one over it. */
const TOLD: (number | undefined)[] = [undefined, ...Array.from({ length: pipMost() + 1 }, (_, i) => i + 1)];
const stacksOfTold = (told: number | undefined): Record<string, number> => (told === undefined ? {} : { [PIP_KIND]: told });

describe('the meter of Chill under a boss\'s bar: where it is drawn', () => {
  it('the form is the meter on the computer and the rounds of today in every touch family', () => {
    expect(Object.keys(PIP_FORM).sort()).toEqual([...FAMILIES].sort());
    for (const family of TOUCH_FAMILIES) expect(pipForm(family), family).toBe('rounds');
    expect(pipForm('computer')).toBe('meter');
    expect(lays().map(([, lay]) => lay.family).sort()).toEqual([...FAMILIES].sort());
  });

  it('a row laid with no form told is the row of rounds: no mark of it carries a meter', () => {
    for (const [name, lay] of lays()) for (const told of TOLD) {
      const plain = layRow(LEFT, FOOT, chipPx(lay), ROW_KINDS, stacksOfTold(told), SHAPES);
      expect(plain, name).toEqual(roundsRow(lay, ROW_KINDS, stacksOfTold(told)));
      expect(plain.marks.filter((m) => m.meter !== undefined)).toEqual([]);
      expect(plain.marks.find((m) => m.kind === PIP_KIND)!.pips.length).toBe(pipCount(PIP_KIND, told));
    }
  });

  it('as a meter the mark itself is not turned: every mark and the room stand as in the row of rounds, in every row of the five', () => {
    const still = ({ kind, x, y, w, h }: MeterMark) => ({ kind, x, y, w, h });
    for (const [, lay] of lays()) for (const set of SETS) for (const told of TOLD) {
      const [meter, rounds] = [meterRow(lay, set, stacksOfTold(told)), roundsRow(lay, set, stacksOfTold(told))];
      expect(meter.marks.map(still)).toEqual(rounds.marks.map(still));
      expect(meter.room).toEqual(rounds.room);
    }
  });

  it('only the mark that carries pips has a meter, and it carries no round beside it', () => {
    for (const [, lay] of lays()) for (const told of TOLD) {
      const laid = meterRow(lay, ROW_KINDS, stacksOfTold(told));
      expect(laid.marks.filter((m) => m.meter !== undefined).map((m) => m.kind)).toEqual([PIP_KIND]);
      expect(laid.marks.flatMap((m) => m.pips)).toEqual([]);
    }
  });
});

describe('the meter of Chill under a boss\'s bar: its parts', () => {
  it('it has as many parts as the most pips, the painter\'s own count read by name, whatever the stacks', () => {
    expect(pipMost()).toBe(statusPipMost(PIP_KIND));
    expect(pipMost()).toBeGreaterThan(1);
    for (const [, lay] of lays()) for (const told of TOLD) expect(meterRow(lay, [PIP_KIND], stacksOfTold(told)).marks[0]!.meter!.parts.length).toBe(statusPipMost(PIP_KIND));
  });

  it('as many parts are lit, from the left, as the mark would show rounds: one with no stack told, never more than the most', () => {
    for (const [, lay] of lays()) for (const told of TOLD) {
      const parts = meterRow(lay, [PIP_KIND], stacksOfTold(told)).marks[0]!.meter!.parts;
      const rounds = roundsRow(lay, [PIP_KIND], stacksOfTold(told)).marks[0]!.pips.length;
      expect(rounds).toBe(pipCount(PIP_KIND, told));
      expect(parts.map((p) => p.lit)).toEqual(parts.map((_p, i) => i < rounds));
    }
    // One stack and the most are told apart by a part: the last is unlit at one and lit at the most.
    const [, lay] = lays()[0]!;
    const last = (told: number): boolean => meterRow(lay, [PIP_KIND], stacksOfTold(told)).marks[0]!.meter!.parts.at(-1)!.lit;
    expect([last(1), last(pipMost())]).toEqual([false, true]);
  });

  it('the bar is as broad as the mark, a part and a rim above and below it high, and its foot is the mark\'s foot', () => {
    for (const [, lay] of lays()) for (const set of SETS.filter((s) => s.includes(PIP_KIND))) {
      const chip = chipPx(lay);
      const m = meterRow(lay, set, stacksOfTold(1)).marks.find((mark) => mark.kind === PIP_KIND)!;
      const meter = m.meter!;
      const high = Math.max(1, Math.round(METER_LOOK.part * chip));
      expect([meter.x, meter.w]).toEqual([m.x, m.w]);
      expect(meter.h).toBe(high + pipSize(chip).rim * TWO);
      expect(meter.y + meter.h).toBe(m.y + m.h);
      expect(meter.y).toBeGreaterThan(m.y);
    }
  });

  it('the parts lie in the bar with a rim above and below, the first a rim from its left end and the last a rim from its right, alike in size, a rim or more between two', () => {
    for (const [, lay] of lays()) {
      const chip = chipPx(lay);
      const rim = pipSize(chip).rim;
      const meter = meterRow(lay, [PIP_KIND], stacksOfTold(pipMost())).marks[0]!.meter!;
      const parts = meter.parts;
      for (const p of parts) {
        expect([p.y, p.h]).toEqual([meter.y + rim, meter.h - rim * TWO]);
        expect(p.h).toBe(Math.max(1, Math.round(METER_LOOK.part * chip)));
        expect([p.w, p.h]).toEqual([parts[0]!.w, parts[0]!.h]);
        expect(p.w).toBeGreaterThan(0);
      }
      expect(parts[0]!.x).toBe(meter.x + rim);
      expect(parts.at(-1)!.x + parts.at(-1)!.w).toBe(meter.x + meter.w - rim);
      for (let i = 1; i < parts.length; i++) expect(parts[i]!.x - (parts[i - 1]!.x + parts[i - 1]!.w)).toBeGreaterThanOrEqual(rim);
      // No part could be a pixel broader: the bar's breadth less its rims holds no whole pixel more for each.
      expect((parts[0]!.w + 1) * parts.length + rim * (parts.length + 1)).toBeGreaterThan(meter.w);
    }
  });

  it('a part never moves as the stacks grow, and the meter of a mark alone is the meter it has in a row', () => {
    for (const [, lay] of lays()) {
      const place = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => ({ x, y, w, h });
      const m = meterRow(lay, [PIP_KIND], stacksOfTold(1)).marks[0]!;
      for (const told of TOLD) expect(meterRow(lay, [PIP_KIND], stacksOfTold(told)).marks[0]!.meter!.parts.map(place)).toEqual(m.meter!.parts.map(place));
      expect(meterOf(m, chipPx(lay), pipMost(), 1)).toEqual(m.meter);
    }
  });

  it('every place of the meter is a whole pixel, from a bar on a half pixel, and it lies inside the room of five', () => {
    for (const [, lay] of lays()) for (const set of SETS.filter((s) => s.includes(PIP_KIND))) {
      const { room, marks } = meterRow(lay, set, stacksOfTold(pipMost()));
      const meter = marks.find((m) => m.kind === PIP_KIND)!.meter!;
      for (const b of [meter, ...meter.parts]) {
        for (const n of [b.x, b.y, b.w, b.h]) expect(whole(n)).toBe(true);
        expect(b.x).toBeGreaterThanOrEqual(room.x);
        expect(b.y).toBeGreaterThanOrEqual(room.y);
        expect(b.x + b.w).toBeLessThanOrEqual(room.x + room.w);
        expect(b.y + b.h).toBeLessThanOrEqual(room.y + room.h);
      }
    }
  });
});

describe('the meter of Chill under a boss\'s bar: its elements', () => {
  it('the bar is a plain box in the row\'s outline over the mark; over it each part, a plain box: the pip\'s blue where it is lit, the meter\'s own tone where it is not; no round is drawn', () => {
    expect(METER_LOOK.unlit).not.toBe(ROW_LOOK.blue);
    expect(METER_LOOK.unlit).not.toBe(ROW_LOOK.outline);
    for (const [, lay] of lays()) for (const pin of ['top', 'top_left'] as Pin[]) for (let lit = 1; lit <= pipMost(); lit++) {
      const laid = meterRow(lay, ROW_KINDS, stacksOfTold(lit));
      const meter = laid.marks.find((m) => m.kind === PIP_KIND)!.meter!;
      const elements = rowElements(laid, lay, pin);
      const bar = elements.find((el) => el.name === meterName(PIP_KIND))!;
      const parts = meter.parts.map((_p, i) => elements.find((el) => el.name === partName(PIP_KIND, i + 1))!);
      expect([bar.shape, bar.fill, bar.part, bar.pin]).toEqual([undefined, ROW_LOOK.outline, undefined, pin]);
      expect(parts.map((el) => [el.shape, el.fill, el.part, el.pin])).toEqual(meter.parts.map((_p, i) => [undefined, i < lit ? ROW_LOOK.blue : METER_LOOK.unlit, undefined, pin]));
      expect(elements.indexOf(bar)).toBeGreaterThan(elements.findIndex((el) => el.name === markName(PIP_KIND)));
      for (const el of parts) expect(elements.indexOf(el)).toBeGreaterThan(elements.indexOf(bar));
      expect(elements.filter((el) => el.shape === 'ellipse')).toEqual([]);
      [[bar, meter] as const, ...parts.map((el, i) => [el, meter.parts[i]!] as const)].forEach(([el, box]) => {
        const [x, y, width, height] = el.box as [number, number, number, number];
        const at = pinnedRect(lay, { x, y, width, height }, pin);
        expect(Math.abs(at.x - box.x) + Math.abs(at.y - box.y) + Math.abs(at.width - box.w) + Math.abs(at.height - box.h)).toBeLessThan(EPS);
      });
    }
  });

  it('a row of rounds has the elements it had: a dark round and a blue round for each stack, and nothing of a meter', () => {
    for (const [, lay] of lays()) for (let stacks = 1; stacks <= pipMost(); stacks++) {
      const elements = rowElements(roundsRow(lay, ROW_KINDS, stacksOfTold(stacks)), lay, 'top');
      expect(elements.filter((el) => el.shape === 'ellipse').map((el) => el.name)).toEqual(Array.from({ length: stacks }, (_, i) => [pipName(PIP_KIND, i + 1, false), pipName(PIP_KIND, i + 1, true)]).flat());
      expect(elements.filter((el) => el.name.startsWith(meterName(PIP_KIND)))).toEqual([]);
    }
  });
});

describe('the meter of Chill under a boss\'s bar: the game\'s own row', () => {
  const data = buildData();
  /** The first fight of the data whose bar is the plain one: its level and its place in the level. */
  const plain = ((): { id: LevelId; at: number } => {
    for (const land of data.tables.levels) for (const row of land.levels) {
      const id = levelId({ land: land.number, level: row.level });
      const at = data.level(id).fights.findIndex((fight) => barKindOf(fight) === 'bar');
      if (at >= 0) return { id, at };
    }
    throw new Error('no fight of the data has the plain bar');
  })();

  it('the bar bound by its own binder draws the meter in the computer\'s window and the rounds of today in every touch window, at every Text size, for every count of stacks the rules lay', () => {
    const state = runState(plain.id);
    const body = stand(state, plain.at, 1, 1);
    const fire = { state, ctx: new SimCtx(state, data, {} as Modules), now: state.clock.tick } as unknown as Fire;
    const rounds = (count: number): string[] => Array.from({ length: count }, (_, i) => [pipName(PIP_KIND, i + 1, false), pipName(PIP_KIND, i + 1, true)]).flat();
    const seen: Record<string, number> = {};
    for (let stacks = 1; stacks <= pipMost(); stacks++) {
      addChill(fire, body);
      body.shown = [PIP_KIND];
      expect(statusRow(body, state.clock.tick).chill).toBe(stacks);
      const now = runScreen(state, freshRunUi());
      expect(now.id).toBe('boss_bar');
      for (const [name, lay] of lays()) for (const size of TEXT_SIZES) {
        const file = layout(now.id, now.moment!, lay.family, size);
        const elements: LayoutElement[] = structuredClone(file.elements);
        bind(elements, { screen: now.id, state, ui: freshRunUi(), file });
        const round = elements.filter((el) => el.shape === 'ellipse' && el.name.startsWith(markName(PIP_KIND))).map((el) => el.name);
        const bars = elements.filter((el) => el.name === meterName(PIP_KIND));
        const parts = elements.filter((el) => el.name.startsWith(`${meterName(PIP_KIND)} `));
        const where = `${name}${size}, ${stacks} stacks`;
        if (lay.family === 'computer') {
          expect(round, where).toEqual([]);
          expect(bars.length, where).toBe(1);
          expect(parts.map((el) => el.name), where).toEqual(Array.from({ length: pipMost() }, (_, i) => partName(PIP_KIND, i + 1)));
          expect(parts.map((el) => el.fill), where).toEqual(Array.from({ length: pipMost() }, (_, i) => (i < stacks ? ROW_LOOK.blue : METER_LOOK.unlit)));
        } else {
          expect(round, where).toEqual(rounds(stacks));
          expect([bars.length, parts.length], where).toEqual([0, 0]);
        }
        seen[lay.family] = (seen[lay.family] ?? 0) + 1;
      }
    }
    expect(Object.keys(seen).sort()).toEqual([...FAMILIES].sort());
    expect(Object.values(seen).reduce((a, b) => a + b, 0)).toBe(WINDOWS.length * TEXT_SIZES.length * pipMost());
  });
});

describe('the meter of Chill under a boss\'s bar: it is of that row alone', () => {
  const SRC = new URL('../../src/', import.meta.url);
  /** Every .ts of a folder of src and of the folders in it, by its path from src. */
  const filesOf = (folder: string): string[] => readdirSync(new URL(folder, SRC), { withFileTypes: true })
    .flatMap((d) => (d.isDirectory() ? filesOf(`${folder}${d.name}/`) : d.name.endsWith('.ts') ? [`${folder}${d.name}`] : []));
  const text = (path: string): string => readFileSync(new URL(path, SRC), 'utf8');
  /** The files among those handed whose text holds the word, whole. */
  const naming = (paths: string[], word: string, read: (path: string) => string = text): string[] => paths.filter((path) => new RegExp(`\\b${word}\\b`).test(read(path))).sort();
  const ROW = 'ui/status-row.ts';
  const BAR_ROW = 'ui/status-row-bar.ts';
  /** The names a text takes from the row's own module, the text standing at a path of src; `*` where it takes the whole. */
  const taken = (path: string, source: string): string[] => [...source.matchAll(/import\s+(?:type\s+)?([^;]*?)\s+from\s+'([^']+)'/g)]
    .filter((m) => new URL(`${m[2]!}.ts`, new URL(path, SRC)).href === new URL(ROW, SRC).href)
    .flatMap((m) => (m[1]!.startsWith('{') ? m[1]!.replace(/[{}]/g, '').split(',').map((n) => n.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]!).filter((n) => n !== '') : ['*']));

  it('the readers of this clause: a word is found whole and not inside another; a taking is read by the module it comes from, not by its name', () => {
    const texts: Record<string, string> = { a: 'x = pipForm(family)', b: 'x = pipFormer(family)', c: 'nothing' };
    expect(naming(Object.keys(texts), 'pipForm', (path) => texts[path]!)).toEqual(['a']);
    expect(taken('ui/x.ts', "import { boxAt,\n  type Mark, layRow as lay } from './status-row';")).toEqual(['boxAt', 'Mark', 'layRow']);
    expect(taken('scenes/level/x.ts', "import { layRow } from './status-row';")).toEqual([]);
    expect(taken('world/marks/x.ts', "import * as row from '../../ui/status-row';")).toEqual(['*']);
    expect(taken('ui/x.ts', "import { bindStatusRow } from './status-row-bar';")).toEqual([]);
  });

  it('the row is laid, and its form read, by the bar\'s row alone; the marks over a foe take nothing of the row\'s module', () => {
    const all = filesOf('');
    expect(all).toContain(ROW);
    expect(all).toContain(BAR_ROW);
    const takers = all.filter((path) => taken(path, text(path)).length > 0).sort();
    expect(takers).toContain(BAR_ROW);
    for (const word of ['layRow', 'pipForm', '*']) expect(takers.filter((path) => taken(path, text(path)).includes(word)), word).toEqual(word === '*' ? [] : [BAR_ROW]);
    for (const word of ['pipForm', 'PIP_FORM', 'meterOf', 'METER_LOOK']) expect(naming(all, word).filter((path) => path !== ROW), word).toEqual(word === 'pipForm' ? [BAR_ROW] : []);
    const marks = filesOf('world/marks/');
    expect(marks.length).toBeGreaterThan(0);
    expect(takers.filter((path) => marks.includes(path))).toEqual([]);
    expect(takers.filter((path) => path.startsWith('world/'))).toEqual([]);
  });
});
