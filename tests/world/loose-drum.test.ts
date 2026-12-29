import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import { looseDrumOwn } from '../../src/sim/boss/breaker-la8';
import { looseDrum, paintDrumRelease, paintLooseDrum } from '../../src/world/loose-drum';
import { hold } from '../../src/world/sheets/pack';
import { bossBody, bossFixture, enter, own, planNumber, rideTo, tick, until, untilPhase } from '../sim/boss/helpers';
import { recorder } from './marks/raster';

it.each([true, false])('keeps the real Smash roll line fixed and hands off the solid only after a push (east-west: %s)', horizontal => {
  const level = levels.find(l => l.number === 8)!.levels.find(l => l.fights.some(b => b.role === 'Breaker'))!;
  const f = bossFixture({ level: `LA8.${level.level}` });
  enter(f, level.fights.findIndex(b => b.role === 'Breaker'));
  const fight = f.state.boss!, ring = fight.ring!;
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' &&
    own(f).until - f.state.clock.tick <= 1, 'before Smash');
  const boss = bossBody(f);
  boss.pos = { x: ring.x, y: ring.y };
  boss.prev = { ...boss.pos };
  const dx = horizontal ? 1 : 0, dy = horizontal ? 0 : 1;
  const reach = f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
  rideTo(f, { x: ring.x + dx*reach, y: ring.y + dy*reach });
  hold(JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')));
  untilPhase(f, 'strike', 'smash');
  until(f, () => f.state.clock.tick + 1 === own(f).until, 'last Smash frame');
  const pictures: unknown[][] = [];
  const draw = () => paintDrumRelease(fight, {
    now: f.state.clock.tick + 1, add() {}, picture(key, x, y) { pictures.push([key, x, y]); },
  }, f.state);
  draw();
  expect(pictures).toHaveLength(1);
  tick(f);
  draw();
  const drum = looseDrumOwn(fight).drums[0]!;
  expect(pictures).toEqual([['props-la8/long', drum.x, drum.y]]);
  expect(looseDrum(fight)).toBeUndefined();
  const side = f.data.number('titan.drum_across_L') / 2 + f.data.number('rider_body_radius_L');
  rideTo(f, { x: drum.x + dx*side, y: drum.y + dy*side });
  tick(f);
  const cue = looseDrum(fight)!;
  const { sink, parts } = recorder();
  paintLooseDrum(cue, sink);
  expect(parts.every(p => p.shape === 'box' && p.sx > ring.r)).toBe(true);
  expect(parts[0]!.rot).toBe(horizontal ? 0 : Math.PI/2);
  expect(cue[0]!.rolling).toBeNull();
  f.state.rider.steer = { x: -dx, y: -dy };
  tick(f);
  tick(f);
  const moving = looseDrum(fight)!;
  expect(drum.solid).toBeUndefined();
  expect(moving[0]!.rolling).toEqual({ x: drum.x, y: drum.y });
  parts.length = 0;
  paintLooseDrum(moving, { ...sink, picture(key, x, y) {
    expect([key, x, y]).toEqual(['props-la8/long', drum.x, drum.y]);
  } });
  expect(parts[0]!.sx).toBeCloseTo(cue[0]!.length);
  expect(parts[0]!.x).toBeCloseTo(cue[0]!.x);
  expect(parts[0]!.y).toBeCloseTo(cue[0]!.y);
  expect(parts.some(p => p.x === drum.x && p.y === drum.y)).toBe(true);
  until(f, () => looseDrumOwn(fight).drums.length === 0, 'the drum breaks');
  expect(looseDrum(fight)).toBeUndefined();
});
