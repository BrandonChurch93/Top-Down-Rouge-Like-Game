import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { lords } from '../../../src/sim/boss/lords/index';
import { director } from '../../../src/sim/director/index';
import { eliteSlots } from '../../../src/sim/director/plan-of-level';
import { enemies } from '../../../src/sim/enemies/index';
import { rider } from '../../../src/sim/rider/index';
import { eliteRim, HIT_LOOK, reducedHitTint } from '../../../src/world/bodies/plan';
import { drop, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';
import type { WorldSink } from '../../../src/contracts/world';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('outlines the planted Highdawn staff, shows its hit and clears it before the pending chime', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const key = 'field-la8/chime_staff';
  const look = 'enemy_la8_chime_caller';
  hold(pack);
  try {
    for (const end of ['break', 'death', 'warning']) {
      const bed = makeBed(undefined, VIEW_OF_ONE, 'LA8.10');
      const { state, ctx } = bed;
      rider.init(state, ctx);
      const level = ctx.data.level(state.meta.start.level);
      ctx.modules.director = director;
      director.init(state, ctx);
      const slot = eliteSlots(ctx.data, level).findIndex(s => s.body === look);
      expect(slot).toBeGreaterThanOrEqual(0);
      state.due.elites = [slot];
      director.spawn(state, ctx);
      const caller = state.enemies.find(e => e.body === look)!;
      caller.prev = caller.pos = { x: 4, y: 0 };
      for (let i = 0; i < 300 && !caller.act; i++) bed.step();
      const staff = state.enemies.find(e => e.parent === caller.id)!;
      const arc = state.hazards.find(h => h.ownerId === caller.id)!;
      expect(arc.shape).toMatchObject({ kind: 'sector', ...staff.pos });
      expect(staff.contact).toBe(false);
      const model = new SceneModel();
      function draw(flashing = 'on') {
        const { sink: base, parts } = recorder(.01, state.clock.tick);
        const sink: WorldSink = { ...base, pixelL: .01, flashing };
        const masks: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
        const art: Parameters<WorldSink['picture']>[] = [];
        sink.picture = (...args) => { if (args[0] === key) art.push(args); };
        sink.shapeOf = (...args) => { if (args[0] === key) masks.push(args); };
        for (const row of model.list(state, 1)) if (row.kind === 'enemy') layItem(row, sink);
        return { masks, art, bar: parts.find(p => p.shape === 'box' && p.colour === 0xffcd69)?.sx };
      }
      const hit = (amount: number) => enemies.damage(state, ctx, { enemyId: staff.id, amount,
        weapon: state.meta.start.loadout.starter, crit: false });
      const full = draw().bar!;
      hit(staff.maxHp / 2);
      model.tick(state, ctx.takeEvents());
      const { masks, art, bar } = draw();
      expect(bar).toBeCloseTo(full * staff.hp / staff.maxHp);
      const cut = frameInfo(key)!;
      expect(art).toEqual([[key, staff.pos.x, staff.pos.y, cut.wL, cut.hL, 0, 0xffffff, 1, cut.ax, cut.ay]]);
      const rim = eliteRim();
      const edge = masks.filter(m => m[6] === rim.darkRgb);
      expect(edge).toHaveLength(8);
      expect(draw('off').masks).toEqual(edge);
      for (const m of edge) expect(Math.hypot(m[1] - staff.pos.x, m[2] - staff.pos.y)).toBeCloseTo(.01 * rim.darkPx, 6);
      expect(masks.at(-1)!.slice(1, 8)).toEqual([staff.pos.x, staff.pos.y, cut.wL, cut.hL, 0, reducedHitTint().rgb, HIT_LOOK.onAlpha]);
      if (end === 'break') hit(staff.hp);
      if (end === 'death') enemies.kill(state, ctx, caller.id, null);
      if (end === 'warning') {
        state.due.bossWarning = level.fights.findIndex(f => f.row.lord === true);
        lords.warning(state, ctx);
        expect(state.director.heldElites.some(e => e.body === look)).toBe(true);
      }
      expect(staff.targetable).toBe(false);
      expect(arc.phase).toBe('spent');
      expect(draw()).toEqual({ masks: [], art: [], bar: undefined });
    }
  } finally {
    drop(pack);
  }
});
