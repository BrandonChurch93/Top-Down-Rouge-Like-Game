import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { dustKept } from '../../../src/sim/boss/skylord-la7';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { ANY, register, unregister } from '../../../src/world/index';
import { DUST_CLOUD_PUFFS, dustBall, dustCloud } from '../../../src/world/effects/cloud';
import { paintRaisedFalling } from '../../../src/world/floors/raised';
import { layItem } from '../../../src/scenes/level/table';
import { drop, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';
import { levels } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { standingStoneOwn } from '../../../src/sim/boss/breaker-la7';
import { followOwn } from '../../../src/sim/boss/marksman-la7';
import { budsOf, trampleOwn } from '../../../src/sim/boss/bombardier-la7';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { shadowOf, shadowOwn } from '../../../src/sim/boss/runner-la7';
import { heraldStilts } from '../../../src/world/herald-stilts';
import { vulnerableLA7 } from '../../../src/world/bodies/vulnerable-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, own, planNumber, rideRound, rideTo, tick, tickWithWall } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';
import { rideFight, steerRound } from '../../sim/boss/can-do-ride';
import { data } from '../../sim/integration/bed';
import { ticksOf } from '../../../src/sim/contract/ticks';

it('leaves the single slab planted through both pounds and the open haul', () => {
  for (const name of ['common', 'la7']) {
    const pack = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8')) as PackJson;
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const scene = new SceneModel(), poses: string[] = [];
  let earned = 0, overhead = false;
  const planted = new Set<string>();
  rideFight({ level: 'LA7.2', fight: 1, stronger: false }, 20261202, 1, ({ state, fight, boss, events, p, body }) => {
    const stone = standingStoneOwn(fight);
    scene.tick(state, events);
    if (stone.solid !== undefined || fight.pose === 'tell') {
      const row = scene.list(state, 1).find(v => v.kind === 'enemy' && v.id === boss.id)!;
      const { sink } = recorder(0, state.clock.tick);
      sink.picture = key => {
        if (key === 'props-la7/pillar') {
          expect([row.card, row.state, stone.solid]).toEqual(['B2', 'tell', undefined]);
          overhead = true;
        }
        if (!key.includes(boss.body)) return;
        if (fight.pose === 'tantrum') {
          earned++;
          if (poses.at(-1) !== key) poses.push(key);
        } else if (fight.pose === 'rest' || fight.pose === 'recovery' || fight.pose === 'opening') {
          expect(key.endsWith('_strike')).toBe(true);
          planted.add(fight.pose);
        }
      };
      fieldPainter(row.look)!(row, sink);
    }
    if (stone.solid === undefined) return null;
    const dir = stone.lee?.dir ?? Math.atan2(stone.y - boss.pos.y, stone.x - boss.pos.x);
    const r = data.number('boggart.stone_across_L') / 2 + body;
    const q = { x: stone.x + (r + body) * Math.cos(dir), y: stone.y + (r + body) * Math.sin(dir) };
    return steerRound(p, q, stone, r);
  });
  expect(overhead).toBe(true);
  expect(earned).toBe(ticksOf(data.number('boggart.tantrum_open_s')));
  expect(poses.map(key => key.split('_').at(-1))).toEqual(['tell', 'strike', 'tell', 'strike']);
  expect(planted).toEqual(new Set(['recovery', 'rest', 'opening']));
});

it('beats back to the dust, searches both ways and clears below the next Swoop tell', () => {
  for (const name of ['common', 'la7']) {
    const pack = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8')) as PackJson;
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const plain = (v: { role?: string | null; strongerForm?: unknown }) => v.role === 'Skylord' && !v.strongerForm;
  const level = levels.find(l => l.number === 7)!.levels.find(l => l.fights.some(plain))!;
  const f = bossFixture({ level: `LA7.${level.level}` }), scene = new SceneModel();
  register('ring', 'dustCloud', ANY, dustCloud(frameInfo, f.ctx.ticks(f.data.number('deathshead.cloud_life_s'))));
  register('ring', 'dustBall', ANY, dustBall(frameInfo));
  register('solid', 'barrier', 'falling', paintRaisedFalling);
  onTestFinished(() => {
    unregister('ring', 'dustCloud', ANY);
    unregister('ring', 'dustBall', ANY);
    unregister('solid', 'barrier', 'falling');
  });
  const e = enter(f, level.fights.findIndex(plain));
  const wing = new Set<number>(), search = new Set<number>();
  const tips: number[] = [];
  let impact = false, shelter = false;
  for (let i = 0; i < 600; ++i) {
    tick(f);
    const cloud = dustKept(f.state.boss!)?.clouds[0];
    if (cloud) rideTo(f, { x: cloud.x, y: cloud.y });
    scene.tick(f.state, []);
    const rows = scene.list(f.state, 0);
    const burst = rows.find(v => v.look === 'dustBall');
    if (burst) {
      impact = true;
      expect(rows.some(v => v.form === 'falling' && v.dropLand === 'LA7')).toBe(false);
      expect(rows.indexOf(burst)).toBeLessThan(rows.findIndex(v => v.kind === 'hazard' && v.card === 'S2'));
    }
    const dust = rows.find(v => v.look === 'dustCloud');
    if (!dust) continue;
    const body = rows.find(v => v.kind === 'enemy' && v.id === e.id)!;
    const { sink } = recorder(0, f.state.clock.tick);
    if (dust.state === 'hangs' && dust.t === 0) {
      shelter = true;
      expect(burst).toBeUndefined();
      const haze: string[] = [];
      sink.picture = (key, _x, _y, _w, _h, _rot, _tint, alpha) => { if (alpha > 0) haze.push(key); };
      layItem(dust, sink);
      expect(haze.some(key => DUST_CLOUD_PUFFS.includes(key))).toBe(true);
    }
    if (dust.state === 'fanned') {
      expect(impact && shelter).toBe(true);
      expect(wing.size).toBeGreaterThan(1);
      expect(search).toContain(-1);
      expect(search).toContain(1);
      // Count full downstrokes of the painted forewing, not just a lift
      // of the body before it leaves for S1.
      let low = Infinity, strokes = 0;
      for (const y of tips) {
        low = Math.min(low, y);
        if (y - low > .08) { strokes++; low = y; }
      }
      expect(strokes).toBe(3);
      expect(body.card).toBe('S1');
      expect(rows.findIndex(v => v.kind === 'hazard' && v.form === 'tell' && v.card === 'S1')).toBeGreaterThan(rows.indexOf(dust));
      const frames: string[] = [];
      sink.picture = frame => { frames.push(frame); };
      layItem(dust, sink);
      expect(frames.some(frame => DUST_CLOUD_PUFFS.includes(frame))).toBe(true);
      return;
    }
    if (body.state !== 'beat') continue;
    sink.picture = (frame, _x, _y, w, _h, rot, _tint, _a, _ax, _ay, _add, _cut, bend) => {
      if (!frame.includes(e.body) || !bend) return;
      if (body.pose === 'air') wing.add(bend.dy);
      else if (frame.endsWith('_open')) {
        search.add(Math.sign((bend.dx * Math.cos(rot) + bend.dy * Math.sin(rot)) / w));
        const age = (f.state.clock.tick - body.stateSince!) / (body.until! - body.stateSince!);
        if (age >= .75) {
          const share = Math.min(1, Math.max(0, (-.73 * _h - bend.from) / (bend.to - bend.from)));
          tips.push(share * (bend.dy * Math.cos(rot) - bend.dx * Math.sin(rot)) / _h);
        }
      }
    };
    fieldPainter(body.look)!(body, sink);
  }
  throw new Error('Moth never cleared the search cloud');
});

it.each(['Breaker', 'Marksman', 'Bombardier', 'Warlord', 'Runner'])(
  'reads the earned %s window from the scene for both Glade cuts', role => {
    for (const strong of [false, true]) {
      const level = levels.find(l => l.number === 7)!.levels.find(l =>
        l.fights.some(v => v.role === role && !!v.strongerForm === strong))!;
      const f = bossFixture({ level: `LA7.${level.level}`, rider: role === 'Marksman' });
      const e = enter(f, level.fights.findIndex(v => v.role === role && !!v.strongerForm === strong));
      const fight = f.state.boss!, ring = fight.ring!;
      const scene = new SceneModel();
      let triggered = false;
      for (let i = 0; i < 2500; i++) {
        if (role === 'Breaker') {
          const a = own(f);
          if (a.phase === 'rest' && a.until - f.state.clock.tick === 1 && (a.attack === 'charge' || a.attack === 'smash')) {
            e.pos = { x: ring.x, y: ring.y };
            e.prev = { ...e.pos };
          }
          const lee = standingStoneOwn(fight).lee;
          if (lee) {
            const d = (lee.fromL + lee.toL) / 2;
            rideTo(f, { x: lee.x + d * Math.cos(lee.dir), y: lee.y + d * Math.sin(lee.dir) });
            triggered = true;
          } else rideTo(f, { x: ring.x + e.radius + planNumber('breaker.smash.offset_L') + (a.attack === 'smash' ? 1.3 : 0), y: ring.y });
        } else if (role === 'Marksman') {
          const arch = followOwn(fight);
          if (arch.arch === 'stands') {
            rideTo(f, { x: arch.x0, y: arch.y0 });
            triggered = true;
          } else if (!triggered) rideTo(f, arch.arch === 'grows' ? ring : e.pos);
        } else if (role === 'Bombardier') {
          const bud = budsOf(fight, f.state.clock.tick)[0];
          const n = f.state.hazards.filter(h => h.ownerId === e.id).length;
          rideTo(f, bud ?? { x: ring.x, y: ring.y + (n - 1.5) * ring.r * .35 });
          triggered = trampleOwn(fight).crushed >= 2;
        } else if (role === 'Warlord') {
          const feet = heraldStilts(fight);
          if (feet?.ready) {
            const { x0, x1, y0, y1 } = feet;
            for (const s of [-.02, .02]) rideTo(f, {
              x: (x0 + x1) / 2 + s * (y1 - y0), y: (y0 + y1) / 2 - s * (x1 - x0),
            });
            triggered = true;
          }
        } else {
          const shadow = shadowOf(f.ctx, fight, e);
          if (shadow && shadowOwn(fight).stretch) {
            rideTo(f, shadow.head);
            triggered = true;
          } else rideRound(f, e.radius + f.data.number('rider_body_radius_L'), runnerOwn(fight).head + Math.PI);
        }
        if (role === 'Marksman') tickWithWall(f);
        else tick(f);
        if (!fight.open || !triggered) continue;
        if (role === 'Marksman' && !followOwn(fight).followed) continue;
        if (role === 'Breaker' && fight.pose !== 'tantrum') continue;
        break;
      }
      expect(fight.open && triggered).toBe(true);
      if (role === 'Marksman') expect(followOwn(fight).followed).toBe(1);
      let last = 0;
      const poses = new Set<string>();
      for (let k = 0; k < 300; k++) {
        scene.tick(f.state, []);
        const q = scene.list(f.state, 1).find(v => v.kind === 'enemy' && v.id === e.id)!;
        const key = (q.picture === 2 ? 'field-la7-dread/' : 'field-la7/') + q.look + '_open';
        const sink = recorder(0, f.state.clock.tick).sink;
        const draw = (patch: Partial<typeof q> = {}, w = 1) =>
          vulnerableLA7({ ...q, ...patch }, sink, key, q.x, q.y, w, 1, 0);
        if (!fight.open) {
          expect(draw()).toBeUndefined();
          break;
        }
        const bend = draw()!;
        expect(bend, [q.state, q.card, k].join('/')).toBeDefined();
        expect(bend.from).toBeLessThan(0);
        expect(bend.to).toBeLessThan(bend.from);
        if (!k) {
          expect(q.picture === 2).toBe(strong);
          expect(draw({}, -1)!.dx).toBeCloseTo(-bend.dx);
          expect(draw({ flags: q.flags | FLAG.reduceMotion })).toBeUndefined();
          expect(draw({ heldSince: f.state.clock.tick })).toBeUndefined();
          expect(draw({ deadAt: f.state.clock.tick })).toBeUndefined();
          expect(draw({ flags: 0 })).toBeUndefined();
        }
        poses.add(q.state!);
        if (q.state === 'tantrum' && !strong && q.until === f.state.clock.tick + 1)
          expect(bend.dy).toBeGreaterThan(-.04);
        last = bend.dy;
        tick(f);
      }
      expect(fight.open).toBe(false);
      expect(last).toBeLessThan(-.08);
      if (role === 'Breaker') expect([...poses]).toEqual(strong ? ['tantrum'] : ['tantrum', 'opening']);
    }
  });
