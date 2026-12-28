import { expect, it } from 'vitest';
import { kitCard } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { marksman } from '../../../src/sim/boss/marksman';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import { at, rideTo, roleFixture, tick } from './role-helpers';

// SceneModel also lists copies of the ground mark for its outlines. Giving
// those the land would paint the same spill again above the moving bodies.
for (const role of ['Marksman', 'Runner'] as const) {
  const card = role === 'Marksman' ? 'M3' : 'R1';
  it.each([1, 3])('LA%i: only the live ground patch of ' + card + ' gets regional spill art', land => {
    const f = role === 'Marksman' ? roleFixture(marksman, role, false, land) : roleFixture(runner, role, false, land);
    f.answer = () => true;
    const scene = new SceneModel();
    scene.markEdges = true;
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    const advance = () => {
      const bearing = role === 'Runner' ? runnerOwn(f.fight).head + Math.PI : 2 / 3;
      rideTo(f, at(f.body.pos, bearing, 1));
      tick(f);
      scene.tick(f.state, []);
    };
    const attack = kitCard(card).name;
    const patches = () => f.state.hazards.filter(h => h.ownerId === f.body.id && h.attack === attack && h.mark?.kind === 'patch');
    for (let i = 0; i < limit && !patches().length; i++) advance();
    const cast = patches();
    expect(cast.length, role).toBeGreaterThan(0);
    const { liveAt, endAt } = cast[0]!;
    const ids = new Set(cast.map(h => h.id));
    for (const now of [liveAt - 1, liveAt, endAt - 1, endAt]) {
      while (f.state.clock.tick < now) advance();
      const rows = scene.list(f.state, 0).filter(q => q.kind === 'hazard' && ids.has(q.id));
      const ground = rows.filter(q => !q.line && !q.edges && q.seen !== 'spent');
      if (now < endAt) {
        expect(ground.map(q => q.id).sort(), role).toEqual([...ids].sort());
        expect(rows.filter(q => q.line && q.edges)).toHaveLength(ids.size);
        for (const q of ground) expect(q.form).toBe(now < liveAt ? 'tell' : 'live');
      }
      for (const q of rows) {
        const painted = land !== 1 && now >= liveAt && now < endAt && ground.includes(q);
        expect(q.spillLand, role + ' tick ' + now).toBe(painted ? 'LA' + land : undefined);
      }
    }
  });
}
