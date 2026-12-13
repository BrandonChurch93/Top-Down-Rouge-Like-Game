// EDGES OF THE BOMBARDIER (src/sim/boss/bombardier.ts), found by the sweep the lead asked for (br176 of Dec
// 10, 2026, 3:28 PM MT: "a sweep of small changes over your own src against its fast tests: name each change
// no test catches and write the missing test, tests alone").
//
// The sweep: a seeded sample of the small changes of one sign of bombardier.ts, one at a time, against the
// tests of tests/sim/boss that read the Bombardier (the slow ones named in the record left out). Four of
// those that stood with every such test green are held here, on the role's fixture:
//   1. THE STRIKE LASTS UNTIL THE LAST RING HAS BURST, WHATEVER THE RINGS' ORDER (`lastEnd`; the signature's
//      seam `rings`, `delayS`): where a signature's first ring bursts after its second, the strike's end is
//      the later burst's end (the one test of a delay gave the later burst to the last ring, where the last
//      ring's end and the latest end are one);
//   2. A MARK THAT IS CLEARED IS KEPT NOWHERE (ENEMIES-bosses.md l.160, "its marks not yet live are
//      cleared"): staggered in a tell, the mark a signature answered beside the rings (`also`) is spent and
//      the role's bag holds it no more (the change: the bag kept it to the end of a strike that never came);
//   3. A HIT'S ANSWER WAITS FOR THE ATTACK'S END (beat.ts, `hit`: "it || host.busy"): told in a wind-up, a
//      tell or a strike of the kit it is kept (`queued`) and nothing stands open; told in a recovery it stands
//      at once;
//   4. AT A RISE AGAIN IT STANDS (LR34; `rest`): its speed is nought on that tick, where it rode.
// The second sample of the sweep (br180 of Dec 10, 2026, 5:52 PM MT, "a fourth head, the other three roles"):
//   5. A MARK THAT IS OVER IS KEPT NOWHERE: the mark a signature answered beside the rings (`also`) is held
//      by the bag to the tick before its end and no longer, where nothing breaks the attack off (the
//      change: the bag kept every such mark for the rest of the fight);
//   6. A RISE AGAIN CLEARS IT TOO (LR34; ENEMIES-bosses.md l.196; `rest`): called in a tell, the mark beside the
//      rings is spent with them and the bag holds it no more (the change: the bag kept it);
//   7. NO KEG OF A KEG LOB IS THROWN IN ANOTHER ATTACK (card Bo1, l.375; `lobOn`): where a signature's beat
//      stands in the place of the loop's first Keg Lob, so that no Keg Lob has been played, the attack
//      after it throws no keg (the change: the three kegs of a Keg Lob never begun were thrown in the next
//      attack's tell).
// No number of the game is typed here: the test's own seconds and lengths are stand-ins.
import { describe, expect, it, vi } from 'vitest';
import type { Shape, Vec } from '../../../src/sim/contract/index';
import type { Beat, BeatEnd } from '../../../src/sim/boss/beat';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit, BombardierSeams } from '../../../src/sim/boss/bombardier';
import { at, fightOf, hazardById, rideTo, roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, and
 * read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const NONE = 0;
const ONE = 1;
const TWICE = 2;
const THRICE = 3;
/** The test's own seconds and lengths: stand-ins, no number of the game. */
const T = { open: 1, delay: 1 / 4, pool: 1 / 2, keepFromL: 5 / 2, keepToL: 7 / 2, fleeL: 3 / 2, tell: 1 / 2, strike: 1 / 4, recovery: 1 / 4, r: 3 / 8 };

type F = RoleFixture<BombardierKit>;
/** No ride and no stun: the Bombardier stands where the frame lays it (bombardier.test.ts, STILL). */
const STILL = { keepFromL: null, keepToL: null, fleeL: null, stunS: null };
const fixture = (seams?: BombardierSeams, ride = false): F => {
  const f = roleFixture((frame) => bombardier(frame, seams ? [{ land: fightOf('Bombardier', false).land, role: 'Bombardier', name: 'a test', key: 'test', seams }] : []), 'Bombardier', false);
  Object.assign(f.kit, STILL, ride ? { keepFromL: f.kit.keepFromL ?? T.keepFromL, keepToL: f.kit.keepToL ?? T.keepToL, fleeL: f.kit.fleeL ?? T.fleeL } : {});
  return f;
};
const own = (f: F) => bombardierOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
/** The rider stands in the ring's middle (bombardier.test.ts, `park`). */
const park = (f: F): void => rideTo(f, middle(f));
/** Play on, the rider in the middle, until the role is in a phase of an attack. */
function to(f: F, phase: string, attack: string): void {
  until(f, () => {
    park(f);
    return own(f).phase === phase && own(f).attack === attack;
  }, `${attack} ${phase}`);
}

describe('edges of the Bombardier the sweep found unheld (bombardier.ts; br176)', () => {
  it('1. a signature\'s first ring bursts after its second: the strike lasts until the later of them has burst', () => {
    const seams: BombardierSeams = {};
    const f = fixture(seams);
    seams.rings = (_s, _c, _f, _b, attack, _nth, rings) => (attack === 'ring' ? { rings: rings.slice(NONE, TWICE), delayS: [T.delay, NONE] } : null);
    to(f, 'tell', 'ring');
    const rings = own(f).blasts.filter((b) => b.attack === 'ring').map((b) => hazardById(f, b.id));
    expect(rings).toHaveLength(TWICE);
    const [first, second] = rings as [typeof rings[number], typeof rings[number]];
    expect(first.liveAt - second.liveAt).toBe(f.ctx.ticks(T.delay));
    expect(first.endAt).toBeGreaterThan(second.endAt);
    untilPhase(f, 'strike', 'ring');
    expect(own(f).until).toBe(first.endAt);
    // And so it is played: it is in its strike on every tick before the later ring's end.
    while (f.state.clock.tick < first.endAt - ONE) {
      expect(own(f)).toMatchObject({ phase: 'strike', attack: 'ring' });
      park(f);
      tick(f);
    }
    expect(own(f)).toMatchObject({ phase: 'strike', attack: 'ring' });
  });

  it('2. staggered in a tell: the mark a signature answered beside the rings is spent, and the bag holds it no more (l.160)', () => {
    const seams: BombardierSeams = {};
    const f = fixture(seams);
    const pool: Shape = { kind: 'circle', x: middle(f).x, y: middle(f).y + THRICE, r: T.pool };
    seams.rings = (_s, _c, _f, _b, attack, _nth, rings) => (attack === 'ring' ? { rings, also: [{ shape: pool, class: 'Graze' }] } : null);
    let armed = false;
    seams.staggers = () => {
      if (!armed) return null;
      armed = false;
      return { openS: T.open };
    };
    to(f, 'tell', 'ring');
    expect(own(f).also).toHaveLength(ONE);
    const also = hazardById(f, own(f).also[NONE]!.id);
    expect(also.phase).toBe('tell');
    armed = true;
    park(f);
    tick(f);
    expect(own(f).phase).toBe('beat');
    expect(also.phase).toBe('spent');
    expect(own(f).also).toEqual([]);
    expect(own(f).blasts).toEqual([]);
  });

  describe('3. a hit\'s answer told to its signature (beat.ts, `hit`)', () => {
    const END: BeatEnd = { openS: T.open, coins: NONE, skip: NONE, slowTo: null };
    function told(phase: 'windup' | 'tell' | 'strike' | 'recovery'): F {
      const seams: BombardierSeams = {};
      const f = fixture(seams);
      to(f, phase, 'lob');
      let asked = NONE;
      seams.hit = () => (asked++ === NONE ? END : null);
      f.role.hit!(f.state, f.ctx, f.fight, f.body, ONE);
      expect(asked).toBe(ONE);
      return f;
    }
    for (const phase of ['windup', 'tell', 'strike'] as const) {
      it(`in the ${phase} of an attack of the kit it waits: it is kept, the attack goes on and nothing stands open`, () => {
        const f = told(phase);
        expect(own(f).queued).toEqual(END);
        expect(own(f)).toMatchObject({ phase, attack: 'lob', inter: null });
        expect(f.fight.open).toBe(false);
      });
    }
    it('in a recovery it does not wait: the stand begins at once and nothing is kept', () => {
      const f = told('recovery');
      expect(own(f).queued).toBeNull();
      expect(own(f).phase).toBe('beat');
      expect(own(f).inter).not.toBeNull();
    });
  });

  describe('a mark a signature answers beside the rings (`also`), and the bag', () => {
    /** The Powder Ring's tell, a pool of the test's own told beside its rings. */
    function beside(): { f: F; also: ReturnType<typeof hazardById> } {
      const seams: BombardierSeams = {};
      const f = fixture(seams);
      const pool: Shape = { kind: 'circle', x: middle(f).x, y: middle(f).y + THRICE, r: T.pool };
      seams.rings = (_s, _c, _f, _b, attack, _nth, rings) => (attack === 'ring' ? { rings, also: [{ shape: pool, class: 'Graze' }] } : null);
      to(f, 'tell', 'ring');
      expect(own(f).also).toHaveLength(ONE);
      return { f, also: hazardById(f, own(f).also[NONE]!.id) };
    }

    it('5. nothing breaks the attack off: the bag holds the mark on every tick before its end, and no more from the tick it ends', () => {
      const { f, also } = beside();
      const id = also.id;
      expect(also.endAt).toBeGreaterThan(f.state.clock.tick + ONE);
      while (f.state.clock.tick < also.endAt - ONE) {
        expect(own(f).also.map((p) => p.id), `tick ${f.state.clock.tick} of a mark that ends at ${also.endAt}`).toEqual([id]);
        park(f);
        tick(f);
      }
      expect(own(f).also.map((p) => p.id)).toEqual([id]);
      park(f);
      tick(f);
      expect(f.state.clock.tick).toBe(also.endAt);
      expect(also.phase).toBe('spent');
      expect(own(f).also).toEqual([]);
    });

    it('6. a Rise again in the tell: the mark is spent with the rings, and the bag holds it no more (LR34; l.196)', () => {
      const { f, also } = beside();
      expect(also.phase).toBe('tell');
      f.role.rest(f.state, f.ctx, f.fight, f.body, f.data.number('revive_boss_rest_s'));
      expect(also.phase).toBe('spent');
      expect(own(f).also).toEqual([]);
      expect(own(f).blasts).toEqual([]);
    });
  });

  it('7. a beat in the place of the loop\'s first Keg Lob: no keg is thrown through the attack after it', () => {
    /** The test's beat: a danger mark at the body, in the place of what was about to begin. */
    const beat = (by: { id: number; pos: Vec }): Beat => ({
      name: 'B',
      marks: [{ shape: { kind: 'circle', x: by.pos.x, y: by.pos.y, r: T.r }, class: 'Hit' }],
      clearOf: null, tellS: T.tell, strikeS: T.strike, recoveryS: T.recovery, openS: NONE, instead: true, by: by.id, face: null, helpers: null,
    });
    let given = false;
    const f = fixture({
      beat: (_s, _c, _f, body, joint) => {
        if (given || joint.next !== 'lob') return null;
        given = true;
        return beat(body);
      },
    });
    f.answer = () => true;
    until(f, () => {
      park(f);
      return own(f).phase === 'beat';
    }, 'the beat in the Keg Lob\'s place');
    expect(own(f)).toMatchObject({ loop: NONE, step: NONE });
    until(f, () => {
      park(f);
      return own(f).phase !== 'beat' && own(f).attack !== '';
    }, 'the attack after the beat');
    const after = own(f).attack;
    expect(after).not.toBe('lob');
    const kegs = () => f.state.hazards.filter((h) => h.attack === f.kit.lob.name);
    // Through the whole of that attack, to the tick the next one begins.
    until(f, () => {
      expect(kegs(), `tick ${f.state.clock.tick}, ${own(f).attack} ${own(f).phase}`).toEqual([]);
      expect(own(f).lob.thrown).toBe(NONE);
      park(f);
      return own(f).attack !== after && own(f).attack !== '';
    }, 'the attack after that');
  });

  it('4. at a Rise again where it rode its speed is nought on that tick (LR34)', () => {
    const f = fixture(undefined, true);
    // The rider on its heels, a little askew of the world's lines: it rides off along both.
    until(f, () => {
      rideTo(f, at(f.body.pos, TWICE / THRICE, f.kit.fleeL! / TWICE));
      return f.body.vel.x !== NONE && f.body.vel.y !== NONE;
    }, 'a tick it rides askew');
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.data.number('revive_boss_rest_s'));
    expect(f.body.vel).toEqual({ x: NONE, y: NONE });
  });
});
