// LAND 5, a difference of the ride from the plan: THE GIANT SNOW STALKER CARRIES SHATTER SHARDS.
//
// The plan: game-plan/ENEMIES-bosses.md l.612 (LR74): "a giant ... is a regular made large, so in lands 2 to
// 8 it also carries its land's rule wherever its regular carries it ... These giants carry it: ... Giant Snow
// Stalker (Shatter Shards) ... The others carry none."; game-plan/boss-cards/LA5-frostpeak-pass.md l.3: "a
// giant carries Shatter Shards wherever its regular carries it (Giant Snow Stalker carries Shatter Shards per
// the shared giant card and land-rule table ...; Giant Frost Draugr and Giant Glacial Ram do not)"; the
// giants' own lines there: "Giant Cut-in (... carries Shatter Shards under LR74 ...)", "Giant Hook (... no
// Shatter Shards)", "calls up to 6 Frost Draugr helpers (... no Shatter Shards on called helpers ...)",
// "Giant Ram (... no Shatter Shards)".
//
// The ride (the Land 5 team's probe of Dec 9, 2026, on main 988badfc: STATED until this file holds it): the
// Giant Snow Stalker of LA5.2 ended its Giant Cut-in five times and no ray of the rule was laid in its ring.
// The rule's file (src/sim/enemies/shards.ts) answers for a regular and an elite of the enemies alone; the
// four calls by which a boss's body asks its land's rule (the contract's EnemiesModule.landRuleAim,
// landRuleStart, landRuleCarry, landRuleEnded; src/sim/enemies/ruleland.ts) are not answered by it.
// THE CURE IS THE LAND 5 TEAM'S OWN (src/sim/enemies/shards.ts, by the lead's ld5b of Dec 9, 2:01 PM MT).
//
// The two giants that carry none are held beside it, so that the cure does not reach them.
//
// CARRIED AS AN EXPECTED FAIL (the lead's rule R47 by his mail ld5a of Dec 9, 2026, 3:42 PM MT: "a land head
// rides a round only green. Each difference is an expected fail (it.fails) named EXPECTED FAIL Dn (plan
// lines; whose cure it is): what it holds ...; each place has its row in tests/tools/skips.list.ts in the
// same sha ... The owner of the cure takes mark and row out in the sha of the cure"). It fails for its own
// reason: it asserts what the plan asks. TO LIFT IT: write `it` for `it.fails`, take EXPECTED FAIL and its
// brackets out of the name, and take its row out of the kept list; once the cure holds, vitest reds the
// expected fail until that is done.
// No number of the game is typed: the levels are found by their giant's name in the data.
import { describe, expect, it } from 'vitest';
import type { LevelId } from '../../../src/sim/contract/index';
import { enemyById } from '../../../src/sim/index';
import { RAY, SHARD_RULE } from '../../../src/sim/enemies/shards';
import { RIDE_LIMIT_MS, landData, rideLevel } from './ride';

const LAND = 5;
const GIANT_ROLE = 'giant';

interface GiantFight {
  /** The card of the fight's warning; the empty word when the ride met no giant. */
  card: string;
  /** The attacks of the giant's own that came to their strike, by name. */
  struck: Record<string, number>;
  /** The casts of the rule laid while the ring stood, by the form of the body that laid them. */
  casts: Record<string, number>;
  killed: boolean;
}

/** Ride a level to the fall of its giant's ring and say what the rule did while the ring stood. */
function giantFight(level: LevelId): GiantFight {
  const out: GiantFight = { card: '', struck: {}, casts: {}, killed: false };
  const seen = new Set<number>();
  let fight: number | null = null;
  let locked = false;
  rideLevel(level, (state, events) => {
    for (const ev of events) {
      if (ev.type === 'bossWarning' && ev.role === GIANT_ROLE && fight === null) {
        fight = ev.fight;
        out.card = ev.card;
      } else if (ev.type === 'ringLocked' && ev.fight === fight) locked = true;
      else if (ev.type === 'bossKilled' && ev.fight === fight) out.killed = true;
      else if (ev.type === 'ringFell' && ev.fight === fight) return true;
      else if (ev.type === 'attackBeat' && locked && ev.beat === 'strike') {
        const body = enemyById(state, ev.id);
        if (body && body.form === GIANT_ROLE) out.struck[ev.attack] = (out.struck[ev.attack] ?? 0) + 1;
      }
    }
    if (!locked) return false;
    for (const h of state.hazards) {
      if (h.own?.['rule'] !== SHARD_RULE || h.own['hand'] !== RAY) continue;
      const cast = h.group ?? h.id;
      if (seen.has(cast)) continue;
      seen.add(cast);
      const form = enemyById(state, h.ownerId)?.form ?? 'gone';
      out.casts[form] = (out.casts[form] ?? 0) + 1;
    }
    return false;
  });
  return out;
}

/** The level of the land whose order holds a giant of this name. */
function levelOf(giant: string): LevelId {
  const land = landData.tables.levels.find((l) => l.number === LAND);
  if (!land) throw new Error(`The data holds no land ${LAND}`);
  for (const l of land.levels) {
    const id = `LA${LAND}.${l.level}` as LevelId;
    if (JSON.stringify(l.fights).includes(`"${giant}"`)) return id;
  }
  throw new Error(`No level of land ${LAND} holds a fight named ${giant}`);
}

describe('Land 5: the giants and Shatter Shards (ENEMIES-bosses.md l.612, LR74; boss-cards/LA5-frostpeak-pass.md l.3)', () => {
  it.fails('EXPECTED FAIL D1 (game-plan/ENEMIES-bosses.md l.612, boss-cards/LA5-frostpeak-pass.md l.3; the cure is the Land 5 team\'s, lords_builder): the Giant Snow Stalker casts the shards at the end of a Giant Cut-in, in its own ring', { timeout: RIDE_LIMIT_MS }, () => {
    const f = giantFight(levelOf('Giant Snow Stalker'));
    expect(f.card).toBe('Giant Snow Stalker');
    expect(f.struck['Giant Cut-in'] ?? 0, 'the ride saw a Giant Cut-in come to its strike').toBeGreaterThan(0);
    expect(f.casts[GIANT_ROLE] ?? 0, `casts of ${SHARD_RULE} by the giant, of ${JSON.stringify(f.struck)} strikes`).toBeGreaterThan(0);
  });

  it.each(['Giant Frost Draugr', 'Giant Glacial Ram'])('the %s casts none, and no helper of its ring does', { timeout: RIDE_LIMIT_MS }, (giant) => {
    const f = giantFight(levelOf(giant));
    expect(f.card).toBe(giant);
    expect(Object.values(f.struck).reduce((a, b) => a + b, 0), 'the ride saw the giant strike').toBeGreaterThan(0);
    expect(f.casts).toEqual({});
  });
});
