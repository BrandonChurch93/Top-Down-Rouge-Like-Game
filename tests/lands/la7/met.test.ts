// WHAT EACH LEVEL OF LAND 7 HOLDS, AS A RIDE MET IT: the tool that makes the tables of
// tests/lands/la7/rides/LA7.N-met.md (the lead's order of Dec 9, 2026, 1:51 PM MT, step 1, "a table a level",
// and step 2, "read the plans pages of Land 7 against the rides and the data").
//
// It rides ONLY UNDER A SWITCH of its own, since a ride of a whole level is minutes long and ten of them are
// no part of `npm test`:
//   LA7_MET=1 npx vitest run tests/lands/la7/met.test.ts                 every level of the land
//   LA7_MET=LA7.3,LA7.10 npx vitest run tests/lands/la7/met.test.ts      the levels named
// Each ride writes its table (tests/lands/la7/rides/) and its record (out/work/la7/, not committed). A table
// is a READING, made anew when the rules or the data move; no test holds one against the tree.
// No number of the game is typed here.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LevelId } from '../../../src/sim/contract/index';
import { ROOT, data } from '../../bots/files';
import { LA7_LAST_RIDE_MS, LA7_READ_MS, LA7_RIDE_MS } from './limits';
import { LEVELS, SEED, rideOf } from './ride';
import type { Facts, Moment, Seen } from './ride';

const SWITCH = 'LA7_MET';
const asked = process.env[SWITCH];
const ALL = '1';
const RIDDEN: LevelId[] = asked === undefined ? [] : asked === ALL ? LEVELS : LEVELS.filter((level) => asked.split(',').includes(level));
const LAST = LEVELS[LEVELS.length - 1]!;

const TABLES = 'tests/lands/la7/rides';
const RECORDS = 'out/work/la7';

/** A second of the wave clock as m:ss. */
function clock(seconds: number): string {
  const whole = Math.floor(seconds);
  const minute = Math.floor(whole / 60);
  return `${minute}:${String(whole - minute * 60).padStart(2, '0')}`;
}
const bar = (cells: (string | number)[]): string => `| ${cells.join(' | ')} |`;
const rule = (n: number): string => bar(Array.from({ length: n }, () => '---'));

function seenRows(bag: Record<string, Seen>): string[] {
  return Object.entries(bag).sort((a, b) => a[1].tick - b[1].tick || a[0].localeCompare(b[0])).map(([key, seen]) => bar([...key.split(' | '), seen.n, clock(seen.waveS), seen.tick]));
}
function momentRows(moments: readonly Moment[]): string[] {
  return moments.map((m) => bar([clock(m.waveS), m.tick, m.what, Object.entries(m.words).map(([k, v]) => `${k} ${String(v)}`).join(', ')]));
}

/** The table of a ride. */
export function tableOf(facts: Facts): string {
  const row = data.level(facts.level);
  const out: string[] = [];
  out.push(`# ${facts.level}: what one ride met`);
  out.push('');
  out.push(`One ride of ${facts.level} through the real loop by the riders' test rider \`kept-alive\` (bots/levels-ride.ts; no rider of the plan: the rules keep him alive), window \`wide\`, seed ${facts.seed}. Data ${data.hash}. Made by \`${SWITCH}=${facts.level} npx vitest run tests/lands/la7/met.test.ts\`. It says what the level HOLDS on this ride, never how hard it is. A clock is the wave clock (it stands still in a fight); a tick is the world's.`);
  out.push('');
  out.push(`The end: ${facts.thrown !== null ? `THROWN ${facts.thrown}` : (facts.end ?? 'none')} at ${clock(facts.waveS)} of ${clock(row.lengthS)}, tick ${facts.ticks}; fights won ${facts.fightsWon} of ${row.fights.length}.`);
  out.push('');
  out.push('## The fights');
  out.push('');
  out.push(bar(['Clock', 'Tick', 'What', 'Its words']), rule(4), ...momentRows(facts.fights));
  out.push('');
  out.push('## The elites');
  out.push('');
  out.push(bar(['Clock', 'Tick', 'What', 'Its words']), rule(4), ...momentRows(facts.elites));
  out.push('');
  out.push('## The field: its events and the land rule');
  out.push('');
  out.push(bar(['Clock', 'Tick', 'What', 'Its words']), rule(4), ...momentRows(facts.field));
  out.push('');
  out.push('## The bodies born, in the order they first came');
  out.push('');
  out.push(bar(['Body', 'Form', 'Tier', 'Owner', 'Born', 'First at', 'Tick']), rule(7), ...seenRows(facts.born));
  out.push('');
  out.push('## The bodies of the director\'s count born in each minute of the wave clock');
  out.push('');
  out.push(bar(['Minute', 'Born (body, form, tier: count)']), rule(2));
  facts.bornByMinute.forEach((minute, m) => {
    const cells = Object.entries(minute ?? {}).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([key, n]) => `${key.split(' | ').slice(0, 3).join(', ')}: ${n}`);
    out.push(bar([m, cells.join('; ') || '-']));
  });
  out.push('');
  out.push('## Each body\'s role, health class and radius at its birth');
  out.push('');
  out.push(bar(['Body', 'Role', 'Health class', 'Radius']), rule(4), ...Object.entries(facts.bodies).sort((a, b) => a[0].localeCompare(b[0])).map(([body, b]) => bar([body, b.role, b.hpClass, b.radius])));
  out.push('');
  out.push('## The beats of attacks');
  out.push('');
  out.push(bar(['Body', 'Attack', 'Beat', 'Class', 'Times', 'First at', 'Tick']), rule(7), ...seenRows(facts.attackBeats));
  out.push('');
  out.push('## A body\'s own moments');
  out.push('');
  out.push(bar(['Body', 'Beat', 'Times', 'First at', 'Tick']), rule(5), ...seenRows(facts.enemyBeats));
  out.push('');
  out.push('## A boss\'s own moments');
  out.push('');
  out.push(bar(['Body', 'Moment', 'Times', 'First at', 'Tick']), rule(5), ...seenRows(facts.bossBeats));
  out.push('');
  out.push('## The hits the knight took');
  out.push('');
  out.push(bar(['Attack', 'Class', 'Times', 'First at', 'Tick']), rule(5), ...seenRows(facts.riderHits));
  out.push('');
  out.push('## The kills');
  out.push('');
  out.push(bar(['Body', 'Form', 'Times', 'First at', 'Tick']), rule(5), ...seenRows(facts.kills));
  out.push('');
  out.push('## Chests by source, and what the field dropped');
  out.push('');
  out.push(bar(['What', 'Times', 'First at', 'Tick']), rule(4), ...seenRows(facts.chests), ...seenRows(facts.drops));
  out.push('');
  out.push('## The fights, beat by beat: every beat and moment of a body of a fight, and each opening');
  out.push('');
  out.push(bar(['Clock', 'Tick', 'What', 'Its words']), rule(4), ...momentRows(facts.bossLine));
  out.push('');
  out.push('## The elites, beat by beat');
  out.push('');
  out.push(bar(['Clock', 'Tick', 'What', 'Its words']), rule(4), ...momentRows(facts.eliteLine));
  out.push('');
  out.push('## The most hazards of each hand alive at once');
  out.push('');
  out.push(bar(['Hand (Hazard.own.hand)', 'Most in the level', 'Most in each minute, from minute 0']), rule(3));
  for (const hand of Object.keys(facts.handsMost).sort()) out.push(bar([hand, facts.handsMost[hand]!, facts.handsMostByMinute.map((minute) => minute?.[hand] ?? 0).join(' ')]));
  out.push('');
  return out.join('\n');
}

describe('what each level of Land 7 holds, as a ride met it (the rides only under LA7_MET)', () => {
  // The one test that always rides: it reads the switch and rides nothing. With no switch the list of rides is
  // empty and no test of a ride is laid, so no place of this file is a skip (tests/tools/skips.list.ts).
  it('the switch names levels of the land and no other word', () => {
    const named = asked === undefined || asked === ALL ? [] : asked.split(',');
    expect(named.filter((word) => !(LEVELS as string[]).includes(word))).toEqual([]);
    expect(RIDDEN.length).toBe(asked === undefined ? 0 : asked === ALL ? LEVELS.length : named.length);
  }, LA7_READ_MS);
  for (const level of RIDDEN) {
    it(`${level} is ridden to an end and its table is written`, () => {
      const facts = rideOf(level, SEED);
      mkdirSync(join(ROOT, TABLES), { recursive: true });
      mkdirSync(join(ROOT, RECORDS), { recursive: true });
      writeFileSync(join(ROOT, TABLES, `${level}-met.md`), tableOf(facts));
      writeFileSync(join(ROOT, RECORDS, `${level}-met.json`), `${JSON.stringify(facts, null, 1)}\n`);
      expect(facts.thrown, `${level} threw`).toBeNull();
      expect(facts.end, `${level} reached no end`).not.toBeNull();
    }, level === LAST ? LA7_LAST_RIDE_MS : LA7_RIDE_MS);
  }
});
