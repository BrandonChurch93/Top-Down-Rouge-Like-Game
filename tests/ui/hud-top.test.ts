// The top HUD strip of a ring fight (work/CAMERA.md, G): a pure function of src/ui/, callable under Node; what
// the app sends at the start and in every input view; and the four heights beside the plan's shares
// (game-plan/BALANCE-feel.md l.55 to l.60, read from the plan's table of the data, no cell typed here).
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { planTable } from '../../src/data/index';
import { viewOf, VIEW_UNITS_PER_L } from '../../src/sim/contract/index';
import { bossBarFile, hudRowShare, hudTopShare, hudTopShareOf, stripBottomPx } from '../../src/ui/hud-top';
import { layoutWindow, textScales } from '../../src/ui/window-rule';
import { makeCore, WINDOW_NAMES, windowOf } from '../app/helpers';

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
