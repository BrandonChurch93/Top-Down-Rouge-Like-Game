// EDGES OF THE MARKSMAN (src/sim/boss/marksman.ts), found by the sweep the lead asked for (br176 of Dec 10,
// 2026, 3:28 PM MT: "a sweep of small changes over your own src against its fast tests: name each change no
// test catches and write the missing test, tests alone").
//
// The sweep: a seeded sample of the small changes of one sign of marksman.ts, one at a time, against the
// tests of tests/sim/boss that read the Marksman (the slow ones named in the record left out). Six stood
// with every such test green; each is held here, on the role's fixture:
//   1. A MARK'S TELL IS ITS WHOLE TELL (ENEMIES-bosses.md l.146, the tell; l.338, the Landing rings): a
//      Landing ring of a Fall Back, and a mark a signature answers beside the lines (`also`), is 'tell' on
//      every tick before its tell ends and live on the tick it ends (the change: live on the tick after it
//      was laid);
//   2. NEAR THE WALL, OFF THE RING'S LEVEL LINE (l.336, "moved along the wall to stay ... inside it"): the
//      landing spot is the leap's length from the Marksman and the card's length inside the wall, the one of
//      the two such places nearer the spot straight away, on either side (the one test of it stood the
//      Marksman on the ring's level line, where the change is nought);
//   3. A LEAP LONGER THAN THE RING HOLDS (the signature's seam `retreatL`): no place is the leap's length
//      from the Marksman and inside the wall; the landing spot is then the card's length inside the wall on
//      the line from the ring's middle to the spot straight away (the change: a place far outside the ring);
//   4. A HIT'S ANSWER WAITS FOR THE ATTACK'S END (beat.ts, `hit`: "it || host.busy"): told in a tell and in
//      a strike of the kit it is kept (`queued`), and nothing stands open; told in a recovery it stands at once;
//   5. AT A RISE AGAIN IT STANDS (LR34; `rest`): its speed is nought on that tick, whatever it was doing (the
//      one test of it called the rest in a tell, where it stood already).
// The second sample of the sweep (br180 of Dec 10, 2026, 5:52 PM MT, "a fourth head, the other three roles"):
//   6. THE SAME WHERE THE RING IS NOT ABOUT THE WORLD'S MIDDLE: the landing spot of 3 with the whole scene
//      laid elsewhere (the fixture locks its ring about the world's middle, where a sum that adds the
//      ring's place and one that takes it away are one; the change: a spot off the ring, by twice the
//      ring's place);
//   7. STAGGERED ON THE TICK ITS MARKS GO LIVE (l.160, "its marks not yet live are cleared; marks already
//      striking finish"): the lines and the mark beside them are live on that tick; they are not cleared
//      and the bag holds them (the change: the mark beside the lines was cleared on its first live tick);
//      and so of the Landing rings of a Fall Back, staggered on the tick they go live.
// No number of the game is typed here: the test's own seconds and lengths are stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { kitCard, kitCardNumber } from '../../../src/data/index';
import type { KitCardCode } from '../../../src/data/index';
import type { Shape, Vec } from '../../../src/sim/contract/index';
import type { BeatEnd } from '../../../src/sim/boss/beat';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanKit, MarksmanSeams } from '../../../src/sim/boss/marksman';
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
/** The places a length is compared to. */
const PLACES = 9;
/** The test's own seconds and lengths: stand-ins, no number of the game. */
const T = { open: 1, pool: 1 / 2, off: 7 / 2 };
/** Half a turn. */
const HALF_TURN = Math.PI;

type F = RoleFixture<MarksmanKit>;
const fixture = (seams?: MarksmanSeams): F =>
  roleFixture((frame) => marksman(frame, seams ? [{ land: fightOf('Marksman', false).land, role: 'Marksman', name: 'a test', key: 'test', seams }] : []), 'Marksman', false);
const own = (f: F) => marksmanOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const far = (a: Vec, b: Vec) => hypot(a.x - b.x, a.y - b.y);
const within = () => kitCardNumber('M3', 'When', 'within_L');
/** A number a card writes in its words, as this test reads them (the data names it not yet; as marksman.test.ts). */
const wordsOf = (code: KitCardCode, field: string, words: RegExp): number => {
  const found = words.exec(kitCard(code).fields[field]!.raw);
  expect(found).not.toBeNull();
  return Number(found![ONE]);
};
const leapL = () => wordsOf('M3', 'Tell', /landing spot is ([\d.]+) L/);
const insideL = () => wordsOf('M3', 'Tell', /stay ([\d.]+) L inside/);

/** The rider keeps the Marksman's own length from it, on its side of the ring's middle (marksman.test.ts, `park`). */
function park(f: F): void {
  const b = f.body.pos;
  const m = middle(f);
  const gap = far(b, m);
  const keep = f.data.number('marksman.keep_L');
  rideTo(f, gap > NONE ? { x: b.x + ((m.x - b.x) * keep) / gap, y: b.y + ((m.y - b.y) * keep) / gap } : { x: b.x + keep, y: b.y });
}
/** Set the scene: the Marksman stands at a place and the rider at another. */
function stage(f: F, body: Vec, rider: Vec): void {
  f.body.pos = { ...body };
  f.body.prev = { ...body };
  rideTo(f, rider);
}
/** Play on, the rider far off, to the last tick of a phase (what follows it begins on the next). */
function lastTickOf(f: F, phase: string, attack: string): void {
  until(f, () => {
    const o = own(f);
    if (o.phase === phase && o.attack === attack && f.state.clock.tick + ONE >= o.until) return true;
    park(f);
    return false;
  }, `the end of ${attack} ${phase}`);
}
/** The first Fan Volley's recovery ends on the next tick: the Marksman at a place, the rider within the card's range of it; one tick on, the Fall Back's tell. */
function fallBack(f: F, body: Vec, toward: number): { body: Vec; straight: Vec } {
  lastTickOf(f, 'recovery', 'fan');
  stage(f, body, at(body, toward, within() / TWICE));
  tick(f);
  expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback', fellBack: true });
  return { body, straight: at(body, toward + HALF_TURN, leapL()) };
}
const landing = (f: F): Vec => ({ x: own(f).leap.x1, y: own(f).leap.y1 });
/** The whole scene (the ring, the Marksman, the rider) laid the test's own length along both of the world's lines from where the fixture lays it. */
function moved(f: F): void {
  for (const p of new Set<Vec>([f.fight.ring!, f.body.pos, f.body.prev, f.state.rider.pos, f.state.rider.prev])) {
    p.x += T.off;
    p.y += T.off;
  }
}
/**
 * A leap longer than the ring holds (retreatL), the Marksman off the ring's middle and off its level line:
 * the landing spot the role tells, and the spot the card's words give (the card's length inside the wall, on
 * the line from the ring's middle to the spot straight away).
 */
function longLeap(elsewhere: boolean): { to: Vec; card: Vec } {
  const seams: MarksmanSeams = {};
  const f = fixture(seams);
  if (elsewhere) moved(f);
  const ring = f.fight.ring!;
  const long = ring.r * THRICE;
  seams.retreatL = () => long;
  const body = at(ring, TWICE / THRICE, ring.r / TWICE);
  const toward = ONE / THRICE;
  lastTickOf(f, 'recovery', 'fan');
  stage(f, body, at(body, toward, within() / TWICE));
  tick(f);
  expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback' });
  const straight = at(body, toward + HALF_TURN, long);
  const most = ring.r - insideL();
  const gap = far(straight, ring);
  expect(gap).toBeGreaterThan(ring.r);
  return { to: landing(f), card: { x: ring.x + ((straight.x - ring.x) / gap) * most, y: ring.y + ((straight.y - ring.y) / gap) * most } };
}

describe('edges of the Marksman the sweep found unheld (marksman.ts; br176)', () => {
  it('1a. a Landing ring of a Fall Back is \'tell\' on every tick before its tell ends, and live on the tick it ends (l.338)', () => {
    const f = fixture();
    fallBack(f, middle(f), TWICE / THRICE);
    const rings = own(f).patches.map((p) => hazardById(f, p.id));
    expect(rings.length).toBeGreaterThan(NONE);
    const liveAt = rings[NONE]!.liveAt;
    expect(liveAt - f.state.clock.tick, 'a tell of more than two ticks').toBeGreaterThan(TWICE);
    while (f.state.clock.tick < liveAt - ONE) {
      for (const h of rings) expect(h.phase, `tick ${f.state.clock.tick} of a tell to ${liveAt}`).toBe('tell');
      tick(f);
    }
    for (const h of rings) expect(h.phase).toBe('tell');
    tick(f);
    expect(f.state.clock.tick).toBe(liveAt);
    for (const h of rings) expect(h.phase).toBe('live');
  });

  it('1b. a mark a signature answers beside the lines (`also`) is \'tell\' on every tick before the lines\' tell ends, and live on the tick it ends', () => {
    const seams: MarksmanSeams = {};
    const f = fixture(seams);
    const pool: Shape = { kind: 'circle', x: middle(f).x, y: middle(f).y, r: T.pool };
    seams.lines = (_s, _c, _f, _b, attack, _nth, lines) => (attack === 'fan' ? { lines, also: [{ shape: pool, class: 'Graze' }] } : null);
    f.answer = () => true;
    until(f, () => {
      park(f);
      return own(f).also.length > NONE;
    }, 'a Fan Volley with a mark beside it');
    const also = hazardById(f, own(f).also[NONE]!.id);
    const liveAt = also.liveAt;
    expect(liveAt - f.state.clock.tick, 'a tell of more than two ticks').toBeGreaterThan(TWICE);
    while (f.state.clock.tick < liveAt - ONE) {
      expect(also.phase, `tick ${f.state.clock.tick} of a tell to ${liveAt}`).toBe('tell');
      park(f);
      tick(f);
    }
    expect(also.phase).toBe('tell');
    park(f);
    tick(f);
    expect(f.state.clock.tick).toBe(liveAt);
    expect(also.phase).toBe('live');
  });

  for (const side of [ONE, -ONE]) {
    it(`2. near the wall, off the ring's level line, the rider a little to the ${side > NONE ? 'one' : 'other'} side: the landing spot is the leap's length from it and the card's length inside the wall, the nearer of the two such places to the spot straight away`, () => {
      const f = fixture();
      const ring = f.fight.ring!;
      const out = TWICE / THRICE;
      const body = at(ring, out, ring.r - f.body.radius);
      // The rider stands inward of it and a little to a side: straight away lies beyond the wall.
      const scene = fallBack(f, body, out + HALF_TURN + side / THRICE);
      expect(far(scene.straight, ring)).toBeGreaterThan(ring.r);
      const to = landing(f);
      expect(far(to, ring)).toBeCloseTo(ring.r - insideL(), PLACES);
      expect(far(to, body)).toBeCloseTo(leapL(), PLACES);
      // The other such place: this one seen in the line from the ring's middle through the Marksman.
      const d = { x: (body.x - ring.x) / far(body, ring), y: (body.y - ring.y) / far(body, ring) };
      const along = (to.x - ring.x) * d.x + (to.y - ring.y) * d.y;
      const other = { x: ring.x + TWICE * along * d.x - (to.x - ring.x), y: ring.y + TWICE * along * d.y - (to.y - ring.y) };
      expect(far(other, to), 'two places').toBeGreaterThan(NONE);
      expect(far(to, scene.straight)).toBeLessThan(far(other, scene.straight));
    });
  }

  it('3. a leap longer than the ring holds (retreatL): the landing spot is the card\'s length inside the wall, on the line from the ring\'s middle to the spot straight away', () => {
    const { to, card } = longLeap(false);
    expect(to.x).toBeCloseTo(card.x, PLACES);
    expect(to.y).toBeCloseTo(card.y, PLACES);
  });

  it('6. the same with the ring laid elsewhere than about the world\'s middle: the landing spot is the card\'s length inside that ring\'s wall, on the line from its middle', () => {
    const { to, card } = longLeap(true);
    expect(to.x).toBeCloseTo(card.x, PLACES);
    expect(to.y).toBeCloseTo(card.y, PLACES);
  });

  it('7. staggered on the tick its marks go live: the lines and the mark beside them are live, none is cleared and the bag holds them (l.160)', () => {
    const seams: MarksmanSeams = {};
    const f = fixture(seams);
    const pool: Shape = { kind: 'circle', x: middle(f).x, y: middle(f).y, r: T.pool };
    seams.lines = (_s, _c, _f, _b, attack, _nth, lines) => (attack === 'fan' ? { lines, also: [{ shape: pool, class: 'Graze' }] } : null);
    f.answer = () => true;
    until(f, () => {
      park(f);
      return own(f).also.length > NONE;
    }, 'a Fan Volley with a mark beside it');
    const also = hazardById(f, own(f).also[NONE]!.id);
    const lines = own(f).shots.map((s) => hazardById(f, s.id));
    expect(lines.length).toBeGreaterThan(NONE);
    const liveAt = also.liveAt;
    for (const h of lines) expect(h.liveAt).toBe(liveAt);
    while (f.state.clock.tick < liveAt - ONE) {
      park(f);
      tick(f);
    }
    let armed = true;
    seams.staggers = () => {
      if (!armed) return null;
      armed = false;
      return { openS: T.open };
    };
    park(f);
    tick(f);
    expect(f.state.clock.tick).toBe(liveAt);
    expect(armed).toBe(false);
    expect(own(f).phase).toBe('beat');
    expect(also.phase).toBe('live');
    for (const h of lines) expect(h.phase).toBe('live');
    expect(own(f).also.map((p) => p.id)).toEqual([also.id]);
    expect(own(f).shots.map((p) => p.id)).toEqual(lines.map((h) => h.id));
  });

  it('7. staggered on the tick the Landing rings of a Fall Back go live: they are live, none is cleared and the bag holds them (l.160)', () => {
    const seams: MarksmanSeams = {};
    const f = fixture(seams);
    fallBack(f, middle(f), TWICE / THRICE);
    const rings = own(f).patches.map((p) => hazardById(f, p.id));
    expect(rings.length).toBeGreaterThan(NONE);
    const liveAt = rings[NONE]!.liveAt;
    for (const h of rings) expect(h.liveAt).toBe(liveAt);
    while (f.state.clock.tick < liveAt - ONE) tick(f);
    let armed = true;
    seams.staggers = () => {
      if (!armed) return null;
      armed = false;
      return { openS: T.open };
    };
    tick(f);
    expect(f.state.clock.tick).toBe(liveAt);
    expect(armed).toBe(false);
    expect(own(f).phase).toBe('beat');
    for (const h of rings) expect(h.phase).toBe('live');
    expect(own(f).patches.map((p) => p.id)).toEqual(rings.map((h) => h.id));
  });

  describe('4. a hit\'s answer told to its signature (beat.ts, `hit`)', () => {
    const END: BeatEnd = { openS: T.open, coins: NONE, skip: NONE, slowTo: null };
    function told(phase: 'tell' | 'strike' | 'recovery'): F {
      const seams: MarksmanSeams = {};
      const f = fixture(seams);
      until(f, () => {
        park(f);
        return own(f).phase === phase && own(f).attack === 'fan';
      }, `the Fan Volley's ${phase}`);
      let asked = NONE;
      seams.hit = () => (asked++ === NONE ? END : null);
      f.role.hit!(f.state, f.ctx, f.fight, f.body, ONE);
      expect(asked).toBe(ONE);
      return f;
    }
    for (const phase of ['tell', 'strike'] as const) {
      it(`in the ${phase} of an attack of the kit it waits: it is kept, the attack goes on and nothing stands open`, () => {
        const f = told(phase);
        expect(own(f).queued).toEqual(END);
        expect(own(f)).toMatchObject({ phase, attack: 'fan', inter: null });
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

  it('5. at a Rise again in the middle of a leap its speed is nought on that tick (LR34)', () => {
    const f = fixture();
    fallBack(f, middle(f), TWICE / THRICE);
    untilPhase(f, 'strike', 'fallback');
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'strike', attack: 'fallback' });
    // It leaps askew: it moves along both of the world's lines.
    expect(f.body.vel.x).not.toBe(NONE);
    expect(f.body.vel.y).not.toBe(NONE);
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.data.number('revive_boss_rest_s'));
    expect(f.body.vel).toEqual({ x: NONE, y: NONE });
  });
});
