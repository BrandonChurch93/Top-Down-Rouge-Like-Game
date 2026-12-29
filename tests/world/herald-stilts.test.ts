import { readFileSync } from 'node:fs';
import { assert, expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { recoilChart } from '../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { drop, hold } from '../../src/world/sheets/pack';
import { warlord, warlordOwn } from '../../src/sim/boss/warlord';
import { betweenTheStilts, stiltsOwn } from '../../src/sim/boss/warlord-la7';
import { fallenSilk, HERALD_STILTS, heraldStilts, paintHeraldStilts } from '../../src/world/herald-stilts';
import { FLAG } from '../../src/world/sheets/words';
import { levels } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import * as boss from '../sim/boss/helpers';
import type { PictureSink } from '../../src/scenes/level/table';
import { rideTo, tick, until } from '../sim/boss/role-helpers';
import { landFixture } from '../sim/boss/signs-b-helpers';
import { inPart, item, recorder } from './marks/raster';

it('plants both painted tips on the actual Call to Arms crossing through recovery', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA7.4', firstRun: false }, 20261202, 'computer', buildModules());
  const { state } = sim, scene = new SceneModel();
  state.clock.wave = sim.ctx.ticks(420) - 1;
  state.fightsDone = [0];
  const seen = new Set<string>();
  for (let i = 0; i < 600; i++) {
    const { events } = sim.step();
    scene.tick(state, events);
    const feet = heraldStilts(state.boss);
    if (!feet) {
      if (seen.has('recovery')) break;
      continue;
    }
    const body = scene.list(state, 1).find(o => o.kind === 'enemy' && o.look === 'enemy_la7_hollow_herald')!;
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = (key, x, y, w, h, rot, _tint, _alpha, ax, ay, _add, _cut, bend) => {
      if (!key.includes(body.look)) return;
      expect(bend?.pins, key).toBeDefined();
      const { positions, uvs } = recoilChart(bend!, w, h, rot, ax!, ay!);
      const width = Math.max(...uvs.filter((_, i) => i % 2 === 0));
      const height = Math.max(...uvs.filter((_, i) => i % 2 === 1));
      const tips = key.endsWith('_herald') ? [[36, 318], [91, 293]] as const : [[4, 317], [122, 318]] as const;
      for (const [px, py] of [[feet.x0, feet.y0], [feet.x1, feet.y1]] as const) {
        let distance = Infinity;
        for (let j = 0; j < uvs.length; j += 2) {
          const u = 147 * uvs[j]! / width, v = 320 * uvs[j + 1]! / height;
          if (tips.some(([tx, ty]) => Math.hypot(tx - u, ty - v) < .01))
            distance = Math.min(distance, Math.hypot(x + positions[j]! - px, y + positions[j + 1]! - py));
        }
        expect(distance).toBeLessThan(.001);
      }
      seen.add(body.state!);
    };
    fieldPainter(body.look)!(body, sink);
  }
  expect([...seen]).toEqual(['tell', 'recovery']);
});

it('the planted tips frame a real crossing; a topple draws them in and spends the glint for this loop', () => {
  const f = landFixture(frame => warlord(frame, [betweenTheStilts()]), 7, 'Warlord', false);
  expect(heraldStilts(f.fight)).toBeNull();
  const plant = (attack: string) => {
    until(f, () => stiltsOwn(f.fight).wide && warlordOwn(f.fight).phase === 'tell'
      && warlordOwn(f.fight).attack === attack, attack);
    const feet = heraldStilts(f.fight);
    if (!feet) return null;
    const { x0, y0, x1, y1 } = feet;
    const { parts, sink } = recorder();
    paintHeraldStilts(item('prop', { look: HERALD_STILTS, x: x0, y: y0, x2: x1, y2: y1, t: +feet.ready }), sink);
    for (const [x, y] of [[x0, y0], [x1, y1]] as const) {
      expect(parts.some(p => p.shape === 'disc' && inPart(p, x, y))).toBe(true);
    }
    return { feet, glint: parts.some(p => p.shape === 'diamond' && inPart(p, (x0 + x1) / 2, (y0 + y1) / 2)) };
  };
  const call = plant('call');
  assert.isNotNull(call);
  expect(call.glint).toBe(true);
  const { x0, y0, x1, y1 } = call.feet;
  const dx = x1 - x0, dy = y1 - y0;
  expect(Math.hypot(dx, dy)).toBeCloseTo(f.data.number('herald.stilt_gap_L'));
  for (const side of [-.02, .02]) rideTo(f, { x: (x0 + x1) / 2 + side * dy, y: (y0 + y1) / 2 - side * dx });
  tick(f);
  rideTo(f, f.state.rider.pos);
  expect(f.fight.open).toBe(true);
  expect(heraldStilts(f.fight)).toBeNull();
  expect(plant('roar')).toBeNull();
  until(f, () => warlordOwn(f.fight).loop === 1, 'next loop');
  const roar = plant('roar');
  assert.isNotNull(roar);
  expect(roar.glint).toBe(true);
});

it('keeps the broken silk apart after a real crossing, including the still and unloaded poses', () => {
  const level = levels.find(l => l.number === 7)!.levels.find(l =>
    l.fights.some(v => v.role === 'Warlord' && !v.strongerForm))!;
  const f = boss.bossFixture({ level: `LA7.${level.level}` });
  boss.enter(f, level.fights.findIndex(v => v.role === 'Warlord' && !v.strongerForm));
  for (let i = 0; i < 2500; i++) {
    const feet = heraldStilts(f.state.boss);
    if (feet) {
      const { x0, x1, y0, y1 } = feet;
      for (const s of [-.02, .02]) boss.rideTo(f, {
        x: (x0 + x1) / 2 + s * (y1 - y0), y: (y0 + y1) / 2 - s * (x1 - x0),
      });
    }
    boss.tick(f);
    if (feet && f.state.boss?.open) break;
  }
  const scene = new SceneModel();
  scene.tick(f.state, []);
  const body = scene.list(f.state, 1).find(o => o.kind === 'enemy' && o.look === 'enemy_la7_hollow_herald')!;
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const { sink, parts } = recorder(.01, f.state.clock.tick);
  const silk: number[][] = [];
  const draw: PictureSink = { ...sink, part(key, x, y, _sx, _sy, rot, _tint, alpha, _ax, _ay, _add, l, t, r, b) {
    expect(key).toBe('field-la7/enemy_la7_hollow_herald_open');
    for (const u of [l - x, r - x]) for (const v of [t - y, b - y]) {
      expect((x - body.x + u * Math.cos(rot) - v * Math.sin(rot)) * Math.sign(x - body.x)).toBeGreaterThan(0);
    }
    silk.push([x, y, alpha]);
  } };
  const pose = (now: number, quiet = false) => {
    silk.length = parts.length = 0;
    fallenSilk({ ...body, flags: body.flags | (quiet ? FLAG.reduceMotion : 0) }, { ...draw, now });
    return silk.slice();
  };
  const start = body.stateSince!;
  hold(pack);
  try {
    const broken = pose(start);
    expect(broken.filter(([x]) => x! < body.x)).toHaveLength(7);
    expect(broken.filter(([x]) => x! > body.x)).toHaveLength(7);
    const slack = pose(start + ticksOf(.25));
    expect(slack).not.toEqual(broken);
    expect(pose(start, true)).toEqual(slack);
    expect(pose(body.until! - 1).every(p => p[2]! < 1)).toBe(true);
  } finally { drop(pack); }
  expect(pose(start)).toEqual([]);
  expect(parts.filter(p => p.shape === 'diamond')).toHaveLength(4);
});
