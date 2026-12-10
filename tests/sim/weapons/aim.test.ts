// S3 of work/PHASE-1-MAP.md, 3.8: the aim ties, "the nearer foe first, then the older" (GAME-PLAN-systems.md
// l.99). The shared order of the frame, which every aimed weapon reads.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { viewOf } from '../../../src/sim/contract/index';
import { aimable, byNearThenOld, nearest, nearestFirst } from '../../../src/sim/weapons/frame';
import { BED_VIEW, checkRows, closerViews, rowSetting, run, still, weaponFixture } from './helper';

describe('the aim ties', () => {
  // A length of the data, so that none is typed.
  const reach = settingNumber('aim_view_margin_L');

  it('the nearer foe comes first, whatever its age', () => {
    const fx = weaponFixture('greatsword', 1);
    const far = still(fx, reach, 0);
    fx.state.clock.tick += 1;
    const near = still(fx, reach / 2, 0);
    expect(nearestFirst(fx.state.enemies, fx.state.rider.pos, reach).map((e) => e.id)).toEqual([near.id, far.id]);
    expect(nearest(fx.state.enemies, fx.state.rider.pos, reach)!.id).toBe(near.id);
  });

  it('of two foes as near, the older comes first, whatever its place in the list', () => {
    const fx = weaponFixture('greatsword', 1);
    const older = still(fx, reach, 0);
    fx.state.clock.tick += 1;
    const younger = still(fx, -reach, 0);
    expect(older.spawnTick).toBeLessThan(younger.spawnTick);
    fx.state.enemies.reverse();
    expect(nearestFirst(fx.state.enemies, fx.state.rider.pos, reach).map((e) => e.id)).toEqual([older.id, younger.id]);
    expect([younger, older].sort(byNearThenOld(fx.state.rider.pos))[0]!.id).toBe(older.id);
  });

  it('of two foes as near and as old, the lower id comes first', () => {
    const fx = weaponFixture('greatsword', 1);
    const a = still(fx, 0, reach);
    const b = still(fx, 0, -reach);
    expect([b, a].sort(byNearThenOld(fx.state.rider.pos)).map((e) => e.id)).toEqual([a.id, b.id]);
  });

  it('a foe out of reach, gone or not targetable is not aimed at', () => {
    const fx = weaponFixture('greatsword', 1);
    const out = still(fx, reach + reach, 0);
    const gone = still(fx, reach / 2, 0);
    gone.gone = true;
    expect(nearest(fx.state.enemies.filter((e) => !e.gone && e.targetable), fx.state.rider.pos, reach)).toBeUndefined();
    expect(out.gone).toBe(false);
  });
});

// The lead's rule of Dec 5, 2026, 7:55 PM MT, (ii): "where a rule itself reads the view ... add ONE test of that
// rule at the closer view". The rule: a weapon aims only at a body on the rectangle SHOWN plus aim_view_margin_L
// (frame.ts, aimable; BALANCE-weapons.md l.62 to l.72). On a ride that starts at a closer view the rectangle
// is smaller, so fewer bodies are aimed at. Every view is a row of field_zoom_start_choices, read from the data.
describe('the aim reads the rectangle shown: a ride that starts at a closer view aims at fewer bodies', () => {
  const margin = settingNumber('aim_view_margin_L');
  const reach = settingNumber('aim_reach_nearest_L');

  it('the data holds a view closer than the window (the rows the tests below stand on)', () => {
    expect(closerViews().length).toBeGreaterThan(0);
  });

  for (const z of closerViews()) {
    it(`at the view ${z}: a body in the margin round the rectangle shown is aimed at; a body past it, inside the window's own margin, is not; on the window both are`, () => {
      const field = (view: number) => {
        const fx = weaponFixture('greatsword', 1, 'base', { start: { fieldZoomStart: view } });
        const v = fx.state.view;
        expect(v.zoom).toBe(view);
        expect(v.w).toBe(v.base.w * view);
        expect(v.h).toBe(v.base.h * view);
        return fx;
      };
      const fx = field(z);
      const base = fx.state.view.base;
      // Along each side: the edge of the rectangle shown, of the window, and each with the margin.
      for (const [shown, window, dx, dy] of [[fx.state.view.w / 2, base.w / 2, 1, 0], [fx.state.view.h / 2, base.h / 2, 0, 1]] as const) {
        expect(shown + margin).toBeLessThan(window + margin);
        const inMargin = shown + margin / 2;
        const past = (shown + margin + Math.min(window + margin, shown + margin + margin)) / 2;
        expect(past).toBeGreaterThan(shown + margin);
        expect(past).toBeLessThan(window + margin);
        const near = field(z);
        const a = still(near, dx * inMargin, dy * inMargin);
        still(near, dx * past, dy * past);
        still(near, -dx * past, -dy * past);
        expect(aimable(near.state).map((e) => e.id)).toEqual([a.id]);
        const whole = field(BED_VIEW);
        const all = [still(whole, dx * inMargin, dy * inMargin), still(whole, dx * past, dy * past), still(whole, -dx * past, -dy * past)];
        expect(aimable(whole.state).map((e) => e.id)).toEqual(all.map((e) => e.id));
      }
    });

    // The rule in a weapon's hand, on the widest window the game takes (view_max_aspect): its short side is
    // the one a closer view brings inside the reach of the nearest (aim_reach_nearest_L).
    it(`at the view ${z}, on the widest window: the Longbow looses no arrow at a lone body inside its reach and past the rectangle shown; on the window it does`, () => {
      const r = checkRows('longbow')[0]!;
      const wide = viewOf(settingNumber('view_max_aspect'));
      const loosed = (view: number, off: number): number => {
        const fx = weaponFixture('longbow', r.rank, r.form, { start: { view: wide, fieldZoomStart: view } });
        still(fx, 0, off);
        run(fx, fx.ctx.ticks(rowSetting('w_longbow_cooldown_s', r)) * (1 + 1));
        return fx.hits.length;
      };
      const shown = (wide.h * z) / 2 + margin;
      const window = wide.h / 2 + margin;
      const most = Math.min(reach, window);
      // The case stands only where the closer view brings the screen's edge inside the reach.
      expect(shown).toBeLessThan(most);
      const off = (shown + most) / 2;
      expect(loosed(z, off)).toBe(0);
      expect(loosed(BED_VIEW, off)).toBeGreaterThan(0);
      // And a body on the rectangle shown is shot at the closer view too.
      expect(loosed(z, shown - margin)).toBeGreaterThan(0);
    });
  }
});
