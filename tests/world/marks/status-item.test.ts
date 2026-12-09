// THE PAINTER OF THE ROW OF STATUS MARKS OVER A FOE (MARKS 165; the lead's order of Dec 8, 2026, 8:57 AM MT:
// "BUILD and register the painter that answers ONE new item of the kind status (the scene builder lists it
// ...: for a living body that carries any of bleed, burn, chill, rot, shock; its look the words with the
// stacks of Chill; its place the rows foot ...) and calls layStatusRow. THE SIZE by my working rule of 8:06
// AM: over a PLAIN foe the lesser of the marks own size and the chips size, both by name (computer 16
// against 32); elites and giants the plans 0.40 L; no lesser floor on the phones; NO one row for a huddle
// ... where the register holds no such frame your layStatusPicture lays the mark by code, as built").
//
// THE ITEM, as the scene lists it (the scene builder's mail of Dec 8, 2026, 9:21 AM MT; his
// src/scenes/level/status-row.ts on e74a2ea8, not under this tree): kind `status`; `look` the body's words
// of the five in the row's order with ONE space between ("burn shock"), 31 looks; `value` the stacks of
// Chill; `x` the body's place across; `y` THE TOP the row's foot stands over; `size` the body's radius;
// `form` the body's form; of `flags` its untargetable alone. He lists it only where lookFor('status', look,
// form) answers, so each of the 31 looks is registered.
//
// THE SIZE OVER A PLAIN FOE SINCE MARKS 169 (the lead's ruling of Dec 8, 2026, 12:35 PM MT, on the hand-in of
// MARKS 167, whose 24 POINTS made the iPad's mark 48 of its pixels: "THE RULE FROM NOW, with no word of a
// device in it: over a plain foe the mark is the LESSER of the marks own size and THE GREATER of (a) the chips
// size by its name in points and (b) the plain size in PIXELS OF THE SCREEN (the sinks pixelL), 24. So:
// computer the greater of 16 and 24 is 24; iPad the greater of 32 and 24 is 32, as it stood; phones the
// greater of 48 and 24 is 48, so the marks own where that is less, as it stood. ... No pixel handed: the
// chips size alone. No point handed: the marks own, as now. Elites and giants: the marks own, as now").
// SINCE MARKS 171 the plain size is the data's by its name `status_icon_plain_min_px` (the lead's addendum 050,
// the data builder's sha 038d371f; the lead's order of Dec 8, 2026, 1:21 PM MT): statusPlainSizePx() reads it,
// and neither the painter's code nor this test types the figure (the last block below holds both to it).
//
// No number of the game is typed here: the sizes are read by name, the windows from config/showcase.json.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { visibleArea } from '../../../src/core/window';
import { proseNumber, settingNumber, settingNumbers } from '../../../src/data/index';
import { FORMS_WITH_HEALTH, STATUS_LOOKS, STATUS_RALLIED } from '../../../src/scenes/level/kinds';
import { SHOWN_STATUSES } from '../../../src/sim/contract/types';
import { ANY, FLAG, lookFor, unregister } from '../../../src/world/index';
import { UNTARGETABLE_STRENGTH } from '../../../src/world/marks/field';
import { MARK_ROWS, STATUS_ROWS, installMarks, painterFaults } from '../../../src/world/marks/index';
import { STATUS_MARK_LOOKS, layStatusRow, statusChipSizeL, statusFrame, statusMarkSizeL, statusPipMost, statusRowFootOver } from '../../../src/world/marks/status';
import { STATUS_ITEM, STATUS_ITEM_LOOKS, statusItem, statusItemSizeL, statusItemWords, statusPlainSizePx } from '../../../src/world/marks/status-item';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';
import { judgedWindows } from './windows';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const ROOT = join(__dirname, '../../..');
/** The cut of the five pictures, in the packs' own form (dev alone: no pack of the game holds them). */
const LIST = 'assets-src/marks/status/pack.json';
/**
 * The device pixels to one point of each judged window: the game's own (./windows.ts: the device scale its
 * window rule gives the window, which the app hands the scene; MARKS 170, before it a table typed here).
 */
const PX_A_POINT: Record<string, number> = Object.fromEntries(judgedWindows().map((w) => [w.name, w.pxAPoint]));
/** Every form a body can have (src/sim/contract/types.ts, EnemyForm), typed so that a new one is red here. */
const FORMS = ['regular', 'elite', 'namedElite', 'giant', 'boss', 'helper', 'event', 'child', 'part'] as const satisfies readonly import('../../../src/sim/contract/types').EnemyForm[];
/** A place and a radius no law depends on. */
const AT = { x: 7, y: -3 };
const RADIUS = 0.5;
/** How near two lengths in L are one length. */
const NEAR = 1e-9;
/** The name of the plain size of a mark over a plain foe, in pixels of the screen (kit/addenda/050; the lead's rulings of Dec 8, 2026, 11:41 AM and 12:35 PM MT). */
const PLAIN_NAME = 'status_icon_plain_min_px';
/** The plain size, read by its name (typed here until MARKS 171). */
const RULED_PLAIN_PX = settingNumber(PLAIN_NAME);

let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
function holdCut(): PackJson { held = JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')) as PackJson; hold(held); return held; }

interface Laid { frame: string; x: number; y: number; sx: number; sy: number; alpha: number }
/** A sink that keeps the shapes and the pictures laid, in their order, at a point of `pointL` L. */
function keeper(pointL = 0): { sink: WorldSink; parts: Part[]; pictures: Laid[] } {
  const { sink, parts } = recorder(pointL);
  const pictures: Laid[] = [];
  const both: WorldSink = { ...sink, picture(frame, x, y, sx, sy, _rot, _tint, alpha) { pictures.push({ frame, x, y, sx, sy, alpha }); } };
  return { sink: both, parts, pictures };
}

/** The item of a row as the scene lists it. */
function item(look: string, form: string, value = 0, flags = 0): WorldItem {
  return { kind: 'status', id: 41, look, form, x: AT.x, y: AT.y, size: RADIUS, value, flags, t: 0, angle: 0, facing: 1 } as unknown as WorldItem;
}

/** The judged windows and the views a ride may show them at: the pixels of one L and of one point in each. */
function views(): { name: string; zoom: number; pxPerL: number; pointL: number; pixelL: number }[] {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width?: number; height?: number } | string> };
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
  const out: { name: string; zoom: number; pxPerL: number; pointL: number; pixelL: number }[] = [];
  for (const [name, w] of Object.entries(cfg.windows)) {
    if (typeof w !== 'object' || !w.width || !w.height) continue;
    expect(PX_A_POINT[name], `the window ${name} has its pixels a point named here`).toBeGreaterThan(0);
    for (const zoom of new Set([1, settingNumber('field_zoom_start'), ...settingNumbers('field_zoom_start_choices')])) {
      const pxPerL = visibleArea(w.width, w.height, rule).pxPerL / zoom;
      out.push({ name, zoom, pxPerL, pointL: PX_A_POINT[name]! / pxPerL, pixelL: 1 / pxPerL });
    }
  }
  expect(new Set(out.map((v) => v.name)).size).toBe(Object.keys(PX_A_POINT).length);
  return out;
}

/** The rows as installMarks registers them, by `kind look form`. */
function registered(): Map<string, WorldPainter> {
  const rows = new Map<string, WorldPainter>();
  installMarks((kind, look, form, painter) => { rows.set(`${kind} ${look} ${form}`, painter); });
  return rows;
}

describe('MARKS 165: the looks of the row, as the scene says them', () => {
  it('31 looks: every set of the five but the empty one, the words in the order of the contract with ONE space between', () => {
    expect(STATUS_ITEM.between).toBe(' ');
    // The row's order is the contract's (src/sim/contract/types.ts, SHOWN_STATUSES: "the order the scene draws them in").
    const order = SHOWN_STATUSES.filter((s) => (STATUS_MARK_LOOKS as readonly string[]).includes(s));
    expect(order).toEqual([...STATUS_MARK_LOOKS]);
    const want: string[] = [];
    for (let set = 1; set < 1 << order.length; set++) want.push(order.filter((_, i) => (set & (1 << i)) !== 0).join(' '));
    expect(STATUS_ITEM_LOOKS.length).toBe(want.length);
    expect(new Set(STATUS_ITEM_LOOKS).size).toBe(STATUS_ITEM_LOOKS.length);
    expect([...STATUS_ITEM_LOOKS].sort()).toEqual([...want].sort());
    for (const look of STATUS_ITEM_LOOKS) {
      expect(look).toBe(look.trim());
      expect(look).not.toContain('  ');
      expect(statusItemWords(look)).toEqual(look.split(' '));
    }
  });

  it('none of them is a look the kind status bears already (slowed, stunned, gold, frozen, rallied)', () => {
    for (const taken of [...STATUS_LOOKS, STATUS_RALLIED]) expect(STATUS_ITEM_LOOKS).not.toContain(taken);
    expect(STATUS_ITEM_LOOKS).not.toContain(ANY);
    expect(STATUS_ITEM_LOOKS).not.toContain('');
  });

  it('the words of a look: the five alone, each once, whatever else stands in it', () => {
    expect(statusItemWords('burn shock')).toEqual(['burn', 'shock']);
    expect(statusItemWords('shock burn')).toEqual(['shock', 'burn']);
    expect(statusItemWords('')).toEqual([]);
    expect(statusItemWords('frozen')).toEqual([]);
    expect(statusItemWords('burn  burn frost')).toEqual(['burn']);
    expect(statusItemWords(undefined as unknown as string)).toEqual([]);
  });
});

describe('MARKS 165: the painter is registered', () => {
  it('installMarks registers each of the 31 looks under the kind status for every form, one guarded painter, after the rows of the dangers', () => {
    const seen: string[] = [];
    const count = installMarks((kind, look, form) => { seen.push(`${kind}|${look}|${form}`); });
    // The rows are of the ONE list of the marks' rows: who installs the marks and takes them off by that list
    // (the scene's tests, the dev pages) takes these too.
    expect(count).toBe(MARK_ROWS.length);
    expect(STATUS_ROWS.length).toBe(STATUS_ITEM_LOOKS.length);
    expect(seen.slice(MARK_ROWS.length - STATUS_ROWS.length)).toEqual(STATUS_ITEM_LOOKS.map((look) => `status|${look}|${ANY}`));
    expect(new Set(STATUS_ROWS.map(([, , painter]) => painter)).size).toBe(1);
    expect(STATUS_ROWS[0]![2]).not.toBe(statusItem);
    // No other look of the kind is a row of the marks: slowed, stunned, gold, frozen and rallied are others'.
    expect(MARK_ROWS.filter(([kind]) => kind === 'status')).toEqual([...STATUS_ROWS]);
  });

  it('the register then answers the scene\'s asking for each look and each form of a body, and for no other look of the kind', () => {
    try {
      installMarks();
      const painter = STATUS_ROWS[0]![2];
      for (const look of STATUS_ITEM_LOOKS) for (const form of FORMS) expect(lookFor('status', look, form), `${look}, ${form}`).toBe(painter);
      for (const other of [...STATUS_LOOKS, STATUS_RALLIED, '', 'shock burn', 'burn frozen']) expect(lookFor('status', other, 'regular'), other).toBeNull();
    } finally {
      for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
    }
    expect(lookFor('status', 'burn', 'regular')).toBeNull();
  });
});

describe('MARKS 169: the size over a plain foe, by the lead\'s ruling of Dec 8, 2026, 12:35 PM MT: the lesser of the mark\'s own and the greater of the chip\'s size in points and the plain size in pixels of the screen', () => {
  it('the forms that keep the plan\'s size are the forms that bear a health mark (elites, giants, a boss); every other is a plain foe', () => {
    expect([...STATUS_ITEM.whole].sort()).toEqual([...FORMS_WITH_HEALTH].sort());
  });

  it('the ONE place of the plain size gives the ruling\'s figure, in pixels of the screen', () => {
    expect(statusPlainSizePx()).toBe(RULED_PLAIN_PX);
  });

  it('in every judged window at every view: over an elite, a giant the mark\'s own size; over a PLAIN foe the lesser of that and the greater of the chip\'s size and the plain pixels; never under the floor', () => {
    const all = views();
    expect(all.length).toBeGreaterThan(Object.keys(PX_A_POINT).length);
    for (const v of all) {
      const sink = { pointL: v.pointL, pixelL: v.pixelL };
      const mark = statusMarkSizeL(sink);
      const plain = Math.max(statusChipSizeL(sink), statusPlainSizePx() * v.pixelL);
      const floor = settingNumber('status_icon_min_pt') * v.pointL;
      for (const form of FORMS) {
        const size = statusItemSizeL(sink, form);
        const said = `${v.name} at ${v.zoom}, ${form}`;
        if ((STATUS_ITEM.whole as readonly string[]).includes(form)) { expect(size, said).toBe(mark); continue; }
        expect(size, said).toBe(Math.min(mark, plain));
        // NO LESSER FLOOR: the chip's points are no fewer than the floor's, so the lesser never falls under it.
        expect(size, said).toBeGreaterThanOrEqual(floor - NEAR);
      }
    }
  });

  it('THE COMPUTER, at its widest view and at every closer one: a plain foe\'s mark is the ruled plain size in its pixels, more than a chip of the HUD and less than an elite\'s', () => {
    const mine = views().filter((v) => v.name === 'wide');
    expect(mine.length).toBeGreaterThan(1);
    for (const v of mine) {
      const sink = { pointL: v.pointL, pixelL: v.pixelL };
      const plain = statusItemSizeL(sink, 'regular') * v.pxPerL;
      expect(plain, `${v.zoom}`).toBeCloseTo(RULED_PLAIN_PX, 9);
      expect(plain, `${v.zoom}`).toBeGreaterThan(statusChipSizeL(sink) * v.pxPerL);
      expect(plain, `${v.zoom}`).toBeLessThan(statusItemSizeL(sink, 'elite') * v.pxPerL);
    }
  });

  it('THE IPAD, at its widest view and at every closer one: a plain foe\'s mark is the chip\'s size, as it stood before MARKS 167: more than the ruled pixels, less than an elite\'s, and not the ruled figure in points', () => {
    const mine = views().filter((v) => v.name === 'ipad');
    expect(mine.length).toBeGreaterThan(1);
    for (const v of mine) {
      const sink = { pointL: v.pointL, pixelL: v.pixelL };
      const plain = statusItemSizeL(sink, 'regular') * v.pxPerL;
      expect(plain, `${v.zoom}`).toBeCloseTo(settingNumber('hud_status_chip_pt') * PX_A_POINT.ipad!, 9);
      expect(plain, `${v.zoom}`).toBeGreaterThan(RULED_PLAIN_PX);
      expect(plain, `${v.zoom}`).toBeLessThan(RULED_PLAIN_PX * PX_A_POINT.ipad!);
      expect(plain, `${v.zoom}`).toBeLessThan(statusItemSizeL(sink, 'elite') * v.pxPerL);
    }
  });

  it('BOTH PHONES: a plain foe\'s mark is the lesser of the mark\'s own and the chip\'s size, as it stood before MARKS 167: at the widest view the mark\'s own, the floor, an elite\'s too; at a closer view never more than the chip\'s; never the ruled pixels', () => {
    for (const name of ['phoneUpright', 'phoneSideways']) {
      const mine = views().filter((v) => v.name === name);
      expect(mine.length, name).toBeGreaterThan(1);
      for (const v of mine) {
        const sink = { pointL: v.pointL, pixelL: v.pixelL };
        const plain = statusItemSizeL(sink, 'regular') * v.pxPerL;
        const elite = statusItemSizeL(sink, 'elite') * v.pxPerL;
        const chip = settingNumber('hud_status_chip_pt') * PX_A_POINT[name]!;
        const said = `${name} at ${v.zoom}`;
        expect(plain, said).toBeCloseTo(Math.min(elite, chip), 9);
        expect(plain, said).toBeGreaterThan(RULED_PLAIN_PX);
        if (v.zoom === 1) {
          expect(plain, said).toBeCloseTo(settingNumber('status_icon_min_pt') * PX_A_POINT[name]!, 9);
          expect(elite, said).toBeCloseTo(plain, 9);
        }
      }
    }
  });

  it('A SCREEN NO ONE JUDGES, two pixels a point, its mark\'s own more than the chip\'s: the chip gives a plain foe\'s mark, twice its points in pixels, more than the ruled pixels', () => {
    const chipPt = settingNumber('hud_status_chip_pt');
    const pxAPoint = 2;
    // Its pixels to one L: so many that the plan's size is twice the chip's on it.
    const pxPerL = chipPt * pxAPoint * 2 / proseNumber('status_icon_L');
    const sink = { pointL: pxAPoint / pxPerL, pixelL: 1 / pxPerL };
    expect(statusMarkSizeL(sink) * pxPerL).toBeGreaterThan(chipPt * pxAPoint);
    expect(chipPt * pxAPoint).toBeGreaterThan(RULED_PLAIN_PX);
    expect(statusItemSizeL(sink, 'regular') * pxPerL).toBeCloseTo(chipPt * pxAPoint, 9);
    expect(statusItemSizeL(sink, 'regular')).toBeCloseTo(statusChipSizeL(sink), 12);
    expect(statusItemSizeL(sink, 'giant')).toBe(statusMarkSizeL(sink));
  });

  it('NO PIXEL HANDED: the chip\'s size alone (the lesser of it and the mark\'s own); NO POINT HANDED, a pixel handed or not: the mark\'s own size for every form, never none', () => {
    for (const v of views()) {
      for (const sink of [{ pointL: v.pointL }, { pointL: v.pointL, pixelL: 0 }, { pointL: v.pointL, pixelL: Number.NaN }, { pointL: v.pointL, pixelL: -1 }] as Pick<WorldSink, 'pointL' | 'pixelL'>[]) {
        expect(statusItemSizeL(sink, 'regular'), `${v.name} at ${v.zoom}`).toBe(Math.min(statusMarkSizeL(sink), statusChipSizeL(sink)));
      }
      for (const sink of [{}, { pointL: 0 }, { pointL: Number.NaN }, { pointL: -1 }, { pixelL: v.pixelL }, { pointL: 0, pixelL: v.pixelL }] as Pick<WorldSink, 'pointL' | 'pixelL'>[]) {
        for (const form of FORMS) expect(statusItemSizeL(sink, form), form).toBe(proseNumber('status_icon_L'));
      }
    }
  });
});

describe('MARKS 165: what the painter lays', () => {
  const point = (): number => views().find((v) => v.name === 'wide' && v.zoom === 1)!.pointL;

  it('the row of layStatusRow: the words of the look, the middle over the item\'s place across, the foot a gap over the TOP handed as its y, at the size of its form', () => {
    for (const look of STATUS_ITEM_LOOKS) {
      for (const form of ['regular', 'elite', 'giant'] as const) {
        const a = keeper(point());
        const b = keeper(point());
        statusItem(item(look, form), a.sink);
        const size = statusItemSizeL(a.sink, form);
        const count = layStatusRow(b.sink, look.split(' '), AT.x, statusRowFootOver(AT.y, 0, size), size);
        expect(count, look).toBe(look.split(' ').length);
        expect(a.parts.length, `${look}, ${form}`).toBeGreaterThan(0);
        expect(a.parts, `${look}, ${form}`).toEqual(b.parts);
        // The top handed is a place of the field, not the body's feet: nothing of the row reaches under it.
        for (const p of a.parts) expect(p.y, `${look}, ${form}`).toBeLessThan(AT.y);
        expect(a.pictures).toEqual([]);
      }
    }
  });

  it('the body\'s radius moves nothing: the size is the mark\'s and the place the top handed', () => {
    const a = keeper(point());
    const b = keeper(point());
    statusItem(item('burn shock', 'regular'), a.sink);
    statusItem({ ...item('burn shock', 'regular'), size: RADIUS * 4 } as WorldItem, b.sink);
    expect(a.parts).toEqual(b.parts);
  });

  it('CHILL\'S STACKS are the item\'s value: its pips over the flake, none at no stack, none on a row without Chill, never more than the stacks before a Freeze', () => {
    const most = statusPipMost('chill');
    expect(most).toBeGreaterThan(0);
    const bare = keeper(point());
    statusItem(item('burn chill', 'regular', 0), bare.sink);
    let before = bare.parts.length;
    for (let stacks = 1; stacks <= most; stacks++) {
      const a = keeper(point());
      const b = keeper(point());
      statusItem(item('burn chill', 'regular', stacks), a.sink);
      const size = statusItemSizeL(a.sink, 'regular');
      layStatusRow(b.sink, ['burn', 'chill'], AT.x, statusRowFootOver(AT.y, 0, size), size, 1, false, { chill: stacks });
      expect(a.parts, `${stacks}`).toEqual(b.parts);
      expect(a.parts.length, `${stacks}`).toBeGreaterThan(before);
      before = a.parts.length;
    }
    const over = keeper(point());
    statusItem(item('burn chill', 'regular', most + 3), over.sink);
    expect(over.parts.length).toBe(before);
    const none = keeper(point());
    const plain = keeper(point());
    statusItem(item('burn shock', 'regular', most), none.sink);
    statusItem(item('burn shock', 'regular', 0), plain.sink);
    expect(none.parts).toEqual(plain.parts);
    for (const odd of [Number.NaN, -1, undefined as unknown as number]) {
      const o = keeper(point());
      statusItem(item('burn chill', 'regular', odd), o.sink);
      expect(o.parts, String(odd)).toEqual(bare.parts);
    }
  });

  it('over a body that cannot be aimed at the row is as faint as its health mark; else whole', () => {
    expect(UNTARGETABLE_STRENGTH).toBeGreaterThan(0);
    expect(UNTARGETABLE_STRENGTH).toBeLessThan(1);
    const whole = keeper(point());
    const faint = keeper(point());
    statusItem(item('bleed rot', 'elite', 0, 0), whole.sink);
    statusItem(item('bleed rot', 'elite', 0, FLAG.untargetable), faint.sink);
    expect(whole.parts.length).toBeGreaterThan(0);
    expect(faint.parts.length).toBe(whole.parts.length);
    for (const p of whole.parts) expect(p.alpha).toBe(1);
    for (const p of faint.parts) expect(p.alpha).toBe(UNTARGETABLE_STRENGTH);
    expect(faint.parts.map((p) => ({ ...p, alpha: 1 }))).toEqual(whole.parts);
  });

  it('FROM THE PICTURES where the register holds the frame of every word of the row: one picture a word, the row of layStatusRow from pictures', () => {
    const json = holdCut();
    for (const look of STATUS_MARK_LOOKS) expect(json.frames[statusFrame(look)], look).toBeDefined();
    for (const look of ['burn', 'burn shock', 'bleed burn chill rot shock']) {
      const a = keeper(point());
      const b = keeper(point());
      statusItem(item(look, 'regular', 2), a.sink);
      const size = statusItemSizeL(a.sink, 'regular');
      layStatusRow(b.sink, look.split(' '), AT.x, statusRowFootOver(AT.y, 0, size), size, 1, true, { chill: 2 });
      expect(a.pictures.map((p) => p.frame), look).toEqual(look.split(' ').map((w) => statusFrame(w)));
      expect(a.pictures, look).toEqual(b.pictures);
      expect(a.parts, look).toEqual(b.parts);
    }
  });

  it('BY CODE, a stand-in, where the register holds no such frame: no picture is asked, and the row is the row by code', () => {
    const a = keeper(point());
    const b = keeper(point());
    statusItem(item('burn shock', 'regular'), a.sink);
    const size = statusItemSizeL(a.sink, 'regular');
    layStatusRow(b.sink, ['burn', 'shock'], AT.x, statusRowFootOver(AT.y, 0, size), size, 1, false);
    expect(a.pictures).toEqual([]);
    expect(a.parts).toEqual(b.parts);
    // A sink that lays no picture at all (the recorder's throws at one): the row by code, and no throw.
    const bare = recorder(point());
    expect(() => statusItem(item('burn shock', 'regular'), bare.sink)).not.toThrow();
    expect(bare.parts).toEqual(b.parts);
  });

  it('keeps no memory: the same item laid twice, and after another, is the same row', () => {
    const a = keeper(point());
    const b = keeper(point());
    statusItem(item('chill rot', 'regular', 1), a.sink);
    statusItem(item('bleed', 'giant', 0), b.sink);
    statusItem(item('chill rot', 'regular', 1), b.sink);
    expect(b.parts.slice(b.parts.length - a.parts.length)).toEqual(a.parts);
  });

  it('a throw in it never stops the picture: the registered painter takes an item it cannot read, an odd look and an odd sink, lays nothing it cannot, and does not throw', () => {
    const guardedItem = registered().get(`status burn ${ANY}`)!;
    expect(guardedItem).toBeDefined();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const poisoned = new Proxy({} as WorldItem, { get: () => { throw new Error('a poisoned item'); } });
      const k = keeper(point());
      expect(() => guardedItem(poisoned, k.sink)).not.toThrow();
      expect(k.parts).toEqual([]);
      expect(painterFaults().some((f) => f.startsWith('status: '))).toBe(true);
      const faults = painterFaults().length;
      for (const look of ['', 'frozen', 'rallied', 'burn frost']) expect(() => guardedItem(item(look, 'regular'), k.sink), look).not.toThrow();
      expect(() => guardedItem(item('burn', 'no such form'), k.sink)).not.toThrow();
      expect(painterFaults().length).toBe(faults);
      // A look of no word of the five lays nothing; an unknown form is a plain foe.
      const none = keeper(point());
      for (const look of ['', 'frozen', 'rallied']) guardedItem(item(look, 'regular'), none.sink);
      expect(none.parts).toEqual([]);
      const odd = keeper(point());
      const plain = keeper(point());
      guardedItem(item('burn', 'no such form'), odd.sink);
      guardedItem(item('burn', 'regular'), plain.sink);
      expect(odd.parts).toEqual(plain.parts);
    } finally {
      warn.mockRestore();
    }
  });
});

describe('MARKS 171: the plain size is the data\'s by its name; the figure is typed in no line of code of the painter nor of its tests', () => {
  /** A file's text with its comments struck out: every block comment, and every line comment that begins a line or follows a space. */
  const code = (file: string): string => readFileSync(join(ROOT, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
  /** The figure of the name as a number of its own in a text: not a part of a longer number or of a name. Made from the data, typed nowhere. */
  const figure = (): RegExp => new RegExp(`(?<![\\w.])${String(settingNumber(PLAIN_NAME))}(?![\\w.])`);
  const PAINTER = 'src/world/marks/status-item.ts';

  it('the search finds a figure typed as a number of its own and passes over a longer number, a name and a comment', () => {
    const n = String(settingNumber(PLAIN_NAME));
    expect(figure().test(`return ${n};`)).toBe(true);
    expect(figure().test(`size = (${n})`)).toBe(true);
    expect(figure().test(`x${n} = 0.${n}; y = ${n}0; z = 1${n}; w = ${n}.5`)).toBe(false);
    expect(' a(); // b\n/* c */ d();'.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1')).toBe(' a(); \n d();');
  });

  it('statusPlainSizePx() is the setting of that name, a length of more than no pixel', () => {
    expect(statusPlainSizePx()).toBe(settingNumber(PLAIN_NAME));
    expect(statusPlainSizePx()).toBeGreaterThan(0);
  });

  it('the painter\'s code reads the name once and types the figure in no line', () => {
    const text = code(PAINTER);
    expect(text.split(`settingNumber('${PLAIN_NAME}')`).length - 1).toBe(1);
    expect(text.split('\n').filter((line) => figure().test(line))).toEqual([]);
  });

  it('the tests of the plain size type the figure in no line of code', () => {
    for (const file of ['tests/world/marks/status-item.test.ts', 'tests/world/marks/status-foe-size.test.ts']) {
      expect(code(file).split('\n').filter((line) => figure().test(line)), file).toEqual([]);
    }
  });

  it('the name is read in ONE file of the marks outside dev/: statusPlainSizePx is the one door to the plain size', () => {
    const dir = join(ROOT, 'src/world/marks');
    const holders = readdirSync(dir).filter((f) => f.endsWith('.ts') && readFileSync(join(dir, f), 'utf8').includes(PLAIN_NAME));
    expect(holders).toEqual(['status-item.ts']);
  });
});

describe('MARKS 172: a sheet tool of the marks says the size over a plain foe by the rule that stands, the plain size in pixels of the screen and read from the data', () => {
  const DEV = 'src/world/marks/dev';
  /** The plain size said as so many POINTS: the rule of MARKS 167, refused by the lead on Dec 8, 2026, 12:35 PM MT. Made from the data. */
  const inPoints = (): RegExp => new RegExp(`(?<![\\w.])${String(settingNumber(PLAIN_NAME))}\\s*(points?|pt)\\b`, 'i');

  it('the search finds the plain size said in points and passes over the same figure said in pixels', () => {
    const n = String(settingNumber(PLAIN_NAME));
    expect(inPoints().test(`over a plain foe ${n} points, or the mark's own`)).toBe(true);
    expect(inPoints().test(`a mark of ${n} pt`)).toBe(true);
    expect(inPoints().test(`${n} pixels of the screen; 1${n} points; ${n}0 pt`)).toBe(false);
  });

  it('no tool of the marks\' dev folder says the plain size in points', () => {
    const dir = join(ROOT, DEV);
    const tools = readdirSync(dir).filter((f) => /\.(py|mjs|ts)$/.test(f)).sort();
    expect(tools.length).toBeGreaterThan(1);
    const says: string[] = [];
    for (const f of tools) readFileSync(join(dir, f), 'utf8').split('\n').forEach((line, i) => { if (inPoints().test(line)) says.push(`${f} l.${i + 1}`); });
    expect(says).toEqual([]);
  });

  it('the tool of the frames\' sheets reads the plain size and the chip\'s size from the data by their names', () => {
    const text = readFileSync(join(ROOT, DEV, 'status-frames-sheet.py'), 'utf8');
    // In either quote mark of the tool's language: the tool's own reader of a setting, asked for the name.
    for (const name of [PLAIN_NAME, 'hud_status_chip_pt']) expect(new RegExp(`setting\\((['"])${name}\\1\\)`).test(text), name).toBe(true);
    expect(text.includes('"settings.json"')).toBe(true);
  });
});

describe('MARKS 173: a sheet tool of the status marks says the mark\'s own size from the data, typed in no line', () => {
  const DEV = 'src/world/marks/dev';
  /** The mark's own size said as so many L, with or without noughts after it. Made from the data. */
  const inL = (): RegExp => new RegExp(`(?<![\\w.])${String(proseNumber('status_icon_L')).replace('.', '\\.')}0*\\s*L\\b`);

  it('the search finds the size said in L, with a nought more or none, and passes over another length', () => {
    const n = String(proseNumber('status_icon_L'));
    expect(inL().test(`the plan's ${n}0 L with its floor`)).toBe(true);
    expect(inL().test(`a mark of ${n} L`)).toBe(true);
    expect(inL().test(`1${n} L; ${n}5 L; ${n} px; x${n} L`)).toBe(false);
  });

  it('no tool of the status marks in the dev folder types the mark\'s own size in L', () => {
    const dir = join(ROOT, DEV);
    const tools = readdirSync(dir).filter((f) => /^status-.*\.(py|mjs|ts)$/.test(f)).sort();
    expect(tools.length).toBeGreaterThan(1);
    const says: string[] = [];
    for (const f of tools) readFileSync(join(dir, f), 'utf8').split('\n').forEach((line, i) => { if (inL().test(line)) says.push(`${f} l.${i + 1}`); });
    expect(says).toEqual([]);
  });

  it('the tool of the frames\' sheets asks the data for it by its name', () => {
    const text = readFileSync(join(ROOT, DEV, 'status-frames-sheet.py'), 'utf8');
    expect(/prose\((['"])status_icon_L\1\)/.test(text)).toBe(true);
    expect(text.includes('"views.json"')).toBe(true);
  });
});

describe('MARKS 174: a sheet tool of the status marks names its sheet by the sizes it read, typed in no line', () => {
  const DEV = 'src/world/marks/dev';
  /** The chip's size in the pixels of a judged window. Made from the data and the game's own rule of a window. */
  const chipPx = (name: string): number => settingNumber('hud_status_chip_pt') * PX_A_POINT[name]!;
  /** Two sizes of a mark set side by side in words, the first the chip's size in a judged window's pixels. */
  const sideBySide = (): RegExp => new RegExp(`(?<![\\w.])(${Object.keys(PX_A_POINT).map((n) => String(chipPx(n))).join('|')}) beside \\d`);

  it('the search finds two typed sizes side by side and passes over sizes laid in from what was read', () => {
    const n = String(chipPx('ipad'));
    expect(sideBySide().test(`status mark on the iPad ${n} beside ${n}0 - throwaway union`)).toBe(true);
    expect(sideBySide().test('status mark on the iPad {lesser} beside {greater} - throwaway union')).toBe(false);
    expect(sideBySide().test(`1${n} beside 2; ${n} px beside ${n} px; a row at ${n} beside another`)).toBe(false);
  });

  it('no tool of the status marks in the dev folder types two sizes side by side', () => {
    const dir = join(ROOT, DEV);
    const tools = readdirSync(dir).filter((f) => /^status-.*\.(py|mjs|ts)$/.test(f)).sort();
    expect(tools.length).toBeGreaterThan(1);
    const says: string[] = [];
    for (const f of tools) readFileSync(join(dir, f), 'utf8').split('\n').forEach((line, i) => { if (sideBySide().test(line)) says.push(`${f} l.${i + 1}`); });
    expect(says).toEqual([]);
  });

  it('the tool of the iPad\'s sheet names its sheet by the two sizes it read, as its title says them', () => {
    const text = readFileSync(join(ROOT, DEV, 'status-ipad-sheet.py'), 'utf8');
    const laid = text.split('\n').filter((line) => line.includes('S.lay_sheet('));
    expect(laid.length).toBe(1);
    expect(laid[0]!.split('{lesser}').length - 1).toBe(2);
    expect(laid[0]!.split('{greater}').length - 1).toBe(2);
  });
});
