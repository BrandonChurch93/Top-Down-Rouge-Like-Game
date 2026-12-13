// THE DEV PAGE'S `rules` WORD OF AN ELITE, ON A REAL RIDE (the row O1779, its second part: the page's other words).
//
// WHY THIS FILE. Under `rules` the dev page hands an elite's painter the hand's own bag (`ai.elite`: its state,
// the tick it ends, its card's place; src/world/bodies/big/dev/rules-word.ts, eliteSaidOf and
// eliteMomentFromRules), where the game's painter is handed the scene's item, which carries the body's act
// (src/scenes/level/model.ts: state, until and card of `Enemy.act`, written by the hand's `show`,
// src/sim/enemies/elites/play.ts). The Ogre's fault of Dec 6, 2026 was of this kind (a bag's word where the item
// says another: ./rules-word.test.ts). So the two words are held against each other where the rules themselves
// play: on a ride of the real loop, tick by tick.
//
// HOW IT RIDES: the elites' own real loop (tests/sim/enemies/elites/real-loop.ts, read and not written): a level
// of the elite's land, the elite brought by the director's own hand, the knight on his circle as wide as the
// longest range of the elite's cards, until every card of his was told and he walks again, at most the time the level's
// first slot would have taken to fall due. Each of this folder's two named elites, on the tree's seed, twice:
// plain, from his land's first level, and a VETERAN, from the level the data names veterans from
// (real-loop.ts, VETERAN_FROM), with the veteran's cards.
//
// WHAT IS HELD, of each tick of the ride on which he lives:
//  (1) the key his painter shows by the page's word is the key it shows by the item's word (elitePoseAt on his
//      own clips: the frame's name);
//  (2) the ride holds a thing: ticks of a tell, of a strike and of a recovery were each met, and every card of his;
//  (3) the veteran Captain's ride meets the act his veteran's card adds (game-plan/ENEMIES-elites.md l.60): a
//      tell of the card straight after its own strike.
// WHAT IT DOES NOT HOLD: the Houndmaster's added act on the real loop (MEASURED Dec 13, 2026: his veteran's ride
// here does not meet the Cross-Snap, l.92; the knight on his circle is not where its line asks; what his painter
// shows through it is held on the rules' bed, ./veteran-act.test.ts); a held (frozen) elite; the scene's own
// laying of the item (the words are read off `Enemy.act` as src/scenes/level/model.ts lays them, and the scene
// is not built here).
// No number of the game is typed: each is read by its name.
import { describe, expect, it } from 'vitest';
import { cardsOfElite, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { enemyById } from '../../../../src/sim/index';
import { captainBody } from '../../../../src/world/bodies/big/captain';
import { eliteMomentFromRules, eliteSaidOf } from '../../../../src/world/bodies/big/dev/rules-word';
import { elitePoseAt } from '../../../../src/world/bodies/big/elite';
import type { EliteBody, EliteMoment } from '../../../../src/world/bodies/big/elite';
import { houndmasterBody } from '../../../../src/world/bodies/big/houndmaster';
import { REAL_LOOP_MS, VETERAN_FROM, probe, rideTo } from '../../../sim/enemies/elites/real-loop';

/** The tree's seed (the lead's rule: one seed for what is made). */
const SEED = 20261202;
/** `added`: the card whose added act his veteran's ride on the real loop meets (absent: the ride meets none). */
const ELITES: readonly { name: string; body: () => EliteBody; added?: string }[] = [
  { name: 'Ironclad Captain', body: captainBody, added: 'Heavy Cleave, Ironclad Captain' },
  { name: 'Houndmaster', body: houndmasterBody },
];
/** The states of a card, as the item carries them (src/sim/contract/types.ts, EnemyAct). */
const CARD_STATES = ['tell', 'strike', 'recover'] as const;
/** The level of his land the search for his ride begins at (real-loop.ts, rideTo, `from`): the land's first, as the elites' own rider's test asks it (real-loop-rider.test.ts); a place in a list, no measure of the game. */
const FROM_LEVEL = 1;
/** The two rides of each: plain from the land's first level; a veteran from the level the data names (real-loop.ts, VETERAN_FROM: /root/boss_builder's reading of `elite_veteran_from_level`). */
const RIDES = [{ what: 'plain', veteran: false, from: FROM_LEVEL }, { what: 'a veteran', veteran: true, from: VETERAN_FROM }] as const;

describe('the dev page\'s `rules` word of an elite, on a ride of the real loop', () => {
  for (const { name, body, added } of ELITES) for (const { what, veteran, from } of RIDES) {
    it(`${name}, ${what}: on every tick of a ride through every card of his the page's word names the key the item's word names`, { timeout: REAL_LOOP_MS }, () => {
      const clips = body().clips;
      const cards = cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, name, veteran);
      const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
      const { ride, level } = rideTo(name, from, far, SEED);
      const { sim, state } = ride;
      const cap = sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!);
      const game: string[] = [], page: string[] = [];
      const met = new Map<string, number>(), told = new Set<string>();
      // the cards told anew straight after their own strike: the tell of an act a veteran's card adds
      const again = new Set<string>();
      let walks = true, before: { state: string; card: string } | undefined;
      for (let steps = 0; steps < cap && !(told.size === cards.length && walks); steps++) {
        ride.step();
        const e = enemyById(state, ride.id);
        if (!e || e.gone || e.hp <= 0) break;
        const now = state.clock.tick, act = e.act;
        // the item's word, as the scene lays it from the body's act (src/scenes/level/model.ts: state, until, card)
        const item: EliteMoment = act ? { id: e.id, state: act.state, until: act.until, card: act.card } : { id: e.id };
        // the page's word: the hand's own bag
        const pages = eliteMomentFromRules({ id: e.id }, eliteSaidOf(e.ai['elite']));
        game.push(`${now} ${elitePoseAt(clips, item, now).frame}`);
        page.push(`${now} ${elitePoseAt(clips, pages, now).frame}`);
        walks = act === undefined;
        if (act) {
          met.set(act.state, (met.get(act.state) ?? 0) + 1);
          told.add(act.card);
          if (act.state === 'tell' && before && before.state === 'strike' && before.card === act.card) again.add(act.card);
        }
        before = act ? { state: act.state, card: act.card } : undefined;
      }
      expect(page, `${level}: the keys by the page's word against the keys by the item's`).toEqual(game);
      expect([...CARD_STATES.map((s) => (met.get(s) ?? 0) > 0), [...told].sort()], `${level}: what the ride met (${game.length} ticks)`).toEqual([true, true, true, cards.map((c) => c.heading).sort()]);
      if (veteran && added !== undefined) expect([...again], `${level}: the cards whose added act the veteran's ride met`).toContain(added);
    });
  }
});
