import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { HeardSession } from '../../src/app/sound-door';
import { ticksOf } from '../../src/sim/index';
import { isTrack } from '../../src/sound/tracks';
import { fightOf } from '../sim/boss/role-helpers';
import { SEED, windowOf } from './helpers';

it('returns to the land track once when the timed Runner escapes without a kill', () => {
  const { level, fight, land } = fightOf('Runner', false);
  const track = 'S' + String(land).padStart(3, '0');
  const heard: string[] = [];
  const sounds = new HeardSession(m => heard.push(...m.fire.filter(isTrack)), new Set([track, 'S018']));
  const core = createCore({ window: windowOf('wide'), seed: SEED, sounds });
  const row = core.data.level(level);
  heard.length = 0;
  core.rideAt(level);
  const state = core.state()!;
  state.fightsDone = row.fights.slice(0, fight).map((_, i) => i);
  state.clock.wave = ticksOf(row.fights[fight]!.atS) - 1;
  let escaped = false;
  core.onStep = (_, events) => { if (events.some(e => e.type === 'bossEscaped')) escaped = true; };
  // Neither side dies before the real countdown and gate crossing.
  for (let i = 0; i < ticksOf(row.lengthS) && !escaped; i++) {
    state.rider.hp = state.rider.maxHp;
    const runner = state.enemies.find(e => e.form === 'boss');
    if (runner) runner.hp = runner.maxHp;
    core.step();
  }
  expect(escaped).toBe(true);
  expect(sounds.counts().U005).toBe(1);
  expect(sounds.counts().S019).toBeUndefined();
  expect(sounds.loops().filter(isTrack)).toEqual([track]);
  expect(heard).toEqual([track, 'S018', track]);
});
