// The top HUD strip of a ring fight (work/CAMERA.md, G): a pure function of src/ui/, callable under Node; what
// the app sends at the start and in every input view; and the four heights beside the plan's shares
// (game-plan/BALANCE-feel.md l.55 to l.60, read from the plan's table of the data, no cell typed here).
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { planTable } from '../../src/data/index';
import { buildData, firstRideStart, levelId, ticksOf, viewOf, VIEW_UNITS_PER_L } from '../../src/sim/contract/index';
import type { LevelId } from '../../src/sim/contract/index';
import { barKindAhead, barKindOf, bossBarFile, hudRowShare, hudTopShare, hudTopShareOf, stripBottomPx } from '../../src/ui/hud-top';
import type { LayoutFile } from '../../src/ui/layouts';
import { chipPx, rowFootPx } from '../../src/ui/status-row'; // O2008: the growth of the strip, read by name
import { layoutWindow, pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { makeCore, quietField, SEED, WINDOW_NAMES, windowOf } from '../app/helpers';

const PCT = 100; // per cent: a unit
/** The time limit of a test here that rides the real loop, in ms (the lead's rule of Dec 4, 2026, 1:22 AM MT). Its own, named. */
const RIDES_LOOP_MS = 240_000;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const BASE = textScales()[0]! * PCT;
/** The plan's row of a family: the first cell begins with the shape's name. */
const SHAPE: Record<string, string> = { computer: 'Computer', ipad: 'iPad', upright_phone: 'Upright phone', sideways_phone: 'Sideways phone' };
const table = planTable('BALANCE-feel').tables.find((t) => t.header.includes('Top HUD share') && t.header.includes('Clear H (L)'))!;
const planShare = (family: string): number => {
  const row = table.rows.find((r) => r[0]!.startsWith(SHAPE[family]!))!;
  return parseFloat(row[table.header.indexOf('Top HUD share')]!) / PCT;
};

/** The first level of the data whose fights hold a lord's (the made table of the levels, in its own order). */
const lordLevel = (): LevelId => {
  const data = buildData();
  for (const land of data.tables.levels) for (const row of land.levels) {
    const id = levelId({ land: land.number, level: row.level });
    if (data.level(id).fights.some((f) => f.row.lord === true)) return id;
  }
  throw new Error('No level of the data holds a lord\'s fight.');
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
      expect(hudTopShare(lay, BASE)).toBe(rowFootPx(stripBottomPx(file, lay, ['row', 'boss']), chipPx(lay)) / lay.heightPx); // O2008 (the lead, Dec 8, 2026, 3:31 AM and 5:48 AM MT): the strip grows by the row of status marks under the foot of the block.
      expect(hudTopShareOf(windowOf(name), BASE)).toBe(rowFootPx(stripBottomPx(file, lay, ['row', 'boss']), chipPx(lay)) / lay.heightPx); // O2008 (the lead, Dec 8, 2026, 3:31 AM and 5:48 AM MT): the strip grows by the row of status marks under the foot of the block.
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
      expect(want.hudTop).toBe((rowFootPx(stripBottomPx(bossBarFile(laid, BASE), laid, ['row', 'boss']), chipPx(laid)) / laid.heightPx) * want.h); // O2008 (the lead, Dec 8, 2026, 3:31 AM and 5:48 AM MT): the strip grows by the row of status marks under the foot of the block.
      expect(want.hudTop).toBeGreaterThan((hudRowShare(laid, BASE)) * want.h);
      // The strip stands in the base as sent; the HUD's parts over the field stand beside it (tests/ui/hud-over.test.ts),
      // and the foot of their tray (tests/ui/hud-tray.test.ts).
      const { hudOver: _over, hudTray: _tray, ...base } = core.state()!.view.base;
      expect(base).toEqual({ w: want.w, h: want.h, hudTop: want.hudTop });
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
        // The plain bar holds neither; the captioned holds both (a lord's living bar: the phase tag's box, and `Guarded`'s beside it in his break).
        expect(bottomOf(plain, lay, /^(phase tag|Guarded) pill$/)).toBe(0);
        expect(bottomOf(plain, lay, /^phase notch /)).toBe(0);
        const caption = bottomOf(captioned, lay, /^(phase tag|Guarded) pill$/);
        const notches = bottomOf(captioned, lay, /^phase notch /);
        const block = bottomOf(captioned, lay, /^boss /);
        expect(caption).toBeGreaterThan(0);
        expect(notches).toBeGreaterThan(0);
        // The number: the lowest of the block, the notches and the caption's box.
        const lowest = Math.max(block, notches, caption);
        expect(hudTopShare(lay, pct, 'captioned')).toBe(rowFootPx(lowest, chipPx(lay)) / lay.heightPx); // O2008 (the lead, Dec 8, 2026, 3:31 AM and 5:48 AM MT): the strip grows by the row of status marks under the foot of the block.
        expect(hudTopShare(lay, pct, 'captioned')).toBeGreaterThan(hudTopShare(lay, pct, 'bar'));
        expect(hudTopShare(lay, pct, 'captioned')).toBeLessThan(PCT / PCT);
        // The plain bar's number and the row alone are what they were: read on the plain bar's layout.
        expect(hudTopShare(lay, pct)).toBe(rowFootPx(stripBottomPx(plain, lay, ['row', 'boss']), chipPx(lay)) / lay.heightPx); // O2008 (the lead, Dec 8, 2026, 3:31 AM and 5:48 AM MT): the strip grows by the row of status marks under the foot of the block.
        expect(hudTopShare(lay, pct, 'bar')).toBe(hudTopShare(lay, pct));
        // The row alone is the same under either bar: the caption and the notches are of the block, not of the row.
        expect(stripBottomPx(captioned, lay, ['row'])).toBe(stripBottomPx(plain, lay, ['row']));
      }
    });
  }

  it('the kind of a fight\'s bar is the deepest block the fight shows while its boss lives (BUILD-43, 3): captioned for a lord\'s, plain for the rest, the level\'s last fight too where it is no lord\'s', () => {
    const data = makeCore().data;
    const fights = data.level(firstRideStart(data).level).fights;
    const lords = data.level(lordLevel()).fights;
    expect(fights.length).toBeGreaterThan(1);
    // A lord's: captioned; no other fight's is (which of the other kinds each is: tests/ui/bar-kinds.test.ts).
    for (const fight of [...fights, ...lords]) expect(barKindOf(fight) === 'captioned').toBe(fight.row.lord === true);
    expect(barKindOf({ row: { lord: true } })).toBe('captioned');
    expect(barKindOf({ row: {} })).toBe('bar');
    // The first ride's level ends on a fight that is no lord's: `Level clear` comes under a plain bar, and the number is the plain bar's.
    const lastPlain = fights[fights.length - 1]!;
    expect(lastPlain.last).toBe(true);
    expect(lastPlain.row.lord).not.toBe(true);
    expect(barKindOf(lastPlain)).toBe('bar');
    // The bar that shows or shows next: the fight on hand; with none, the first not over; with all over, the last.
    const none: number[] = [];
    const all = fights.map((_, i) => i);
    for (const onHand of [null, ...all]) for (const done of [none, all.slice(1), all]) expect(barKindAhead(fights, onHand, done)).toBe('bar');
    const lordAt = lords.findIndex((f) => f.row.lord === true);
    const lordsAll = lords.map((_, i) => i);
    expect(lordAt).toBe(lords.length - 1);
    // The lord's level opens on a fight that is no lord's: its kind, whichever it is, is the bar ahead until it is over.
    const opens = barKindOf(lords[0]!);
    expect(opens).not.toBe('captioned');
    expect(barKindAhead(lords, null, none)).toBe(opens);
    expect(barKindAhead(lords, lordAt, none)).toBe('captioned');
    expect(barKindAhead(lords, 0, lordsAll.slice(1))).toBe(opens);
    expect(barKindAhead(lords, null, lordsAll.slice(0, lordAt))).toBe('captioned');
    expect(barKindAhead(lords, null, lordsAll)).toBe('captioned');
    expect(barKindAhead([], null, none)).toBe('bar');
  });

  for (const name of WINDOWS) {
    it(`${name}: a level whose last fight is no lord's: the plain bar's number from the start to the level's clear, and no view sent (no strip input at the finish)`, () => {
      const core = makeCore(name, SEED, quietField);
      core.act('menu.title.ride');
      core.step();
      const win = windowOf(name);
      const fights = core.data.level(core.state()!.meta.start.level).fights;
      expect(fights.some((f) => f.row.lord === true)).toBe(false);
      const plain = viewOf(win.width / win.height, core.data, hudTopShare(layoutWindow(win), BASE, 'bar'));
      const views = (): number => core.replay()!.inputs.filter((e) => e.type === 'view').length;
      // Through every fight (under the quiet field's boss a fight is over at its warning) and a second of the clear after the last.
      let after = 0;
      while (after < core.data.stepHz && core.state()!.run.end === null) {
        expect(core.state()!.view.base.hudTop).toBe(plain.hudTop);
        if (core.state()!.fightsDone.length === fights.length) after += 1;
        if (!core.step()) break;
      }
      expect(core.state()!.fightsDone.length).toBe(fights.length);
      expect(views()).toBe(0);
      expect(core.state()!.view.base.hudTop).toBe(plain.hudTop);
    }, RIDES_LOOP_MS);

    it(`${name}: a lord's level: its first bar's number from the start, the captioned once the fight before the lord's is over and the camera is back, by one input and no move of the view`, () => {
      const core = makeCore(name, SEED, quietField);
      const win = windowOf(name);
      const lay = layoutWindow(win);
      // The kind of the level's bars before the lord's, by the rule; that they are one kind and no lord's is tried below.
      const first = barKindOf(core.data.level(lordLevel()).fights[0]!);
      const plain = viewOf(win.width / win.height, core.data, hudTopShare(lay, BASE, first));
      const captioned = viewOf(win.width / win.height, core.data, hudTopShare(lay, BASE, 'captioned'));
      // The level is begun as the screens begin one: its start carries the strip of its first bar.
      core.startRun({ ...firstRideStart(core.data), level: lordLevel(), view: plain }, SEED, core.capRow());
      core.step();
      const fights = core.data.level(core.state()!.meta.start.level).fights;
      const lordAt = fights.findIndex((f) => f.row.lord === true);
      expect(lordAt).toBeGreaterThan(0);
      expect(first).not.toBe('captioned');
      expect(fights.slice(0, lordAt).every((f) => barKindOf(f) === first)).toBe(true);
      const views = (): number => core.replay()!.inputs.filter((e) => e.type === 'view').length;
      expect(core.state()!.view.base.hudTop).toBe(plain.hudTop);
      // To the end of the fight before the lord's: no view is sent on the way, the number stands.
      const before = lordAt - 1;
      while (!core.state()!.fightsDone.includes(before)) {
        expect(core.state()!.view.base.hudTop).toBe(plain.hudTop);
        if (!core.step()) throw new Error('The ride ended before the fight before the lord\'s was over.');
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
      // Another number than the first bar's (deeper or not: each kind has its own, tests/ui/bar-kinds.test.ts).
      expect(core.state()!.view.base.hudTop).not.toBe(plain.hudTop!);
      // To the grain of the input itself: a `view` carries the window in whole thousandths of L, the start in full.
      const now = shown();
      for (let i = 0; i < was.length; i++) expect(Math.abs(now[i]! - was[i]!)).toBeLessThanOrEqual(1 / VIEW_UNITS_PER_L);
      expect(core.state()!.view.zoom).toBe(was[was.length - 1]);
      // And no more: the number stands for as long as that bar shows.
      for (let i = 0; i < core.data.stepHz; i++) core.step();
      expect(views()).toBe(1);
    }, RIDES_LOOP_MS);
  }
});
