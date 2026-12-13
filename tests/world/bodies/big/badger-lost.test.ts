// THE POWDER-BADGER HAS LOST THE RIDER, AT PLAY (Hold Still, game-plan/boss-cards/LA1-borderland-keep.md l.93
// "the Badger's ears swing about, hunting", l.94 "It holds the lit keg, sniffing, until the fuse burns its
// paw", l.97 "sniffing left and right, the fuse burning short").
//
// WHAT IS HELD HERE: the rules' own role of the Badger is played to a later throw of a Keg Lob that it loses
// the rider at, and on every tick from that throw to the tick before the keg drops (1) the word the frame
// hands the scene for his item is `lost` (kit/REQUESTS.md R163, "The Badger's item says the state lost."),
// and (2) his painter, handed that bag as the frame and the scene hand it on (src/sim/boss/index.ts, showFight:
// the state is the bag's pose, else its phase; `until` the bag's; the card the bag's), shows the hunt's keys
// in the part's order, each once and never back, the stub last.
//
// The painter's own half, the clip under the word `lost` on ticks a test makes up, is held in badger.test.ts
// ("hunts for a rider he has lost under a word of its own"). THIS FILE IS RED until the role says the word:
// the cure is the boss roles' builder's in src/sim/boss/ (R163), no file of it is changed from here.
//
// A FIRST throw that is lost drops the keg on the tick it loses him (bombardier-la1.ts, `staggers`): a hunt of
// no tick, nothing to show, no test here.
import { describe, expect, it } from 'vitest';
import { bombardier, bombardierKit, bombardierOwn } from '../../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../../src/sim/boss/bombardier';
import { holdStill, holdStillOwn } from '../../../../src/sim/boss/bombardier-la1';
import { buildData } from '../../../../src/sim/contract/data';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import { BADGER_PART, badgerBody } from '../../../../src/world/bodies/big/badger';
import { landOf, partKeys } from '../../../../src/world/bodies/big/plan';
import { rideTo, roleFixture, tick, until } from '../../../sim/boss/role-helpers';
import type { RoleFixture } from '../../../sim/boss/role-helpers';

type F = RoleFixture<BombardierKit>;

const body = badgerBody();
const kit = bombardierKit(buildData(), landOf(body.id));
/** The word asked for the time he has lost the rider (R163; src/world/bodies/big/badger.ts, LOST). */
const LOST = 'lost';
/** The keys of the hunt, as the part names them: he listens, sniffs left, sniffs right. */
const HUNT = Array.from({ length: partKeys(BADGER_PART).clips.hunt! }, (_, k) => `hunt-${k + 1}`);
/** The throws of a Keg Lob after its first, counted from the first as the role counts them. */
const LATER = Array.from({ length: kit.lob.count - 1 }, (_, k) => k + 1);

/** The Badger: the Bombardier's role with the Keep's signature handed in (as tests/sim/boss/bombardier-la1.test.ts makes it). */
const badger = (): F => roleFixture((frame) => bombardier(frame, [holdStill()]), 'Bombardier', false, holdStill().land);
const now = (f: F): number => f.state.clock.tick;

/** The rider is at another place than on the tick before: a stride up, a stride down (the stub of the rider moves nobody). */
function stir(f: F): void {
  const p = f.state.rider.pos, stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  rideTo(f, { x: p.x, y: p.y + (now(f) % 2 === 0 ? stride : -stride) });
}

/** What was said and shown on one tick of the hunt. */
interface Said { readonly word: string; readonly frame: string }

/**
 * The fight is played, the rider riding, to the last ticks before a later throw of the first Keg Lob; he
 * stands `badger.still_s` to that throw, is lost at it, and rides again. Gives every tick from the throw to
 * the tick before the keg drops: the word the frame hands on for the item, and the key the painter shows.
 */
function hunt(nth: number): Said[] {
  const f = badger(), bag = () => bombardierOwn(f.fight), sign = () => holdStillOwn(f.fight);
  until(f, () => {
    if (bag().phase === 'windup') return true;
    stir(f);
    return false;
  }, 'the wind-up of the Keg Lob');
  const at = bag().lob.began + f.ctx.ticks(nth * kit.lob.gapS), still = f.ctx.ticks(f.data.number('badger.still_s'));
  while (now(f) < at - still) {
    stir(f);
    tick(f);
  }
  while (now(f) < at) tick(f);
  // the ride's own ground, no claim of this file (tests/sim/boss/bombardier-la1.test.ts holds it): he is lost at that throw
  if (sign().lost !== at) throw new Error(`the ride did not lose him at the throw ${nth}: lost ${sign().lost}, the throw ${at}`);
  const out: Said[] = [];
  while (sign().lost >= 0) {
    const b = bag(), word = b.pose ?? b.phase;
    const m: BigMoment = { id: f.body.id, open: f.fight.open, speed: 0, state: word, stateSince: b.from, until: b.until, card: b.card };
    out.push({ word, frame: body.poseAt!(m, now(f)).frame });
    stir(f);
    tick(f);
  }
  return out;
}

/** The words of a list, each run of the same word once, in order: a word that comes back stands twice. */
function runs(words: readonly string[]): string[] {
  return words.filter((w, k) => k === 0 || words[k - 1] !== w);
}

describe('the Powder-Badger who has lost the rider, as the rules play it (R163)', () => {
  for (const nth of LATER) {
    it(`throw ${nth + 1} of a Keg Lob lost: his item says the state lost on every tick from that throw to the tick before the keg drops`, () => {
      expect(runs(hunt(nth).map((s) => s.word))).toEqual([LOST]);
    });

    it(`throw ${nth + 1} of a Keg Lob lost: he listens, sniffs left, sniffs right, each once and never back, the stub of the fuse last`, () => {
      expect(runs(hunt(nth).map((s) => s.frame))).toEqual(HUNT);
    });
  }
});
