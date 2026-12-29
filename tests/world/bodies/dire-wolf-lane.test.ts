import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { layItem } from '../../../src/scenes/level/table';
import { showSheet, drop, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, own, tick, rideRound } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('holds the painted Dire Wolf on the Cut-in and the next locked pounce lane with only the Blackwood field', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  const key = 'field-la2/enemy_la2_dire_wolf';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const f = bossFixture({ level: 'LA2.1' }), scene = new SceneModel();
  const boss = enter(f, 0);
  const seen = new Set<string>();
  let crouched = 0;
  for (let i = 0; i < f.ctx.ticks(18); i++) {
    const a = own(f);
    if (!['tell', 'strike', 'crouch'].includes(a.phase))
      rideRound(f, 2.1, Math.atan2(-boss.pos.y, -boss.pos.x) + .25);
    scene.tick(f.state, []);
    const lane = a.chain[a.run];
    if (lane && (a.phase === 'strike' || f.state.clock.tick === lane.liveAt - 1)) {
      const row = scene.list(f.state, 1).find(q => q.kind === 'enemy' && q.id === boss.id)!;
      const { sink } = recorder(.01, f.state.clock.tick);
      let length = 0;
      sink.picture = (name, x, y, w, h, rot, _tint, alpha, ax, ay, _add, _cut, bend) => {
        if (name !== key || alpha <= 0) return;
        expect(bend?.pins).toBeDefined();
        const { positions, uvs } = recoilChart(bend!, w, h, rot, ax!, ay!);
        const point = (col: number, line: number) => {
          for (let n = 0; n < uvs.length; n += 2)
            if (Math.abs(uvs[n]! * 192 - col) < .001 && Math.abs(uvs[n+1]! * 115 - line) < .001)
              return { x: x + positions[n]!, y: y + positions[n+1]! };
          throw Error('missing wolf landmark');
        };
        const nose = point(185, 53), rump = point(59, 53);
        const c = Math.cos(lane.aim), s = Math.sin(lane.aim);
        expect(nose.x).toBeCloseTo(row.x + boss.hurtRadius * c, 5);
        expect(nose.y).toBeCloseTo(row.y + boss.hurtRadius * s, 5);
        length = (nose.x - rump.x)*c + (nose.y - rump.y)*s;
      };
      layItem(row, sink, undefined, false, f.state);
      expect(length).toBeGreaterThan(0);
      seen.add(a.attack + '/' + a.phase);
      if (a.phase === 'crouch') crouched = length;
      if (a.attack === 'pounce' && a.phase === 'strike' && a.run === 1) {
        expect(seen).toContain('cutin/tell');
        expect(seen).toContain('cutin/strike');
        expect(crouched).toBeGreaterThan(0);
        expect(length).toBeGreaterThan(crouched);
        return;
      }
    }
    tick(f);
  }
  throw Error('never reached the second pounce');
});
