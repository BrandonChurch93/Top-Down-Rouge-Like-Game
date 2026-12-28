import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim } from '../../../src/sim/index';
import { ticksOf, type Enemy } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { weaponLines } from '../../../src/world/effects/index';
import { COMET_BALL } from '../../../src/world/effects/comet';
import { FLAIL_PART } from '../../../src/world/effects/starters';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';

it('keeps the equipped head turning through Comet fusion without hitting twice on the same pass', () => {
  const flail = 'spiked_flail', comet = 'comet_flail';
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const lines = weaponLines(name => frames[name]);
  const model = new SceneModel();
  const base = buildModules();
  const reach = settingNumber('f_comet_chain_L');
  const turn = 2 * Math.PI / ticksOf(settingNumber('f_comet_period_s'));
  const targets: Enemy[] = [];
  let place = false, fuse = false;
  const sim = createSim({ ...start, loadout: { ...start.loadout, starter: flail } }, BED_SEEDS[0], 'computer', {
    ...base,
    weapons: { ...base.weapons, init(s, c) {
      base.weapons.init(s, c);
      s.build.weapons[0]!.rank = settingNumber('rank_cap');
      s.build.weapons.push({ item: 'fireball', rank: settingNumber('rank_cap'), own: {}, since: 0, form: 'base' });
      base.weapons.rebuild(s, c);
    }, fire(s, c) {
      if (fuse) {
        base.weapons.applyRecipe(s, c, base.weapons.readyRecipes(s, c).find(r => r.into === comet)!);
        fuse = false;
      }
      if (place) {
        const head = s.shapes!.find(sh => sh.weapon === s.build.weapons[0]!.item)!.shape;
        if (head.kind !== 'circle') throw Error('expected an orbiting head');
        targets.push(base.enemies.spawn(s, c, {
          body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x: head.x, y: head.y },
          hpMult: 1, hp: 500, slot: -1,
        }));
        place = false;
      }
      base.weapons.fire(s, c);
    } },
  });
  const state = sim.state;
  const step = () => {
    const { events } = sim.step([]);
    model.tick(state, events);
    return events.flatMap(e => e.type === 'enemyHit' && (e.weapon === comet || e.weapon === flail) ? [e.id] : []);
  };
  const orbit = (weapon: string) => {
    const heads: { name: string; x: number; y: number }[] = [];
    const links: { x: number; y: number; w: number; angle: number }[] = [];
    for (const item of model.list(state, 1)) {
      if (item.kind !== 'shape' || (item.look !== flail && item.look !== comet)) continue;
      if (item.endAt === undefined) expect(item.flailRider?.starterId).toBe(flail);
      lines.find(l => l.look === item.look)!.painter(item, {
        now: state.clock.tick, add() {},
        picture(name, x, y, w, _h, angle, _t, alpha) {
          if (alpha === 1 && (name === COMET_BALL || name === FLAIL_PART + '/ball')) heads.push({ name, x, y });
          if (name === FLAIL_PART + '/chain') links.push({ x, y, w, angle });
        },
      });
    }
    const ball = state.shapes!.find(sh => sh.weapon === weapon)!.shape;
    if (ball.kind !== 'circle') throw Error('expected a live flail');
    expect(heads).toEqual([{ name: weapon === comet ? COMET_BALL : FLAIL_PART + '/ball', x: ball.x, y: ball.y }]);
    const last = links.at(-1)!;
    expect(Math.hypot(last.x + last.w / 2 * Math.cos(last.angle) - ball.x,
      last.y + last.w / 2 * Math.sin(last.angle) - ball.y)).toBeLessThanOrEqual(ball.r + 1e-8);
    const dx = ball.x - state.rider.pos.x, dy = ball.y - state.rider.pos.y;
    if (weapon === comet) expect(Math.hypot(dx, dy)).toBeCloseTo(reach);
    return Math.atan2(dy, dx);
  };
  // Make contact off the facing, but close enough that restarting at the facing can strike twice.
  step(); step(); step();
  place = true;
  const hits = step();
  expect(hits).toEqual([targets[0]!.id]);
  const before = orbit(flail);
  fuse = true;
  const after = step();
  expect(after).toEqual([]);
  expect(state.build.weapons[0]!.own['turned']).toBeCloseTo(turn);
  expect(orbit(comet)).toBeCloseTo(before + turn);
  for (let n = 0; n < 5; n++) expect(step()).toEqual([]);
  place = true;
  expect(step()).toEqual([targets[1]!.id]);
  expect(orbit(comet)).toBeCloseTo(before + 7 * turn);
});
