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
// THE SIZE OVER A PLAIN FOE SINCE MARKS 167 (the lead's ruling of Dec 8, 2026, 11:41 AM MT on the sheets of
// MARKS 166: "24 px over a plain foe on the computer is the working size from now, in the place of 16 ...
// The name in src/data is a paper of mine and a piece of the data builders ...; build O2099 with the size
// read from ONE place of yours so that the name replaces it by one line"): the lesser of the mark's own size
// and statusPlainSizePt() points. That ONE place holds the ruling's figure until the name stands; here the
// figure is typed once, as the ruling's, to hold the place to it.
//
// No other number of the game is typed here: the sizes are read by name, the windows from config/showcase.json.
import { readFileSync } from 'node:fs';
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
import { STATUS_ITEM, STATUS_ITEM_LOOKS, statusItem, statusItemSizeL, statusItemWords, statusPlainSizePt } from '../../../src/world/marks/status-item';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const ROOT = join(__dirname, '../../..');
/** The cut of the five pictures, in the packs' own form (dev alone: no pack of the game holds them). */
const LIST = 'assets-src/marks/status/pack.json';
/**
 * The device pixels to one point of each judged window: the test's own (STATED, game-plan/SCREENS-run.md's
 * windows as the dev stills hold them: the computer 1, the iPad 2, the phones 3), as status-pictures.test.ts.
 */
const PX_A_POINT: Record<string, number> = { wide: 1, ipad: 2, phoneUpright: 3, phoneSideways: 3 };
/** Every form a body can have (src/sim/contract/types.ts, EnemyForm), typed so that a new one is red here. */
const FORMS = ['regular', 'elite', 'namedElite', 'giant', 'boss', 'helper', 'event', 'child', 'part'] as const satisfies readonly import('../../../src/sim/contract/types').EnemyForm[];
/** A place and a radius no law depends on. */
const AT = { x: 7, y: -3 };
const RADIUS = 0.5;
/** How near two lengths in L are one length. */
const NEAR = 1e-9;
/** The lead's ruling of Dec 8, 2026, 11:41 AM MT: the size of a mark over a plain foe on the computer, in its pixels (a point of the computer is one). */
const RULED_PLAIN_PT = 24;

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
function views(): { name: string; zoom: number; pxPerL: number; pointL: number }[] {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width?: number; height?: number } | string> };
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
  const out: { name: string; zoom: number; pxPerL: number; pointL: number }[] = [];
  for (const [name, w] of Object.entries(cfg.windows)) {
    if (typeof w !== 'object' || !w.width || !w.height) continue;
    expect(PX_A_POINT[name], `the window ${name} has its pixels a point named here`).toBeGreaterThan(0);
    for (const zoom of new Set([1, settingNumber('field_zoom_start'), ...settingNumbers('field_zoom_start_choices')])) {
      const pxPerL = visibleArea(w.width, w.height, rule).pxPerL / zoom;
      out.push({ name, zoom, pxPerL, pointL: PX_A_POINT[name]! / pxPerL });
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

describe('MARKS 167: the size, by the lead\'s working rule of Dec 8, 2026, 8:06 AM MT and his ruling of 11:41 AM (24 px over a plain foe on the computer, in the place of the chip\'s 16)', () => {
  it('the forms that keep the plan\'s size are the forms that bear a health mark (elites, giants, a boss); every other is a plain foe', () => {
    expect([...STATUS_ITEM.whole].sort()).toEqual([...FORMS_WITH_HEALTH].sort());
  });

  it('the ONE place of the size over a plain foe gives the ruling\'s figure: more than the chip\'s of the HUD, no less than the floor', () => {
    expect(statusPlainSizePt()).toBe(RULED_PLAIN_PT);
    expect(statusPlainSizePt()).toBeGreaterThan(settingNumber('hud_status_chip_pt'));
    expect(statusPlainSizePt()).toBeGreaterThanOrEqual(settingNumber('status_icon_min_pt'));
  });

  it('over an elite, a giant: the mark\'s own size, the plan\'s with its floor; over a PLAIN foe the lesser of that and the ruled size in points; never under the floor', () => {
    const all = views();
    expect(all.length).toBeGreaterThan(Object.keys(PX_A_POINT).length);
    for (const v of all) {
      const sink = { pointL: v.pointL };
      const mark = statusMarkSizeL(sink);
      const plain = statusPlainSizePt() * v.pointL;
      const floor = settingNumber('status_icon_min_pt') * v.pointL;
      for (const form of FORMS) {
        const size = statusItemSizeL(sink, form);
        const said = `${v.name} at ${v.zoom}, ${form}`;
        if ((STATUS_ITEM.whole as readonly string[]).includes(form)) { expect(size, said).toBe(mark); continue; }
        expect(size, said).toBe(Math.min(mark, plain));
        // NO LESSER FLOOR (the rule's (b)): the ruled size is no less than the floor, so the lesser never falls under it.
        expect(size, said).toBeGreaterThanOrEqual(floor - NEAR);
      }
    }
  });

  it('the computer at its widest view: a plain foe\'s mark is 24 of its pixels, more than a chip of the HUD and less than an elite\'s; the iPad: the lesser of an elite\'s and the ruled points; the phones: the floor, for a plain foe and an elite alike', () => {
    for (const v of views().filter((w) => w.zoom === 1)) {
      const sink = { pointL: v.pointL };
      const plain = statusItemSizeL(sink, 'regular') * v.pxPerL;
      const elite = statusItemSizeL(sink, 'elite') * v.pxPerL;
      if (v.name === 'wide') {
        expect(plain, v.name).toBeCloseTo(RULED_PLAIN_PT, 9);
        expect(plain, v.name).toBeGreaterThan(statusChipSizeL(sink) * v.pxPerL);
        expect(elite, v.name).toBeCloseTo(proseNumber('status_icon_L') * v.pxPerL, 9);
        expect(plain, v.name).toBeLessThan(elite);
      } else if (v.name.startsWith('phone')) {
        expect(plain, v.name).toBeCloseTo(settingNumber('status_icon_min_pt') * PX_A_POINT[v.name]!, 9);
        expect(elite, v.name).toBeCloseTo(plain, 9);
      } else {
        expect(plain, v.name).toBeCloseTo(Math.min(elite, statusPlainSizePt() * PX_A_POINT[v.name]!), 9);
        expect(plain, v.name).toBeGreaterThan(statusChipSizeL(sink) * v.pxPerL);
        expect(plain, v.name).toBeLessThanOrEqual(elite);
      }
    }
  });

  it('a list drawn for no screen (no point handed): the mark\'s own size for every form, never none', () => {
    for (const sink of [{}, { pointL: 0 }, { pointL: Number.NaN }, { pointL: -1 }] as Pick<WorldSink, 'pointL'>[]) {
      for (const form of FORMS) expect(statusItemSizeL(sink, form), form).toBe(proseNumber('status_icon_L'));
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
