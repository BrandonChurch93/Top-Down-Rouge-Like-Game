// THE WORD OF THE HUNT: THE POWDER-BADGER'S BAG SAYS `lost` WHILE HE HAS LOST THE RIDER
// (the keeper's row O3560; kit/REQUESTS.md R163, "The Badger's item says the state lost.", the giants'
// painter, Dec 5, 2026, ruled a line of that file by the lead).
//
// The card, game-plan/boss-cards/LA1-borderland-keep.md l.93: "When the horse stops, the puffs stop and the
// Badger's ears swing about, hunting."; l.94: "the Badger loses him. No ring is drawn and no keg flies. It
// holds the lit keg, sniffing, until the fuse burns its paw: it yelps, drops the keg". The giants' painter
// painted that hunt in keys of its own (src/world/bodies/big/badger.ts, the clip `hunt`, played under the
// word `lost`) and found no state of the game that shows them: the rules kept the tick he lost him
// (bombardier-la1.ts, HoldStillOwn.lost) and the bag said the Keg Lob's `tell` and `strike` through the
// hunt, so a player who stood still saw a throw. The door stands (role.ts, LoopOwn.pose: "Absent: the phase
// is the pose"; the frame hands it on as the fight's pose).
//
// WHAT IS ASKED HERE, of the role with the Keep's signature handed in, as tests/sim/boss/bombardier-la1.test.ts
// makes it:
//  - a later throw lost: the bag's pose is `lost` on every tick from the tick he loses the rider to the last
//    tick before the keg drops, and on no tick before or after; on the tick of the drop the phase is the pose
//    again (the stand, the singed paw);
//  - THE END OF THE HUNT: on each of those ticks the bag says the tick the keg drops (`poseUntil`), also while
//    the Keg Lob's tell still runs, where the phase's own end (`until`) is the tell's and not the drop's: the
//    painter's clip is keyed by its end alone (src/world/bodies/big/big.ts, `posed`), and by the tell's end it
//    burnt the fuse to its stub and sprang back (MEASURED by the giants' painter on his tree, Dec 13, 2026);
//  - a first throw lost: he loses him and drops the keg on one tick, and no tick says the word;
//  - a rider who rides, and the role with no signature under a rider who stands: no word;
//  - a loss whose Keg Lob a Rise again breaks off: the word goes with it.
//
// No number of the game is typed: the throws, the gap and the times are read from the data and the kit
// card's words, as tests/sim/boss/bombardier-la1.test.ts reads them. The word `lost` is a word, the one the
// painter's part plays the hunt under.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of this file, in milliseconds, a named number of its own (the lead's rule 1 of Dec 4, 2026,
// 1:22 AM MT: none stands on vitest's own 5,000). It rides no real loop: the role alone, tick by tick.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { kitCard } from '../../../src/data/index';
import type { KitCardCode } from '../../../src/data/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { holdStill, holdStillOwn } from '../../../src/sim/boss/bombardier-la1';
import { rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<BombardierKit>;

/** The word of the hunt (src/world/bodies/big/badger.ts, LOST): a word, no number of the game. */
const LOST = 'lost';
/** The land of the card, as the signature says it. */
const LAND = holdStill().land;
/** The Badger: the Bombardier's role with the Keep's signature. */
const badger = (strong = false): F => roleFixture((frame) => bombardier(frame, [holdStill()]), 'Bombardier', strong, LAND);
/** The role with no signature handed in, in the same fight. */
const plain = (): F => roleFixture((frame) => bombardier(frame), 'Bombardier', false, LAND);
const own = (f: F) => bombardierOwn(f.fight);
const sign = (f: F) => holdStillOwn(f.fight);
const now = (f: F) => f.state.clock.tick;
/** The bag's pose, and the tick the bag says its stretch ends: each absent where the phase is the pose. */
const pose = (f: F): string | undefined => own(f).pose;
const poseEnd = (f: F): unknown => (own(f) as unknown as Record<string, unknown>)['poseUntil'];

/** A number a card writes in its words, as this test reads them (as bombardier-la1.test.ts). */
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
const gapTicks = (f: F, throws: number) => f.ctx.ticks(throws * wordsOf('Bo1', 'Tell', /throws are ([\d.]+) s apart/));
/** The ticks the rider must have stood: `badger.still_s` (l.94). */
const stillTicks = (f: F) => f.ctx.ticks(f.data.number('badger.still_s'));
/** A stride of the knight's, in L a tick. */
const stride = (f: F) => f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
/** Is a stand under way (beat.ts: the role's phase `beat`, its part `stand`)? */
const stands = (f: F) => own(f).phase === 'beat' && own(f).inter?.part === 'stand';

/** The rider is at another place than on the tick before: a stride up, a stride down. */
function stir(f: F): void {
  const p = f.state.rider.pos;
  rideTo(f, { x: p.x, y: p.y + (now(f) % [f, f].length === [].length ? stride(f) : -stride(f)) });
}
/** The rider riding, the loop is played to the first tick of a Keg Lob's wind-up. */
function toWindup(f: F): void {
  until(f, () => {
    if (own(f).phase === 'windup') return true;
    stir(f);
    return false;
  }, 'the wind-up of the Keg Lob');
  expect(own(f).attack).toBe('lob');
}
/** The tick of a throw of the Keg Lob under way, from the first (the role's own clock of its wind-up). */
const throwTick = (f: F, nth: number) => own(f).lob.began + gapTicks(f, nth);

/** What the bag said after one tick. */
interface Said { tick: number; phase: string; from: number; until: number; pose: string | undefined; end: unknown }
const said = (f: F): Said => ({ tick: now(f), phase: own(f).phase, from: own(f).from, until: own(f).until, pose: pose(f), end: poseEnd(f) });

describe('the word of the hunt: the Powder-Badger\'s bag says `lost` while he has lost the rider (O3560; kit/REQUESTS.md R163; LA1-borderland-keep.md l.93, l.94)', () => {
  it('a later throw lost: the bag\'s pose is `lost` on every tick from the tick he loses the rider to the last tick before the keg drops, on no tick before, and the phase is the pose again from the drop on; the plain form and the stronger', () => {
    const count = lobCount();
    expect(count).toBeGreaterThan([count].length);
    for (const strong of [false, true]) {
      for (let nth = [count].length; nth < count; nth++) {
        const f = badger(strong);
        const what = `${strong ? 'the stronger form' : 'the plain form'}, the throw ${nth}`;
        toWindup(f);
        const at = throwTick(f, nth);
        const from = at - stillTicks(f);
        expect(from, `${what}: the stand begins in the Keg Lob`).toBeGreaterThanOrEqual(now(f));
        // Before the loss: no word, the rider riding and then standing.
        while (now(f) < at - [f].length) {
          if (now(f) < from) stir(f);
          tick(f);
          expect(pose(f), `${what}, tick ${now(f)}, before the loss`).toBeUndefined();
        }
        // The tick he loses him, and every tick until the keg drops: the word.
        tick(f);
        expect(now(f)).toBe(at);
        expect(sign(f).lost, `${what}: he is lost on the tick of the throw`).toBe(at);
        let hunted = 0;
        while (!stands(f)) {
          expect(sign(f).lost, `${what}, tick ${now(f)}: the rules keep the tick he lost him`).toBe(at);
          expect(pose(f), `${what}, tick ${now(f)}, the phase "${own(f).phase}"`).toBe(LOST);
          hunted += 1;
          expect(hunted, `${what}: the keg drops`).toBeLessThan(f.ctx.ticks(f.data.number('level_length_s')));
          tick(f);
        }
        expect(hunted).toBeGreaterThan([].length);
        // The drop: the stand, the singed paw. The phase is the pose again, through the whole stand.
        expect(sign(f).dropped, `${what}: the keg drops on the stand's first tick`).toBe(now(f));
        while (stands(f)) {
          expect(pose(f), `${what}, tick ${now(f)}, in the stand`).toBeUndefined();
          tick(f);
        }
        expect(pose(f), `${what}, after the stand`).toBeUndefined();
      }
    }
  });

  it('the end of the hunt: on every tick of the word the bag says the tick the keg drops (poseUntil), also while the Keg Lob\'s tell still runs and the phase\'s own end is another; with no word no such tick is said', () => {
    const count = lobCount();
    const met: string[] = [];
    for (let nth = [count].length; nth < count; nth++) {
      const f = badger();
      toWindup(f);
      const at = throwTick(f, nth);
      const from = at - stillTicks(f);
      while (now(f) < at) {
        if (now(f) < from) stir(f);
        tick(f);
        if (now(f) < at) expect(poseEnd(f), `the throw ${nth}, tick ${now(f)}, before the loss`).toBeUndefined();
      }
      const hunt: Said[] = [];
      while (!stands(f)) {
        hunt.push(said(f));
        tick(f);
      }
      const drop = now(f);
      expect(sign(f).dropped).toBe(drop);
      expect(hunt.length).toBeGreaterThan([].length);
      for (const s of hunt) {
        expect(s.end, `the throw ${nth}, tick ${s.tick}, the phase "${s.phase}": the end of the hunt is the tick the keg drops, ${drop}`).toBe(drop);
        if (!met.includes(s.phase)) met.push(s.phase);
        // THE FRAME'S TELL BEAT KEEPS THE PHASE'S END (the boss builder's word of Dec 13, 2026, 2:17 AM MT: the
        // frame says the act's end once, on the first tick of a tell of a card that lays no mark, index.ts
        // playingOf, beats.ts sayAct): the word and its end never stand on the first tick of a tell, so no
        // such beat can carry the hunt's end. He loses the rider at a LATER throw, after the tell began.
        if (s.phase === 'tell') expect(s.tick, `the throw ${nth}, tick ${s.tick}: the word stands on no first tick of a tell`).toBeGreaterThan(s.from);
      }
      // THE CASE THE ROW IS ABOUT: while the tell still runs the phase ends before the keg drops.
      for (const s of hunt.filter((t) => t.phase === 'tell')) expect(s.until, `the throw ${nth}, tick ${s.tick}: the tell's own end lies before the drop`).toBeLessThan(drop);
      expect(poseEnd(f), `the throw ${nth}, in the stand`).toBeUndefined();
    }
    // By the card's gap and its tell a later throw falls in the tell: the case is met, or this test asks nothing of it.
    expect(met, 'a later throw is lost while the Keg Lob\'s tell still runs').toContain('tell');
  });

  it('a first throw lost: he loses him and drops the keg on one tick, and no tick says the word', () => {
    const f = badger();
    toWindup(f);
    const at = throwTick(f, [].length);
    const from = at - stillTicks(f);
    expect(from, 'the stand begins in the wind-up').toBeGreaterThanOrEqual(now(f));
    while (now(f) < at) {
      if (now(f) < from) stir(f);
      tick(f);
      expect(pose(f), `tick ${now(f)}, the phase "${own(f).phase}"`).toBeUndefined();
      expect(poseEnd(f), `tick ${now(f)}`).toBeUndefined();
    }
    expect(stands(f)).toBe(true);
    expect(sign(f).drops).toBe([f].length);
    expect(sign(f).dropped).toBe(throwTick(f, [].length));
    expect(pose(f)).toBeUndefined();
    expect(poseEnd(f)).toBeUndefined();
    while (stands(f)) {
      expect(pose(f), `tick ${now(f)}, in the stand`).toBeUndefined();
      tick(f);
    }
  });

  it('no loss, no word: a rider who rides through a whole Keg Lob of the Badger, and a rider who stands before a later throw of the role with no signature', () => {
    const count = lobCount();
    const riding = badger();
    toWindup(riding);
    let ticks = 0;
    while (riding.fight.own !== undefined && own(riding).attack === 'lob') {
      stir(riding);
      tick(riding);
      ticks += 1;
      expect(pose(riding), `the Badger, a rider who rides, tick ${now(riding)}`).toBeUndefined();
      expect(sign(riding).lost).toBeLessThan([].length);
      expect(ticks).toBeLessThan(riding.ctx.ticks(riding.data.number('level_length_s')));
    }
    expect(own(riding).lob.thrown).toBe(count);
    const bare = plain();
    toWindup(bare);
    const from = throwTick(bare, count - [count].length) - stillTicks(bare);
    ticks = 0;
    while (own(bare).attack === 'lob') {
      if (now(bare) < from) stir(bare);
      tick(bare);
      ticks += 1;
      expect(pose(bare), `the role with no signature, a rider who stands, tick ${now(bare)}`).toBeUndefined();
      expect(ticks).toBeLessThan(bare.ctx.ticks(bare.data.number('level_length_s')));
    }
    expect(own(bare).lob.thrown).toBe(count);
  });

  it('a loss whose Keg Lob a Rise again breaks off: the word is said until then and goes with it', () => {
    const f = badger();
    const count = lobCount();
    toWindup(f);
    const at = throwTick(f, count - [count].length);
    const from = at - stillTicks(f);
    while (now(f) < at) {
      if (now(f) < from) stir(f);
      tick(f);
    }
    expect(sign(f).lost).toBe(at);
    expect(pose(f)).toBe(LOST);
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.data.numbers('boss_rest_by_land_s')[LAND - [LAND].length]!);
    expect(pose(f), 'on the tick of the Rise again').toBeUndefined();
    expect(poseEnd(f)).toBeUndefined();
    stir(f);
    tick(f);
    expect(sign(f).lost).toBeLessThan([].length);
    expect(pose(f), 'the tick after').toBeUndefined();
  });
});
