import { expect, it } from 'vitest';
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
