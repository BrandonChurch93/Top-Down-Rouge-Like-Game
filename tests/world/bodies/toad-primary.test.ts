import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { showSheet, drop, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('swells the standing Venom Toad throat and connects its mouth to the first live Acid Glob', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const key = 'field-la3/enemy_la3_venom_toad';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA3.2', firstRun: false }, 20261202, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const toad = sim.modules.enemies.spawn(state, ctx, { body: 'enemy_la3_venom_toad', form: 'regular',
    pos: { x: -3.6, y: 0 }, hpMult: 1, hp: null, slot: -1 });
  const throat: number[] = [];
  for (let i = 0; i < ctx.ticks(3); i++) {
    scene.tick(state, sim.step([]).events);
    const rows = scene.list(state, 0);
    const row = rows.find(r => r.kind === 'enemy' && r.id === toad.id);
    if (row?.state !== 'tell' && row?.state !== 'strike') continue;
    const shot = rows.find(r => r.kind === 'shot' && r.by === toad.body);
    const draw = (name: string, lipX: number, lipY: number) => {
      const { sink } = recorder(0, state.clock.tick);
      let mouth: number[] = [];
      const strand: number[][] = [];
      sink.picture = (id, x, y, w, h, rot, _rgb, _a, ax, ay, _add, _clip, bend) => {
        if (id !== name) return;
        expect(bend, row.state).toBeDefined();
        if (name === key) {
          const thrust = (bend!.dx*Math.cos(rot) + bend!.dy*Math.sin(rot))/w;
          if (shot) expect(thrust).toBeGreaterThan(0);
          else if (state.clock.tick === row.until! - 1) expect(thrust).toBeLessThan(0);
        }
        const u = w*(lipX/192 - ax!), v = h*(lipY/163 - ay!);
        const k = Math.min(1, (v - bend!.from)/(bend!.to - bend!.from));
        mouth = [x + u*Math.cos(rot) - v*Math.sin(rot) + k*bend!.dx,
          y + u*Math.sin(rot) + v*Math.cos(rot) + k*bend!.dy];
      };
      sink.add = (_shape, x, y, w, h, rot, colour) => {
        if (colour === 0xfff7cd && row.state === 'tell') throat.push(w);
        if (colour !== 0xc3ac26) return;
        const half = (w - h*.35)/2, dx = half*Math.cos(rot), dy = half*Math.sin(rot);
        strand.push([x-dx, y-dy, x+dx, y+dy]);
      };
      lookFor(row.kind, row.look, row.form)!(row, sink);
      if (!shot) { expect(strand).toHaveLength(0); return; }
      expect(strand).toHaveLength(5);
      expect(strand[0]![0]).toBeCloseTo(mouth[0]!);
      expect(strand[0]![1]).toBeCloseTo(mouth[1]!);
      expect(strand[4]![2]).toBeCloseTo(shot.x);
      expect(strand[4]![3]).toBeCloseTo(shot.y - ctx.data.number('shot_flight_height_L'));
    };
    draw(key, 158, 28);
    if (!shot) continue;
    expect(row.state).toBe('strike');
    expect(row.stateSince).toBe(state.clock.tick);
    expect(throat.at(-1)).toBeGreaterThan(throat[0]!);
    showSheet(pack, pack.frames[key + '_strike']!.sheet, true);
    draw(key + '_strike', 173, 32);
    return;
  }
  throw Error('No Acid Glob launched');
});
