// The row of status marks under a boss's bar, its lay (src/ui/status-row.ts; the keeper's row O2008; the lead's
// ruling of Dec 8, 2026, 3:31 AM MT, point (4): "the gaps even, one length between the rooms of two neighbours;
// the tops level; the order of the contract (Bleed, Burn, Chill, Rot, Shock); the row grown from the left end,
// no kept places, no strip behind it; the places on whole pixels. The pips of Chill by code: the blue working
// pip, as many as its stacks", and of 3:44 AM MT: "The row is built at the number of the PLAN in every window").
// Every number of the game is read by name; the shapes the lay is tried on are this file's own.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { settingNumber } from '../../src/data/index';
import { SHOWN_STATUSES } from '../../src/sim/contract/index';
import { compose } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import {
  chipPx, chipUnits, evenGap, layRow, markName, markSizes, partOfKind, PIP_KIND, pipCount, pipMost, pipName, pipSize, ROOM_NAME, ROW_KINDS,
  ROW_LOOK, rowElements, rowFootPx, rowTopPx, shapesOf,
} from '../../src/ui/status-row';
import type { MarkShapes, Row, RowKind } from '../../src/ui/status-row';
import { FAMILIES, layoutWindow, pinnedRect, TOUCH_FAMILIES } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { STATUS_MARK, STATUS_MARK_LOOKS, STATUS_PIP, statusPictureBox, statusPipMost } from '../../src/world/marks/status';
import { WINDOW_NAMES, windowOf } from '../app/helpers';
import { layout } from './binders/boss_helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const lays = (): [string, WindowLayout][] => WINDOWS.map((name) => [name, layoutWindow(windowOf(name))]);
/** Five unlike oblongs, of no picture of the game: a broad one, a tall one, a square, a small one. This file's own. */
const SHAPES: MarkShapes = { bleed: [2, 3], burn: [4, 5], chill: [9, 10], rot: [1, 1], shock: [7, 6] };
/** A left end and a foot on no whole pixel, as a composed bar's are (boss_bar/bar_giant_computer: 647.5, 207.5). */
const HALF_PX = 0.5;
const LEFT = 100 + HALF_PX;
const FOOT = 200 + HALF_PX;
const HEX = 16;
const cssOf = (colour: number): string => `#${colour.toString(HEX).padStart('ffffff'.length, '0')}`;
/** Every set of the five, the empty one too. */
const SETS: RowKind[][] = Array.from({ length: 1 << ROW_KINDS.length }, (_, mask) => ROW_KINDS.filter((_kind, i) => (mask & (1 << i)) !== 0));
/** A row laid at a window's chip; it holds a mark for each of the five handed, at a chip that is one. */
function row(lay: WindowLayout, shown: readonly string[], stacks: Record<string, number> = {}): Row {
  const laid = layRow(LEFT, FOOT, chipPx(lay), shown, stacks, SHAPES);
  expect(chipPx(lay)).toBeGreaterThan(0);
  expect(laid.marks.length).toBe(ROW_KINDS.filter((kind) => shown.includes(kind)).length);
  return laid;
}
const whole = (n: number): boolean => Number.isInteger(n);
const TWO = 2; // a half; a round's breadth of its radius
const EPS = 1e-6; // the rounding of a place turned to the layout's units and back

describe('the row of status marks under a boss\'s bar: what it is laid from', () => {
  it('the five are statuses of the contract in the contract\'s order, and the five the marks painter draws', () => {
    expect(ROW_KINDS).toEqual(SHOWN_STATUSES.filter((word) => (ROW_KINDS as readonly string[]).includes(word)));
    expect(ROW_KINDS).toEqual(STATUS_MARK_LOOKS);
  });

  it('the picks of the look are the marks painter\'s own, each by its name', () => {
    expect(ROW_LOOK.gap).toBe(STATUS_MARK.gap);
    expect(ROW_LOOK.rim).toBe(STATUS_MARK.rim);
    expect(ROW_LOOK.pip).toBe(STATUS_PIP.r);
    expect(ROW_LOOK.blue).toBe(cssOf(STATUS_PIP.blue));
    expect(ROW_LOOK.outline).toBe(cssOf(STATUS_MARK.outline));
  });

  // THE SIZE ON THE COMPUTER (row O2170; the lead's ruling sh3bm of Dec 13, 2026, 8:32 AM MT, on the sheets of the
  // built page: "the row under a boss bar is drawn at 24 px on the computer ... as the greater of hud_status_chip_pt
  // and status_icon_plain_min_px, so that no new word and no new number enters the data. The iPad and both phones
  // keep the number of the plan"; the marks painter's yes by path of 8:33:17 AM MT for the size alone). Both
  // settings are read by name here, as in the row.
  it('the chip is the plan\'s number in every touch family and, on the computer, the greater of it and the plain size of a mark; its whole pixels in each window', () => {
    const plan = settingNumber('hud_status_chip_pt');
    const greater = Math.max(plan, settingNumber('status_icon_plain_min_px'));
    for (const family of TOUCH_FAMILIES) expect(chipUnits(family), family).toBe(plan);
    expect(chipUnits('computer')).toBe(greater);
    expect(lays().map(([, lay]) => lay.family).sort()).toEqual([...FAMILIES].sort());
    for (const [name, lay] of lays()) expect(chipPx(lay), name).toBe(Math.round((lay.family === 'computer' ? greater : plan) * lay.pxPerUnit));
  });

  it('the five are drawn at one scale, the longest side of any of them as long as the chip', () => {
    const longest = Math.max(...Object.values(SHAPES).flat());
    for (const [, lay] of lays()) {
      const chip = chipPx(lay);
      expect(chip).toBeGreaterThan(0);
      const sizes = markSizes(chip, SHAPES);
      for (const kind of ROW_KINDS) {
        const [w, h] = SHAPES[kind]!;
        expect(sizes[kind]).toEqual({ w: Math.round((w * chip) / longest), h: Math.round((h * chip) / longest) });
      }
      expect(Math.max(...ROW_KINDS.flatMap((kind) => [sizes[kind].w, sizes[kind].h]))).toBe(chip);
    }
  });

  it('a mark whose part the register does not hold is a square of the chip', () => {
    const [, lay] = lays()[0]!;
    const chip = chipPx(lay);
    expect(chip).toBeGreaterThan(0);
    const { [PIP_KIND]: _gone, ...rest } = SHAPES;
    expect(markSizes(chip, rest)[PIP_KIND]).toEqual({ w: chip, h: chip });
    expect(shapesOf({ ...COMMITTED, parts: {} })).toEqual({});
    for (const kind of ROW_KINDS) expect(markSizes(chip, {})[kind]).toEqual({ w: chip, h: chip });
  });

  it('a mark the register holds is drawn within a pixel of the box the marks painter fits its picture into', () => {
    const shapes = shapesOf();
    for (const [, lay] of lays()) {
      const chip = chipPx(lay);
      expect(chip).toBeGreaterThan(0);
      const sizes = markSizes(chip, shapes);
      // Where the register holds all five (KIT 117); a row of fewer is not at the painter's scale.
      if (ROW_KINDS.some((kind) => shapes[kind] === undefined)) continue;
      for (const kind of ROW_KINDS) {
        const box = statusPictureBox(kind, shapes[kind]![0], shapes[kind]![1]);
        expect(Math.abs(sizes[kind].w - (box.x1 - box.x0) * chip)).toBeLessThan(1);
        expect(Math.abs(sizes[kind].h - (box.y1 - box.y0) * chip)).toBeLessThan(1);
      }
    }
  });
});

describe('the row of status marks under a boss\'s bar: the lay of column C', () => {
  it('the marks stand in the order of the contract however they are handed, and a word that is none of the five is passed over', () => {
    for (const [, lay] of lays()) for (const set of SETS) {
      const handed = [...set].reverse().concat(SHOWN_STATUSES.filter((word) => !(ROW_KINDS as readonly string[]).includes(word)) as unknown as RowKind[]);
      expect(row(lay, handed).marks.map((m) => m.kind)).toEqual(set);
    }
  });

  it('the left edge of the first mark is the bar\'s left end, to the pixel, whichever mark is the first', () => {
    for (const [, lay] of lays()) for (const set of SETS) {
      if (set.length === 0) continue;
      expect(row(lay, set).marks[0]!.x).toBe(Math.round(LEFT));
    }
  });

  it('one length lies between the rooms of every two neighbours, in every row of the five', () => {
    for (const [, lay] of lays()) {
      const chip = chipPx(lay);
      const gap = evenGap(chip, markSizes(chip, SHAPES));
      expect(gap).toBeGreaterThanOrEqual(1);
      for (const set of SETS) {
        const marks = row(lay, set).marks;
        for (let i = 1; i < marks.length; i++) expect(marks[i]!.x - (marks[i - 1]!.x + marks[i - 1]!.w)).toBe(gap);
      }
    }
  });

  it('the one length is what a row of chips leaves between its two broadest marks', () => {
    for (const [, lay] of lays()) {
      const chip = chipPx(lay);
      const sizes = markSizes(chip, SHAPES);
      const [first, second] = ROW_KINDS.map((kind) => sizes[kind].w).sort((a, b) => b - a);
      expect(evenGap(chip, sizes)).toBe(Math.max(1, Math.round(chip * (1 + STATUS_MARK.gap) - (first! + second!) / TWO)));
    }
  });

  it('the tops are level: every mark begins at the row\'s top, the gap under the foot it stands under', () => {
    for (const [, lay] of lays()) {
      const chip = chipPx(lay);
      expect(rowTopPx(FOOT, chip)).toBe(Math.round(FOOT + STATUS_MARK.gap * chip));
      expect(rowFootPx(FOOT, chip)).toBe(rowTopPx(FOOT, chip) + chip);
      for (const set of SETS) for (const m of row(lay, set).marks) expect(m.y).toBe(rowTopPx(FOOT, chip));
    }
  });

  it('the row is grown from the left end with no kept places: a mark taken away moves the marks right of it and none left of it', () => {
    for (const [, lay] of lays()) for (const set of SETS) for (const gone of set) {
      const before = row(lay, set).marks;
      const after = row(lay, set.filter((kind) => kind !== gone)).marks;
      const at = set.indexOf(gone);
      const step = before[at]!.w + evenGap(chipPx(lay), markSizes(chipPx(lay), SHAPES));
      for (const [i, m] of after.entries()) expect(m.x).toBe(i < at ? before[i]!.x : before[i + 1]!.x - step);
    }
  });

  it('every place is a whole pixel: a mark, its size and its pips, from a bar on a half pixel', () => {
    for (const [, lay] of lays()) for (const set of SETS) {
      const laid = row(lay, set, { [PIP_KIND]: pipMost() });
      for (const n of Object.values(laid.room)) expect(whole(n)).toBe(true);
      for (const m of laid.marks) {
        for (const n of [m.x, m.y, m.w, m.h]) expect(whole(n)).toBe(true);
        for (const p of m.pips) for (const n of [p.x, p.y, p.whole, p.rim]) expect(whole(n)).toBe(true);
      }
    }
  });

  it('every element of the row lies on whole pixels of its window as the window rule pins it', () => {
    for (const [, lay] of lays()) for (const pin of ['top', 'top_left'] as Pin[]) {
      const elements = rowElements(row(lay, ROW_KINDS, { [PIP_KIND]: pipMost() }), lay, pin);
      expect(elements.length).toBeGreaterThan(ROW_KINDS.length);
      for (const el of elements) {
        const [x, y, width, height] = el.box as [number, number, number, number];
        for (const n of Object.values(pinnedRect(lay, { x, y, width, height }, pin))) expect(Math.abs(n - Math.round(n))).toBeLessThan(EPS);
      }
    }
  });
});

describe('the row of status marks under a boss\'s bar: the room of five', () => {
  it('the room is the same whatever shows: the five with their gaps across, a chip high, from the bar\'s left end at the row\'s top', () => {
    for (const [, lay] of lays()) {
      const chip = chipPx(lay);
      const sizes = markSizes(chip, SHAPES);
      const wide = ROW_KINDS.reduce((sum, kind) => sum + sizes[kind].w, 0) + evenGap(chip, sizes) * (ROW_KINDS.length - 1);
      for (const set of SETS) expect(row(lay, set, { [PIP_KIND]: pipMost() }).room).toEqual({ x: Math.round(LEFT), y: rowTopPx(FOOT, chip), w: wide, h: chip });
    }
  });

  it('every mark of every row, its pips with it, lies inside the room', () => {
    for (const [, lay] of lays()) for (const set of SETS) {
      const { room, marks } = row(lay, set, { [PIP_KIND]: pipMost() });
      for (const m of marks) for (const b of [m, ...m.pips.map((p) => ({ x: p.x, y: p.y, w: p.whole, h: p.whole }))]) {
        expect(b.x).toBeGreaterThanOrEqual(room.x);
        expect(b.y).toBeGreaterThanOrEqual(room.y);
        expect(b.x + b.w).toBeLessThanOrEqual(room.x + room.w);
        expect(b.y + b.h).toBeLessThanOrEqual(room.y + room.h);
      }
    }
  });

  it('the room is one element that draws nothing, the first of the row, and no strip lies behind the marks', () => {
    for (const [name, lay] of lays()) {
      const elements = rowElements(row(lay, []), lay, 'top');
      expect(elements.map((el) => el.name)).toEqual([ROOM_NAME]);
      expect(Object.keys(elements[0]!).sort()).toEqual(['box', 'name', 'pin']);
      const file: LayoutFile = { ...layout('boss_bar', 'bar_giant', lay.family), elements };
      const win = windowOf(name);
      expect(compose(file, lay, { overScene: true, words, nameOf: (id) => id, deviceScale: win.deviceScale }).items).toEqual([]);
      // With marks: what has a fill is a pip, and what has a part is a mark; nothing else is drawn.
      for (const el of rowElements(row(lay, ROW_KINDS, { [PIP_KIND]: pipMost() }), lay, 'top').slice(1)) {
        expect(el.fill !== undefined ? el.shape === 'ellipse' : el.part !== undefined).toBe(true);
      }
    }
  });
});

describe('the row of status marks under a boss\'s bar: the pips of Chill', () => {
  it('the most is one fewer than the stacks at which a foe Freezes, the painter\'s own count, and no other mark carries a pip', () => {
    expect(pipMost()).toBe(Math.floor(settingNumber('status_chill_stacks_to_freeze')) - 1);
    expect(pipMost()).toBe(statusPipMost(PIP_KIND));
    for (const kind of ROW_KINDS) {
      if (kind === PIP_KIND) continue;
      expect(statusPipMost(kind)).toBe(0);
      for (let stacks = 0; stacks <= pipMost() + 1; stacks++) expect(pipCount(kind, stacks)).toBe(0);
    }
  });

  it('the mark shows as many pips as its stacks: one while it shows with no stack told, and never more than the most', () => {
    expect(pipCount(PIP_KIND, undefined)).toBe(1);
    for (let stacks = 1; stacks <= pipMost(); stacks++) expect(pipCount(PIP_KIND, stacks)).toBe(stacks);
    expect(pipCount(PIP_KIND, pipMost() + 1)).toBe(pipMost());
    for (const [, lay] of lays()) for (let stacks = 1; stacks <= pipMost(); stacks++) {
      const laid = row(lay, ROW_KINDS, { [PIP_KIND]: stacks });
      expect(laid.marks.map((m) => m.pips.length)).toEqual(ROW_KINDS.map((kind) => (kind === PIP_KIND ? stacks : 0)));
    }
  });

  it('a pip is a round of whole pixels, its blue middle about the middle of its dark outline', () => {
    for (const [, lay] of lays()) {
      const chip = chipPx(lay);
      const pip = pipSize(chip);
      expect(pip.middle).toBe(Math.max(1, Math.round(STATUS_PIP.r * TWO * chip)));
      expect(pip.rim).toBe(Math.max(1, Math.round(STATUS_MARK.rim * chip)));
      expect(pip.whole).toBe(pip.middle + pip.rim * TWO);
      const elements = rowElements(row(lay, [PIP_KIND], { [PIP_KIND]: pipMost() }), lay, 'top');
      for (let n = 1; n <= pipMost(); n++) {
        const [rim, middle] = [elements.find((el) => el.name === pipName(PIP_KIND, n, false))!, elements.find((el) => el.name === pipName(PIP_KIND, n, true))!];
        expect([rim.shape, rim.fill, middle.shape, middle.fill]).toEqual(['ellipse', ROW_LOOK.outline, 'ellipse', ROW_LOOK.blue]);
        const [rx, ry, rw, rh] = rim.box as [number, number, number, number];
        const [mx, my, mw, mh] = middle.box as [number, number, number, number];
        expect(rw).toBeCloseTo(rh);
        expect(mw).toBeCloseTo(mh);
        expect(mx + mw / TWO).toBeCloseTo(rx + rw / TWO);
        expect(my + mh / TWO).toBeCloseTo(ry + rh / TWO);
        // The middle is drawn over its outline, and both over the mark.
        expect(elements.indexOf(middle)).toBeGreaterThan(elements.indexOf(rim));
        expect(elements.indexOf(rim)).toBeGreaterThan(elements.findIndex((el) => el.name === markName(PIP_KIND)));
      }
    }
  });

  it('the pips stand in the lower corners of the mark: the first at its left edge, the last of the most at its right, their feet on its foot', () => {
    for (const [, lay] of lays()) {
      const m = row(lay, [PIP_KIND], { [PIP_KIND]: pipMost() }).marks[0]!;
      expect(m.pips[0]!.x).toBe(m.x);
      expect(m.pips[m.pips.length - 1]!.x + m.pips[m.pips.length - 1]!.whole).toBe(m.x + m.w);
      for (const p of m.pips) expect(p.y + p.whole).toBe(m.y + m.h);
      // A pip fewer stands where the first of the most stands: a pip never moves as the stacks grow.
      expect(row(lay, [PIP_KIND], { [PIP_KIND]: 1 }).marks[0]!.pips).toEqual(m.pips.slice(0, 1));
    }
  });

  it('no mark of a row moves as the stacks grow', () => {
    for (const [, lay] of lays()) for (const set of SETS) {
      const still = ({ kind, x, y, w, h }: Row['marks'][number]) => ({ kind, x, y, w, h });
      const one = row(lay, set, { [PIP_KIND]: 1 }).marks.map(still);
      expect(row(lay, set, { [PIP_KIND]: pipMost() }).marks.map(still)).toEqual(one);
      expect(row(lay, set).marks.map(still)).toEqual(one);
    }
  });
});

describe('the row of status marks under a boss\'s bar: its elements', () => {
  it('a mark is the part of the kit of its status, in the box of what is drawn of it, pinned as it is told', () => {
    for (const [, lay] of lays()) for (const pin of ['top', 'top_left'] as Pin[]) {
      const laid = row(lay, ROW_KINDS);
      const elements = rowElements(laid, lay, pin);
      for (const m of laid.marks) {
        const el = elements.find((e) => e.name === markName(m.kind))!;
        expect(el.part).toBe(partOfKind(m.kind));
        expect(el.part).toBe(`icon.status.${m.kind}`);
        expect(el.pin).toBe(pin);
        const [x, y, width, height] = el.box as [number, number, number, number];
        const at = pinnedRect(lay, { x, y, width, height }, pin);
        expect(at.x).toBeCloseTo(m.x);
        expect(at.y).toBeCloseTo(m.y);
        expect(at.width).toBeCloseTo(m.w);
        expect(at.height).toBeCloseTo(m.h);
      }
    }
  });
});
