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
import { chimeShatter } from '../../../src/world/bodies/elite-la8';
import { register, unregister } from '../../../src/world/index';
import { drop, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';
import type { WorldSink } from '../../../src/contracts/world';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('breaks the lifted bells above the rider on the last warning tick beside the terrace wall', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const bed = makeBed(undefined, VIEW_OF_ONE, 'LA8.10');
  const { state, ctx } = bed;
  rider.init(state, ctx);
  state.field.bounds = { x0: null, y0: -2.3, x1: null, y1: null };
  const caller = bed.put('enemy_la8_chime_caller', 'namedElite', { x: 4, y: 0 });
  for (let i = 0; i < 300 && !caller.act; i++) bed.step();
  const staff = state.enemies.find(e => e.parent === caller.id)!;
  const arc = state.hazards.find(h => h.ownerId === caller.id)!;
  if (arc.shape.kind !== 'sector') throw Error('Expected Bell-Arc');
  expect(arc.shape.y - arc.shape.rOuter).toBeLessThan(-2.3);
  bed.step(arc.liveAt - state.clock.tick - 1);
  state.rider.prev = state.rider.pos = { ...staff.pos };
  const model = new SceneModel();
  hold(pack);
  register('burst', 'chime.shatter', '', chimeShatter);
  try {
    const tell = recorder(.01, state.clock.tick);
    const prop = model.list(state, 1).find(i => i.kind === 'enemy' && i.id === staff.id)!;
    const anchors: number[][] = [];
    layItem(prop, { ...tell.sink, picture(key, x, y) {
      if (key === 'field-la8/chime_staff') anchors.push([x, y]);
    } });
    expect(anchors).toEqual([[arc.shape.x, arc.shape.y]]);
    const bells = tell.parts.filter(p => p.shape === 'annulus' && p.colour === 0xffdf90);
    expect(bells).toHaveLength(2);
    enemies.damage(state, ctx, { enemyId: staff.id, amount: staff.hp, weapon: state.meta.start.loadout.starter, crit: false });
    model.tick(state, ctx.takeEvents());
    const rows = model.list(state, 0);
    expect(arc.phase).toBe('spent');
    expect(rows.some(i => i.kind === 'hazard' && i.id === arc.id)).toBe(false);
    const burst = recorder();
    layItem(rows.find(i => i.look === 'chime.shatter')!, burst.sink);
    for (const bell of bells) {
      expect(burst.parts.some(p => p.colour === 0xffdf90 && Math.hypot(p.x-bell.x, p.y-bell.y) < bell.sx)).toBe(true);
    }
  } finally {
    unregister('burst', 'chime.shatter', '');
    drop(pack);
  }
});

it('keeps the planted staff above the crowd through the toll and a last-tick echo interrupt', () => {
  const bed = makeBed(undefined, VIEW_OF_ONE, 'LA8.10');
  const { state, ctx } = bed;
  rider.init(state, ctx);
  const caller = bed.put('enemy_la8_chime_caller', 'namedElite', { x: 4, y: 0 });
  for (let i = 0; i < 300 && !caller.act; i++) bed.step();
  const staff = state.enemies.find(e => e.parent === caller.id)!;
  const arc = state.hazards.find(h => h.ownerId === caller.id)!;
  const front = bed.put('enemy_la8_marble_acolyte', 'regular', { x: staff.pos.x, y: staff.pos.y + .1 });
  const scene = new SceneModel();
  function check(phase: string) {
    const rows = scene.list(state, 1).filter(o => o.kind === 'enemy');
    const prop = rows.find(o => o.id === staff.id)!;
    expect(prop.state).toBe(phase);
    expect(staff.targetable).toBe(phase === 'tell');
    for (const e of [caller, front]) {
      const index = rows.findIndex(o => o.id === e.id);
      expect(index).toBeGreaterThanOrEqual(0);
      expect(rows.indexOf(prop)).toBeGreaterThan(index);
    }
  }
  check('tell');
  bed.step(arc.liveAt - state.clock.tick);
  check('strike');
  bed.step(arc.endAt - state.clock.tick);
  const echo = state.hazards.find(h => h.ownerId === caller.id && h.phase === 'tell')!;
  bed.step(echo.liveAt - state.clock.tick - 1);
  check('tell');
  enemies.damage(state, ctx, { enemyId: staff.id, amount: staff.hp, weapon: state.meta.start.loadout.starter, crit: false });
  expect(echo.phase).toBe('spent');
  expect(scene.list(state, 1).some(o => o.kind === 'enemy' && o.id === staff.id)).toBe(false);
});

it('outlines the planted Highdawn staff, shows its hit and clears it before the pending chime', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const key = 'field-la8/chime_staff';
  const look = 'enemy_la8_chime_caller';
  hold(pack);
  register('burst', 'chime.shatter', '', chimeShatter);
  try {
    for (const end of ['break', 'death', 'warning', 'echoBreak', 'echoHit']) {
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
      if (end === 'echoBreak' || end === 'echoHit') {
        bed.step(arc.liveAt - state.clock.tick);
        expect(staff.targetable).toBe(false);
        expect(draw().bar).toBeUndefined();
        bed.step(arc.endAt - state.clock.tick);
        const echo = state.hazards.find(h => h.ownerId === caller.id && h.phase === 'tell')!;
        expect(echo.shape).toMatchObject({ kind: 'sector', ...staff.pos });
        expect(staff.targetable).toBe(true);
        expect(draw().bar).toBeCloseTo(bar!);
        bed.step(echo.liveAt - state.clock.tick - 1);
        const hp = state.rider.hp;
        if (end === 'echoBreak') hit(staff.hp);
        model.tick(state, ctx.takeEvents());
        const dust = model.list(state, 0).find(r => r.look === 'chime.shatter');
        if (end === 'echoBreak') {
          expect(echo.phase).toBe('spent');
          expect(dust).toMatchObject({ kind: 'burst', ...staff.pos });
          const { sink, parts } = recorder();
          expect(layItem(dust!, sink)).toBe(true);
          expect(parts.some(p => p.colour === 0xffdf90)).toBe(true);
          expect(parts.every(p => p.shape === 'diamond' && p.y < staff.pos.y && p.y >= staff.pos.y - cut.hL)).toBe(true);
          expect(draw().bar).toBeUndefined();
        } else expect(dust).toBeUndefined();
        bed.step();
        rider.takeHits(state, ctx);
        if (end === 'echoBreak') expect(state.rider.hp).toBe(hp);
        else expect(state.rider.hp).toBeLessThan(hp);
        continue;
      }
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
    unregister('burst', 'chime.shatter', '');
    drop(pack);
  }
});
