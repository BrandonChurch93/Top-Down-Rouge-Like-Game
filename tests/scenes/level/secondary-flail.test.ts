import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { weaponLines } from '../../../src/world/effects';
import { riderPainter, hatchetGrip } from '../../../src/world/rider';

it('anchors a picked flail to its handle and then the sword glove through a Greatsword cut', () => {
  const sim = createSim(firstRideStart(), 1, 'computer', buildModules());
  const { state, modules, ctx } = sim;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const ride = riderPainter(k => frames[k]);
  const ball = weaponLines(k => frames[k]).find(q => q.look === 'spiked_flail')!.painter;
  modules.cards.grant(state, ctx, 'spiked_flail');
  let held = false;
  for (let i = 0; i < ctx.ticks(2); i++) {
    const { events } = sim.step([]);
    scene.tick(state, events);
    const list = scene.list(state, 1), knight = asWorldItem(list.find(isKnight)!);
    const head = list.find(q => q.look === 'spiked_flail' && q.state === 'live');
    if (!head) continue;
    const layers: Parameters<WorldSink['picture']>[] = [];
    const sink: WorldSink = { now: state.clock.tick, add() {}, picture(...args) { layers.push(args); } };
    ball(asWorldItem(head), sink);
    ride(knight, sink);
    expect(layers.filter(([k]) => k === 'fx-flail/ball').at(-1)?.slice(1, 3)).toEqual([head.x, head.y]);
    const chains = layers.filter(([k]) => k === 'fx-flail/chain');
    const [, x, y, w, , a] = chains[knight.flailNear && chains.length > 1 ? 1 : 0]!;
    const rootX = x - w * Math.cos(a) / 2, rootY = y - w * Math.sin(a) / 2;
    const carry = layers.find(([k]) => k === 'rider/knight-spiked_flail');
    if (knight.swordSweep === undefined) {
      const [, px, py, width, height, turn, , , ax, ay] = carry!;
      const u = (111 / 114 - ax!) * width, v = (55 / 126 - ay!) * height;
      expect(rootX).toBeCloseTo(px + u * Math.cos(turn) - v * Math.sin(turn));
      expect(rootY).toBeCloseTo(py + u * Math.sin(turn) + v * Math.cos(turn));
      held = true;
    } else if (held && state.shapes.some(s => s.weapon === 'greatsword' && s.phase === 'live')) {
      expect(carry).toBeUndefined();
      expect(layers.some(([k]) => k === 'rider/knight-greatsword')).toBe(true);
      const glove = hatchetGrip(knight, state.clock.tick)!;
      expect(rootX).toBeCloseTo(knight.x + glove.x);
      expect(rootY).toBeCloseTo(knight.y + glove.y);
      return;
    }
  }
  throw Error('No flail-to-sword handoff');
});

it('keeps the orbit and arrow painted while a picked bow borrows the Flail starter grip', () => {
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: 'spiked_flail' } },
    1, 'computer', buildModules());
  const { state, modules, ctx } = sim;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const ride = riderPainter(k => frames[k]);
  const lines = weaponLines(k => frames[k]);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 5, y: 0 }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  modules.cards.grant(state, ctx, 'longbow');
  let released = false;
  for (let i = 0; i < ctx.ticks(2); i++) {
    scene.tick(state, sim.step([]).events);
    const list = scene.list(state, 1), rider = asWorldItem(list.find(isKnight)!);
    const keys: string[] = [];
    const sink: WorldSink = { now: state.clock.tick, add() {}, picture(key) { keys.push(key); } };
    for (const item of list) {
      if ((item.look === 'longbow' || item.look === 'spiked_flail') && item.endAt === undefined)
        lines.find(l => l.look === item.look)!.painter(asWorldItem(item), sink);
    }
    ride(rider, sink);
    if (!keys.includes('fx-longbow/arrow')) continue;
    expect(keys).toContain('fx-flail/ball');
    expect(keys).toContain('fx-flail/chain');
    if (!released) {
      expect(keys).toContain('rider/knight-longbow');
      expect(keys).not.toContain('rider/knight-spiked_flail');
      released = true;
    } else if (keys.includes('rider/knight-spiked_flail')) {
      expect(keys).not.toContain('rider/knight-longbow');
      return;
    }
  }
  throw Error('No bow release and return to the flail during arrow flight');
});
