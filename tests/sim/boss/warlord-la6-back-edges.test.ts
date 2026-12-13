// Empty the Banner, the signature of the Marshal of Ruin (game-plan/boss-cards/LA6-ashen-citadel.md l.133):
// the banner that goes out in the Marshal's step back, the place tests/sim/boss/warlord-la6.test.ts did not
// stand on.
//
// FOUND BY THE SWEEP (the lead's sb33 of Dec 10, 2026, 6:35 PM MT: "change one line at a time in a scratch
// copy, ride the one file that should catch it, and hold each gap with a test"). One line of
// src/sim/boss/warlord-la6.ts was changed at a time; where its test file stayed green the place was read.
// The file's PICK under l.133 ("a strike under way is played out and an opening under way runs out first;
// the banner goes out on the first tick after, if it still stands empty. In a tell, a recovery or a rest he
// breaks off at once") is written over four phases of the role, and the fourth, the step back toward his
// banner after the Standard Reave's recovery (ENEMIES-bosses.md l.513; the role's phase `back`), had no
// test: with that phase taken for a strike the whole file stayed green. Held here: the time runs out in the
// step back, and the banner goes out on that tick.
//
// The guards are herded as the first file herds them (the stand of the enemies in these tests moves nobody).
// Every number of the game is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { buildData } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { bannerAuraOwn, emptyTheBanner } from '../../../src/sim/boss/warlord-la6';
import { at, NEAR, rideTo, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test stands on vitest's own 5,000). These tests ride a fixture. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<WarlordKit>;

/** A share of a half turn, the test's own. */
const THIRD = 1 / 3;

const LAND = 6;
const real = buildData();
/** The stand-ins of the first file (a stage of the test, while the data names neither): never stood in for a name the data holds. */
const DATA = withStandIns({
  'marshal.rift_radius_L': real.number('way_out_clear_L'),
  'marshal.isolate_min_guards': real.number('marshal.rift_life_s'),
});

const marshal = (): F => landFixture((frame) => warlord(frame, [emptyTheBanner()]), LAND, 'Warlord', false, DATA);
const own = (f: F) => warlordOwn(f.fight);
const aura = (f: F) => bannerAuraOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const reach = (f: F) => n(f, 'marshal.aura_radius_L');
const isolate = (f: F) => f.ctx.ticks(n(f, 'marshal.isolate_s'));

/** The guards this Marshal called whose bodies live, in the order they were called. */
function guards(f: F): Enemy[] {
  return own(f).guards.map((g) => f.state.enemies.find((e) => e.id === g.id)!).filter((e) => e && !e.gone && e.hp > 0);
}

/**
 * One world tick with the guards herded first: all beside the Marshal, half his aura from him, or all just
 * beyond it. The knight is kept against him, body to body, on his side toward the ring's middle and askew of
 * it (a stage of the test: the rider's stand-in of these fixtures moves nobody): so he tells his Standard
 * Reave where his loop may, and in his rests he hangs back from the knight along the ring's wall, away from
 * where he planted his banner, so that his step back to it is a walk of many ticks.
 */
function step(f: F, beside: boolean): void {
  const ring = f.fight.ring!;
  const inward = Math.atan2(ring.y - f.body.pos.y, ring.x - f.body.pos.x);
  const knight = at(f.body.pos, inward + Math.PI * THIRD, f.body.radius + n(f, 'rider_body_radius_L'));
  rideTo(f, knight);
  rideTo(f, knight);
  guards(f).forEach((g, k) => {
    g.pos = at(f.body.pos, k, beside ? reach(f) / 2 : reach(f) + NEAR);
    g.prev = { ...g.pos };
  });
  tick(f);
}

/** Ticks with the guards herded until a thing holds; throws if it never does. */
function run(f: F, beside: boolean, holds: () => boolean, what: string): void {
  const limit = f.ctx.ticks(n(f, 'level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return;
    step(f, beside);
  }
  throw new Error(`never reached: ${what}`);
}

/** The tick the Marshal's first step back begins at with guards called before it, every guard beside him the whole way. */
function backAt(): number {
  const f = marshal();
  run(f, true, () => own(f).phase === 'recovery' && own(f).attack === 'call', 'the guards step out');
  run(f, true, () => own(f).phase === 'back', 'the step back after a Standard Reave');
  return f.state.clock.tick;
}

describe('Empty the Banner, Happens (LA6 l.133): the banner goes out in the step back', () => {
  it('the time runs out on a tick of his step back toward the banner: he breaks off at once and kneels, open for marshal.isolate_open_s', () => {
    const back = backAt();
    const f = marshal();
    // The guards leave his aura so that it has stood empty a tick short of its time when the step back begins.
    run(f, true, () => f.state.clock.tick === back - (isolate(f) - 1), 'the tick the guards leave');
    expect(guards(f).length).toBeGreaterThanOrEqual(n(f, 'marshal.isolate_min_guards'));
    run(f, false, () => f.state.clock.tick === back, 'the step back');
    // The stage holds: he steps back, and no banner went out on the way here.
    expect(own(f).phase).toBe('back');
    expect(Math.hypot(f.body.pos.x - own(f).banner.x, f.body.pos.y - own(f).banner.y)).toBeGreaterThan(f.body.radius);
    expect(aura(f).empty).toBe(isolate(f) - 1);
    expect(aura(f).out).not.toBe(own(f).loop);
    expect(f.fight.open).toBe(false);
    step(f, false);
    expect(own(f).phase).toBe('beat');
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'marshal.isolate_open_s')));
    expect(aura(f)).toMatchObject({ empty: 0, out: own(f).loop });
  });
});
