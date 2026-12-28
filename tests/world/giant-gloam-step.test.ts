import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { copyOf, glamourMeasures } from '../../src/sim/enemies/glamour';
import { GIANT_GLOAM_PART, LINES } from '../../src/world/bodies/big/index';
import { SHADOW_FRAME } from '../../src/world/bodies/regular';
import { drop, frameInfo, hold, type PackJson } from '../../src/world/sheets/pack';
import { AwayRider } from '../sim/integration/bed';

it('paints the Giant’s three crossing keys and hands off to Cut-in before the three G2 bounds', () => {
  for (const name of ['common', 'la7']) {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const data = buildData(), level = 'LA7.2';
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  state.clock.wave = ctx.ticks(data.level(level).fights[0]!.atS) - 1;
  const scene = new SceneModel(), rider = new AwayRider(1, 'far');
  const paint = LINES.find(l => l.look === 'enemy_la7_giant_gloam_hound')!.painter(frameInfo);
  const frames = new Set<string>(), bounds: string[] = [];
  let inBound = false;
  let destination: { x: number; y: number } | undefined, started = -1, strike = -1;
  for (let i = 0; i < ctx.ticks(20); ++i) {
    state.rider.hp = state.rider.maxHp;
    const { events } = sim.step(rider.inputs(state));
    scene.tick(state, events);
    const e = state.enemies.find(b => b.id === state.boss?.enemyId);
    if (!e) continue;
    const now = state.clock.tick;
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === e.id)!;
    if (events.some(a => a.type === 'enemyBeat' && a.id === e.id && a.beat === 'copyStep')) {
      const shape = copyOf(state, e)!.shape;
      if (shape.kind !== 'circle') throw Error('no locked copy');
      destination = { x: shape.x, y: shape.y };
      started = now;
    }
    if (!destination) continue;
    const keys: string[] = [], shadows: number[][] = [], outlines: number[][] = [];
    let ribbons = 0;
    paint(row, {
      now,
      add(_kind, _x, _y, _w, _h, _rot, colour) { if (colour === 0x7be3da) ribbons++; },
      picture(key, x, y) {
        if (key === SHADOW_FRAME) shadows.push([x, y]);
        else if (!key.includes('/edge-')) keys.push(key.slice(GIANT_GLOAM_PART.length + 1));
      },
      shapeOf(key, x, y) { if (key.endsWith('/edge-step-3')) outlines.push([x, y]); },
    });
    if (now < started + ctx.ticks(glamourMeasures().step)) {
      expect(shadows).toEqual([[e.pos.x, e.pos.y]]);
      expect(outlines).toEqual([[destination.x, destination.y]]);
      expect(ribbons).toBe(2);
      expect(keys).toHaveLength(1);
      frames.add(keys[0]!);
      continue;
    }
    expect(outlines).toHaveLength(0);
    expect(ribbons).toBe(0);
    if (strike < 0) {
      expect([...frames]).toEqual(['step-1', 'step-2', 'step-3']);
      expect(e.pos).toEqual(destination);
      expect(keys).toEqual(['cutin-tell-1']);
      strike = row.until!;
    }
    if (now < strike) expect(row.state).toBe('tell');
    if (now === strike) expect(keys).toEqual(['cutin-strike-1']);
    const striking = row.card === 'G2' && row.state === 'strike';
    if (striking && !inBound) bounds.push(keys[0]!);
    inBound = striking;
    if (row.state === 'opening') break;
  }
  expect(started).toBeGreaterThan(0);
  expect(bounds).toEqual(['cutin-strike-1', 'cutin-strike-1', 'cutin-strike-1']);
}, 240_000);
