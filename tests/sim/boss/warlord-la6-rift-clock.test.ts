// The Ember Rifts' one clock (game-plan/boss-cards/LA6-ashen-citadel.md l.132: a rift "burns as a live striped
// ember rift ... Graze once per second inside"; ENEMIES-bosses.md l.158: "Lingering ground (caltrops, pools,
// clouds): touching any number of patches of the same attack is one Graze at most once a second, on one
// shared clock"; the data's `lingering_ground_every_s`). Row O467's line that no test covered: that a rift
// lands at most once in lingering_ground_every_s.
//
// The rifts are the hazards the Warlord's role laid at the signature's word (warlord.ts, the `called` seam;
// beat.ts lays the ground and names it lingering). Every expected number is read from the data by its name.
// The reading of a landing is the rider's own (role-helpers.ts, `landings`: src/sim/rider/words.ts).
import { describe, expect, it, vi } from 'vitest';
import { buildData } from '../../../src/sim/contract/index';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { emptyTheBanner, EMBER_RIFT } from '../../../src/sim/boss/warlord-la6';
import { at, landings, sharedClock, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026: no test file stands on vitest's own). Its ground: these tests ride a fixture, a second or two the
// file on a quiet machine, many times slower in a whole run under load. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<WarlordKit>;

const LAND = 6;
const real = buildData();
/** The stand-ins of warlord-la6.test.ts (a stage of the test, used only where the data holds no such name). */
const DATA = withStandIns({
  'marshal.rift_radius_L': real.number('way_out_clear_L'),
  'marshal.isolate_min_guards': real.number('marshal.rift_life_s'),
});

/** The Marshal: the Warlord's role with the Citadel's signature. */
const marshal = (): F => landFixture((frame) => warlord(frame, [emptyTheBanner()]), LAND, 'Warlord', false, DATA);
const own = (f: F) => warlordOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const every = (f: F) => f.ctx.ticks(n(f, 'lingering_ground_every_s'));

/** The guards this Marshal called whose bodies live. */
function guards(f: F): Enemy[] {
  return own(f).guards.map((g) => f.state.enemies.find((e) => e.id === g.id)!).filter((e) => e && !e.gone && e.hp > 0);
}

/** One world tick, the living guards kept beside the Marshal (half his aura away): his banner stays lit. */
function step(f: F): void {
  guards(f).forEach((g, k) => {
    g.pos = at(f.body.pos, k, n(f, 'marshal.aura_radius_L') / 2);
    g.prev = { ...g.pos };
  });
  tick(f);
}

/** Ticks until a thing holds; throws if it never does. */
function run(f: F, holds: () => boolean, what: string): void {
  const limit = f.ctx.ticks(n(f, 'level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return;
    step(f);
  }
  throw new Error(`never reached: ${what}`);
}

/** The guards of a Call to Arms have stepped out: the rifts laid on that tick, in the order they were laid. */
function called(f: F): Hazard[] {
  run(f, () => own(f).phase === 'recovery' && own(f).attack === 'call', 'the guards step out');
  return f.state.hazards.filter((h) => h.attack === EMBER_RIFT && h.phase === 'tell');
}

describe('Empty the Banner, the rifts of one call are lingering ground (LA6 l.132, ENEMIES-bosses.md l.158)', () => {
  it('the rifts of one call stay, are one group and carry the data\'s clock: a rift lands at most once in lingering_ground_every_s, whichever of them the knight touches', () => {
    const f = marshal();
    const rifts = called(f);
    expect(rifts.length).toBeGreaterThan(1);
    // The rider's own reading of them: a hit when they go live, then one a clock's length, whether he stands
    // on all of them, on one, or steps from one to the next every tick (sharedClock throws where he does not).
    const life = rifts[0]!.endAt - rifts[0]!.liveAt;
    expect(life).toBe(f.ctx.ticks(n(f, 'marshal.rift_life_s')));
    expect(sharedClock(f, rifts)).toBe(Math.ceil(life / every(f)));
  });

  it('one rift stood in through its whole burn lands on the tick it goes live and then every lingering_ground_every_s, and on no tick between', () => {
    const f = marshal();
    const rift = called(f)[0]!;
    const live: Hazard = { ...rift, phase: 'live' };
    const got = landings([live], live.liveAt, live.endAt, () => [live]);
    const expected: number[] = [];
    for (let t = live.liveAt; t < live.endAt; t += every(f)) expected.push(t);
    expect(every(f)).toBeGreaterThan(1);
    expect(expected.length).toBeGreaterThan(1);
    expect(got).toEqual(expected);
  });

  it('the rifts of the next call are a group of their own: their clock is not the first call\'s', () => {
    const f = marshal();
    const first = called(f);
    expect(first.length).toBeGreaterThan(1);
    // The role calls no guard past its cap of helpers (ENEMIES-bosses.md l.107): the first guards leave the field.
    run(f, () => own(f).loop >= 1, 'the next loop');
    for (const g of guards(f)) g.gone = true;
    const second = called(f);
    expect(second.length).toBeGreaterThan(1);
    expect(second.every((h) => !first.includes(h))).toBe(true);
    expect(new Set(first.map((h) => h.group))).toEqual(new Set([first[0]!.id]));
    expect(new Set(second.map((h) => h.group))).toEqual(new Set([second[0]!.id]));
    expect(second[0]!.id).not.toBe(first[0]!.id);
    const life = second[0]!.endAt - second[0]!.liveAt;
    expect(sharedClock(f, second)).toBe(Math.ceil(life / every(f)));
  });
});
