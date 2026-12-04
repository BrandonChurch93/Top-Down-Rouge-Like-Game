// The foot of the HUD's tray (R96, kit/REQUESTS.md; the manager's BUILD-53: "at a wall no part of the painted
// knight lies under any piece of the top interface, THE WEAPONS' TRAY INCLUDED"; the contract's
// ViewSize.hudTray, origin/agent/contract-round 1a85d219): the lowest foot of the rows of slots that hang
// under the top strip, in L at 1.00x from the window's top, said only where it hangs lower than the strip's
// foot. A second saying of what hudOver holds, reckoned from the same layout by the same function; handed at
// the start and with every input `view`. No number of the game is typed: every box is the layout's.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { firstRideStart, hudFoot, viewOf, VIEW_UNITS_PER_L } from '../../src/sim/contract/index';
import { hudOverOf, hudTopShare, viewInputOf, windowView } from '../../src/ui/hud-top';
import type { BarKind } from '../../src/ui/hud-top';
import { layoutWindow, textScales } from '../../src/ui/window-rule';
import { makeCore, quietField, SEED, WINDOW_NAMES, windowOf } from '../app/helpers';

/** The time limit of a test here that rides the real loop, in ms (the lead's rule of Dec 4, 2026, 1:22 AM MT). Its own, named. */
const RIDES_LOOP_MS = 240_000;
/** The time limit of a test here that reads the carried layouts, in ms (the same rule). Its own, named. */
const READS_FILES_MS = 60_000;
const PCT = 100; // per cent: a unit
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SCALES = textScales();
const BASE = SCALES[0]! * PCT;
const KINDS: BarKind[] = ['bar', 'dread', 'captioned', 'runner', 'twin'];
/** The lowest foot of a list of rectangles; none with no rectangle. */
const footOf = (over: readonly { y: number; h: number }[]): number | undefined => (over.length === 0 ? undefined : Math.max(...over.map((r) => r.y + r.h)));

describe('the foot of the HUD\'s tray (ViewSize.hudTray)', () => {
  it('is the lowest foot of the parts over the field, in L at 1.00x from the window\'s top, in every window, at every Text size, under every kind of bar; said only where it hangs lower than the strip\'s foot', () => {
    const data = makeCore().data;
    let said = 0;
    for (const name of WINDOWS) {
      const win = windowOf(name);
      const lay = layoutWindow(win);
      for (const scale of SCALES) for (const kind of KINDS) {
        const pct = scale * PCT;
        const bare = viewOf(win.width / win.height, data, hudTopShare(lay, pct, kind));
        const foot = footOf(hudOverOf(bare, lay, pct));
        const whole = windowView(win, lay, data, pct, kind);
        if (foot !== undefined && foot > (bare.hudTop ?? 0)) {
          expect(whole.hudTray, `${name} ${pct}% ${kind}`).toBe(foot);
          said += 1;
        } else expect('hudTray' in whole, `${name} ${pct}% ${kind}`).toBe(false);
        // Never 0, never at or above the strip's foot (the contract: absent is the one way to say none).
        if (whole.hudTray !== undefined) expect(whole.hudTray).toBeGreaterThan(whole.hudTop ?? 0);
      }
      // Every window of the four has a tray under its plain bar: the rule is not empty.
      expect(windowView(win, lay, data, BASE).hudTray, name).toBeGreaterThan(0);
    }
    expect(said).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('the input `view` carries it in whole thousandths of L, every time; a view with none carries no such key, and one at or above the strip\'s foot none either', () => {
    const data = makeCore().data;
    for (const name of WINDOWS) {
      const win = windowOf(name);
      const lay = layoutWindow(win);
      const whole = windowView(win, lay, data, BASE);
      const sent = viewInputOf(whole);
      expect(sent.hudTray).toBe(Math.round(whole.hudTray! * VIEW_UNITS_PER_L));
      expect(Number.isInteger(sent.hudTray)).toBe(true);
      expect(sent.hudTray!).toBeGreaterThan(sent.hudTop ?? 0);
      const bare = viewOf(win.width / win.height, data, hudTopShare(lay, BASE));
      expect('hudTray' in viewInputOf(bare)).toBe(false);
      // A tray that the rounding lays at the strip's own foot is no tray: the input never says one the rules would drop.
      expect('hudTray' in viewInputOf({ ...bare, hudTray: bare.hudTop ?? 0 })).toBe(false);
    }
  }, READS_FILES_MS);

  for (const name of WINDOWS) {
    it(`${name}: the app hands the tray's foot at the start of a ride and with every view it sends; the rules hold it, and their reader of the foot answers with it`, () => {
      const core = makeCore(name, SEED, quietField);
      const win = windowOf(name);
      const whole = windowView(win, layoutWindow(win), core.data, BASE);
      core.act('menu.title.ride');
      expect(core.state()!.meta.start.view).toEqual(whole);
      expect(core.state()!.view.base.hudTray).toBe(whole.hudTray);
      expect(hudFoot(core.state()!)).toBe(whole.hudTray);
      core.step();
      expect(hudFoot(core.state()!)).toBe(whole.hudTray);
      // A change of the window: the view sent holds the new window's tray.
      const views = () => core.replay()!.inputs.flatMap((e) => (e.type === 'view' ? [e] : []));
      const other = windowOf(WINDOWS.find((n) => n !== name)!);
      const before = views().length;
      core.setWindow(other);
      for (let i = 0; i < core.data.stepHz && views().length === before; i++) core.step();
      expect(views().length).toBe(before + 1);
      const { tick: _tick, ...body } = views().at(-1)!;
      expect(body).toEqual(viewInputOf(windowView(other, layoutWindow(other), core.data, BASE)));
      expect(body.hudTray).toBeGreaterThan(0);
      core.step();
      expect(core.state()!.view.base.hudTray).toBe(body.hudTray! / VIEW_UNITS_PER_L);
      expect(hudFoot(core.state()!)).toBe(body.hudTray! / VIEW_UNITS_PER_L);
    }, RIDES_LOOP_MS);
  }

  it('a ride started with a start of its own is as it was handed: the app writes no tray into it', () => {
    const core = makeCore('wide', SEED, quietField);
    const start = firstRideStart(core.data);
    core.startRun(start, SEED, core.capRow());
    expect('hudTray' in core.state()!.meta.start.view).toBe(false);
    expect('hudTray' in core.state()!.view.base).toBe(false);
  }, RIDES_LOOP_MS);
});
