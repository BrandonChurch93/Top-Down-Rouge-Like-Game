// The push and the enemies' own share (the lead's ruling of Dec 2, 2026, 8:01 PM MT; BALANCE-build.md l.102
// to l.112): the frame asks enemies.pushShare(state, ctx, enemy, from) when the module has it, and its answer
// stands in place of the class share; without it the class share stands. The enemies of these tests are a
// double that answers with the plan's own shares of a named elite by pose (the data's views), so the push
// asked of a moving named elite is the wave's push times named_elite_push_share_moving.
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Ctx, Enemy, EnemiesModule, State, Vec } from '../../../src/sim/contract/index';
import { checkRows, rowSetting, run, still, testEnemies, weaponFixture } from './helper';

const ID = 'iron_bulwark';
const r = checkRows(ID)[0]!;
const radius = rowSetting('w_bulwark_radius_L', r);
const pushL = rowSetting('w_bulwark_push_L', r);
const moving = proseNumber('named_elite_push_share_moving');
const recovery = proseNumber('named_elite_push_share_named_recovery');
const planted = proseNumber('named_elite_push_share_planted');

type Asked = { x: number; y: number } | undefined;
const asked = (e: Enemy) => e.status['push'] as Asked;

/** The enemies of a test with the contract's pushShare: `share` answers for a body, and the asks are kept. */
function withShare(share: (e: Enemy) => number, asks: number[], places?: (Vec | undefined)[]): EnemiesModule {
  const double = {
    ...testEnemies([]),
    pushShare(_state: State, _ctx: Ctx, enemy: Enemy, from?: Vec): number {
      asks.push(enemy.id);
      places?.push(from && { x: from.x, y: from.y });
      return share(enemy);
    },
  };
  return double;
}

/** One wave of the Bulwark over a body `form` at half the wave's radius; the push asked of it. */
function waved(form: Enemy['form'], enemies?: EnemiesModule): { body: Enemy; push: Asked } {
  const fx = weaponFixture(ID, r.rank, r.form, enemies ? { modules: { enemies } } : {});
  const body = still(fx, radius / 2, 0, form);
  run(fx, fx.ctx.ticks(rowSetting('w_bulwark_pulse_s', r)));
  return { body, push: asked(body) };
}

describe('the push asks the enemies for a body\'s share when the module has the call', () => {
  it('the three shares of a named elite by pose are three different numbers of the plan, the moving one the least that pushes', () => {
    expect(moving).toBeGreaterThan(planted);
    expect(recovery).toBeGreaterThan(moving);
    expect(moving).not.toBe(settingNumber('elite_push_root_share'));
  });

  it('a moving named elite takes named_elite_push_share_moving of the wave\'s push, not the class share', () => {
    const asks: number[] = [];
    const { body, push } = waved('elite', withShare(() => moving, asks));
    expect(asks).toContain(body.id);
    expect(push!.x).toBeCloseTo(pushL * moving);
    expect(push!.y).toBeCloseTo(0);
  });

  it('the push\'s place goes with the ask (contract 2, EnemiesModule.pushShare\'s fourth argument): the wave\'s centre, the knight\'s place, and never the body\'s own', () => {
    const places: (Vec | undefined)[] = [];
    const fx = weaponFixture(ID, r.rank, r.form, { modules: { enemies: withShare(() => moving, [], places) } });
    const body = still(fx, radius / 2, 0, 'elite');
    const knight = { x: fx.state.rider.pos.x, y: fx.state.rider.pos.y };
    run(fx, fx.ctx.ticks(rowSetting('w_bulwark_pulse_s', r)));
    expect(places.length).toBeGreaterThan(0);
    for (const from of places) {
      expect(from).toEqual(knight);
      expect(from).not.toEqual({ x: body.pos.x, y: body.pos.y });
    }
  });

  it('a named elite in a named recovery takes named_elite_push_share_named_recovery', () => {
    const { push } = waved('elite', withShare(() => recovery, []));
    expect(push!.x).toBeCloseTo(pushL * recovery);
  });

  it('a planted tell or strike (the share of the plan for it) takes no push at all', () => {
    const { push } = waved('elite', withShare(() => planted, []));
    expect(planted).toBeLessThanOrEqual(0);
    expect(push).toBeUndefined();
  });

  it('the answer stands for an ordinary body too, and the push is never more than control_push_cap_L', () => {
    const { push } = waved('regular', withShare(() => moving, []));
    expect(push!.x).toBeCloseTo(Math.min(pushL * moving, settingNumber('control_push_cap_L')));
  });

  it('a giant and a boss are not asked: they take no push', () => {
    for (const form of ['giant', 'boss'] as const) {
      const asks: number[] = [];
      const { body, push } = waved(form, withShare(() => moving, asks));
      expect(asks).not.toContain(body.id);
      expect(push).toBeUndefined();
    }
  });

  it('without the call the class share stands: elite_push_root_share on an elite, the whole push on an ordinary body', () => {
    expect(waved('elite').push!.x).toBeCloseTo(pushL * settingNumber('elite_push_root_share'));
    expect(waved('regular').push!.x).toBeCloseTo(pushL);
  });
});
