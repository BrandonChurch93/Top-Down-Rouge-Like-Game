import { expect, it } from 'vitest';
import { sprayOwn, threatens } from '../../src/sim/boss/breaker-la4';
import { venomTail } from '../../src/world/venom-tail';
import { at, bossFixture, enter, rideTo, tick, untilPhase } from '../sim/boss/helpers';

it('shows one pinned tip and only wedges that actually earn Stinger-Wrench, then releases the tip', () => {
  const f = bossFixture({ level: 'LA4.1' });
  const boss = enter(f, 1);
  const fight = f.state.boss!;
  const ring = fight.ring!;
  const spray = sprayOwn(fight);
  untilPhase(f, 'rest', 'charge');
  boss.pos = { x: ring.x, y: ring.y };
  rideTo(f, at(boss.pos, .68, 3));
  untilPhase(f, 'strike', 'smash');
  const toward = Math.atan2(boss.pos.y - spray.y, boss.pos.x - spray.x);
  rideTo(f, at(spray, toward + Math.PI / 2, 3.1));
  untilPhase(f, 'recovery', 'smash');
  expect(spray.lines).toHaveLength(8);
  const lines = f.state.hazards.filter(h => spray.lines.includes(h.id))
    .flatMap(h => h.shape.kind === 'capsule' ? [h.shape] : []);
  const tips: { x: number; y: number }[] = [];
  const steps: { x: number; y: number }[] = [];
  function draw(): void {
    for (const id of spray.lines) venomTail(f.state, id, {
      add(shape, x, y, length, _width, angle) {
        if (shape === 'tri') tips.push({ x: x + Math.cos(angle) * length / 2, y: y + Math.sin(angle) * length / 2 });
        if (shape === 'sector') steps.push({ x, y });
      },
    });
  }
  draw();
  expect(tips.some(p => Math.hypot(p.x - spray.x, p.y - spray.y) < .05)).toBe(true);
  expect(steps.some(p => p.x < boss.pos.x)).toBe(true);
  for (const step of steps) expect(threatens(f.ctx, spray, boss, lines, step)).toBe(true);
  rideTo(f, steps[0]!);
  tick(f);
  expect(spray.wrench).toBe(true);
  expect(spray.lines.length).toBeGreaterThan(0);
  tips.length = steps.length = 0;
  draw();
  expect([...tips, ...steps]).toEqual([]);
});
