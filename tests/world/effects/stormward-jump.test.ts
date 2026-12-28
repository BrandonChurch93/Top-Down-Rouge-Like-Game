import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { forward, fusionRow, run, still, weaponFixture } from '../../sim/weapons/helper';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { ANY, register, unregister } from '../../../src/world/index';
import { weaponLines } from '../../../src/world/effects/index';
import type { FrameFacts } from '../../../src/world/effects/steel';
import { STORMWARD_SNARES } from '../../../src/world/effects/weapons';
import { PHASE_1_WINDOWS, aspectOf, copy } from '../../scenes/level/run';

it('links the two hit bodies and sends the unused jump back to the second within one gap', () => {
  const row = fusionRow(STORMWARD_SNARES);
  const fx = weaponFixture(STORMWARD_SNARES, row.rank, row.form);
  const dx = -planWord('w_snares_line_first_L') * forward(fx).x;
  const first = still(fx, dx, 0.1);
  const second = still(fx, dx + 0.5, 1.8);
  const gap = ticksOf(proseNumber('bell_chain_jump_gap_s'));
  const arm = ticksOf(settingNumber('w_snares_windup_s')) + ticksOf(planWord('w_snares_armed_after_s'));
  run(fx, arm + 2 * gap + 1);
  const hops = fx.ctx.takeEvents().filter(e => e.type === 'weaponFired' && e.beat === 'jump');
  expect(hops).toMatchObject([{ pos: second.pos }, { pos: second.pos }]);
  const from = fx.hits.find(h => h.tick === arm + gap && h.enemyId === second.id)!.from;
  expect(from).toEqual(first.pos);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as { frames: Record<string, FrameFacts> };
  const { painter } = weaponLines(key => frames[key]).find(line => line.look === STORMWARD_SNARES)!;
  const model = new SceneModel();
  const { state, events } = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  state.shapes = [];
  model.tick(state, events);
  register('shape', STORMWARD_SNARES, ANY, painter);
  try {
    for (const [i, event] of hops.entries()) {
      state.clock.tick += gap;
      model.tick(state, [{ ...event, tick: state.clock.tick }]);
      const hit = copy(model.list(state, 0)).find(it => it.look === STORMWARD_SNARES && it.stateSince === state.clock.tick)!;
      // Supply the scene's jump fields from the actual combat hits, independently of shared scene wiring.
      const paint = (age: number) => {
        const pictures: Parameters<WorldSink['picture']>[] = [];
        painter({ ...hit, from: i ? undefined : from, what: i ? 'return' : undefined, t: age / ticksOf(LIFE_S.spark) }, {
          now: state.clock.tick + age, flashing: 'off', picture: (...args) => pictures.push(args),
          add: () => { throw new Error('Unexpected placeholder geometry'); },
        });
        expect(pictures.find(p => p[0] === 'fx-bell/strike')?.slice(1, 3)).toEqual([second.pos.x, second.pos.y]);
        return pictures.find(p => p[0] === 'fx-bell/bolt');
      };
      const [, x, y, , length, angle] = paint(0)!;
      if (!i) {
        expect([x, y]).toEqual([second.pos.x, second.pos.y]);
        expect(x + length * Math.sin(angle)).toBeCloseTo(first.pos.x);
        expect(y - length * Math.cos(angle)).toBeCloseTo(first.pos.y);
      } else {
        expect(y).toBeLessThan(second.pos.y);
        expect(y - length * Math.cos(angle)).toBeCloseTo(second.pos.y);
        expect(paint(Math.floor(gap / 2))![4]).toBeGreaterThan(length);
        const back = paint(gap - 1)!;
        expect(back.slice(1, 3)).toEqual([second.pos.x, second.pos.y]);
        expect(back[4]).toBeCloseTo(length);
      }
      expect(paint(gap)).toBeUndefined();
    }
  } finally {
    unregister('shape', STORMWARD_SNARES, ANY);
  }
});

it('shows a Bell crackle at each Stormward jump and return without a trap or another sky bolt', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as { frames: Record<string, FrameFacts> };
  const { painter } = weaponLines(key => frames[key]).find(line => line.look === STORMWARD_SNARES)!;
  const { state, events } = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  state.shapes = [];
  const model = new SceneModel();
  model.tick(state, events);
  const pos = { ...state.enemies.find(e => !e.gone && e.hp > 0)!.pos };
  const tick = ++state.clock.tick;
  const jump = { type: 'weaponFired', tick, slot: 1, weapon: STORMWARD_SNARES, form: 'fusion', beat: 'jump', pos } as const;
  const impacts = () => copy(model.list(state, 0)).filter(i => i.kind === 'shape' && i.look === STORMWARD_SNARES);
  register('shape', STORMWARD_SNARES, ANY, painter);
  try {
    model.tick(state, [jump, { ...jump, weapon: 'thunder_bell' }]);
    expect(impacts()).toHaveLength(1);
    model.tick(state, [{ ...jump, tick: ++state.clock.tick }]);
    const hits = impacts();
    expect(hits).toHaveLength(2);
    const pictures: Parameters<WorldSink['picture']>[] = [];
    const sink: WorldSink = {
      now: state.clock.tick, flashing: 'off',
      picture: (...args) => pictures.push(args),
      add: () => { throw new Error('Unexpected placeholder geometry'); },
    };
    for (const hit of hits) painter(hit, sink);
    expect(pictures).toHaveLength(2);
    for (const [key, x, y, , , , , alpha, , , add] of pictures) {
      expect([key, x, y, add]).toEqual(['fx-bell/strike', pos.x, pos.y, false]);
      expect(alpha).toBeGreaterThan(0);
    }
    expect(pictures[0]![5]).not.toBe(pictures[1]![5]);
    for (let i = 0; i < ticksOf(LIFE_S.spark) - 1; i++) {
      state.clock.tick++;
      model.tick(state, []);
    }
    const last = impacts();
    expect(last).toHaveLength(1);
    painter(last[0]!, sink);
    expect(pictures[2]![7]).toBeLessThan(pictures[1]![7]);
    state.clock.tick++;
    model.tick(state, []);
    expect(impacts()).toHaveLength(0);
  } finally {
    unregister('shape', STORMWARD_SNARES, ANY);
  }
});
