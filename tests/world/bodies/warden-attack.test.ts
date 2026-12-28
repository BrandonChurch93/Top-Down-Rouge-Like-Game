import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { wardenAttack } from '../../../src/world/bodies/warden-attack';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordFixture, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { item, recorder } from '../marks/raster';

it('seats the rack at the bent brow without rotating or mirroring the world offset again', () => {
  const look = 'enemy_la2_the_horned_warden';
  for (const [card, state, suffix, width, brow] of [
    ['W1', 'tell', '_tell', 320, 94],
    ['W6', 'strike', '_phase3_strike', -320, 122],
  ] as const) {
    const row = item('enemy', { look, card, state, stateSince: 10, until: 40 });
    const bent = recorder(0, 20), plain = recorder(0, 20);
    const key = 'field-la2/' + look + suffix;
    wardenAttack(row, plain.sink, key, 0, 234, width, 234, .47);
    wardenAttack(row, bent.sink, key, 0, 234, width, 234, .47, { from: -80, to: -160, dx: 8, dy: -4 });
    const share = (234 - brow - 80)/80;
    expect(bent.parts.length).toBeGreaterThan(0);
    bent.parts.forEach((part, i) => {
      expect(part.x - plain.parts[i]!.x).toBeCloseTo(8*share);
      expect(part.y - plain.parts[i]!.y).toBeCloseTo(-4*share);
    });
  }
});

function pose(row: WorldItem, t: number, w = 320) {
  const now = row.stateSince! + t * (row.until! - row.stateSince!);
  const { sink, parts } = recorder(0, now);
  const key = 'field-la2/' + row.look + (row.picture === 3 ? '_phase3' : '') +
    (row.state === 'recovery' ? '_open' : '_' + row.state);
  wardenAttack(row, sink, key, 0, 234, w, 234, 0);
  return parts;
}

it('raises the rack immediately on a rim-clipped fork-only rush, even with reduced motion', () => {
  const f = lordFixture({ land: 2 });
  const lord = enter(f);
  toTell(f, 'W2', () => inRange(f));
  untilStep(f, 'recovery', 'W2');
  const ring = f.state.boss!.ring!;
  const rim = ring.x + ring.r;
  lord.pos = { x: rim - lord.radius - .75, y: ring.y };
  f.state.rider.pos = { x: rim - .5, y: ring.y };
  untilStep(f, 'tell', 'W1');
  expect(hazards(f).map(h => h.own['part'])).toEqual(['left', 'right']);
  const model = new SceneModel();
  function row() {
    model.tick(f.state, []);
    return { ...model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === lord.id)! };
  }
  const loaded = Math.max(...pose(row(), .99).map(p => p.y));
  f.state.rider.pos = { x: lord.pos.x - 1, y: ring.y };
  untilStep(f, 'strike', 'W1');
  expect(hazards(f).filter(h => h.phase === 'live')).toHaveLength(2);
  const strike = row();
  for (const flags of [strike.flags, strike.flags | FLAG.reduceMotion]) {
    expect(Math.max(...pose({ ...strike, flags }, 0).map(p => p.y))).toBeLessThan(loaded - 18);
  }
  untilStep(f, 'recovery', 'W1');
  expect(pose(row(), 0)).toEqual([]);
});

it.each([['W1', 1], ['W1', 3], ['W6', 3]] as const)('%s in phase %i follows the live lord clock', (code, phase) => {
  const f = lordFixture({ land: 2 });
  const lord = enter(f);
  if (phase === 3) toPhase(f, 3);
  toTell(f, code, () => inRange(f));
  const model = new SceneModel();
  function body() {
    model.tick(f.state, []);
    const row = model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === lord.id)!;
    expect(row.card).toBe(code);
    return { ...row };
  }
  const tell = body();
  const low = (row: WorldItem, t: number) => Math.max(...pose(row, t).map(p => p.y));
  expect(low(tell, .95)).toBeGreaterThan(low(tell, 0) + 18);
  expect(low({ ...tell, angle: Math.PI / 2 }, .9)).toBeGreaterThan(low({ ...tell, angle: -Math.PI / 2 }, .9));
  const quiet = { ...tell, flags: tell.flags | FLAG.reduceMotion };
  expect(pose(quiet, .15)).toEqual(pose(quiet, .95));
  expect(pose({ ...tell, flags: FLAG.stunned }, .5)).toEqual([]);
  expect(pose(tell, 1)).toEqual([]);
  const mirrored = pose({ ...tell, angle: Math.PI - tell.angle }, .6, -320);
  pose(tell, .6).forEach((part, i) => expect(mirrored[i]!.x).toBeCloseTo(-part.x));
  untilStep(f, 'strike', code);
  const strike = body();
  if (code === 'W1') {
    while (f.state.clock.tick + 1 < strike.until!) tick(f);
    expect(low(body(), .99)).toBeLessThan(low(strike, 0) - 12);
  } else {
    expect(low(strike, 0)).toBeGreaterThan(low(tell, .99));
    untilStep(f, 'recovery', code);
    const open = body();
    expect(open.flags & FLAG.open).toBeTruthy();
    expect(pose(open, .95)).not.toEqual(pose(open, 0));
  }
});
