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
    }
    // The rule is not empty, and not said everywhere: a window whose slots lie inside its strip says none.
    expect(said).toBeGreaterThan(0);
    expect(said).toBeLessThan(WINDOWS.length * SCALES.length * KINDS.length);
  }, READS_FILES_MS);

  it('the input `view` carries it in whole thousandths of L, every time; a view with none carries no such key, and one at or above the strip\'s foot none either', () => {
    const data = makeCore().data;
    let carried = 0;
    for (const name of WINDOWS) {
      const win = windowOf(name);
      const lay = layoutWindow(win);
      for (const kind of KINDS) {
        const whole = windowView(win, lay, data, BASE, kind);
        const sent = viewInputOf(whole);
        const units = whole.hudTray === undefined ? undefined : Math.round(whole.hudTray * VIEW_UNITS_PER_L);
        if (units !== undefined && units > sent.hudTop!) {
          expect(sent.hudTray, `${name} ${kind}`).toBe(units);
          expect(Number.isInteger(sent.hudTray)).toBe(true);
          carried += 1;
        } else expect('hudTray' in sent, `${name} ${kind}`).toBe(false);
      }
      const bare = viewOf(win.width / win.height, data, hudTopShare(lay, BASE));
      expect('hudTray' in viewInputOf(bare)).toBe(false);
      // A tray that the rounding lays at the strip's own foot is no tray: the input never says one the rules would drop.
      expect('hudTray' in viewInputOf({ ...bare, hudTray: bare.hudTop ?? 0 })).toBe(false);
    }
    expect(carried).toBeGreaterThan(0);
  }, READS_FILES_MS);

  for (const name of WINDOWS) {
    it(`${name}: the app hands the tray's foot at the start of a ride and with every view it sends; the rules hold it, and their reader of the foot answers with it`, () => {
      const core = makeCore(name, SEED, quietField);
      const win = windowOf(name);
      const whole = windowView(win, layoutWindow(win), core.data, BASE);
      core.act('menu.title.ride');
      expect(core.state()!.meta.start.view).toEqual(whole);
      expect(core.state()!.view.base.hudTray).toBe(whole.hudTray);
      // The rules' reader of the foot: the tray's where the window says one, else the strip's.
      const foot = whole.hudTray ?? whole.hudTop;
      expect(hudFoot(core.state()!)).toBe(foot);
      core.step();
      expect(hudFoot(core.state()!)).toBe(foot);
      // A change of the window: the view sent holds the new window's tray.
      const views = () => core.replay()!.inputs.flatMap((e) => (e.type === 'view' ? [e] : []));
      const other = windowOf(WINDOWS.find((n) => n !== name)!);
      const before = views().length;
      core.setWindow(other);
      for (let i = 0; i < core.data.stepHz && views().length === before; i++) core.step();
      expect(views().length).toBe(before + 1);
      const { tick: _tick, ...body } = views().at(-1)!;
      const now = windowView(other, layoutWindow(other), core.data, BASE);
      expect(body).toEqual(viewInputOf(now));
      expect('hudTray' in body).toBe(now.hudTray !== undefined);
      core.step();
      expect(core.state()!.view.base.hudTray).toBe(body.hudTray === undefined ? undefined : body.hudTray / VIEW_UNITS_PER_L);
      expect(hudFoot(core.state()!)).toBe((body.hudTray ?? body.hudTop!) / VIEW_UNITS_PER_L);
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
