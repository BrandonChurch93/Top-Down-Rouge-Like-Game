// THE END OF THE HUNT ON THE BODY'S ACT, IN THE FRAME (the keeper's row O3560; kit/REQUESTS.md R163; the
// lead's pr272 of Dec 13, 2026, 2:47 AM MT, way (A), condition (4): "A test holds it on every tick of the
// hunt and on a tick where no such pose stands, its control red; the clause of the bare tell beat stays").
//
// The contract, src/sim/contract/types.ts, EnemyAct (the contract builder's clause, laid on his yes by path
// of Dec 13, 2026, 2:50 AM MT): "Where a boss's role says a pose with an end of its own (R163; boss/role.ts,
// LoopOwn.poseUntil), `state` and `since` stay the state's own and `until` alone is that pose's end while it
// stands."
//
// tests/sim/boss/bombardier-la1-lost-pose.test.ts asks the ROLE alone what its bag says (the word `lost` and
// the tick the keg drops), and tests/sim/boss/pose-until.test.ts asks the FRAME with a word of the test on
// four ticks. Here the two meet: the boss's own module on the boss's fixture (helpers.ts, bossFixture: the
// game's `boss`, the roles' table as the game lays it, every other module a stub), the Powder-Badger's first
// fight of his land, a rider who rides through the first throw of a Keg Lob and stands before a later one.
// On EVERY tick from the role's first to the end of the singed paw's stand:
//  - while the fight's pose is `lost`: the act's `until` is the tick the keg drops, its `state` and `since`
//    the phase's own; also while the Keg Lob's tell still runs, where the phase's own end is another tick
//    (the case the row is about: met, or the test fails);
//  - on every other tick (no such pose stands): the act's `until` is the phase's own end;
//  - THE BARE TELL BEAT: on the first tick of every tell the word does not stand and the act's end is the
//    phase's (the frame says the act's end once in the tell beat of a card that lays no mark, on that tick:
//    src/sim/boss/index.ts, playingOf; beats.ts, sayAct).
//
// AND WHO READS THAT END IN THE SCENE (the lead's pr272, condition (3); pr274): beside the body's item
// (src/scenes/level/model.ts and body-box.ts, `it.until = act.until`: the reader the row is for), the scene
// reads the act's `until` at three places that draw by the share of a state played: the wind-up of a
// stand-in (model.ts, `windShare`, under WIND_UP_FORMS), the swing of a close strike (model.ts, the item
// `swing`, under SWING_FORMS) and the rise of a health mark over a pose (model.ts, barPoseRise, never asked
// for a body whose bar stands at the top: barAtTopShows). Held here on every tick of the hunt: the body the
// frame writes that act on is of neither list of forms, and its bar stands at the top. So none of the three
// is reached while the pose stands.
//
// No number of the game is typed: the throws, the gap and the times are read from the data and the kit
// card's words, as tests/sim/boss/bombardier-la1-lost-pose.test.ts reads them. The word `lost` is a word.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of this file, in milliseconds, a named number of its own (the lead's rule 1 of Dec 4, 2026,
// 1:22 AM MT: none stands on vitest's own). It plays the boss's fixture, not the real loop.
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });
import { kitCard } from '../../../src/data/index';
import type { KitCardCode } from '../../../src/data/index';
import { SWING_FORMS, WIND_UP_FORMS, barAtTopShows } from '../../../src/scenes/level/kinds';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import { holdStill, holdStillOwn } from '../../../src/sim/boss/bombardier-la1';
import type { Enemy, EnemyAct } from '../../../src/sim/contract/index';
import { bossFixture, enter, own as frameOwn, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/** The word of the hunt (src/world/bodies/big/badger.ts, LOST): a word, no number of the game. */
const LOST = 'lost';
/** The land of the card, as the signature says it. */
const LAND = holdStill().land;

const bag = (f: BossFixture) => bombardierOwn(f.state.boss!);
const sign = (f: BossFixture) => holdStillOwn(f.state.boss!);
const now = (f: BossFixture) => f.state.clock.tick;

/** A number a card writes in its words, as this test reads them (as bombardier-la1-lost-pose.test.ts). */
const wordsOf = (code: KitCardCode, field: string, words: RegExp): number => {
  const found = words.exec(kitCard(code).fields[field]!.raw);
  expect(found).not.toBeNull();
  return Number(found![1]);
};
/** The words the plan counts with, as this test reads them: no number of the game. */
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
/** The kegs of a Keg Lob: "Three Landing rings" (card Bo1, Tell). */
const lobCount = (): number => {
  const found = /^(\w+) Landing rings/.exec(kitCard('Bo1').fields['Tell']!.raw);
  expect(found).not.toBeNull();
  const count = WORDS.indexOf(found![1]!.toLowerCase());
  expect(count).toBeGreaterThan([].length);
  return count;
};
/** The ticks between two throws of a Keg Lob (card Bo1, Tell: "throws are ... s apart"). */
const gapTicks = (f: BossFixture, throws: number) => f.ctx.ticks(throws * wordsOf('Bo1', 'Tell', /throws are ([\d.]+) s apart/));
/** The ticks the rider must have stood: `badger.still_s` (LA1-borderland-keep.md l.94). */
const stillTicks = (f: BossFixture) => f.ctx.ticks(f.data.number('badger.still_s'));
/** A stride of the knight's, in L a tick. */
const stride = (f: BossFixture) => f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
/** Is the stand of the singed paw under way (beat.ts: the role's phase `beat`, its part `stand`)? */
const stands = (f: BossFixture) => bag(f).phase === 'beat' && bag(f).inter?.part === 'stand';
/** The state of an act a role's phase reads as (as tests/sim/boss/pose-until.test.ts). */
function stateOf(phase: string): EnemyAct['state'] {
  if (phase === 'tell' || phase === 'strike') return phase;
  return phase === 'recovery' ? 'recover' : 'move';
}

/** The rider is at another place than on the tick before: a stride up, a stride down (the stub of the rider moves nobody). */
function stir(f: BossFixture): void {
  const p = f.state.rider.pos;
  rideTo(f, { x: p.x, y: p.y + (now(f) % [f, f].length === [].length ? stride(f) : -stride(f)) });
}

/** What one tick showed: the bag's phase and its two ticks, the fight's pose, and the body's act as the frame wrote it. */
interface Seen { tick: number; phase: string; from: number; until: number; pose: string | undefined; act: EnemyAct | undefined }

describe('the end of the hunt on the body\'s act, in the frame: while the Powder-Badger\'s fight says `lost` the act ends when the keg drops (O3560; types.ts, EnemyAct; index.ts, showFight)', () => {
  it('a later throw lost: on every tick of the hunt the act\'s end is the tick the keg drops, its state and first tick the phase\'s; on every tick with no such pose the act\'s end is the phase\'s; no first tick of a tell carries the word; and no reader of the scene that draws by a state\'s share is reached under the pose', () => {
    const count = lobCount();
    expect(count).toBeGreaterThan([count].length);
    const where = fightOf('Bombardier', false, LAND);
    /** The phases of the bag in which a tick of the hunt was met, over every throw. */
    const met: string[] = [];
    /** The ticks with no such pose that were asked, over every throw. */
    let plain = 0;
    for (let nth = [count].length; nth < count; nth++) {
      const f = bossFixture({ level: where.level });
      const b: Enemy = enter(f, where.fight);
      until(f, () => frameOwn(f).phase === 'role', 'the entry\'s end');
      const what = `the throw ${nth}`;
      const hunt: Seen[] = [];
      /** After every tick: the tick is of the hunt, or the act's end is the phase's own. */
      const look = (): void => {
        const own = bag(f);
        const s: Seen = { tick: now(f), phase: own.phase, from: own.from, until: own.until, pose: f.state.boss!.pose, act: b.act ? { ...b.act } : undefined };
        expect(s.act, `${what}, tick ${s.tick}: the frame writes the body's act`).toBeDefined();
        // THE BARE TELL BEAT: no first tick of a tell carries the word, so the beat said there says the phase's end.
        if (s.phase === 'tell' && s.tick === s.from) expect(s.pose, `${what}, tick ${s.tick}: the first tick of a tell`).not.toBe(LOST);
        if (s.pose === LOST) {
          hunt.push(s);
          // WHO READS THE END IN THE SCENE (pr272 (3)): none of the three that draw by a state's share.
          expect(WIND_UP_FORMS, `${what}, tick ${s.tick}: the body's form "${b.form}" shows no wind-up by code`).not.toContain(b.form);
          expect(SWING_FORMS, `${what}, tick ${s.tick}: the body's form "${b.form}" shows no swing`).not.toContain(b.form);
          expect(barAtTopShows(f.state, b.id), `${what}, tick ${s.tick}: its bar stands at the top, so no mark rises over its pose`).toBe(true);
          return;
        }
        plain += [s].length;
        expect(s.act!.until, `${what}, tick ${s.tick}, the phase "${s.phase}", the pose "${s.pose}": no such pose stands, the act ends with the phase`).toBe(s.until);
        expect(s.act).toMatchObject({ state: stateOf(s.phase), since: s.from });
      };
      // The rider riding, the loop is played to the first tick of a Keg Lob's wind-up.
      until(f, () => {
        if (bag(f).phase === 'windup' && bag(f).attack === 'lob') return true;
        stir(f);
        tick(f);
        look();
        return bag(f).phase === 'windup' && bag(f).attack === 'lob';
      }, 'the wind-up of a Keg Lob');
      const at = bag(f).lob.began + gapTicks(f, nth);
      const from = at - stillTicks(f);
      expect(from, `${what}: the stand begins in the Keg Lob`).toBeGreaterThanOrEqual(now(f));
      // He rides through the throws before, then stands: no word before the loss.
      while (now(f) < at) {
        if (now(f) < from) stir(f);
        tick(f);
        look();
        if (now(f) < at) expect(hunt, `${what}, tick ${now(f)}, before the loss`).toHaveLength([].length);
      }
      expect(sign(f).lost, `${what}: he is lost on the tick of the throw`).toBe(at);
      // The hunt, to the tick the keg drops.
      let ticks = 0;
      while (!stands(f)) {
        tick(f);
        look();
        ticks += [f].length;
        expect(ticks, `${what}: the keg drops`).toBeLessThan(f.ctx.ticks(f.data.number('level_length_s')));
      }
      const drop = now(f);
      expect(sign(f).dropped, `${what}: the keg drops on the stand's first tick`).toBe(drop);
      // Every tick from the loss to the last before the drop is of the hunt, and no other.
      expect(hunt.map((s) => s.tick), `${what}: the ticks of the hunt`).toEqual(Array.from({ length: drop - at }, (_, i) => at + i));
      expect(hunt.length).toBeGreaterThan([].length);
      for (const s of hunt) {
        expect(s.act!.until, `${what}, tick ${s.tick}, the phase "${s.phase}": the act ends on the tick the keg drops, ${drop}`).toBe(drop);
        expect(s.act, `${what}, tick ${s.tick}: the act's state and its first tick stay the phase's`).toMatchObject({ state: stateOf(s.phase), since: s.from });
        if (!met.includes(s.phase)) met.push(s.phase);
      }
      // THE CASE THE ROW IS ABOUT: while the tell still runs the phase ends before the keg drops.
      for (const s of hunt.filter((t) => t.phase === 'tell')) expect(s.until, `${what}, tick ${s.tick}: the tell's own end lies before the drop`).toBeLessThan(drop);
      // The stand of the singed paw: no such pose, the act's end is the phase's (look).
      const before = plain;
      while (stands(f)) {
        tick(f);
        look();
      }
      expect(plain, `${what}: ticks of the stand were asked`).toBeGreaterThan(before);
      expect(hunt.map((s) => s.tick).filter((t) => t >= drop), `${what}: no tick from the drop on is of the hunt`).toEqual([]);
    }
    // By the card's gap and its tell a later throw falls in the tell: the case is met, or this test asks nothing of it.
    expect(met, 'a later throw is lost while the Keg Lob\'s tell still runs').toContain('tell');
    expect(plain).toBeGreaterThan([].length);
  });
});
