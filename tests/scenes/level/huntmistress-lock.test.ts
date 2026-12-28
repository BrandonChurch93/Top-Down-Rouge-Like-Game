import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { levels } from '../../../src/data';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import { bossFixture, enter, rideTo, tick } from '../../sim/boss/helpers';

it('sights down each locked Drawn Thorn Burst line on release', () => {
  const f = bossFixture({ level: 'LA2.1' });
  const { state } = f;
  const fights = levels[1]!.levels[0]!.fights;
  enter(f, fights.findIndex(row => row.cardName === 'Briar Huntmistress'));
  const ring = state.boss!.ring!;
  const model = new SceneModel();
  const cap = f.ctx.ticks(30);
  const warnings = new Map<number, number>();
  const released: number[] = [];
  for (let step = 0; step < cap && !state.run.end; step++) {
    // Circle the ring so the last lock differs from both earlier lines.
    rideTo(f, { x: ring.x + 3 * Math.cos(step * .025), y: ring.y + 3 * Math.sin(step * .025) });
    tick(f);
    const fight = state.boss;
    if (!fight?.own.marksman) continue;
    model.tick(state, []);
    const role = marksmanOwn(fight);
    if (role.attack !== 'burst') continue;
    const now = state.clock.tick;
    for (const shot of role.shots) {
      if (warnings.has(shot.id)) continue;
      const line = state.hazards.find(h => h.id === shot.id)?.mark?.shape;
      if (line?.kind !== 'capsule') throw new Error('missing Drawn Thorn warning');
      warnings.set(shot.id, Math.atan2(line.y1 - line.y0, line.x1 - line.x0));
    }
    const shot = role.shots.find(s => s.liveAt === now);
    if (!shot) continue;
    expect(state.hazards.find(h => h.id === shot.id)?.phase).toBe('live');
    const bow = model.list(state, 0).find(o => o.kind === 'enemy' && o.id === fight.enemyId)!;
    const angle = warnings.get(shot.id)!;
    expect(bow.angle).toBeCloseTo(angle);
    expect(bow.facing).toBe(Math.sign(Math.cos(angle)));
    released.push(shot.nth);
    if (released.length === 3) break;
  }
  expect(released).toEqual([0, 1, 2]);
}, 10_000);
