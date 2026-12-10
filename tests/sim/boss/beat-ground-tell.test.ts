// NO BUILT GROUND IS LAID WITH A TELL OF NO LENGTH AND LEFT 'tell' FOR A TICK (the roles' seat's open row
// "GROUND THAT STAYS, LAID WITH A TELL OF NO LENGTH", work/reports/boss_roles_builder.md, written Dec 6, 2026,
// 3:01 AM MT; this watch, the same day, 8:59 AM MT, signed J2b).
//
// The maker is the beats' ground (src/sim/boss/beat.ts, `layGround`): a Ground a signature answers is laid
// with its tell (`tellS`, and the first loop's extra, role.ts, tellSeconds), or, `told`, live at once on a
// place that was told with the attack. By a PICK in `layGround` a mark that does not travel, laid with a
// tell of no length and not `told`, is 'tell' on the tick it is laid and live on the next: a tick on which
// it is drawn as a warning whose time is already over. Whether any built ground is laid so was UNKNOWN.
//
// WHAT IS HELD, in every land and form of the five roles as they are built (roles.ts, rolesOn), on the tick
// each mark of ground comes into the role's bag (BeatsOwn.ground):
//   - its hazard stands in the state;
//   - if it is 'tell', the tick its tell ends is AHEAD of the tick the state holds, and its tell without the
//     first loop's extra (boss_first_loop_extra_tell_s) has a length too;
//   - if it is not 'tell' it is 'live', laid live at once, and the tick it goes live is this tick.
// So a signature that lays ground that stays with a tell of no length, not `told`, turns this file red, and
// its builder then rules the tick (the PICK's undo: every mark whose tell is over on the tick it is laid
// is laid live).
// And the rides did lay ground: each of the eight grounds the signatures answer (STATED, by a search of
// src/sim/boss for `lifeS:` on Dec 6, 2026: bombardier-la2, -la3, -la4, -la8; marksman-la3, -la5;
// skylord-la6; warlord-la6; the Runner's signatures answer none) was laid in a ride, by its name.
// NOT HELD HERE: a ground a signature answers only where these rides do not go (the rider stands still and
// every way-out check is answered yes); the search above is the other half, and it is a reading.
// THE RUNNER: its rides play no loop in this fixture and lay no ground, so this file holds nothing of the
// Runner but that its lands were counted; that its signatures answer no ground is the search's word alone.
// No number of the game is typed here.

import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { BeatsOwn } from '../../../src/sim/boss/beat';
import { BACKDRAFT_BLOOM } from '../../../src/sim/boss/bombardier-la2';
import { FALSE_MOORINGS } from '../../../src/sim/boss/bombardier-la3';
import { CHAIN_BLAST } from '../../../src/sim/boss/bombardier-la4';
import { ACID_BACKWASH } from '../../../src/sim/boss/marksman-la3';
import { WALL_SHATTER_RICOCHET } from '../../../src/sim/boss/marksman-la5';
import type { LoopOwn, RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { SLAB_SHARD } from '../../../src/sim/boss/skylord-la6';
import { EMBER_RIFT } from '../../../src/sim/boss/warlord-la6';
import { loopOf, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). The test rides the role's fixture, not the real loop, for a few
 * loops in every land and form of five roles, and reads no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** How many loops of a fight a ride plays: the test's own, past the first loop and its longer tells. */
const LOOPS = 5;
/** The roles whose bag holds the beats' ground (every role but the Breaker, which has no beats). */
const ROLES: RoleName[] = ['Skylord', 'Warlord', 'Runner', 'Marksman', 'Bombardier'];
/** The name of land 8's Bombardier's ground, as its file says it (bombardier-la8.ts keeps the word to itself). */
const SNAG_THE_CHAIN = 'Snag the Chain';
/** The eight grounds the built signatures answer (the header's search). */
const BUILT = [BACKDRAFT_BLOOM, FALSE_MOORINGS, CHAIN_BLAST, SNAG_THE_CHAIN, ACID_BACKWASH, WALL_SHATTER_RICOCHET, SLAB_SHARD, EMBER_RIFT];

/** The lands whose levels hold a fight of a role in a form. */
const landsOf = (role: RoleName, strong: boolean): number[] =>
  levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === role && (x.strongerForm === true) === strong))).map((l) => l.number);

/** What the watch keeps of one ground's name: its marks laid, those laid live at once, and its shortest plain tell in ticks. */
interface Seen { laid: number; atOnce: number; least: number }

describe('the beats\' ground, as the signatures are built: no mark is laid \'tell\' with its tell already over', () => {
  it('every land and form of the five roles: a mark of ground laid \'tell\' has a tell with a length, with and without the first loop\'s extra; one laid with none is live on that tick; and the eight built grounds were laid', () => {
    const seen = new Map<string, Seen>();
    const rows: string[] = [];
    for (const role of ROLES) {
      for (const strong of [false, true]) {
        const lands = landsOf(role, strong);
        expect(lands.length, `${role}${strong ? ', stronger' : ''}: lands with its fight`).toBeGreaterThan(0);
        for (const land of lands) {
          const f = roleFixture((frame) => rolesOn(frame)[role]!, role, strong, land) as RoleFixture;
          f.answer = () => true;
          const extra = f.ctx.ticks(f.data.number('boss_first_loop_extra_tell_s'));
          const whole = f.ctx.ticks(f.data.number('level_length_s'));
          const known = new Set<number>();
          const where = `${role}, land ${land}${strong ? ', stronger' : ''}`;
          for (let i = 0; i < whole && loopOf(f).loop < LOOPS; i++) {
            tick(f);
            const now = f.state.clock.tick;
            const bag = loopOf(f) as LoopOwn & Partial<BeatsOwn>;
            for (const g of bag.ground ?? []) {
              if (known.has(g.id)) continue;
              known.add(g.id);
              const h = f.state.hazards.find((x) => x.id === g.id);
              expect(h, `${where}: a mark of ground in the bag stands in the state, tick ${now}`).toBeDefined();
              const name = h!.attack;
              const row = seen.get(name) ?? { laid: 0, atOnce: 0, least: -1 };
              row.laid += 1;
              if (h!.phase === 'tell') {
                // The warning has time ahead of it on the tick it is first drawn.
                expect(g.liveAt, `${where}: ${name} is laid 'tell' on tick ${now} and its tell ends on tick ${g.liveAt}`).toBeGreaterThan(now);
                // And so it has in every later loop: the first loop's extra is not what gives it a length.
                const first = bag.loop === 0 && !bag.rose;
                const plainTell = g.liveAt - now - (first ? extra : 0);
                expect(plainTell, `${where}: ${name}, its tell without the first loop's extra, in ticks`).toBeGreaterThan(0);
                if (row.least < 0 || plainTell < row.least) row.least = plainTell;
              } else {
                // Laid with no tell of its own: live at once, this tick the first of its life.
                expect(h!.phase, `${where}: ${name}, laid with no tell on tick ${now}`).toBe('live');
                expect(g.liveAt).toBe(now);
                row.atOnce += 1;
              }
              seen.set(name, row);
            }
          }
          rows.push(`${where}: ${loopOf(f).loop} loops, ${known.size} marks of ground`);
        }
      }
    }
    const said = [...seen.entries()].map(([name, r]) => `${name}: ${r.laid} marks laid, ${r.atOnce} live at once, shortest plain tell ${r.least < 0 ? 'none' : `${r.least} ticks`}`);
    console.info(`beat-ground-tell, the built grounds:\n${said.join('\n')}\nthe rides:\n${rows.join('\n')}`);
    // The rides did lay the built grounds, each by its name.
    for (const name of BUILT) expect(seen.has(name), `${name} was laid in a ride`).toBe(true);
  });
});
