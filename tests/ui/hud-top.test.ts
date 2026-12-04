// The top HUD strip of a ring fight (work/CAMERA.md, G): a pure function of src/ui/, callable under Node; what
// the app sends at the start and in every input view; and the four heights beside the plan's shares
// (game-plan/BALANCE-feel.md l.55 to l.60, read from the plan's table of the data, no cell typed here).
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { planTable } from '../../src/data/index';
import { firstRideStart, ticksOf, viewOf, VIEW_UNITS_PER_L } from '../../src/sim/contract/index';
import { barKindAhead, barKindOf, bossBarFile, hudRowShare, hudTopShare, hudTopShareOf, stripBottomPx } from '../../src/ui/hud-top';
import type { LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { makeCore, quietField, SEED, WINDOW_NAMES, windowOf } from '../app/helpers';

const PCT = 100; // per cent: a unit
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const BASE = textScales()[0]! * PCT;
/** The plan's row of a family: the first cell begins with the shape's name. */
const SHAPE: Record<string, string> = { computer: 'Computer', ipad: 'iPad', upright_phone: 'Upright phone', sideways_phone: 'Sideways phone' };
const table = planTable('BALANCE-feel').tables.find((t) => t.header.includes('Top HUD share') && t.header.includes('Clear H (L)'))!;
const planShare = (family: string): number => {
  const row = table.rows.find((r) => r[0]!.startsWith(SHAPE[family]!))!;
  return parseFloat(row[table.header.indexOf('Top HUD share')]!) / PCT;
};

describe('the top HUD strip', () => {
  it('is a pure function of the window and the Text size: the boss\'s block (the row with the boss\'s bar) is the strip the rules read; the row alone is the app\'s own; the slots are of neither', () => {
    const lines: string[] = [];
    for (const name of WINDOWS) {
      const lay = layoutWindow(windowOf(name));
      const file = bossBarFile(lay, BASE);
      const row = stripBottomPx(file, lay, ['row']) / lay.heightPx;
      const boss = stripBottomPx(file, lay, ['row', 'boss']) / lay.heightPx;
      const all = stripBottomPx(file, lay, ['row', 'boss', 'slots']) / lay.heightPx;
      expect(hudTopShare(lay, BASE)).toBe(boss);
      expect(hudTopShareOf(windowOf(name), BASE)).toBe(boss);
      expect(hudRowShare(lay, BASE)).toBe(row);
      expect(row).toBeGreaterThan(0);
      expect(boss).toBeGreaterThan(row);
      expect(all).toBeGreaterThanOrEqual(boss);
      expect(boss).toBeLessThan(PCT / PCT);
      const view = viewOf(windowOf(name).width / windowOf(name).height, undefined, row);
      const withBar = viewOf(windowOf(name).width / windowOf(name).height, undefined, boss);
      const sizes = textScales().map((s) => (hudTopShare(lay, s * PCT) * PCT).toFixed(1)).join(' / ');
      lines.push(`${name} (${lay.family}): plan ${(planShare(lay.family) * PCT).toFixed(0)}% | row ${(row * PCT).toFixed(1)}% = ${view.hudTop!.toFixed(2)} L of ${view.h.toFixed(2)} L | with the boss's bar (hudTop) ${(boss * PCT).toFixed(1)}% = ${withBar.hudTop!.toFixed(2)} L | with the slots ${(all * PCT).toFixed(1)}% | hudTop at the Text sizes ${sizes}`);
    }
    console.log(`HUD TOP, MEASURED\n${lines.join('\n')}`);
  });

  for (const name of WINDOWS) {
    it(`${name}: the app sends it at the start and in every input view`, () => {
      const core = makeCore(name);
      core.act('menu.title.ride');
      core.step();
      const win = windowOf(name);
      const want = viewOf(win.width / win.height, core.data, hudTopShareOf(win, BASE));
      expect(want.hudTop).toBeGreaterThan(0);
      // The value sent is the boss's block as composed: the row with the boss's bar and its name plate.
      const laid = layoutWindow(win);
      expect(want.hudTop).toBe((stripBottomPx(bossBarFile(laid, BASE), laid, ['row', 'boss']) / laid.heightPx) * want.h);
      expect(want.hudTop).toBeGreaterThan((hudRowShare(laid, BASE)) * want.h);
      expect(core.state()!.view.base).toEqual({ w: want.w, h: want.h, hudTop: want.hudTop });
      // Another window: the input view carries its strip, in thousandths of L.
      const other = windowOf(WINDOWS.find((n) => n !== name)!);
      core.setWindow(other);
      // The window rests before it is laid again: step until the view is sent.
      const sentYet = (): boolean => core.replay()!.inputs.some((e) => e.type === 'view');
      for (let i = 0; i < core.data.stepHz * WINDOWS.length && !sentYet(); i++) core.step();
      const next = viewOf(other.width / other.height, core.data, hudTopShareOf(other, BASE));
      const sent = core.replay()!.inputs.flatMap((e) => (e.type === 'view' ? [e] : [])).at(-1)!;
      expect(sent.hudTop).toBe(Math.round(next.hudTop! * VIEW_UNITS_PER_L));
      expect(core.state()!.view.base.hudTop).toBe(sent.hudTop! / VIEW_UNITS_PER_L);
    });
  }
});

// The lead's ruling C of Dec 3, 2026, 5:46 PM MT: "the caption is of the block (SCREENS-run.md l.997 ...); the
// number is read from the layout ...; ONE number per window per kind of bar, constant for as long as that bar
// shows (the caption's box counted whether or not its words show), so the camera never moves in mid-fight.
// The notches counted where they reach lower."
describe('the top HUD strip, one number per window per kind of bar', () => {
  /** The bottom, in device pixels, of a named piece of a layout as the window rule pins it; 0 where the file has none. */
  const bottomOf = (file: LayoutFile, lay: WindowLayout, name: RegExp): number => {
    let bottom = 0;
    for (const el of file.elements) {
      if (!name.test(el.name) || el.pin === undefined) continue;
      const [x, y, width, height] = el.box as [number, number, number, number];
      const rect = pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
      bottom = Math.max(bottom, rect.y + rect.height);
    }
    return bottom;
  };

  for (const name of WINDOWS) {
    it(`${name}: the captioned bar's number counts the caption's box and the notches, at every Text size; the plain bar's is what it was`, () => {
      const lay = layoutWindow(windowOf(name));
      for (const scale of textScales()) {
        const pct = scale * PCT;
        const plain = bossBarFile(lay, pct, 'bar');
        const captioned = bossBarFile(lay, pct, 'captioned');
        // The plain bar holds neither; the captioned holds both.
        expect(bottomOf(plain, lay, /^Level clear pill$/)).toBe(0);
        expect(bottomOf(plain, lay, /^phase notch /)).toBe(0);
        const caption = bottomOf(captioned, lay, /^Level clear pill$/);
        const notches = bottomOf(captioned, lay, /^phase notch /);
        const block = bottomOf(captioned, lay, /^boss /);
        expect(caption).toBeGreaterThan(0);
        expect(notches).toBeGreaterThan(0);
        // The number: the lowest of the block, the notches and the caption's box.
        const lowest = Math.max(block, notches, caption);
        expect(hudTopShare(lay, pct, 'captioned')).toBe(lowest / lay.heightPx);
        expect(hudTopShare(lay, pct, 'captioned')).toBeGreaterThan(hudTopShare(lay, pct, 'bar'));
        expect(hudTopShare(lay, pct, 'captioned')).toBeLessThan(PCT / PCT);
        // The plain bar's number and the row alone are what they were: read on the plain bar's layout.
        expect(hudTopShare(lay, pct)).toBe(stripBottomPx(plain, lay, ['row', 'boss']) / lay.heightPx);
        expect(hudTopShare(lay, pct, 'bar')).toBe(hudTopShare(lay, pct));
        // The row alone is the same under either bar: the caption and the notches are of the block, not of the row.
        expect(stripBottomPx(captioned, lay, ['row'])).toBe(stripBottomPx(plain, lay, ['row']));
      }
    });
  }

  it('the kind of a fight\'s bar: captioned for a lord and for the level\'s last fight (the caption stands under it at the clear), plain for the rest', () => {
    const data = makeCore().data;
    const fights = data.level(firstRideStart(data).level).fights;
    expect(fights.length).toBeGreaterThan(1);
    for (const fight of fights) expect(barKindOf(fight)).toBe(fight.last || fight.row.lord === true ? 'captioned' : 'bar');
    expect(barKindOf({ last: false, row: { lord: true } })).toBe('captioned');
    expect(barKindOf({ last: true, row: {} })).toBe('captioned');
    expect(barKindOf({ last: false, row: {} })).toBe('bar');
    // The bar that shows or shows next: the fight on hand; with none, the first not over; with all over, the last.
    const none: number[] = [];
    const all = fights.map((_, i) => i);
    const lastIndex = fights.length - 1;
    expect(barKindAhead(fights, null, none)).toBe(barKindOf(fights[0]!));
    expect(barKindAhead(fights, lastIndex, none)).toBe('captioned');
    expect(barKindAhead(fights, 0, all.slice(1))).toBe(barKindOf(fights[0]!));
    expect(barKindAhead(fights, null, all.slice(0, lastIndex))).toBe('captioned');
    expect(barKindAhead(fights, null, all)).toBe('captioned');
    expect(barKindAhead([], null, none)).toBe('bar');
  });

  for (const name of WINDOWS) {
    it(`${name}: the app tells the rules the number of the bar ahead: the plain bar's from the start, the captioned once the fight before the last is over and the camera is back, by one input and no move of the view`, () => {
      const core = makeCore(name, SEED, quietField);
      core.act('menu.title.ride');
      core.step();
      const win = windowOf(name);
      const lay = layoutWindow(win);
      const fights = core.data.level(core.state()!.meta.start.level).fights;
      // The first ride's level: more than one fight, the first not the last; under the quiet field's boss a
      // fight is over at its warning (src/sim/contract/stubs.ts, stubBoss).
      expect(fights.length).toBeGreaterThan(1);
      expect(barKindOf(fights[0]!)).toBe('bar');
      const plain = viewOf(win.width / win.height, core.data, hudTopShare(lay, BASE, 'bar'));
      const captioned = viewOf(win.width / win.height, core.data, hudTopShare(lay, BASE, 'captioned'));
      const views = (): number => core.replay()!.inputs.filter((e) => e.type === 'view').length;
      expect(core.state()!.view.base.hudTop).toBe(plain.hudTop);
      // To the end of the fight before the last: no view is sent on the way, the number stands.
      const before = fights.length - 2;
      while (!core.state()!.fightsDone.includes(before)) {
        expect(core.state()!.view.base.hudTop).toBe(plain.hudTop);
        if (!core.step()) throw new Error('The ride ended before the fight before the last was over.');
      }
      expect(views()).toBe(0);
      const doneAt = core.state()!.clock.tick;
      // Through the camera's way back (boss_camera_ease_s) the number stands still.
      const ease = ticksOf(core.data.number('boss_camera_ease_s'));
      while (core.state()!.clock.tick - doneAt < ease) {
        expect(core.state()!.view.base.hudTop).toBe(plain.hudTop);
        core.step();
      }
      // Then one input, and the view is where it was.
      const shown = (): number[] => { const v = core.state()!.view; return [v.x, v.y, v.w, v.h, v.zoom]; };
      let was = shown();
      for (let i = 0; i < core.data.stepHz && views() === 0; i++) { was = shown(); core.step(); }
      expect(views()).toBe(1);
      core.step();
      const sent = core.replay()!.inputs.flatMap((e) => (e.type === 'view' ? [e] : [])).at(-1)!;
      expect(sent.hudTop).toBe(Math.round(captioned.hudTop! * VIEW_UNITS_PER_L));
      expect(core.state()!.view.base.hudTop).toBe(sent.hudTop! / VIEW_UNITS_PER_L);
      expect(core.state()!.view.base.hudTop).toBeGreaterThan(plain.hudTop!);
      // To the grain of the input itself: a `view` carries the window in whole thousandths of L, the start in full.
      const now = shown();
      for (let i = 0; i < was.length; i++) expect(Math.abs(now[i]! - was[i]!)).toBeLessThanOrEqual(1 / VIEW_UNITS_PER_L);
      expect(core.state()!.view.zoom).toBe(was[was.length - 1]);
      // And no more: the number stands for as long as that bar shows, through the level's clear.
      for (let i = 0; i < core.data.stepHz; i++) core.step();
      expect(views()).toBe(1);
    });
  }
});
