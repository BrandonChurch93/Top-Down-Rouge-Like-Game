import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { lordFixture, ticks, toGate, warn } from '../../sim/boss/lords/helpers';

it('marches the harmless Sovereign, then braces the staff and bows the split crown on guarded cuts', () => {
  const f = lordFixture({ land: 5 }), scene = new SceneModel();
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    warn(f);
    const fight = f.state.boss!;
    function sample(n: number, phase: number) {
      ticks(f, n);
      scene.tick(f.state, f.ctx.takeEvents());
      const row = scene.list(f.state, 1).find(r => r.kind === 'enemy' && r.id === fight.enemyId)!;
      expect(row.state).toBe(phase === 1 ? 'entry' : 'break');
      expect(row.flags & FLAG.untargetable).toBeTruthy();
      const key = 'field-la5/enemy_la5_the_winter_sovereign' + (phase === 1 ? '' : '_phase' + phase);
      function paint(flags: number) {
        const calls: Parameters<WorldSink['picture']>[] = [];
        fieldPainter(row.look)!({ ...row, flags }, { now: f.state.clock.tick, add() {}, picture: (...args) => calls.push(args) });
        return calls.find(c => c[0] === key)!;
      }
      const body = paint(row.flags), bend = body[12]!;
      expect(bend).toBeDefined();
      expect(bendWeight(bend, -.08*body[4])).toBe(0);
      expect(paint(row.flags | FLAG.reduceMotion)[12]).toBeUndefined();
      expect(paint(row.flags & ~FLAG.untargetable)[12]).toBeUndefined();
      return { x: (bend.dx + Math.abs(bend.to)*Math.sin(body[5])) / body[3], y: bend.dy/body[4],
        left: row.until! - f.state.clock.tick };
    }
    const first = sample(1, 1);
    expect(first.x * sample(Math.floor(first.left/2), 1).x).toBeLessThan(0);
    ticks(f, fight.warningUntil - f.state.clock.tick);
    const key = f.ctx.ticks(f.data.number('lord_gate_key_every_s'));
    for (const phase of [2, 3]) {
      toGate(f);
      const start = sample(0, phase), change = sample(key, phase), end = sample(key, phase);
      if (phase === 2) {
        expect(change.x).toBeGreaterThan(start.x);
        expect(end.x).toBeLessThan(change.x);
        expect(end.y).toBeGreaterThan(start.y);
      } else {
        expect(change.y).toBeLessThan(start.y);
        expect(end.x).toBeGreaterThan(change.x);
      }
      const last = sample(end.left - 1, phase);
      expect(last.x).toBeCloseTo(end.x);
      expect(last.y).toBeCloseTo(end.y);
      ticks(f, 1);
      expect(fight.pose).toBe('tell');
    }
  } finally { drop(pack); }
});
