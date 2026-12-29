import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { ANY, register, unregister } from '../../../src/world/index';
import { badgerBody, BADGER_PART } from '../../../src/world/bodies/big/badger';
import { bigPainter } from '../../../src/world/bodies/big/painter';
import { kegFacts } from '../../../src/world/effects/index';
import { kegPainter } from '../../../src/world/effects/kegs';
import { bossFixture, enter, rideTo, tickWithWall } from '../../sim/boss/helpers';
import { recorder } from './run';

it('launches the Keep keg from the throwing paw and bursts on the full ring', () => {
  const f = bossFixture({ rider: true, level: 'LA1.3' });
  const { state, ctx } = f;
  const body = enter(f, 2);
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const book = (name: string) => frames[name];
  const paint = bigPainter(badgerBody(), book);
  const lob = kegPainter('keg_lob', book, kegFacts);
  const blast = kegPainter('keg_blast', book, kegFacts);
  register('burst', 'keg_lob', ANY, lob);
  register('burst', 'keg_blast', ANY, blast);
  try {
    ctx.takeEvents();
    rideTo(f, { x: body.pos.x - 3, y: body.pos.y - 2 });
    f.modules.rider.steer(state, ctx, { type: 'steer', tick: state.clock.tick, x: 0, y: STEER_GRID });
    let first = -1;
    let launchX: number | undefined;
    for (let i = 0; i < ctx.ticks(6); i++) {
      tickWithWall(f);
      const now = state.clock.tick;
      scene.tick(state, ctx.takeEvents());
      const list = scene.list(state, 0);
      const h = state.hazards.find(h => h.card === 'Bo1' && (first < 0 || first === h.id));
      if (!h || h.shape.kind !== 'circle') continue;
      first = h.id;
      const ring = list.find(o => o.kind === 'hazard' && o.id === h.id)!;
      const rec = recorder();
      const keg = list.find(o => o.look === 'keg_lob' && !o.form && o.id === h.id);
      const burst = list.find(o => o.look === 'keg_blast');
      if (now === h.liveAt) {
        expect([h.phase, ring.t, keg]).toEqual(['live', 1, undefined]);
        expect([burst!.x, burst!.y, burst!.t]).toEqual([h.shape.x, h.shape.y, 0]);
        blast(burst!, { ...rec.sink, now });
        expect(rec.pictures.some(p => p.frame.startsWith('fx-keg/puff-'))).toBe(true);
        return;
      }
      expect(burst).toBeUndefined();
      expect(keg!.t).toBeCloseTo(ring.t);
      lob(keg!, { ...rec.sink, now });
      const picture = rec.pictures.find(p => p.frame === 'fx-keg/stand-1')!;
      if (now === h.tellAt) {
        paint(list.find(o => o.look === body.body)!, { ...rec.sink, now });
        const arm = rec.pictures.find(p => p.frame === BADGER_PART + '/lob-strike-1')!;
        // Undo the lean and mirroring to check the open paw on the 151 × 173 key.
        const dx = picture.x - arm.x, dy = picture.y - arm.y;
        const c = Math.cos(arm.rot), s = Math.sin(arm.rot);
        const px = (arm.ax! + (dx * c + dy * s) / arm.sx) * 151;
        const py = (arm.ay! + (dy * c - dx * s) / arm.sy) * 173;
        expect(Math.hypot(px - 132, py - 117)).toBeLessThan(10);
        launchX = picture.x;
      }
      expect(picture.x).toBeCloseTo(launchX! + (h.shape.x - launchX!) * ring.t);
    }
    throw new Error('The first throw did not land');
  } finally {
    unregister('burst', 'keg_lob', ANY);
    unregister('burst', 'keg_blast', ANY);
  }
});
