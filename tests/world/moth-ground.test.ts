import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { skylordOwn } from '../../src/sim/boss/skylord';
import { dustKept } from '../../src/sim/boss/skylord-la7';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import pack from '../../public/assets/la7/pack.json';
import { recorder } from '../scenes/level/run';
import { made, step } from '../sim/weapons/made_loop';
import { fightOf } from '../sim/boss/role-helpers';

it('grounds the dust search, then carries the attacking Moth down its lane onto the open perch', () => {
  const where = fightOf('Skylord', false, 7);
  const run = made(where.level, null);
  const { state, ctx } = run.sim;
  state.due.bossWarning = where.fight;
  run.modules.boss.warning(state, ctx);
  const scene = new SceneModel(), land = pack as unknown as PackJson;
  hold(land);
  try {
    let searched = false, struck = false;
    for (let i = 0; i < ctx.ticks(35); i++) {
      scene.tick(state, step(run));
      const fight = state.boss;
      if (fight?.stage !== 'fight') continue;
      const role = skylordOwn(fight);
      const search = role.phase === 'beat' && fight.open && !!dustKept(fight)?.lost;
      const dive = role.phase === 'strike' && role.attack === 'swoop' && state.clock.tick === role.until - 1;
      if (!(search && !searched) && !dive && role.phase !== 'perch') continue;
      const body = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === fight.enemyId)!;
      const rec = recorder();
      layItem(body, { ...rec.sink, now: state.clock.tick }, undefined, false, state);
      const cut = rec.pictures.find(p => p.frame.includes('deaths_head_moth'))!;
      const { x0, x1 } = role.lane;
      expect(cut.frame).toMatch(dive ? /_strike$/ : /_open$/);
      expect(fight.open).toBe(!dive);
      expect(cut.y).toBeCloseTo(body.y);
      if (search) {
        const dust = dustKept(fight)!;
        const cloud = dust.clouds.find(c => c.id === dust.lost!.cloud)!;
        expect(Math.sign(cut.sx)).toBe(Math.sign(cloud.x - body.x));
        searched = true;
        continue;
      }
      expect(Math.sign(cut.sx)).toBe(Math.sign(x1-x0));
      if (dive) { struck = true; continue; }
      expect(searched && struck).toBe(true);
      return;
    }
    expect.fail('No perch after search');
  } finally { drop(land); }
});
