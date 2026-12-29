import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { lookFor } from '../../../src/world/index';
import { hold, drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, rideRound, until } from '../../sim/boss/helpers';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/index';
import { shoveBendLA2 } from '../../../src/world/bodies/shove-la2';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('drives the regular Treant’s resident root club on the first locked Shove tick', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  const base = 'field-la2/enemy_la2_barkskin_treant';
  showSheet(pack, pack.frames[base]!.sheet, true);
  onTestFinished(() => drop(pack));
  const bed = makeBed(), { state } = bed, model = new SceneModel();
  const { x, y } = state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA2', 'Barkskin Treant'), 'regular', { x: x+.85, y });
  for (let i = 0; i < 400 && e.act?.state !== 'tell'; i++) bed.step();
  const { x: ax, y: ay } = e.act!.dir;
  function club() {
    model.tick(state, []);
    const row = model.list(state, 1).find(r => r.kind === 'enemy' && r.id === e.id)!;
    const { sink } = recorder(0, state.clock.tick);
    const cuts: Parameters<typeof sink.picture>[] = [];
    sink.picture = (...p) => { if (p[0] === base) cuts.push(p); };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    expect(cuts).toHaveLength(1);
    const [, , , w, h, rot, , , , , , , bend] = cuts[0]!;
    const pins = bend!.pins!.points;
    expect(pins.filter(p => p.u >= .55 || p.v === 1).every(p => !p.du && !p.dv)).toBe(true);
    const tip = pins.find(p => p.u === 70/192 && p.v === 143/165)!;
    const c = Math.cos(rot), s = Math.sin(rot);
    return (c*tip.du*w - s*tip.dv*h)*ax + (s*tip.du*w + c*tip.dv*h)*ay;
  }
  state.rider.pos.y += 2;
  bed.step(e.act!.until - state.clock.tick - 1);
  expect(club()).toBeLessThan(0);
  bed.step();
  expect(e.act!.state).toBe('strike');
  expect(club()).toBeGreaterThan(0);
});

it('rakes the Giant Treant’s root club into the first live cone without dragging the shield', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  const field = { ...pack, frames: Object.fromEntries(Object.entries(pack.frames)
    .filter(([key]) => key.startsWith('field-la2/'))) };
  hold(field);
  onTestFinished(() => drop(field));
  const f = bossFixture({ level: 'LA2.4' }), body = enter(f, 0);
  const scene = new SceneModel(), { state } = f;
  const ring = state.boss!.ring!;
  let loaded = false;
  until(f, () => {
    const hazard = state.hazards.find(h => h.ownerId === body.id && h.attack === 'Giant Shield Shove');
    if (!hazard || hazard.shape.kind !== 'sector') {
      rideRound(f, 1.25, Math.atan2(ring.y-body.pos.y, ring.x-body.pos.x));
      return false;
    }
    scene.tick(state, []);
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === body.id)!;
    const live = hazard.phase === 'live', angle = hazard.shape.dir;
    if (!live && state.clock.tick !== body.act!.until-1) return false;
    const { sink } = recorder(0, state.clock.tick);
    let aimed = false;
    sink.picture = (key, x, y, w, h, rot, _tint, alpha, _ax, _ay, _add, _cut, bend) => {
      if (!key.startsWith('field-la2/') || !alpha) return;
      expect(key).toBe('field-la2/enemy_la2_barkskin_treant_' + (live ? 'strike' : 'tell'));
      expect(w * Math.cos(angle)).toBeGreaterThan(0);
      const points = bend?.pins?.points;
      for (const p of points ?? []) {
        if (p.u > .7 || p.v === 1) expect(Math.hypot(p.du,p.dv)).toBe(0);
        if (p.u < .35 && p.v > .55) {
          const along = p.du*w*Math.cos(angle-rot) + p.dv*h*Math.sin(angle-rot);
          if (live ? along > .05 : along < -.05) aimed = true;
        }
      }
    };
    lookFor('enemy', row.look, row.form)!(row, sink);
    if (live) expect(aimed, row.card + ' ' + row.state).toBe(true);
    else loaded = aimed;
    return live;
  }, 'first Giant Shield Shove contact');
  expect(loaded).toBe(true);
});

it('braces through a held shove, punches on the original bearing and drops guard without sliding the feet', () => {
  const bed = makeBed();
  const { state } = bed;
  const { x, y } = state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA2', 'Barkskin Treant'), 'regular', { x: x+.85, y });
  for (let i = 0; i < 400 && e.act?.state !== 'tell'; i++) bed.step();
  expect(e.act?.card).toBe('Shield Shove, Heavy Shieldbearer');
  const model = new SceneModel();
  function pose(tough = false) {
    model.tick(state, []);
    const row = model.list(state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
    const key = (tough ? 'field-la2-tough/' : 'field-la2/') + row.look + '_' + row.state;
    return shoveBendLA2(row, recorder(0, state.clock.tick).sink, key, 0, 0, -1.16, 1, 0);
  }
  bed.step(Math.floor((e.act!.until-state.clock.tick)/2));
  expect(pose()!.dx).toBeGreaterThan(0);
  expect(state.hazards.some(h => h.ownerId === e.id && h.mark)).toBe(false);
  e.stunUntil = state.clock.tick + 4;
  bed.step();
  expect(pose()).toBeUndefined();
  bed.step(4);
  state.rider.pos.y += 2;
  bed.step(e.act!.until-state.clock.tick);
  expect(e.act!.state).toBe('strike');
  bed.step(Math.floor((e.act!.until-state.clock.tick)*.65));
  const hit = pose(true)!;
  expect(hit.dx).toBeLessThan(-.15);
  expect(bendWeight(hit, -.15)).toBe(0);
  expect(bendWeight(hit, -.7)).toBe(1);
  bed.step(e.act!.until-state.clock.tick);
  expect(e.act!.state).toBe('recover');
  bed.step(Math.floor((e.act!.until-state.clock.tick)/3));
  expect(pose()!.dy).toBeGreaterThan(hit.dy);
  bed.step(e.act!.until-state.clock.tick);
  expect(pose()).toBeUndefined();
});
