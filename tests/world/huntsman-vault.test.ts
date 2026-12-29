import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { copyOf } from '../../src/sim/enemies/glamour';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { hold } from '../../src/world/sheets/pack';
import { carry, made, step } from '../sim/weapons/made_loop';
import { recorder } from './marks/raster';

it('shows the flank step, then drops the spear pose as a sidestepping rider can punish the skid', () => {
  for (const pack of ['common', 'la7']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const run = made('LA7.4', null);
  const { state, ctx } = run.sim;
  const e = run.modules.enemies.spawn(state, ctx, {
    body: 'enemy_la7_huntsman_of_the_glade', form: 'namedElite', pos: { x: -7, y: 1.5 },
    hpMult: 1, hp: null, slot: -1,
  });
  const scene = new SceneModel();
  let flank, dodgeUntil = 0, streamed = false;
  for (let i = 0; i < ctx.ticks(5); i++) {
    const events = step(run, [{ type: 'steer', x: 0, y: i < dodgeUntil ? 1000 : 0 }]);
    expect(events.some(ev => ev.type === 'riderHit')).toBe(false);
    scene.tick(state, events);
    const row = scene.list(state, 1).find(it => it.kind === 'enemy' && it.id === e.id)!;
    const { sink, parts } = recorder(.01, state.clock.tick);
    const pictures: string[] = [];
    sink.picture = key => pictures.push(key);
    fieldPainter(row.look)!(row, sink);
    if (row.glamour?.step) {
      const target = copyOf(state, e)!.shape;
      if (target.kind !== 'circle') throw Error('expected a pop circle');
      flank = { x: target.x, y: target.y };
      expect(parts.filter(p => p.colour === 0x7be3da)).toHaveLength(2);
      expect(parts.some(p => p.colour === 0x86eee3)).toBe(true);
    }
    if (row.state === 'tell' && !dodgeUntil) {
      expect(e.pos).toEqual(flank);
      expect(row.glamour).toBeUndefined();
      dodgeUntil = i + ctx.ticks(.42);
    }
    if (row.state === 'strike') {
      streamed ||= parts.some(p => p.colour === 0x665a77 && p.x < row.x);
    }
    if (row.state === 'recover' && !run.slot) {
      expect(streamed).toBe(true);
      expect(pictures).toContain('field-la7/' + e.body);
      carry(run, { id: 'longbow', rank: 1, form: 'base' });
    }
    if (e.hp < e.maxHp) {
      expect(row.state).toBe('recover');
      return;
    }
  }
  throw Error('missed the recovery shot');
});
