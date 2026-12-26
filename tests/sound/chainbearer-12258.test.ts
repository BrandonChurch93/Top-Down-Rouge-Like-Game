import { expect, it } from 'vitest';
import { bombardierOwn } from '../../src/sim/boss/bombardier';
import { SoundCounter } from '../../src/sound/index';
import { bossFixture, enter, momentOf, tick } from '../sim/boss/helpers';
import { fightOf } from '../sim/boss/role-helpers';
import { start } from '../sim/integration/bed';
import { SOUND_TEST_LIMIT_MS } from './limits';

// SOUND.md:1241 and the LA8 card:96–100. Standing at rest is not the opening:
// in one the censer swings, in the other it is on the floor. No period is given.
it('counts the Smoke-Chain Bearer pendulum in ordinary rests, not just the entry or attacks', () => {
  function observe(land: number, strong: boolean) {
    const { level, fight } = fightOf('Bombardier', strong, land);
    const f = bossFixture({ level });
    const body = enter(f, fight);
    const counter = new SoundCounter({ ...start, level });
    counter.begin();
    const bearer = land === 8;
    if (bearer) expect(momentOf(f, /chainbearer_chain_rattle/)).toBe('B668');
    const phase = () => bombardierOwn(f.state.boss!).phase;
    const report = { level, fight, body: body.body, entry: 0, lobTells: 0, rests: 0, reentries: 0,
      walking: 0, idle: 0, setDown: 0, raw: 0, outside: 0, counted: 0, onWalk: 0, atRest: 0 };
    let cursor = 0;
    function hear(where: 'walk' | 'idle' | 'other') {
      for (; cursor < f.ctx.events.length; cursor++) {
        const event = f.ctx.events[cursor]!;
        const fired = counter.event(event);
        if (event.type === 'attackBeat' && fired.includes('B373')) report.lobTells++;
        if (event.type !== 'bossBeat') continue;
        if (event.moment === 'B373' && fired.includes('B373')) report.entry++;
        if (event.moment !== 'B668') continue;
        report.raw++;
        if (!bearer || event.id !== body.id || event.body !== body.body || where === 'other') {
          report.outside++;
        } else if (fired.includes('B668')) {
          if (where === 'walk') report.onWalk++;
          else report.atRest++;
        }
      }
    }
    hear('other');
    // The standing ride of tests/sound/bosses.ts. Sample the actual post-step phase:
    // a swing in a tell, a roll, a haul or a snag cannot pay for a resting swing.
    const limit = f.ctx.ticks(180);
    for (let i = 0; i < limit && f.state.boss?.stage === 'fight'; i++) {
      const before = phase();
      const { x, y } = body.pos;
      tick(f);
      if (f.state.boss?.stage !== 'fight') {
        hear('other');
        break;
      }
      const now = phase();
      const moved = x !== body.pos.x || y !== body.pos.y;
      if (before === 'rest' && now !== 'rest') report.rests++;
      if (before !== 'rest' && now === 'rest' && report.rests) report.reentries++;
      if (before === 'opening' && now === 'opening' && !moved) report.setDown++;
      if (before === 'rest' && now === 'rest') {
        if (moved) report.walking++;
        else report.idle++;
      }
      hear(now !== 'rest' ? 'other' : moved ? 'walk' : 'idle');
    }
    report.counted = counter.counts()['B668'] ?? 0;
    console.log(JSON.stringify(report));
    return report;
  }

  const plain = observe(8, false);
  const other = observe(1, false);
  const stronger = observe(8, true);
  const again = observe(8, false);
  expect(again).toEqual(plain);
  expect(other.body).not.toBe(plain.body);
  expect(other.rests).toBeGreaterThan(0);
  expect([other.raw, other.counted]).toEqual([0, 0]);
  expect(plain.walking).toBeGreaterThan(0);
  expect(plain.idle).toBeGreaterThan(0);
  for (const ride of [plain, stronger, again]) {
    expect(ride.entry).toBe(1);
    expect(ride.lobTells).toBeGreaterThan(0);
    expect(ride.reentries).toBeGreaterThan(0);
    expect(ride.setDown).toBeGreaterThan(0);
    expect(ride.outside).toBe(0);
    expect(ride.counted).toBe(ride.raw);
    expect(ride.counted).toBe(ride.onWalk + ride.atRest);
  }
  for (const ride of [plain, stronger, again]) {
    expect(ride.counted, `${ride.level} B668: silent across ${ride.rests} complete rests`).toBeGreaterThan(0);
  }
}, SOUND_TEST_LIMIT_MS);
