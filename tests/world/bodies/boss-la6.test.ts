import { expect, it } from 'vitest';
import { kitCard, kitNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import { slagFusedGroove } from '../../../src/sim/boss/marksman-la6';
import { unitOf } from '../../../src/sim/boss/role';
import { bossBendLA6, slagFan } from '../../../src/world/bodies/boss-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { at, rideTo, roleFixture, until } from '../../sim/boss/role-helpers';
import { item, recorder } from '../marks/raster';

it('loads the Dread spreader along the ten accepted Furnace Fan rays, leaving the actual gap empty', () => {
  const f = roleFixture(frame => marksman(frame, [slagFusedGroove()]), 'Marksman', true, 6);
  const own = marksmanOwn(f.fight), ring = f.fight.ring!;
  until(f, () => {
    const p = f.body.pos;
    rideTo(f, at(p, Math.atan2(ring.y - p.y, ring.x - p.x), f.data.number('marksman.keep_L')));
    return own.attack === 'wall' && own.phase === 'tell';
  }, 'Furnace Fan lock');
  f.body.act = { state: 'tell', since: own.from, until: own.until, card: 'M4', dir: unitOf(own.aim) };
  const scene = new SceneModel();
  scene.tick(f.state, []);
  const bow = scene.list(f.state, 1).find(it => it.kind === 'enemy' && it.id === f.body.id)!;
  const { sink, parts } = recorder(0, own.until - 1);
  slagFan(bow, sink, 'field-la6-dread/' + bow.look + '_tell', 0, 0, bow.facing * 320, 268, 0);
  const tips = parts.filter(p => p.shape === 'diamond' && p.colour === 0xffebae);
  const bolts = f.state.hazards.filter(h => h.card === 'M4');
  expect(bolts).toHaveLength(10);
  expect(tips).toHaveLength(bolts.length);
  for (const { shape } of bolts) {
    if (shape.kind !== 'capsule') throw Error('Missing wall ray');
    const a = Math.atan2(shape.y1 - shape.y0, shape.x1 - shape.x0);
    expect(tips.some(p => Math.cos(p.rot - a) > .99999)).toBe(true);
  }
});

it('fires Cinder Bead along its locked line even after the next tell crosses the bow', () => {
  const f = roleFixture(frame => marksman(frame, [slagFusedGroove()]), 'Marksman', false, 6);
  const scene = new SceneModel(), own = marksmanOwn(f.fight);
  const ring = f.fight.ring!;
  f.body.pos = { x: ring.x, y: ring.y };
  f.body.prev = { ...f.body.pos };
  const range = f.data.number('marksman.keep_L');
  function follow() {
    rideTo(f, at(f.body.pos, Math.PI / 2 + (own.attack === 'burst' && own.burst.shown === 1 ? .22 : -.22), range));
    // The role fixture skips the boss frame that publishes the latest aim.
    if (own.attack === 'burst') f.body.act = { state: own.phase === 'tell' ? 'tell' : 'strike',
      since: own.from, until: own.until, card: own.card ?? '', dir: unitOf(own.aim) };
    scene.tick(f.state, []);
  }
  until(f, () => {
    follow();
    return own.shots.some(s => s.attack === 'burst' && s.nth === 1 && s.liveAt === f.state.clock.tick);
  }, 'second Cinder Bead release');
  const [shot, warning] = own.shots.filter(s => s.attack === 'burst' && s.nth >= 1);
  expect(shot!.x1).toBeLessThan(shot!.x0);
  expect(warning!.x1).toBeGreaterThan(warning!.x0);
  const bow = () => scene.list(f.state, 1).find(it => it.kind === 'enemy' && it.id === f.body.id)!;
  const release = f.state.clock.tick;
  until(f, () => {
    if (f.state.clock.tick !== release) follow();
    if (f.state.clock.tick >= shot!.endAt) return true;
    const body = bow();
    expect(body).toMatchObject({ state: 'strike', card: 'M2', facing: -1 });
    expect(body.angle).toBeCloseTo(Math.atan2(shot!.y1 - shot!.y0, shot!.x1 - shot!.x0));
    return false;
  }, 'second bolt reaches the wall');
  expect(bow().facing).toBe(1);
});

it('kicks on each actual Cinder Bead release, leaving the fused rail pinned and stopping at recovery', () => {
  const f = roleFixture(frame => marksman(frame, [slagFusedGroove()]), 'Marksman', false, 6);
  const own = marksmanOwn(f.fight);
  const look = 'enemy_la6_ruin_arbalester';
  const key = 'field-la6/' + look + '_strike';
  function bend(flags = 0) {
    const actor = item('enemy', { form: 'boss', look, state: own.phase, card: own.card,
      stateSince: own.from, until: own.until, angle: own.aim, flags });
    return bossBendLA6(actor, recorder(0, f.state.clock.tick).sink, key, 0, 0, -320, 268, 0);
  }
  const ring = f.fight.ring!;
  const shots = () => f.state.hazards.filter(h => h.ownerId === f.body.id && h.attack === kitCard('M2').name);
  until(f, () => {
    if (shots().length) return true;
    const p = f.body.pos;
    rideTo(f, at(p, Math.atan2(ring.y - p.y, ring.x - p.x), f.data.number('marksman.keep_L')));
    return false;
  }, 'first burst tell');
  const kicks: number[] = [];
  until(f, () => {
    if (own.phase !== 'tell' && own.phase !== 'strike') return true;
    if (shots().some(h => h.liveAt === f.state.clock.tick)) {
      const b = bend()!;
      expect(b.from).toBeGreaterThan(76 - 268);
      expect(b.to).toBeGreaterThan(b.from);
      expect(bend(FLAG.reduceMotion)).toBeUndefined();
      kicks.push(b.dx);
    } else if (shots().some(h => h.liveAt === f.state.clock.tick + 1) && kicks.length) {
      expect(Math.abs(bend()!.dx)).toBeLessThan(Math.abs(kicks[0]!)/2);
    }
    return false;
  }, 'burst release');
  expect(kicks).toHaveLength(kitNumber('M2', 'Tell', 'count'));
  expect(new Set(kicks).size).toBe(1);
  expect(bend()).toBeUndefined();
});
