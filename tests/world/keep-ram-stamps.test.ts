import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { STEER_GRID } from '../../src/sim/contract';
import { chargerGiantBody } from '../../src/world/bodies/big/charger';
import { bigPainter } from '../../src/world/bodies/big/painter';
import { FLAG } from '../../src/world/sheets/words';
import { recorder } from '../scenes/level/run';
import { made, step } from '../sim/weapons/made_loop';

it('stamps three times in the Keep ring, plants the log on impact and opens without another stamp', () => {
  const run = made('LA1.4', null), { state, ctx } = run.sim;
  const { frames } = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const body = chargerGiantBody(), paint = bigPainter(body, key => frames[key]);
  const scene = new SceneModel(), keys: string[] = [];
  state.due.bossWarning = 1;
  run.modules.boss.warning(state, ctx);
  for (let i = 0; i < ctx.ticks(40); i++) {
    const events = step(run, i % 10 ? [] : [{ type: 'steer',
      x: Math.round(STEER_GRID * Math.cos(i / 65)), y: Math.round(STEER_GRID * Math.sin(i / 65)) }]);
    scene.tick(state, events);
    const fight = state.boss;
    if (!fight || fight.own.attack !== 'wallbreaker') continue;
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === fight.enemyId)!;
    const { sink, pictures } = recorder();
    paint(row, { ...sink, now: state.clock.tick });
    const pic = pictures.find(p => p.frame.startsWith(body.part + '/breaker-'))!;
    const key = pic.frame.split('/breaker-')[1]!;
    if (key !== keys.at(-1)) keys.push(key);
    if (key === 'strike-2') {
      const end = state.hazards.find(h => h.ownerId === row.id && h.card === 'G3' && h.shape.kind === 'circle');
      if (end?.shape.kind !== 'circle') throw Error('Missing Wall Breaker impact ring');
      expect(end.phase).toBe('live');
      const foot = (140 / 173 - pic.ax!) * pic.sx;
      expect(pic.x + foot * Math.cos(pic.rot)).toBeCloseTo(end.shape.x, 1);
      expect(pic.y + foot * Math.sin(pic.rot)).toBeCloseTo(end.shape.y, 1);
    }
    if (key === 'recovery-2') {
      expect(row.flags & FLAG.open).toBeTruthy();
      expect(keys).toEqual(['tell-1', 'tell-2', 'tell-3', 'tell-4', 'tell-3', 'tell-4', 'tell-3', 'tell-4',
        'strike-1', 'strike-2', 'recovery-1', 'recovery-2']);
      return;
    }
  }
  expect.fail('No completed Wall Breaker: ' + keys.join(','));
});
