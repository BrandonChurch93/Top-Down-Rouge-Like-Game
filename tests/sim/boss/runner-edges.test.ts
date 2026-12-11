// EDGES OF THE RUNNER (src/sim/boss/runner.ts), found by the sweep the lead asked for (br176 of Dec 10,
// 2026, 3:28 PM MT, and his br178 of 4:46 PM MT: "go on with the sweep as a second head of tests alone
// over faaff977, the Warlord and the Runner first").
//
// The sweep: a seeded sample of the small changes of one sign of runner.ts, one at a time, against the
// tests of tests/sim/boss that read the Runner (the slow ones named in the record left out). Those that
// stood with every such test green are held here, on the role's fixture:
//   1. THE CART'S CONE LASTS ITS STRIKE (card R4, Cart Fishtail, ENEMIES-bosses.md l.587 to l.595; the
//      contract's Hazard.liveAt and Hazard.endAt): the mark laid with the tell ends the card's strike time
//      after it goes live, and never before it (the changes: it ended before it was live, or a tick after);
//   2. THE ESCAPE BAR SAYS NOTHING WHILE ITS CLOCK STANDS ON A WHOLE SECOND (LR63; game-plan/sound/cues.tsv,
//      "one tick each time the bar's clock steps"): where the Runner cannot be hit on the ticks after the bar
//      came to a whole second of its last, the moment said on that tick is said no more until the clock
//      steps again (the one test of it stood the clock a tick before a whole second, where nothing is said
//      either way; the change: the moment was said again on every tick the clock stood);
//   3. THE GOLD A HIT SPILLS (l.545 "its chest spills a spray of coins behind it"; the role's own word of
//      the places: "evenly along the back half of its body's rim"): the things of one spill lie on the
//      rim, behind it, their middle straight behind it (the changes: they lay to one side, or off the
//      rim); and a hit that takes more than all its health spills every part of its health and no part
//      more, where the cap has room (the change: a part more than its health has);
//   4. THE KNIVES LAST THEIR STRIKE (card R2, Knife Flick; as 1);
//   5. A RISE AGAIN STILLS IT (LR34; `rest`): it rides neither way on that tick (the change: it kept one
//      way of its ride);
//   6. A CALTROP SPILL FACES THE WAY IT HEADS (LoopOwn.aim, "where the body faces"), its rings made neutral
//      by its signature (RunnerSeams.spill) or not (the change: it faced where its last attack aimed);
//   7. THE RIDER ON ITS OWN PLACE AS ITS WHEEL AND GORE BEGINS (card R3): where no line leads from it to
//      him, it aims straight behind the way it heads (the change: it aimed ahead of itself);
//   8. BEFORE ITS FIRST STRIDE IT RODE ALONG NO WALL (role.ts, Flight.wall; `fleeStep` keeps the side it
//      rides to along a wall only where the stride before was along it): the first bag says so (the change:
//      it said it had). The bag's word alone is held; a first stride that differs by it is not shown.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { kitCardDurationS, kitCardNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { unitOf } from '../../../src/sim/boss/role';
import { orderOf, runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit, RunnerSeams } from '../../../src/sim/boss/runner';
import { fightOf, hazardById, momentNamed, momentsSince, rideTo, roleFixture, tick, tickSaid, timesSaid, until } from './role-helpers';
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
/** A part of the test's own health, and the parts of a whole the test calls beside: its own, no number of the game. */
const PART = 8;
const WHOLE = 1024;
/** The seconds the test's signature stands its neutral rings, and where the test's Runner faced before: stand-ins, no number of the game. */
const SOLID_S = 1;
const FACED = -64;
/** How near two lengths are called the same: the digits `toBeCloseTo` reads. */
const CLOSE = 9;
/** The ticks the test stands the bar's clock: its own count, no number of the game. */
const STOOD = 9;
/** The words of the cue of the escape bar's last seconds (game-plan/sound/cues.tsv). */
const BAR = /the bar's clock steps/;

type F = RoleFixture<RunnerKit>;
const fixture = (strong = false): F => roleFixture(runner, 'Runner', strong);
const own = (f: F) => runnerOwn(f.fight);

/** The rider stands as far from the Runner as the ring lets him, on the ring's other side: no card is played. */
function park(f: F): void {
  const ring = f.fight.ring!;
  const side = { x: ring.x - f.body.pos.x, y: ring.y - f.body.pos.y };
  const far = Math.sqrt(side.x * side.x + side.y * side.y);
  rideTo(f, far > NONE ? { x: ring.x + ((side.x / far) * ring.r) / TWICE, y: ring.y + ((side.y / far) * ring.r) / TWICE } : { x: ring.x, y: ring.y });
}

/**
 * The rider chases (as tests/sim/boss/runner.test.ts): he rides where the Runner rode a few ticks ago, nearer
 * than every card's range.
 */
function chaser(f: F): () => void {
  const trail: Vec[] = [];
  const nearest = Math.min(...(['R1', 'R2', 'R3', 'R4'] as const).map((k) => kitCardNumber(k, 'When', 'within_L')));
  const pace = f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s');
  const lag = Math.max(ONE, Math.round((nearest / TWICE / pace) * f.data.stepHz));
  return () => {
    trail.push({ ...f.body.pos });
    if (trail.length > lag) rideTo(f, trail[trail.length - ONE - lag]!);
  };
}

describe('edges of the Runner the sweep found unheld (runner.ts; br176, br178)', () => {
  it('1. the Cart Fishtail\'s cone, laid with its tell, ends the card\'s strike time after it goes live (card R4)', () => {
    const f = fixture(true);
    f.answer = () => true;
    const chase = chaser(f);
    until(f, () => {
      if (own(f).phase === 'tell' && own(f).attack === 'cart') return true;
      chase();
      return false;
    }, 'the Cart Fishtail\'s tell');
    const cone = hazardById(f, own(f).hazards[NONE]!);
    expect(cone.phase).toBe('tell');
    expect(cone.liveAt).toBeGreaterThan(f.state.clock.tick);
    const strike = f.ctx.ticks(kitCardDurationS('R4', 'Strike'));
    expect(strike).toBeGreaterThan(ONE);
    expect(cone.endAt - cone.liveAt).toBe(strike);
    // The strike of the role lasts as long: the mark ends with it.
    until(f, () => {
      if (own(f).phase === 'strike' && own(f).attack === 'cart') return true;
      chase();
      return false;
    }, 'the Cart Fishtail\'s strike');
    expect(f.state.clock.tick).toBe(cone.liveAt);
    expect(own(f).until).toBe(cone.endAt);
  });

  it('2. the escape bar says nothing while its clock stands on a whole second of its last (LR63)', () => {
    const f = fixture();
    const word = momentNamed(f.body.body, BAR);
    const whole = f.ctx.ticks(f.data.number('runner.escape_s'));
    // To the tick the bar comes to the last whole second but one: the moment is said on it.
    let said = NONE;
    // Long enough for the whole bar: a limit of the test, no number of the game.
    for (let k = NONE; k < whole + whole && whole - own(f).lived !== f.data.stepHz + f.data.stepHz; k++) {
      park(f);
      said = timesSaid(tickSaid(f), word);
    }
    expect(whole - own(f).lived).toBe(f.data.stepHz + f.data.stepHz);
    expect(said).toBe(ONE);
    // The Runner cannot be hit: the clock stands on that whole second, and nothing is said.
    f.body.targetable = false;
    const from = f.ctx.events.length;
    for (let k = NONE; k < STOOD; k++) {
      park(f);
      tick(f);
    }
    expect(whole - own(f).lived).toBe(f.data.stepHz + f.data.stepHz);
    expect(timesSaid(momentsSince(f, from), word)).toBe(NONE);
    // It can be hit again: the clock steps, and the next whole second is said once, a second on.
    f.body.targetable = true;
    const next = f.ctx.events.length;
    for (let k = NONE; k < f.data.stepHz; k++) {
      park(f);
      tick(f);
    }
    expect(whole - own(f).lived).toBe(f.data.stepHz);
    expect(timesSaid(momentsSince(f, next), word)).toBe(ONE);
  });

  describe('3. the gold a hit spills (ENEMIES-bosses.md l.545, "a spray of coins behind it")', () => {
    /** A Runner that heads along the ring's line across, with a health of the test's own in whole parts. */
    function ready(strong: boolean): { f: F; parts: number } {
      const f = fixture(strong);
      const parts = Math.round(ONE / f.data.number('runner.spill_every_share'));
      f.body.maxHp = parts * PART;
      f.body.hp = f.body.maxHp;
      return { f, parts };
    }

    it.each([false, true])('the things of one spill lie on its body\'s rim, behind it, and their middle lies straight behind it (stronger form: %s)', (strong) => {
      const { f } = ready(strong);
      f.body.hp -= PART;
      f.role.hit!(f.state, f.ctx, f.fight, f.body, PART);
      const placed = f.calls.placed as { kind: string; pos: Vec }[];
      expect(placed.length).toBe(f.kit.spill.pouches + f.kit.spill.coins);
      expect(placed.length).toBeGreaterThan(NONE);
      // Its heading, as a length of one: the fixture reads it from the same word the role heads by.
      const head = unitOf(own(f).head);
      const middle = { x: NONE, y: NONE };
      for (const thing of placed) {
        const off = { x: thing.pos.x - f.body.pos.x, y: thing.pos.y - f.body.pos.y };
        expect(Math.sqrt(off.x * off.x + off.y * off.y)).toBeCloseTo(f.body.radius, CLOSE);
        // Behind it, or beside it at the most.
        expect(off.x * head.x + off.y * head.y).toBeLessThanOrEqual(f.body.radius / WHOLE);
        middle.x += off.x / placed.length;
        middle.y += off.y / placed.length;
      }
      // Their middle: behind it, and to neither side of the line it heads along.
      expect(middle.x * head.x + middle.y * head.y).toBeLessThan(NONE);
      expect(middle.x * head.y - middle.y * head.x).toBeCloseTo(NONE, CLOSE);
    });

    it.each([false, true])('a hit that takes more than all its health, the cap with room for more: every part of its health spills, and no part more (stronger form: %s)', (strong) => {
      const { f, parts } = ready(strong);
      const each = f.kit.spill.pouches * f.kit.spill.pouchGold + f.kit.spill.coins * f.kit.spill.coinGold;
      expect(each).toBeGreaterThan(NONE);
      // A cap of the test's own: room for every part and two more.
      f.kit.spill.capGold = each * (parts + TWICE);
      f.body.hp = -f.body.maxHp;
      f.role.hit!(f.state, f.ctx, f.fight, f.body, f.body.maxHp + f.body.maxHp);
      expect(own(f).spills).toBe(parts);
      expect(own(f).spilt).toBe(each * parts);
      expect(f.calls.placed).toHaveLength((f.kit.spill.pouches + f.kit.spill.coins) * parts);
    });
  });

  it('4. the Knife Flick\'s lines, laid with its tell, end the card\'s strike time after they go live (card R2)', () => {
    const f = fixture(true);
    f.answer = () => true;
    const chase = chaser(f);
    until(f, () => {
      if (own(f).phase === 'tell' && own(f).attack === 'flick') return true;
      chase();
      return false;
    }, 'the Knife Flick\'s tell');
    const strike = f.ctx.ticks(kitCardDurationS('R2', 'Strike'));
    expect(own(f).hazards.length).toBeGreaterThan(NONE);
    for (const id of own(f).hazards) {
      const knife = hazardById(f, id);
      expect(knife.phase).toBe('tell');
      expect(knife.liveAt).toBeGreaterThan(f.state.clock.tick);
      expect(knife.endAt - knife.liveAt).toBe(Math.max(ONE, strike));
    }
  });

  it('5. a Rise again stills it: it rides neither way on that tick', () => {
    const f = fixture();
    const chase = chaser(f);
    // It flees: it rides, both ways of the ground.
    until(f, () => {
      if (own(f).phase === 'run' && f.body.vel.x !== NONE && f.body.vel.y !== NONE) return true;
      chase();
      return false;
    }, 'a flight that rides both ways of the ground');
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.data.number('revive_boss_rest_s'));
    expect(own(f).phase).toBe('rest');
    expect([f.body.vel.x, f.body.vel.y]).toEqual([NONE, NONE]);
  });

  it.each([true, false])('6. a Caltrop Spill faces the way it heads (LoopOwn.aim), its rings made neutral by its signature or not (neutral: %s)', (neutral) => {
    const laid: { x: number; y: number; r: number }[][] = [];
    const seams: RunnerSeams = {
      spill(_state, _ctx, _fight, _body, rings) {
        laid.push(rings.map((r) => ({ ...r })));
        return neutral ? { neutral: true, solidS: SOLID_S } : null;
      },
    };
    const f = roleFixture((frame) => runner(frame, [{ land: fightOf('Runner', false).land, role: 'Runner', name: 'a test', key: 'test', seams }]), 'Runner');
    f.answer = () => true;
    const chase = chaser(f);
    // A stand-in of the test's own for where it faced before: no way it heads.
    own(f).aim = FACED;
    let head = own(f).head;
    until(f, () => {
      if (own(f).phase === 'tell' && own(f).attack === 'caltrop') return true;
      chase();
      head = own(f).head;
      return false;
    }, 'the Caltrop Spill\'s tell');
    expect(laid).toHaveLength(ONE);
    expect(own(f).hazards).toHaveLength(neutral ? NONE : laid[NONE]!.length);
    expect(own(f).solids).toHaveLength(neutral ? laid[NONE]!.length : NONE);
    expect(own(f).aim).not.toBe(FACED);
    expect([head, own(f).head]).toContain(own(f).aim);
  });

  it('7. the rider on the Runner\'s own place as its Wheel and Gore begins: it aims straight behind the way it heads', () => {
    const f = fixture();
    f.answer = () => true;
    const chase = chaser(f);
    const gore = (at: number) => orderOf(own(f))[at] === 'gore';
    // He chases it to the place of the loop before the Gore's, and is far from it as that place ends.
    until(f, () => {
      if (own(f).phase === 'run' && gore(own(f).step)) return true;
      if (gore(own(f).step + ONE) && own(f).phase !== 'run') park(f);
      else chase();
      return false;
    }, 'its flight at the Gore\'s place of the loop');
    expect(own(f).attack).toBe('');
    // He stands on its own place: no line leads from it to him.
    const head = own(f).head;
    rideTo(f, { ...f.body.pos });
    tick(f);
    expect([own(f).phase, own(f).attack]).toEqual(['tell', 'gore']);
    const ahead = unitOf(head);
    const aims = unitOf(own(f).aim);
    expect(aims.x).toBeCloseTo(-ahead.x, CLOSE);
    expect(aims.y).toBeCloseTo(-ahead.y, CLOSE);
  });

  it('8. before its first stride the bag says it rode along no wall (Flight.wall: "whether its last stride was along the wall")', () => {
    const f = fixture();
    expect(own(f).phase).toBe('start');
    expect(own(f).wall).toBe(false);
  });
});
