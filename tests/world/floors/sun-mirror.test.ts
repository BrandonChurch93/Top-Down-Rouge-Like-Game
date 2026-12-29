import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { lookFor, register, unregister } from '../../../src/world/index';
import { installMarks } from '../../../src/world/marks/index';
import { marksman } from '../../../src/sim/boss/marksman';
import { mirrorOwn, sunMirrorFlank } from '../../../src/sim/boss/marksman-la4';
import { SUN_SHADE, sunMirror } from '../../../src/world/floors/sun-mirror';
import { roleFixture } from '../../sim/boss/role-helpers';
import { inPart, item, recorder } from '../marks/raster';

it('puts the gold face and sight flare on each real reflection normal, never on the slate back', () => {
  const sign = sunMirrorFlank();
  const f = roleFixture(frame => marksman(frame, [sign]), 'Marksman', false, sign.land);
  const mirrors = mirrorOwn(f.fight).mirrors;
  expect(mirrors).toHaveLength(2);
  for (const m of mirrors) {
    const s = f.state.field.barriers?.find(b => b.id === m.solid)?.shape;
    if (s?.kind !== 'capsule') throw new Error('missing mirror spine');
    const face = (k: number) => ({ x: s.x + k * s.r * m.nx, y: s.y + k * s.r * m.ny });
    const draw = (value: number, brokenAt?: number) => {
      const { sink, parts } = recorder();
      sunMirror(item('solid', { form: 'mirror', x: s.x, y: s.y, x2: s.hx, y2: s.hy, size: s.r, value, brokenAt }), sink);
      return parts;
    };
    const plain = draw(0), lit = draw(1);
    for (const parts of [plain, lit]) {
      const top = (k: number) => parts.filter(p => inPart(p, face(k).x, face(k).y)).at(-1)?.colour;
      expect(top(-0.8)).toBe(0x343447);
      expect(top(0.65)).toBe(parts === plain ? 0xffda55 : 0xffffff);
    }
    expect(plain.some(p => p.colour === 0xffffff)).toBe(false);
    const flare = lit.find(p => p.colour === 0xffffff)!;
    expect(flare.x).toBeCloseTo(face(1).x, 7);
    expect(flare.y).toBeCloseTo(face(1).y, 7);
    expect(draw(1, 0)).toHaveLength(0);
  }
}, 15000);

it('shows the reachable shoulder by the wall through the third lock, then clears it on recoil', ({ onTestFinished }) => {
  installMarks((kind, look, form, paint) => {
    if (look !== SUN_SHADE) return;
    register(kind, look, form, paint);
    onTestFinished(() => unregister(kind, look, form));
  });
  register('solid', 'barrier', 'mirror', sunMirror);
  onTestFinished(() => unregister('solid', 'barrier', 'mirror'));
  const sim = createSim({ ...firstRideStart(), level: 'LA4.3', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel();
  state.clock.wave = ctx.ticks(ctx.data.level('LA4.3').fights[0]!.atS) - 1;
  const ride = (n: number, x = 0, y = 0) => {
    for (let i = 0; i < n; i++) scene.tick(state, sim.step([{ type: 'steer', x, y }]).events);
  };
  // Let the Archer back up against the east wall, then round the mirror.
  ride(372);
  ride(42, 1000, 150);
  ride(34, 480, 1000);
  const fight = state.boss!, own = mirrorOwn(fight);
  for (let i = 0; i < 40 && !own.sight; i++) ride(1);
  const sight = own.sight!;
  const list = scene.list(state, 1);
  const bow = list.find(i => i.form === 'boss')!;
  expect(list.filter(i => i.form === 'mirror' && i.value === 1).map(i => i.x)).toEqual([own.mirrors[sight.mirror]!.x]);
  expect(bow.angle).toBeCloseTo(Math.atan2(sight.fy - bow.y, sight.fx - bow.x));
  const shade = list.find(i => i.look === SUN_SHADE)!;
  const { sink, parts } = recorder();
  lookFor('warning', shade.look, shade.form)!(shade, sink);
  const shaded = () => parts.some(p => inPart(p, state.rider.pos.x, state.rider.pos.y));
  expect(shaded()).toBe(false);
  const hp = state.rider.hp;
  for (let i = 0; i < 45 && !fight.open; i++) ride(1, 650, 1000);
  expect(own.broken).toBe(1);
  expect(shaded()).toBe(true);
  expect(state.rider.hp).toBe(hp);
  expect(scene.list(state, 1).some(i => i.look === SUN_SHADE)).toBe(false);
  expect(state.hazards.some(h => h.group === sight.hazard)).toBe(false);
  const hit = sim.modules.enemies.damage(state, ctx, { enemyId: fight.enemyId, amount: 10, crit: false, weapon: null, from: state.rider.pos });
  expect(hit.dealt).toBe(15);
}, 15000);
