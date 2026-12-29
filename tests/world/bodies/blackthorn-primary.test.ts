import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { lookFor } from '../../../src/world';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, own, rideTo, tick } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('plants the resident Blackthorn shield on the locked side through the first Slam and rear opening', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const key = 'field-la7/enemy_la7_blackthorn_knight', sheet = pack.frames[key]!.sheet;
  showSheet(pack, sheet, true);
  onTestFinished(() => { showSheet(pack, sheet, false); });
  const f = bossFixture({ level: 'LA7.4', rider: true });
  const knight = enter(f, 0), scene = new SceneModel(), ring = f.state.boss!.ring!;
  let aim: number | undefined, raised = 0, hit = false, held = false, shoved = false;
  for (let n = 0; n < f.ctx.ticks(40); n++) {
    const move = own(f), slam = move.attack === 'bulwark';
    if (!slam && held) break;
    const p = knight.pos;
    if (slam && move.phase === 'tell') aim = move.aim;
    if (aim === undefined) rideTo(f, { x: p.x, y: p.y + (p.y > ring.y ? -2 : 2) });
    else {
      const back = aim + Math.PI + .48*Math.sin(n*.11);
      rideTo(f, { x: p.x + 2*Math.cos(back), y: p.y + 2*Math.sin(back) });
    }
    const state = f.state;
    scene.tick(state, []);
    const row = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === knight.id)!;
    if (row.card === 'G4' || row.card?.startsWith('Giant Shield Shove')) {
      const { sink } = recorder(.01, state.clock.tick);
      sink.picture = (name, x, y, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
        if (name !== key) return;
        expect(bend?.pins, row.card + ' ' + row.state).toBeDefined();
        const mesh = recoilChart(bend!, w, h, rot, ax!, ay!);
        const spiral = mesh.uvs.findIndex((u, i) => !(i % 2) && Math.abs(u-125/192) < .001 &&
          Math.abs(mesh.uvs[i+1]!-94/175) < .001);
        expect(spiral).toBeGreaterThanOrEqual(0);
        const dx = x + mesh.positions[spiral]! - row.x;
        const dy = y + mesh.positions[spiral+1]! - row.y + .5*h;
        const lock = slam ? aim! : move.aim;
        const along = dx*Math.cos(lock) + dy*Math.sin(lock);
        if (slam && row.state === 'tell') raised = Math.min(raised, dy);
        if (row.state === 'strike') {
          expect(along).toBeGreaterThan(.1);
          if (slam) { expect(dy - raised).toBeGreaterThan(.15); hit = true; }
          else shoved = true;
        } else if (slam && state.boss!.open) {
          expect(along).toBeGreaterThan(0);
          held = true;
        }
      };
      lookFor(row.kind, row.look, row.form)!(row, sink);
    }
    tick(f);
  }
  expect([shoved, hit, held]).toEqual([true, true, true]);
});
