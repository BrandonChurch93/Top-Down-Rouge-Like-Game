import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim/contract';
import { ANY, register, unregister } from '../../../src/world/index';
import { kegFacts } from '../../../src/world/effects';
import { KEGS, kegPainter } from '../../../src/world/effects/kegs';
import type { PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, rideTo, tickWithWall } from '../../sim/boss/helpers';
import { recorder } from './run';

it('keeps the Badger’s lit barrel tumbling through loss and return of the Keep keg sheet', () => {
  const f = bossFixture({ rider: true, level: 'LA1.3' });
  const body = enter(f, 2);
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const key = 'fx-keg/stand-1';
  let missing = false;
  const paint = kegPainter('keg_lob', name =>
    missing && frames[name]?.sheet === frames[key]!.sheet ? null : frames[name] ?? null, kegFacts);
  register('burst', 'keg_lob', ANY, paint);
  try {
    f.ctx.takeEvents();
    rideTo(f, { x: body.pos.x - 3, y: body.pos.y - 2 });
    f.modules.rider.steer(f.state, f.ctx, { type: 'steer', tick: f.state.clock.tick, x: 0, y: STEER_GRID });
    for (let i = 0; i < f.ctx.ticks(6); i++) {
      tickWithWall(f);
      scene.tick(f.state, f.ctx.takeEvents());
      const lob = scene.list(f.state, 0).find(o => o.look === 'keg_lob' && !o.form && o.t > .3);
      if (!lob) continue;
      const draw = () => {
        const rec = recorder();
        paint(lob, { ...rec.sink, flashing: 'off' });
        return rec;
      };
      const normal = draw(), keg = normal.pictures.find(p => p.frame === key)!;
      missing = true;
      const lost = draw();
      expect(lost.parts).toContainEqual(expect.objectContaining({
        shape: 'box', x: keg.x, y: keg.y, rot: keg.rot, sx: keg.sx, sy: keg.sy, alpha: 1,
      }));
      const flame = normal.parts.find(p => p.colour === KEGS.flamePale)!;
      expect(lost.parts).toContainEqual(flame);
      missing = false;
      expect(draw().pictures).toEqual(normal.pictures);
      return;
    }
    throw Error('No airborne keg');
  } finally {
    unregister('burst', 'keg_lob', ANY);
  }
});
