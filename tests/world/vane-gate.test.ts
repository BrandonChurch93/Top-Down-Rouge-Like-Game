import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { gateAngle } from '../../src/sim/boss/lords/geometry';
import { regularBody, regularPainter } from '../../src/world/bodies/regular';
import { lordRide } from '../sim/boss/lords/union-ride';
import { recorder } from '../scenes/level/run';

it('rides the centre of To the Gate while the two Rammers step out inside their hollow marks', () => {
  const r = lordRide(1, 1), scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const paint = regularPainter(regularBody('enemy_la1_battering_rammer', 'body-la1-battering-rammer'), k => frames[k]);
  r.strike();
  const ring = r.state.boss!.ring!;
  const side = Math.sign(Math.sin(gateAngle()));
  r.until(() => r.own().card === 'V6' && r.own().step === 'tell', 'To the Gate',
    { x: ring.x + 1.35, y: ring.y + side * 4.15 });
  const marks = r.own().marks.filter(m => m.card === 'V6');
  expect(marks).toHaveLength(2);
  const target = { x: ring.x, y: ring.y + side * ring.r };
  const gateLine = marks[0]!.y;
  expect((r.state.rider.pos.y - gateLine) * side).toBeLessThan(0);
  const framesSeen = new Set<string>();
  let entered = false;
  while (r.own().step === 'tell' || r.own().step === 'strike') {
    expect(r.step(target)).toBe(r.held());
    scene.tick(r.state, []);
    if (r.own().step !== 'strike') continue;
    const rows = scene.list(r.state, 1);
    const pair = r.state.enemies.filter(e => e.form === 'helper' && !e.gone);
    expect(pair).toHaveLength(2);
    for (const [i, e] of pair.entries()) {
      const m = marks[i]!;
      expect(e.targetable).toBe(true);
      expect(e.contact).toBe(false);
      expect(Math.hypot(e.pos.x - m.x, e.pos.y - m.y) + e.radius).toBeLessThanOrEqual(m.r);
      const row = rows.find(q => q.kind === 'enemy' && q.id === e.id)!;
      const { sink, pictures } = recorder();
      paint(row, { ...sink, now: r.state.clock.tick });
      const key = pictures.find(p => p.frame.includes('/arrival-'))!.frame;
      framesSeen.add(key);
      if (!entered) expect(key).toContain('arrival-1');
    }
    entered = true;
  }
  expect(framesSeen.size).toBe(3);
  expect((r.state.rider.pos.y - gateLine) * side).toBeGreaterThan(0);
  expect(Math.abs(r.state.rider.pos.x - ring.x)).toBeLessThan(.2);
});

it('walks both V6 Rammers on release and paints the full live Ram on a centreward ride', () => {
  const r = lordRide(1, 1), scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const paint = regularPainter(regularBody('enemy_la1_battering_rammer', 'body-la1-battering-rammer'), k => frames[k]);
  r.strike();
  const ring = r.state.boss!.ring!, side = Math.sign(Math.sin(gateAngle()));
  r.until(() => r.own().card === 'V6' && r.own().step === 'tell', 'To the Gate',
    { x: ring.x + 1.35, y: ring.y + side * 4.15 });
  r.until(() => r.own().step === 'strike', 'Rammers arrive', { x: ring.x, y: ring.y + side * ring.r });
  scene.tick(r.state, []);
  // V6 releases the helpers before a regular wave arrival would finish.
  // Follow both walkers and the first reserved charge in the actual loop.
  const walkers = new Set<number>(), charge = new Set<string>();
  for (let i = 0; i < r.ctx.ticks(4); i++) {
    const now = r.state.clock.tick;
    const rows = scene.list(r.state, 1);
    for (const e of r.state.enemies.filter(e => e.form === 'helper' && !e.gone)) {
      const row = rows.find(q => q.kind === 'enemy' && q.id === e.id)!;
      const { sink, pictures } = recorder();
      paint(row, { ...sink, now });
      const key = pictures.find(p => p.frame.startsWith('body-la1-battering-rammer/'))!.frame;
      if (!row.state && (row.speed ?? 0) > 0) {
        expect(key).toContain('/move-');
        walkers.add(e.id);
      }
      if (r.state.hazards.some(h => h.ownerId === e.id && h.phase === 'live' && h.card === 'Ram, Telegraphed Charger')) {
        expect(key).toContain('/strike-');
        charge.add(key);
      }
    }
    if (charge.size === 3) break;
    r.step({ x: ring.x, y: ring.y });
    scene.tick(r.state, []);
  }
  expect(walkers.size).toBe(2);
  expect(charge.size).toBe(3);
});
