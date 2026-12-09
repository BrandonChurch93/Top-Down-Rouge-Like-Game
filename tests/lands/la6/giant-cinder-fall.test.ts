// LAND 6, A DIFFERENCE (the lead's order of Dec 9, 2026, 1:51 PM MT: "each difference is a failing test in
// tests/lands/la6/"): THE GIANTS OF THE ASHEN CITADEL CARRY THE LAND'S RULE.
//
// THE PLAN (game-plan/ENEMIES-bosses.md l.612, the lead's ruling LR74): "a giant has no signature. It is a
// regular made large, so in lands 2 to 8 it also carries its land's rule wherever its regular carries it (the
// carriers are in `ENEMIES-behaviours.md`, the land rule table). These giants carry it: ... Giant Hellhound and
// Giant Iron Juggernaut (Cinder Fall) ... The others carry none."
// Where the regular carries Cinder Fall (game-plan/ENEMIES-behaviours.md l.583): "On an actual lethal hit to
// Hellhound, Obsidian Knight or Iron Juggernaut, once per corpse at its final feet." (l.584): "0.85 s fixed
// FX6-7 Landing ring, 0.70 L radius".
// The shared giant card says it too (game-plan/ENEMIES-behaviours.md l.159): "If this body carries a land
// rule, apply it to this attack as on its regular (LR74)".
// The land's own cards say it of each giant (game-plan/boss-cards/LA6-ashen-citadel.md): the Giant Hellhound
// (l.193) and the Giant Iron Juggernaut (l.207) "carries Cinder Fall under LR74, using the sizes, caps and
// timing in `game-plan/ENEMIES-behaviours.md`"; the Giant Ash Thrall (l.179) "no Cinder Fall".
//
// HELD HERE, on the real loop with every real module, by the ride of the bots (./ride.ts: the test rider of
// bots/levels.mjs, kept alive, from the level's first tick): each of the two levels is ridden until its giant
// is killed by a hit of the rider's weapons, and within the tell of the rule's card after that kill a mark of
// the rule lies in its tell, centred on the giant's final feet, of the radius of the rule's card (l.193,
// l.207: "using the sizes ... in `game-plan/ENEMIES-behaviours.md`"). Its class and its cap are not asked here:
// the first thing owed is that the death plays the rule at all.
// THE GUARD beside it, green today: the land's other giant (the Giant Ash Thrall) is killed the same way and
// no mark of the rule is told at its feet (l.612, "The others carry none"; the card's l.179).
// THE PREMISE is held beside it in the same ride: the fight is one of a giant of the data, its body died by
// a weapon's hit, and before it regular carriers killed by a weapon's hit did leave the rule's mark at their
// feet (the rule is built, and this file reads it).
//
// NOT SETTLED BY THE PLAN, named for its owner and not picked here: l.517 of the behaviours says "Drop pending
// or live land effects on an arena boundary or stage end", and a giant's death ends its fight. This test asks
// only that the mark is laid in its tell; how long it then lives beside the fall of the ring is the cure's
// to read with the plan's keeper.
//
// CARRIED AS AN EXPECTED FAIL (the lead's rule R47 of Dec 9, 2026, 3:41 PM MT: "a land head rides a round only
// green. Each difference is an expected fail (it.fails) named EXPECTED FAIL Dn (plan lines; whose cure it is):
// what it holds"; its row is in tests/tools/skips.list.ts). Each giant has two tests on one ride: its premise,
// a plain test, green today; and the rule's clause alone as the expected fail, so that it fails FOR ITS OWN
// REASON and for no fault of the ride. TO FLIP IT (the owner of the cure, in the sha of the cure): write `it`
// for `it.fails`, take `EXPECTED FAIL D1 (...): ` off the title, and take the row out of the kept list;
// vitest reds the expected fail from the day the cure makes it pass.
//
// FLIPPED (Dec 9, 2026, the enemies builder, in the sha of the cure: src/sim/enemies/lands/la6.ts,
// carriesCinder): the clause is a plain test and its row is out of the kept list. The cure's pick of the
// thing named above as not settled (l.517): the death is the arena's boundary first and the rule after, so
// the giant's own Cinder Fall is laid after the boundary and runs its tell and its strike whole.
//
// No number of the game is typed: the rule's name and its carriers are the data's table of the lands'
// lessons, the fights the data's levels, the tell the card's own measure, the view the contract's view of 1
// BY NAME (./ride.ts, VIEW_OF_ONE; the lead's rule of Dec 5, 2026, 7:55 PM MT, (ii)).
import { describe, expect, it } from 'vitest';
import { dataTableRow, enemyCardNumber, enemyCards } from '../../../src/data/index';
import type { LevelId, State } from '../../../src/sim/index';
import type { Hazard, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { data } from '../../bots/files';
import { FIGHT_RIDE_MS } from '../../bots/limits';
import { rideLevel } from './ride';

/** The land of this folder: its number, and its code as the data writes it. */
const LAND = 6;
const CODE = `LA${LAND}` as const;
/**
 * The test's own choices, no numbers of the game: the riders' seed, and the nearness two places are the same
 * place at. The time limit in milliseconds is the bots' own for a ride to the end of a fight (tests/bots/limits.ts).
 */
const SEED = 0;
const SAME_PLACE_L = 1 / 1000;

const lessons = dataTableRow('landLessons', CODE);
/** The rule's name: the row's name after the land's code ("LA6: Cinder Fall"). */
const RULE = lessons.name.slice(lessons.name.indexOf(':') + 1).trim();
/** The rule's carriers: the three lessons of the row (ENEMIES-behaviours.md, the land rule table). */
const CARRIERS = Object.entries(lessons.cells).filter(([column]) => column.endsWith('lesson')).map(([, cell]) => cell.raw);
/** The rule's card among the enemies' cards: the one whose heading begins with the rule's name. */
const CARD = enemyCards.find((card) => card.heading.startsWith(`${RULE},`))!.heading;
const TELL_S = enemyCardNumber(CARD, 'Tell', 'time_s');
const RADIUS_L = enemyCardNumber(CARD, 'Tell', 'radius_L');

/** A fight of a giant of the land: the level, the fight's place, the giant's name, and its regular where that one carries the rule. */
interface GiantFight { id: LevelId; fight: number; name: string; regular: string | null }

/** The first fight of each giant of the land, in the data's order. */
function giantFights(): GiantFight[] {
  const out: GiantFight[] = [];
  const seen = new Set<string>();
  const land = data.tables.levels.find((l) => l.number === LAND)!;
  for (const lv of land.levels) {
    lv.fights.forEach((f, fight) => {
      if (f.giantOf === undefined) return;
      const name = f.cardName ?? f.who;
      if (seen.has(name)) return;
      seen.add(name);
      out.push({ id: `${CODE}.${lv.level}` as LevelId, fight, name, regular: CARRIERS.find((c) => name.endsWith(c)) ?? null });
    });
  }
  return out;
}

/** A mark of the rule in its tell: the rule's own hazard, no rest of a site. */
const ruleMarks = (state: State): Hazard[] => state.hazards.filter((h) => h.attack === RULE && h.phase === 'tell' && h.own['rest'] !== true && h.shape.kind === 'circle');
/** True for two places that are one place. */
const same = (a: Vec, b: Vec): boolean => Math.abs(a.x - b.x) <= SAME_PLACE_L && Math.abs(a.y - b.y) <= SAME_PLACE_L;

interface Played {
  /** Whether the ride was stopped by this file (true) or ended of itself or by a throw (false), and its throw. */
  stopped: boolean;
  thrown: string | null;
  /** The regular carriers a weapon's hit killed before the giant's fight, and those whose mark lay at their feet on that tick. */
  regulars: { kills: number; shown: number };
  /** Where the giant fell, by the event of its kill; null when it never died. */
  fell: Vec | null;
  /** Whether a weapon made that kill. */
  byWeapon: boolean;
  /** The marks of the rule seen in their tell from the giant's kill to the end of the card's tell after it: their centres and radii. */
  marks: (Vec & { r: number })[];
}

/** One level ridden from its start until the card's tell has passed after the kill of its giant. */
function play(row: GiantFight): Played {
  const carriers = new Set<string>(CARRIERS.map((name) => bodyId(data, CODE, name)));
  const out: Played = { stopped: false, thrown: null, regulars: { kills: 0, shown: 0 }, fell: null, byWeapon: false, marks: [] };
  const tell = Math.ceil(TELL_S * data.stepHz);
  let after = 0;
  let overAt: number | null = null;
  const { ride, stopped } = rideLevel(row.id, SEED, {
    stepped(state, events) {
      for (const e of events) {
        if (e.type === 'bossKilled' && e.fight === row.fight) overAt = e.tick;
        if (e.type !== 'enemyKilled') continue;
        if (e.form === 'regular' && e.weapon !== null && carriers.has(e.body)) {
          out.regulars.kills += 1;
          if (ruleMarks(state).some((h) => h.shape.kind === 'circle' && same({ x: h.shape.x, y: h.shape.y }, e.pos))) out.regulars.shown += 1;
        } else if (e.form === 'giant' && out.fell === null) {
          out.fell = { x: e.pos.x, y: e.pos.y };
          out.byWeapon = e.weapon !== null;
        }
      }
      if (out.fell === null) return overAt !== null;
      after += 1;
      for (const h of ruleMarks(state)) {
        const at = h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y, r: h.shape.r } : null;
        if (at && !out.marks.some((m) => m.x === at.x && m.y === at.y)) out.marks.push(at);
      }
      return after > tell;
    },
  });
  out.stopped = stopped;
  out.thrown = stopped ? null : ride.thrown === null ? null : JSON.stringify(ride.thrown);
  return out;
}

describe(`Land ${LAND}: a giant whose regular carries ${RULE} carries it (ENEMIES-bosses.md l.612, LR74)`, () => {
  const giants = giantFights();
  const carriers = giants.filter((g) => g.regular !== null);
  const others = giants.filter((g) => g.regular === null);

  it('the premise: the data names the rule, its carriers and its measures, and a fight of each giant the plan names', () => {
    expect(RULE).not.toBe('');
    expect(CARRIERS.length).toBe(Object.keys(lessons.cells).filter((column) => column.endsWith('lesson')).length);
    expect(TELL_S).toBeGreaterThan(0);
    expect(RADIUS_L).toBeGreaterThan(0);
    // The plan names two that carry it (l.612): "Giant Hellhound and Giant Iron Juggernaut (Cinder Fall)".
    expect(carriers.map((g) => g.name)).toEqual(carriers.map((g) => `Giant ${g.regular}`));
    expect(carriers.length).toBeGreaterThan(1);
    expect(others.length).toBeGreaterThan(0);
  });

  /** The rides of this file by the giant's level: a giant's two tests read one ride. */
  const rides = new Map<LevelId, Played>();
  const playedOf = (giant: GiantFight): Played => {
    if (!rides.has(giant.id)) rides.set(giant.id, play(giant));
    return rides.get(giant.id)!;
  };

  for (const giant of carriers) {
    it(`the premise of the ${giant.name} of ${giant.id}: the ride threw nothing, regular carriers showed the rule, and the giant died by a weapon's hit`, () => {
      const played = playedOf(giant);
      expect(played.thrown).toBeNull();
      expect(played.regulars.shown).toBeGreaterThan(0);
      expect(played.fell, 'the giant was not killed').not.toBeNull();
      expect(played.byWeapon).toBe(true);
    }, FIGHT_RIDE_MS);

    it(`the ${giant.name} of ${giant.id}, killed by a hit: the ring of ${RULE} is told at its final feet`, () => {
      const played = playedOf(giant);
      // The rule: its mark in its tell at the final feet, of the card's radius.
      const atFeet = played.marks.filter((m) => played.fell !== null && same(m, played.fell));
      expect(atFeet.length).toBeGreaterThan(0);
      for (const m of atFeet) expect(m.r).toBeCloseTo(RADIUS_L);
    }, FIGHT_RIDE_MS);
  }

  for (const giant of others) {
    it(`the guard: the ${giant.name} of ${giant.id}, whose regular carries none, killed by a hit: no ring of ${RULE} at its feet`, () => {
      const played = play(giant);
      expect(played.thrown).toBeNull();
      expect(played.fell, 'the giant was not killed').not.toBeNull();
      expect(played.byWeapon).toBe(true);
      expect(played.marks.filter((m) => same(m, played.fell!))).toEqual([]);
    }, FIGHT_RIDE_MS);
  }
});
