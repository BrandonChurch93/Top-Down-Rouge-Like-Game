import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { enemies } from '../../../src/sim/enemies/index';
import { rider } from '../../../src/sim/rider/index';
import { bodyLines } from '../../../src/world/bodies/index';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { register, unregister } from '../../../src/world/index';
import { drop, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';
import type { WorldSink } from '../../../src/contracts/world';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('draws the broken Caller clutching its chest, dimming its tilted halo, then knitting the staff', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    const bed = makeBed(undefined, VIEW_OF_ONE, 'LA8.10');
    const { state, ctx } = bed;
    rider.init(state, ctx);
    const look = 'enemy_la8_chime_caller';
    const caller = bed.put(look, 'namedElite', { x: 4, y: 0 });
    for (let i = 0; i < 300 && !caller.act; i++) bed.step();
    const staff = state.enemies.find(e => e.parent === caller.id)!;
    const arc = state.hazards.find(h => h.ownerId === caller.id)!;
    bed.step(arc.liveAt - state.clock.tick - 1);
    enemies.damage(state, ctx, { enemyId: staff.id, amount: staff.hp,
      weapon: state.meta.start.loadout.starter, crit: false });
    const model = new SceneModel(), paint = fieldPainter(look)!;
    const span = caller.act!.until - state.clock.tick;
    function draw() {
      model.tick(state, ctx.takeEvents());
      const items = model.list(state, 1);
      expect(items.some(o => o.kind === 'hazard' && o.id === arc.id)).toBe(false);
      const body = items.find(o => o.kind === 'enemy' && o.id === caller.id)!;
      const { sink } = recorder(.01, state.clock.tick);
      const layers: string[] = [];
      const pictures: Parameters<WorldSink['picture']>[] = [];
      sink.picture = (...p) => { pictures.push(p); };
      paint(body, Object.assign(sink, { part(key: string) { layers.push(key); } }));
      const key = 'field-la8/'+look+'_strike';
      return { pins: pictures.find(p => p[0] === key)?.[12]?.pins?.points,
        dim: layers.includes(key), knit: layers.includes('field-la8/chime_staff') };
    }
    draw();
    bed.step(Math.floor(span/6));
    const recoil = draw();
    expect(recoil.pins?.some(p => p.v > .45 && p.du > .03 && p.dv < -.03)).toBe(true);
    expect(recoil.knit).toBe(false);
    bed.step(Math.floor(span/3));
    const silent = draw();
    expect(silent.pins?.some(p => p.v < .3 && p.dv > .02)).toBe(true);
    expect(silent.dim).toBe(true);
    expect(silent.knit).toBe(false);
    bed.step(Math.floor(span/3));
    expect(draw().knit).toBe(true);
  } finally { drop(pack); }
});

it('keeps the veteran bell on the only breakable staff through the echo and out of the broken hand', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    const bed = makeBed(undefined, VIEW_OF_ONE, 'LA8.6');
    const { state, ctx } = bed;
    rider.init(state, ctx);
    const look = 'enemy_la8_chime_caller';
    const caller = bed.put(look, 'namedElite', { x: 4, y: 0 });
    for (let i = 0; i < 300 && !caller.act; i++) bed.step();
    const staff = state.enemies.find(e => e.parent === caller.id)!;
    const arc = state.hazards.find(h => h.ownerId === caller.id)!;
    const model = new SceneModel();
    function read(pose: string, planted: boolean) {
      const { sink, parts } = recorder(.01, state.clock.tick);
      const keys: string[] = [];
      sink.picture = key => { keys.push(key); };
      for (const row of model.list(state, 1)) if (row.kind === 'enemy') layItem(row, sink);
      expect(keys.filter(k => k.includes(look))).toEqual([pose]);
      expect(keys.includes('field-la8/chime_staff')).toBe(planted);
      expect(parts.some(p => p.shape === 'box' && p.colour === 0xffe3a2 &&
        p.x < staff.pos.x && p.y < staff.pos.y)).toBe(planted);
    }
    read('field-la8/'+look+'_tell', true);
    bed.step(arc.liveAt - state.clock.tick);
    read('field-la8/'+look+'_strike', true);
    bed.step(arc.endAt - state.clock.tick);
    const echo = state.hazards.find(h => h.ownerId === caller.id && h.phase === 'tell')!;
    expect(echo.shape).toMatchObject({ kind: 'sector', ...staff.pos });
    expect(staff.targetable).toBe(true);
    read('field-la8/'+look+'_tell', true);
    enemies.damage(state, ctx, { enemyId: staff.id, amount: staff.hp,
      weapon: state.meta.start.loadout.starter, crit: false });
    model.tick(state, ctx.takeEvents());
    expect(echo.phase).toBe('spent');
    read('field-la8/'+look+'_strike', false);
    bed.step(caller.act!.until - state.clock.tick);
    read('field-la8-veteran/'+look, false);
  } finally { drop(pack); }
});

it('plants the Bell-Arc at the staff and releases the crossing on cancellation', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const look = 'enemy_la8_chime_caller';
  const staffKey = 'field-la8/chime_staff';
  const line = bodyLines().find(l => l.look === look && l.form === 'part')!;
  hold(pack);
  try {
    for (const outcome of ['kill', 'break', 'pulse', 'echo']) {
      const bed = makeBed(undefined, VIEW_OF_ONE, outcome === 'echo' ? 'LA8.10' : 'LA8.2');
      const { state, ctx } = bed;
      rider.init(state, ctx);
      const caller = bed.put(look, 'namedElite', { x: 4, y: 0 });
      for (let i = 0; i < 300 && !caller.act; i++) bed.step();
      const staff = state.enemies.find(e => e.form === 'part')!;
      const arc = state.hazards.find(h => h.ownerId === caller.id)!;
      expect(arc.shape).toMatchObject({ kind: 'sector', ...staff.pos });
      const model = new SceneModel();
      function draw() {
        const { sink, parts } = recorder(.01, state.clock.tick);
        const pictures: Parameters<WorldSink['picture']>[] = [];
        sink.picture = (...args) => { pictures.push(args); };
        for (const row of model.list(state, 1)) if (row.kind === 'enemy') layItem(row, sink);
        return { keys: pictures.map(p => p[0]), staff: pictures.find(p => p[0] === staffKey),
          rings: parts.filter(p => p.shape === 'annulus') };
      }
      bed.step(arc.liveAt - state.clock.tick - 1);
      // Both the field fallback and the installed line must show the prop, not a second Caller.
      expect(draw().keys).toContain(staffKey);
      register('enemy', look, 'part', line.painter(frameInfo));
      const tell = draw();
      expect(tell.keys).toContain('field-la8/' + look + '_tell');
      expect(tell.staff!.slice(1, 3)).toEqual([staff.pos.x, staff.pos.y]);
      expect(tell.rings).toHaveLength(2);
      if (outcome === 'kill') enemies.kill(state, ctx, caller.id, null);
      if (outcome === 'break') enemies.damage(state, ctx, { enemyId: staff.id, amount: staff.maxHp,
        weapon: state.meta.start.loadout.starter, crit: false });
      if (outcome === 'kill' || outcome === 'break') {
        expect(draw().staff).toBeUndefined();
        expect(arc.phase).toBe('spent');
      }
      bed.step();
      const release = draw();
      const hp = state.rider.hp;
      state.rider.prev = { x: staff.pos.x - .4, y: staff.pos.y };
      state.rider.pos = { x: staff.pos.x + .4, y: staff.pos.y };
      rider.takeHits(state, ctx);
      if (outcome === 'pulse' || outcome === 'echo') {
        expect(release.rings[0]!.sx).toBeGreaterThan(tell.rings[0]!.sx);
        expect(release.keys).toContain('field-la8/' + look + '_strike');
        expect(state.rider.hp).toBeLessThan(hp);
      } else {
        expect(state.rider.hp).toBe(hp);
        expect(release.rings).toEqual([]);
      }
      if (outcome === 'break') {
        expect(caller.act?.state).toBe('recover');
        expect(release.keys).toContain('field-la8/' + look + '_strike');
        bed.step(caller.act!.until - state.clock.tick);
        expect(draw().keys).toContain('field-la8/' + look);
      } else bed.step(arc.endAt - state.clock.tick);
      if (outcome === 'echo') {
        expect(draw().staff!.slice(1, 3)).toEqual([staff.pos.x, staff.pos.y]);
        const echo = state.hazards.find(h => h.ownerId === caller.id && h.phase === 'tell')!;
        bed.step(echo.endAt - state.clock.tick);
      }
      if (outcome === 'pulse' || outcome === 'echo') {
        expect(caller.act?.state).toBe('recover');
        expect(state.enemies.some(e => e.parent === caller.id && !e.gone && e.targetable)).toBe(false);
        const recall = draw();
        expect(recall.rings).toEqual([]);
        expect(recall.staff![1]).toBeCloseTo(staff.pos.x);
        bed.step(3);
        const halfway = draw().staff![1];
        bed.step(2);
        const caught = draw();
        expect(halfway).toBeGreaterThan(staff.pos.x);
        expect(halfway).toBeLessThan(caught.staff![1]);
        expect(caught.keys.filter(k => k.includes(look))).toEqual(['field-la8/' + look + '_strike']);
        bed.step();
        expect(draw().keys).toContain((outcome === 'echo' ? 'field-la8-veteran/' : 'field-la8/') + look);
      }
      expect(draw().staff).toBeUndefined();
      expect(state.hazards.filter(h => h.ownerId === caller.id && h.phase !== 'spent')).toEqual([]);
      unregister('enemy', look, 'part');
    }
  } finally {
    unregister('enemy', look, 'part');
    drop(pack);
  }
});
