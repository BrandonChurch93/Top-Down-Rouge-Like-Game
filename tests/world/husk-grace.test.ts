import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import type { DrawItem } from '../../src/scenes/level/kinds';
import { ticksOf } from '../../src/sim/contract/index';
import { enemies } from '../../src/sim/enemies/index';
import { NEUTRAL } from '../../src/world/marks/numbers';
import { ANY, register, unregister } from '../../src/world';
import { installMarks } from '../../src/world/marks';
import { drop, hold } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';

it('shows Ember Husk silhouettes at both locked points and follows the harmless Thralls until first Graze', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  installMarks((kind, look, form, painter) => {
    if (kind === 'warning' && look === ANY) {
      register(kind, look, form, painter);
      onTestFinished(() => unregister(kind, look, form));
    }
  });
  onTestFinished(() => drop(pack));
  const bed = makeBed(1, VIEW_OF_ONE, 'LA6.5');
  const { state, ctx } = bed, scene = new SceneModel();
  const husk = bed.put('enemy_la6_ember_husk', 'regular', { x: state.rider.pos.x + 3, y: state.rider.pos.y });
  const rows = () => {
    scene.tick(state, bed.events.splice(0));
    return scene.list(state, 1);
  };
  const thrall = 'field-la6/enemy_la6_ash_thrall';
  function paint(row: DrawItem) {
    const rec = recorder();
    const shadows: string[] = [];
    const sink = { ...rec.sink, now: state.clock.tick, shapeOf: (key: string) => { shadows.push(key); } };
    expect(layItem(row, sink, undefined, false, state)).toBe(true);
    return { ...rec, shadows };
  }
  bed.step();
  rows();
  enemies.kill(state, ctx, husk.id, null);
  bed.step();
  const tells = state.hazards.filter(h => h.own['hand'] === 'splitter.birth');
  expect(tells).toHaveLength(2);
  bed.step(tells[0]!.liveAt - state.clock.tick - 1);
  const marks = rows().filter(r => r.kind === 'warning' && tells.some(h => h.id === r.id));
  expect(marks.map(r => paint(r).shadows)).toEqual([[thrall], [thrall]]);
  bed.step();
  const children = state.enemies.filter(e => e.parent === husk.id);
  expect(children).toHaveLength(2);
  function check(safe: boolean) {
    const list = rows();
    for (const child of children) {
      const row = list.find(r => r.kind === 'enemy' && r.id === child.id)!;
      const { parts, pictures } = paint(row);
      expect(pictures.some(p => p.frame.replace(/_stride$/, '') === thrall)).toBe(true);
      expect(child.contact).toBe(!safe);
      const arcs = parts.filter(p => p.colour === NEUTRAL.inner);
      expect(arcs.length > 0).toBe(safe);
      for (const p of arcs) expect(Math.hypot(p.x - row.x, p.y - row.y)).toBeLessThanOrEqual(row.size);
    }
  }
  check(true);
  bed.step(ticksOf(.5) - 1);
  check(true);
  bed.step();
  check(false);
});
