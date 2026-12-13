// What an elite's painter shows through the act a VETERAN's card adds (game-plan/ENEMIES-elites.md l.60, the
// Ironclad Captain's Backhand Follow-Through: "a fresh ... tell (4 Wind-up keys ...), then sweeps a narrower ...
// Cone (... 4 Strike keys) before entering an extended ... unguarded Recovery (3 keys)"; l.92, the Houndmaster's
// Cross-Snap: "a fresh ... tell (4 Wind-up keys, 4 Strike keys, Hit once), followed by a ... Recovery").
//
// WHY: the painter's clips of a card are built from the PLAIN card alone (src/world/bodies/big/named.ts,
// `cardsOfElite(ticksOf, rulesHz(), shownName(id))`, the first act's tell and strike and the card's recovery),
// and a pose is read from the END of its state (src/world/bodies/big/elite.ts, `attackPose`: the clip's tick is
// the clip's length less the ticks the state has left). The added act has times of its own, so what the body
// shows through it was UNKNOWN until ridden. This file rides it: the rules' own hand on the rules' own bed, the
// veteran's card, the rider where the plan's line has him, and at every tick the pose the painter gives the word
// the scene's item says (state, until, card: src/scenes/level/model.ts, `it.state = act.state`).
//
// WHAT IT HOLDS: the veteran does play the added act; through every state of both acts every key of the clip
// shows, from the first, in order, none left out; and the last key of each tell, "the wound-up pose the rider
// reads the strike from" (game-plan/ENEMIES-animation.md l.47), is held at the tell's end for no less than the
// plan's share of that tell's own length.
//
// WHAT IT DOES NOT HOLD (MEASURED on this ride, named in work/reports/giants_painter.md): where the added act's
// tell is shorter than the card's, its FIRST key shows for fewer ticks than the plan's share of the fresh tell
// (the clip is entered past its beginning); where its recovery is longer, the first recovery key is held the
// longer. No key is lost. The cure needs the rules to say the act's own length in a way a hold does not move
// (`since` stands while `until` moves on a held tick, src/sim/enemies/elites/play.ts, `show`), which is no row
// of this seat: the PICK mark stands at `attackPose` of src/world/bodies/big/elite.ts, with its way back.
//
// The bed, `start` and `half` are /root/boss_builder's helpers of the rules' own tests
// (tests/sim/enemies/elites/bed.ts), read here and not edited; the rider's place is the one
// tests/sim/enemies/elites/trims.test.ts gives each of the two cards, by the data's own names.
import { describe, expect, it } from 'vitest';
import { eliteTrimNumber } from '../../../../src/data/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { captainBody } from '../../../../src/world/bodies/big/captain';
import { eliteAttackOf, elitePoseAt } from '../../../../src/world/bodies/big/elite';
import type { EliteBody, EliteMoment } from '../../../../src/world/bodies/big/elite';
import { houndmasterBody } from '../../../../src/world/bodies/big/houndmaster';
import { half, makeEliteBed, start } from '../../../sim/enemies/elites/bed';

type Shown = 'tell' | 'strike' | 'recover';

interface Case {
  readonly heading: string;
  readonly elite: string;
  readonly line: number;
  readonly body: () => EliteBody;
  /** How far before him the rider stands, in L: inside the card's reach and inside the reach the added act asks. */
  readonly rider: () => number;
}

const CASES: readonly Case[] = [
  {
    heading: 'Heavy Cleave, Ironclad Captain', elite: 'Ironclad Captain', line: 60, body: captainBody,
    rider: () => half(Math.min(eliteNumber('Heavy Cleave, Ironclad Captain', 'range_L'), eliteTrimNumber('Ironclad Captain', 'trimWithin_L'))),
  },
  {
    heading: 'Chain-Collar Lash, Houndmaster', elite: 'Houndmaster', line: 92, body: houndmasterBody,
    rider: () => half(eliteNumber('Chain-Collar Lash, Houndmaster', 'rangeFrom_L') + eliteNumber('Chain-Collar Lash, Houndmaster', 'range_L')),
  },
];

/** One state of one act as the ride showed it: the key of the painter's pose at each of its ticks, in order. */
interface Run { readonly act: number; readonly state: Shown; readonly keys: number[] }

/** The card ridden to its end by a veteran (or a plain elite), and what the painter showed at every tick of it. */
function ride(c: Case, veteran: boolean): Run[] {
  const clips = c.body().clips;
  const bed = makeEliteBed(c.elite, false, veteran);
  bed.rider(c.rider(), 0);
  start(bed, c.heading);
  const runs: Run[] = [];
  // No card of the rules is longer than every cooldown of the body together: the bound of the loop, never met.
  const most = bed.cards.reduce((sum, card) => sum + card.cooldown, 0);
  let ticks = 0;
  while (bed.bag().card >= 0) {
    if (ticks++ > most) throw new Error(`The card ${c.heading} did not end in ${most} ticks`);
    const act = bed.e.act;
    if (!act) throw new Error(`The body holds no act in the stage ${bed.bag().st} of ${c.heading}`);
    const m: EliteMoment = { id: bed.e.id, state: act.state, until: act.until, card: act.card };
    const pose = elitePoseAt(clips, m, bed.state.clock.tick);
    const state = act.state as Shown, last = runs[runs.length - 1];
    if (last && last.act === bed.bag().act && last.state === state) last.keys.push(pose.key);
    else runs.push({ act: bed.bag().act, state, keys: [pose.key] });
    bed.step();
  }
  return runs;
}

/** The keys in the order they showed, each named once for every unbroken stretch of it. */
function order(keys: readonly number[]): number[] {
  return keys.filter((k, i) => i === 0 || k !== keys[i - 1]);
}

describe('what an elite\'s painter shows through the act a veteran\'s card adds', () => {
  for (const c of CASES) {
    describe(`${c.heading} (game-plan/ENEMIES-elites.md l.${c.line})`, () => {
      const clips = c.body().clips;
      const attack = eliteAttackOf(clips, c.heading)!;
      const clipOf = { tell: attack.tell, strike: attack.strike, recover: attack.recovery } as const;
      const runs = ride(c, true);

      it('the veteran plays the added act: a second tell, a second strike, and the one recovery after it', () => {
        expect(runs.map((r) => `${r.act} ${r.state}`)).toEqual(['0 tell', '0 strike', '1 tell', '1 strike', '1 recover']);
      });

      for (const state of ['tell', 'strike', 'recover'] as const) {
        it(`every ${state} of the two acts shows every key of its clip, from the first, in order`, () => {
          const every = Array.from({ length: clipOf[state].starts.length }, (_, k) => k);
          for (const r of runs.filter((x) => x.state === state)) expect(order(r.keys), `act ${r.act}, ${state}`).toEqual(every);
        });
      }

      it('the last key of each tell is held at its end for no less than the plan\'s share of that tell', () => {
        const lastKey = attack.tell.starts.length - 1;
        for (const r of runs.filter((x) => x.state === 'tell')) {
          let held = 0;
          while (held < r.keys.length && r.keys[r.keys.length - 1 - held] === lastKey) held++;
          // ENEMIES-animation.md l.47: "reached at 0.8 T and held to T"; the share is the plan's, read from the body's motion.
          expect(held, `act ${r.act}`).toBeGreaterThanOrEqual(Math.floor((1 - clips.motion.tellLastKeyShare) * r.keys.length));
        }
      });
    });
  }
});
