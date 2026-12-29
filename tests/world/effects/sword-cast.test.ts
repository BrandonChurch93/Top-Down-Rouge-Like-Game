import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { riderPainter } from '../../../src/world/rider';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { setFaceTold, STEER_GRID } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { weapons } from '../../../src/sim/weapons/index';
import { greatswordCut } from '../../../src/world/effects/greatsword';
import { checkRows, still, weaponFixture } from '../../sim/weapons/helper';

it('locks each sword side to its tell and carries Crimson Oath clockwise from its first hit despite a turn', () => {
  const rows = checkRows('greatsword');
  const arcs = [...settingNumbers('w_greatsword_arc_deg'), settingNumber('w_greatsword_arc_deg_evolved')];
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const ride = riderPainter(k => frames[k]);
  const paint = greatswordCut(k => frames[k],
    () => ({ brightness: 1, blood: false }), arcs, 1);
  const unavailable = frames['rider/knight'].sheet;
  const recovering = greatswordCut(k => frames[k]?.sheet === unavailable ? null : frames[k],
    () => ({ brightness: 1, blood: false }), arcs, 1);
  const draws: Parameters<WorldSink['picture']>[] = [];
  const sink = { picture: (...args: Parameters<WorldSink['picture']>) => draws.push(args) } as unknown as WorldSink;
  for (const row of [rows[0]!, rows.at(-1)!]) {
    const fx = weaponFixture('greatsword', row.rank, row.form, { modules: { rider } });
    const { state, ctx } = fx;
    const model = new SceneModel();
    const target = still(fx, 0, -1);
    target.body = 'enemy_la1_boar_raider';
    model.tick(state, []);
    const sides = new Set<number>();
    const keys = new Set<number>();
    let lock: number | undefined;
    let turned = false, roundStarted = false, finished = false;
    let tellId = -1;
    for (let n = 0; n < ctx.ticks(3); n++) {
      state.clock.tick++;
      rider.steer(state, ctx, { type: 'steer', x: 0, y: STEER_GRID, tick: state.run.gateTick });
      // Aim NE for the first windup, SW through its impact, NE again
      // for the round, then reverse aim while the round is in flight.
      const side = roundStarted || (turned && sides.size < 2) ? -1 : 1;
      setFaceTold(state, side, side * STEER_GRID, -side * STEER_GRID);
      rider.move(state, ctx);
      const at = state.rider.pos;
      target.pos = { x: at.x + Math.cos(lock ?? 0), y: at.y + Math.sin(lock ?? 0) };
      weapons.fire(state, ctx);
      model.tick(state, ctx.takeEvents());
      const list = model.list(state, 0);
      for (const item of list) {
        if (item.kind !== 'shape' || item.look !== 'greatsword' || item.endAt !== undefined) continue;
        const round = item.arc >= Math.PI - 1e-9;
        if (item.state === 'tell' && !round) {
          if (tellId !== item.id) { tellId = item.id; lock = item.angle; }
          expect(item.angle).toBe(lock);
          turned = true;
        }
        if (item.state !== 'live') continue;
        draws.length = 0;
        recovering(item, sink);
        const rim = draws.at(-1)!;
        expect(rim?.[0]).toBe('fx-lance/after');
        expect(Math.hypot(rim[1] - item.x, rim[2] - item.y)).toBeCloseTo(item.size);
        expect(rim[7]).toBeGreaterThan(0);
        draws.length = 0;
        paint(item, sink);
        const [name, x, y, w, h, rot] = draws[0]!;
        const swept = [0.4, 0.7, 1][Number(name.split('-').at(-1)) - 1]!;
        const arc = Number(name.split('-').at(-2)) * Math.PI / 180;
        const edge = rot + Math.sign(h) * (swept - 0.5) * arc;
        expect(rim[1]).toBeCloseTo(x + item.size * Math.cos(edge));
        expect(rim[2]).toBeCloseTo(y + item.size * Math.sin(edge));
        expect([x, y, w]).toEqual([item.x, item.y, item.size * frames[name].wL]);
        if (!round) {
          expect(rot).toBe(lock);
          if (!sides.size && item.t === 0) expect(fx.hits.some(hit => hit.tick === state.clock.tick)).toBe(true);
          sides.add(item.id);
          continue;
        }
        if (!roundStarted) {
          expect(item.t).toBe(0);
          expect(fx.hits.some(hit => hit.tick === state.clock.tick)).toBe(true);
          roundStarted = true;
        } else expect(item.angle).not.toBeCloseTo(item.firstAngle!);
        expect(h).toBeGreaterThan(0);
        const key = Number(name.split('-').at(-1));
        keys.add(key);
        // The actual art keys end 40%, 70%, 100% along the widest arc.
        const lead = ([0.4, 0.7, 1][key - 1]! - 0.5) * Math.max(...arcs) * Math.PI / 180;
        expect(rot + lead).toBeCloseTo(-Math.PI / 4 + item.t * 2 * Math.PI, 5);
        const knight = asWorldItem(list.find(isKnight)!);
        expect(knight.swordAim?.reach).toBe(1);
        expect(Math.sin(knight.swordAim!.angle)).toBeCloseTo(Math.sin(rot + lead), 5);
        const grips: string[] = [];
        ride(knight, { now: state.clock.tick, add() {}, picture(key, _x, _y, width) {
          if (key === 'rider/knight-greatsword') {
            expect(Math.sign(width) * Math.cos(knight.swordAim!.angle)).toBeCloseTo(Math.cos(rot + lead), 5);
            grips.push(key);
          } else if (key === 'rider/lance-shaft') grips.push(key);
        } });
        expect(grips).toEqual(['rider/knight-greatsword']);
        finished = item.t === 1;
      }
      if (sides.size === 2 && (row.form === 'base' || finished)) break;
    }
    expect(sides.size).toBe(2);
    expect(finished).toBe(row.form === 'evolved');
    expect(keys.size).toBe(row.form === 'base' ? 0 : 3);
  }
});
