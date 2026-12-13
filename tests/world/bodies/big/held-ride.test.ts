// A NAMED ELITE HELD AS THE RULES THEMSELVES HOLD HIM: what his painter shows through the hold, by the item's
// word and by the dev page's `rules` word.
//
// WHY: ./held-still.test.ts holds a held body's laying on a hold the TEST plays ("the state's first tick and its
// end move on by one each held tick"), and ./rules-word-ride.test.ts names a held elite NOT HELD. Here the hold
// is the rules' own: the hand on the rules' bed (tests/sim/enemies/elites/bed.ts, /root/boss_builder's, read and
// not edited), the body's `stunUntil` set as tests/sim/enemies/elites/act.test.ts sets it ("a held body keeps its
// state and its `since`, and its `until` moves a tick a held tick"), the module's and the hand's share of a held
// tick played by the bed's own step. The lead's ruling of Dec 6, 2026, 7:48 AM MT: "A HELD GIANT HOLDS HIS KEY
// as a regular does"; an elite the same (src/world/bodies/big/elite.ts, `alive`, the PICK at HELD).
//
// HOW: each of this folder's two named elites, plain and a veteran, on each of his two cards: the card whose
// added act the veteran plays, the rider where tests/sim/enemies/elites/trims.test.ts has him, and his OTHER
// card (the Captain's rally, the Houndmaster's call), laid as tests/sim/enemies/elites/ironclad-captain.test.ts
// and houndmaster.test.ts lay it. A free ride first names the ticks each state of each act begins at and how
// long it runs. Then one ride for every such state and each of two places in it (its first tick and its
// middle), with a hold laid there as long as the card's own tell. On every tick of a ride the painter is
// asked twice, at the tick and half a tick on (the scene draws between two ticks), with the
// word the scene's item says (state, until, card of the body's act: src/scenes/level/model.ts; `held` while the
// rules hold him) and with the page's word (src/world/bodies/big/dev/rules-word.ts: the hand's bag).
//
// WHAT IS HELD:
//  (1) the free ride plays what the test means to hold: every state of the card's acts, the added act for a veteran
//      where his card has one, and every asking of it, by the item's word (the card's heading) and by the page's
//      (the card's place in the hand), names a clip of the CARD'S OWN and of no other card of his;
//  (2) through the hold he shows ONE pose, the key and the clip's tick of the tick the hold was laid on, at the
//      tick and between two;
//  (3) the page's word names the pose the item's word names on every asking of the ride, held or free;
//  (4) thawed, he goes on from where he stood: the ride with the hold folded to its one tick shows, tick for
//      tick, what the free ride shows.
// WHAT IT DOES NOT HOLD: the scene's own laying of the item and of its bit of a stun (the scene is not built
// here; `held` is said for every tick under the body's `stunUntil`); a blow on a held elite (./held-still.test.ts).
// No number of the game is typed: every length is read from the ride or the card by name.
import { describe, expect, it } from 'vitest';
import { eliteTrimNumber } from '../../../../src/data/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { captainBody } from '../../../../src/world/bodies/big/captain';
import { eliteMomentFromRules, eliteSaidOf } from '../../../../src/world/bodies/big/dev/rules-word';
import { elitePoseAt } from '../../../../src/world/bodies/big/elite';
import type { EliteBody, EliteClips, EliteMoment } from '../../../../src/world/bodies/big/elite';
import { houndmasterBody } from '../../../../src/world/bodies/big/houndmaster';
import { half, makeEliteBed, start } from '../../../sim/enemies/elites/bed';
import type { EliteBed } from '../../../sim/enemies/elites/bed';

interface Case {
  readonly heading: string;
  readonly elite: string;
  readonly body: () => EliteBody;
  /** The clips' name in his part for the card (src/world/bodies/big/captain.ts and houndmaster.ts, `prefixOf`). */
  readonly clip: string;
  /** True where a veteran's card holds one act more (game-plan/ENEMIES-elites.md l.60, l.92). */
  readonly adds: boolean;
  /** What the card needs on the field before it begins: the rider's place, and for a rally a regular in its reach. */
  readonly lay: (bed: EliteBed) => void;
}

const CLEAVE = 'Heavy Cleave, Ironclad Captain', RALLY = 'Shield-Wall Rally, Ironclad Captain';
const LASH = 'Chain-Collar Lash, Houndmaster', KENNEL = 'Kennel Call, Houndmaster';

const CASES: readonly Case[] = [
  {
    // the rider as ./veteran-act.test.ts has him: inside the card's reach and the added act's
    heading: CLEAVE, elite: 'Ironclad Captain', body: captainBody, clip: 'cleave', adds: true,
    lay: (bed) => bed.rider(half(Math.min(eliteNumber(CLEAVE, 'range_L'), eliteTrimNumber('Ironclad Captain', 'trimWithin_L'))), 0),
  },
  {
    heading: RALLY, elite: 'Ironclad Captain', body: captainBody, clip: 'rally', adds: false,
    lay: (bed) => {
      bed.rider(eliteNumber(RALLY, 'reach_L'), 0);
      bed.regular(half(eliteNumber(RALLY, 'reach_L')), 0);
    },
  },
  {
    heading: LASH, elite: 'Houndmaster', body: houndmasterBody, clip: 'lash', adds: true,
    lay: (bed) => bed.rider(half(eliteNumber(LASH, 'rangeFrom_L') + eliteNumber(LASH, 'range_L')), 0),
  },
  {
    heading: KENNEL, elite: 'Houndmaster', body: houndmasterBody, clip: 'kennel', adds: false,
    lay: (bed) => bed.rider(half(eliteNumber(KENNEL, 'rangeFrom_L') + eliteNumber(KENNEL, 'range_L')), 0),
  },
];

/** The states a card's ride goes through, by act: a plain elite's and a veteran's (the veteran's card holds one act more). */
const STATES = { plain: ['0 tell', '0 strike', '0 recover'], veteran: ['0 tell', '0 strike', '1 tell', '1 strike', '1 recover'] } as const;

/**
 * One tick of a ride: the act and state, whether the rules hold him, the pose asked at the tick and half a tick
 * on, by the item's word and by the page's, and the clips those four askings name.
 */
interface Row { readonly st: string; readonly held: boolean; readonly game: readonly string[]; readonly page: readonly string[]; readonly clips: readonly string[] }

const said = (clips: EliteClips, m: EliteMoment, now: number): string => {
  const pose = elitePoseAt(clips, m, now);
  return `${pose.frame} at ${pose.t}`;
};

/** The card ridden to its end; `holdAt`: the tick of the ride (from 0) a hold of `hold` ticks is laid on, or null for a free ride. */
function ride(c: Case, veteran: boolean, holdAt: number | null, hold: number): Row[] {
  const clips = c.body().clips;
  const bed = makeEliteBed(c.elite, false, veteran);
  c.lay(bed);
  start(bed, c.heading);
  const rows: Row[] = [];
  // No ride of a card with one hold is longer than every cooldown of the body and the hold together: the loop's bound, never met.
  const most = bed.cards.reduce((sum, card) => sum + card.cooldown, 0) + hold;
  while (bed.bag().card >= 0) {
    if (rows.length > most) throw new Error(`The card ${c.heading} did not end in ${most} ticks`);
    // as tests/sim/enemies/elites/act.test.ts lays a hold: the body is held from the next tick for `hold` ticks
    if (rows.length === holdAt) bed.e.stunUntil = bed.state.clock.tick + 1 + hold;
    const act = bed.e.act, now = bed.state.clock.tick, held = now < bed.e.stunUntil;
    if (!act) throw new Error(`The body holds no act in the stage ${bed.bag().st} of ${c.heading}`);
    const item: EliteMoment = { id: bed.e.id, state: act.state, until: act.until, card: act.card, held };
    const pages = eliteMomentFromRules({ id: bed.e.id, held }, eliteSaidOf(bed.bag()));
    const asks = [now, now + half(1)];
    const named = asks.flatMap((a) => [elitePoseAt(clips, item, a).clip, elitePoseAt(clips, pages, a).clip]);
    rows.push({ st: `${bed.bag().act} ${act.state}`, held, game: asks.map((a) => said(clips, item, a)), page: asks.map((a) => said(clips, pages, a)), clips: named });
    bed.step();
  }
  return rows;
}

describe('a named elite held as the rules hold him: his painter by the item\'s word and by the page\'s', () => {
  for (const c of CASES) for (const veteran of [false, true]) {
    it(`${c.heading}, ${veteran ? 'a veteran' : 'plain'}: held in every state of the card he stands on one pose, the page says the same, and thawed he goes on from there`, () => {
      // the hold: as long as the card's own tell (as act.test.ts)
      const hold = makeEliteBed(c.elite, false, veteran).cards.find((k) => k.heading === c.heading)!.acts[0]!.tell;
      const free = ride(c, veteran, null, hold);
      // the first tick of each state of each act, and the ticks it runs
      const runs = free.map((r, i) => ({ st: r.st, from: i })).filter((r, i) => i === 0 || r.st !== free[i - 1]!.st)
        .map((r, k, all) => ({ ...r, ticks: (all[k + 1]?.from ?? free.length) - r.from }));
      expect(runs.map((r) => r.st), 'the states the free ride plays').toEqual(veteran && c.adds ? STATES.veteran : STATES.plain);
      // a card's three clips by the painter's own words of them (src/world/bodies/big/elite.ts, `attackPose`)
      expect([...new Set(free.flatMap((r) => r.clips))], 'the clips the free ride names').toEqual(['tell', 'strike', 'recovery'].map((w) => `${c.clip}-${w}`));
      for (const run of runs) for (const at of [run.from, run.from + Math.floor(half(run.ticks))]) {
        const where = `a hold of ${hold} ticks laid on tick ${at} (${run.st}, from ${run.from}, ${run.ticks} ticks)`;
        const rows = ride(c, veteran, at, hold);
        const held = rows.filter((r) => r.held);
        expect(held.length, `${where}: the ticks he is held`).toBeGreaterThan(hold);
        expect([...new Set(held.flatMap((r) => r.game))], `${where}: the poses shown through the hold`).toEqual([rows[at]!.game[0]]);
        expect(rows.map((r) => r.page), `${where}: the page's word against the item's`).toEqual(rows.map((r) => r.game));
        expect(rows.filter((r, i) => !r.held || i === at).map((r) => r.game[0]), `${where}: the ride with the hold folded to one tick`).toEqual(free.map((r) => r.game[0]));
      }
    });
  }
});
