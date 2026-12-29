import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';

it('raises the resident boat-hook and sweeps through the first Giant Hook fan without advancing the feet', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const base = 'field-la3/enemy_la3_bog_drowned';
  showSheet(pack, pack.frames[base]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA3.1', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.clock.wave = ctx.ticks(ctx.data.level('LA3.1').fights[0]!.atS) - 1;
  const sweep: number[] = [];
  let lock: number | undefined, raised: number | undefined;
  for (let i = 0; i < ctx.ticks(15); i++) {
    scene.tick(state, sim.step([{ type: 'steer', x: 0, y: i === 0 ? 1000 : 0 }]).events);
    const rows = scene.list(state, .5);
    const row = rows.find(r => r.kind === 'enemy' && r.look === 'enemy_la3_giant_bog_drowned');
    if (sweep.length && row?.state !== 'strike') break;
    if (!row?.card?.startsWith('Giant Hook') || (row.state !== 'strike' &&
        !(row.state === 'tell' && state.clock.tick === row.until! - 1))) continue;
    if (row.state === 'tell') lock = rows.find(r => r.look === 'sector.Hit')!.angle;
    const cuts: Parameters<WorldSink['picture']>[] = [];
    lookFor(row.kind, row.look, row.form)!(row, { now: state.clock.tick + .5, add() {},
      picture(...p) { if (p[0] === base) cuts.push(p); } });
    const [, x, y, w, h, rot, , , , , , , bend] = cuts[0]!;
    expect([x, y]).toEqual([row.x, row.y]);
    expect(bend?.pins).toBeDefined();
    // Measure the painted shaft relative to the actual fan after mirroring and lean.
    const tip = bend!.pins!.points.find(p => p.u === 174/192 && p.v === 74/190)!;
    const dx = w * (64/192 + tip.du), dy = h * (-14/190 + tip.dv);
    const pitch = Math.atan2(dy, dx) + rot - lock!;
    const across = Math.sign(w) * Math.sin(pitch);
    expect(Math.cos(pitch)).toBeGreaterThan(0);
    if (row.state === 'tell') raised = across;
    else sweep.push(across);
  }
  expect(raised).toBeLessThan(sweep[0]!);
  expect(sweep[0]).toBeLessThan(0);
  expect(sweep.at(-1)).toBeGreaterThan(0);
});
