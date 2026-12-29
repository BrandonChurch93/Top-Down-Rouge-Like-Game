import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { RAY } from '../../../src/sim/enemies/shards';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { deadFusePainter } from '../../../src/world/effects/deadfuse';
import { deadFuseFacts } from '../../../src/world/effects/index';
import { drop, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';

it.each([false, true])('Shatter Wisp: reserve the hot core and shard fan for live release (interrupted: %s)', interrupted => {
  const packs: PackJson[] = ['common', 'la5'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')));
  packs.forEach(p => hold(p));
  register('burst', 'dead_fuse', ANY, deadFusePainter('dead_fuse', frameInfo, deadFuseFacts));
  try {
    const bed = makeBed(1, VIEW_OF_ONE, 'LA5.3');
    const { state, ctx } = bed, scene = new SceneModel();
    const wisp = bed.put(bodyId(ctx.data, 'LA5', 'Shatter Wisp'), 'regular',
      { x: state.rider.pos.x - 2, y: state.rider.pos.y });
    const step = (n = 1) => bed.step(n, () => scene.tick(state, bed.events.splice(0)));
    const paint = () => {
      const rows = scene.list(state, 0);
      const item = rows.find(q => interrupted ? q.look === 'dead_fuse' : q.kind === 'enemy' && q.id === wisp.id)!;
      const { sink, pictures } = recorder();
      lookFor(item.kind, item.look, item.form)!(item, { ...sink, now: state.clock.tick });
      return pictures;
    };
    for (let i = 0; i < 360 && !wisp.act; i++) step();
    const end = wisp.act!.until;
    const winding = () => {
      const row = scene.list(state, 0).find(q => q.kind === 'enemy' && q.id === wisp.id)!;
      const { sink } = recorder();
      const band: Parameters<NonNullable<PictureSink['part']>>[] = [];
      sink.part = (...args) => { if (args[0].endsWith('shatter_wisp_tell')) band.push(args); };
      lookFor(row.kind, row.look, row.form)!(row, { ...sink, now: state.clock.tick });
      return band;
    };
    const start = winding();
    expect(start.length).toBeGreaterThan(0);
    step(end - state.clock.tick - 1);
    // Nearly a full turn, not just the ordinary body lean.
    expect(Math.abs(winding()[0]![5] - start[0]![5])).toBeGreaterThan(5);
    if (interrupted) {
      ctx.modules.enemies.kill(state, ctx, wisp.id, null);
      scene.tick(state, ctx.takeEvents());
    } else step();
    const impact = paint();
    expect(impact.some(p => p.frame.endsWith('shatter_wisp_strike'))).toBe(!interrupted);
    expect(impact.find(p => p.frame === 'fx-steel/spark-1')?.add).toBe(!interrupted);
    step(2);
    expect(state.hazards.filter(h => h.own['hand'] === RAY && h.phase === 'tell')).toHaveLength(interrupted ? 0 : 3);
    expect(paint().some(p => p.frame === 'body-ice/chunk')).toBe(true);
  } finally {
    unregister('burst', 'dead_fuse', ANY);
    packs.forEach(p => drop(p));
  }
});
