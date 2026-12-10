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
// The ride as it stood before the cure (the Land 5 team's probe of Dec 9, 2026, on main 988badfc; this file
// held it red at b9dffb18): the Giant Snow Stalker ended its Giant Cut-in and no ray of the rule was laid in
// its ring, because the rule's file (src/sim/enemies/shards.ts) answered for a regular and an elite of the
// enemies alone.
// THE CURE IS THE LAND 5 TEAM'S OWN (src/sim/enemies/shards.ts, by the lead's ld5b of Dec 9, 2:01 PM MT).
//
// The two giants that carry none are held beside it, so that the cure does not reach them.
//
// CURED (Dec 9, 2026, the Land 5 team): the rule's file names the giant that carries it (SHARD_GIANTS) and
// answers the end the boss says for its inherited Giant Cut-in; the clause below is a plain test again, and
// its row is out of the kept list (the lead's R47). The rule's own tests of it: tests/sim/enemies/
// shards.giant.test.ts.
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
  it('the Giant Snow Stalker casts the shards at the end of a Giant Cut-in, in its own ring', { timeout: RIDE_LIMIT_MS }, () => {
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
