import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, rideTo, tick } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';
import { recorder } from '../marks/raster';

it('sweeps the Bell-Captain’s resident hook through the locked sector after Resume', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const key = 'field-la3/enemy_la3_drowned_bell_captain', slot = pack.frames[key]!.sheet;
  showSheet(pack, slot, true);
  onTestFinished(() => { showSheet(pack, slot, false); });
  const { level, fight } = fightOf('Warlord', false, 3);
  const f = bossFixture({ level }), scene = new SceneModel();
  enter(f, fight);
  f.modules.boss.resumed!(f.state, f.ctx);
  let locked = false;
  const sweep: number[] = [];
  let duration = 0;
  for (let i = 0; i < f.ctx.ticks(35); i++) {
    tick(f);
    const body = f.state.enemies.find(e => e.id === f.state.boss?.enemyId);
    if (!body || f.state.boss?.stage !== 'fight') continue;
    rideTo(f, { x: body.pos.x, y: body.pos.y + (locked ? -2 : 2) });
    scene.tick(f.state, []);
    const row = scene.list(f.state, 1).find(r => r.kind === 'enemy' && r.id === body.id);
    if (row?.card !== 'W3') continue;
    locked = true;
    if (row.state === 'recovery') break;
    if (row.state !== 'strike') continue;
    const live = f.state.hazards.find(q => q.phase === 'live' && q.ownerId === body.id)!;
    duration = live.endAt - live.liveAt;
    const cone = live.shape;
    if (cone.kind !== 'sector') throw Error('Missing Rust Hook sector');
    expect(cone.dir).toBeCloseTo(Math.PI / 2);
    const { sink } = recorder(0, f.state.clock.tick);
    sink.picture = (name, x, y, w, h, rot, _rgb, _a, ax, ay, _add, _cut, bend) => {
      if (name !== key) return;
      // Inward barb of the boathook relative to the Captain's belt.
      expect(bend?.pins).toBeDefined();
      const mesh = recoilChart(bend!, w, h, rot, ax!, ay!);
      const barb = mesh.uvs.findIndex((u, j) => !(j % 2) && Math.abs(u - 256/281) < .001 &&
        Math.abs(mesh.uvs[j+1]! - 164/320) < .001);
      expect(barb).toBeGreaterThanOrEqual(0);
      const forward = y + mesh.positions[barb+1]! - row.y + h / 2;
      const side = x + mesh.positions[barb]! - row.x;
      expect(forward).toBeGreaterThan(.2 * h);
      expect(Math.abs(Math.atan2(side, forward))).toBeLessThan(cone.halfAngle);
      sweep.push(side);
    };
    fieldPainter(row.look)!(row, sink);
  }
  expect(sweep).toHaveLength(duration);
  expect(Math.max(...sweep) - Math.min(...sweep)).toBeGreaterThan(.15);
});
