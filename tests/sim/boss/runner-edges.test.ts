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
//      either way; the change: the moment was said again on every tick the clock stood).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { kitCardDurationS, kitCardNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { hazardById, momentNamed, momentsSince, rideTo, roleFixture, tick, tickSaid, timesSaid, until } from './role-helpers';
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
});
