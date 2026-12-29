import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';

it('coils and extends the resident Marsh Leech jaw along the first Giant Cut-in lane', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const base = 'field-la3/enemy_la3_marsh_leech';
  showSheet(pack, pack.frames[base]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA3.2', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.clock.wave = ctx.ticks(ctx.data.level('LA3.2').fights[0]!.atS) - 1;
  const thrust: number[] = [];
  let lock: number | undefined, coil: number | undefined;
  for (let i = 0; i < ctx.ticks(15); i++) {
    scene.tick(state, sim.step([{ type: 'steer', x: 0, y: i === 0 ? 1000 : 0 }]).events);
    const rows = scene.list(state, .5);
    const row = rows.find(r => r.kind === 'enemy' && r.look === 'enemy_la3_giant_marsh_leech');
    if (thrust.length && row?.state !== 'strike') break;
    if (!row?.card?.startsWith('Giant Cut-in') || (row.state !== 'strike' &&
        !(row.state === 'tell' && state.clock.tick === row.until! - 1))) continue;
    if (row.state === 'tell') lock = rows.find(r => r.look === 'capsule.Hit')!.angle;
    const cuts: Parameters<WorldSink['picture']>[] = [];
    lookFor(row.kind, row.look, row.form)!(row, { now: state.clock.tick + .5, add() {},
      picture(...p) { if (p[0] === base) cuts.push(p); } });
    const [, x, y, w, h, rot, , , , , , , bend] = cuts[0]!;
    expect([x, y]).toEqual([row.x, row.y]);
    expect(bend).toBeDefined();
    // EN14-2's mouth is at (174,27) on the resident 192x105 cut.
    const u = w*78/192, v = -h*78/105;
    expect(bend!.to).toBeCloseTo(v);
    const dx = u*(Math.cos(rot)-1)-v*Math.sin(rot)+bend!.dx;
    const dy = v*(Math.cos(rot)-1)+u*Math.sin(rot)+bend!.dy;
    const reach = (dx*Math.cos(lock!) + dy*Math.sin(lock!))/h;
    if (row.state === 'tell') coil = reach;
    else thrust.push(reach);
  }
  expect(coil).toBeLessThan(-.1);
  expect(Math.max(...thrust)).toBeGreaterThan(.19);
  expect(thrust.at(-1)).toBeLessThan(.12);
});
