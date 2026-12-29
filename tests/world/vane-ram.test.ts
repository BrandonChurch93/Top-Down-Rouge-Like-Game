import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { gateAngle } from '../../src/sim/boss/lords/geometry';
import { regularBody, regularPainter } from '../../src/world/bodies/regular';
import { lordRide } from '../sim/boss/lords/union-ride';

it.each(['early', 'late'])('Vane’s first Rammers only show a charge that can finish: %s approach', approach => {
  const { frames } = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const paint = regularPainter(regularBody('enemy_la1_battering_rammer', 'body-la1-battering-rammer'), k => frames[k]);
  const r = lordRide(1, 1), scene = new SceneModel();
  r.strike();
  const ring = r.state.boss!.ring!, side = Math.sign(Math.sin(gateAngle()));
  // Cross the Pike Wall aisle, then either meet the first Rammer immediately
  // or turn back from the far half too late to fit a Ram before V2.
  const early = approach === 'early';
  const target = { x: ring.x, y: ring.y + side * (early ? 3 : -3) };
  r.until(() => r.own().reserved >= 0, 'V6 release', target);
  const helper = r.state.enemies.find(e => e.id === r.own().reserved)!;
  const keys = new Set<string>();
  let lane = false;
  const until = r.own().until;
  for (let i = 0; r.own().window && r.state.clock.tick < until; i++) {
    const start = r.events.length;
    r.step(early || i < 65 ? target : helper.pos);
    scene.tick(r.state, r.events.slice(start));
    lane ||= r.state.hazards.some(h => h.ownerId === helper.id && h.mark?.kind === 'lane' && h.phase !== 'spent');
    const item = scene.list(r.state, 1).find(q => q.kind === 'enemy' && q.id === helper.id)!;
    paint(item, { now: r.state.clock.tick, add() {}, picture(key) {
      if (key.startsWith('body-la1-battering-rammer/')) keys.add(key.split('/')[1]!.split('-')[0]!);
    } });
  }
  expect(keys.has('windup')).toBe(early);
  expect(lane).toBe(early);
  expect(keys.has('strike')).toBe(early);
  expect(keys.has('recovery')).toBe(early);
  expect(r.own().window).toBe(false);
  expect(helper.act?.card).not.toBe('Ram, Telegraphed Charger');
  expect(helper.stunUntil).toBeLessThanOrEqual(r.state.clock.tick);
});
