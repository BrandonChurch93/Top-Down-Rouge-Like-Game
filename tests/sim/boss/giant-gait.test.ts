// A giant's gait. THE MANAGER'S BUILD-53, item 1 (Dec 4, 2026, 8:25 AM MT, in the lead's words of 8:47 AM MT):
// "EVERY GIANT GOES AT THE SPEED CLASS OF ITS REGULAR (LR74; game-plan/ENEMIES-bosses.md l.612;
// game-plan/BALANCE.md l.186 to l.189: Swarmer Walk 2.4, Pack Flanker Run 3.2, Heavy Shieldbearer Slow 1.8,
// Charger Walk 2.4). FOUR CHANGE against your J 43: the Giant Snow Stalker (LA5) Run, the Giant Hellhound
// (LA6) Run, the Giant Brazen Eye-Wheel (LA8) Run, the Giant Blackthorn Knight (LA7) Slow. The rest rule
// stands (a giant at rest stands, or walks at Walk, never faster than its own gait). The test reads the
// class from the data, not from the card's verb." It stands over the lead's rulings of 5:42 and 7:17 AM MT,
// which read the gait from the card's line of body and gait.
// The class is read here from the data's copy of BALANCE.md's table of the behaviours (its columns Behaviour
// and Speed, the first word of the Speed): the row of the regular the giant's card says it is made of
// (ENEMIES-bosses.md l.604: "its Swarmer, its Pack Flanker, and its Telegraphed Charger if it has one,
// otherwise its Heavy Shieldbearer"). The land's own roster is read beside it (the body of that behaviour,
// its Stats' speed or gait class) and the two must agree. The cards of game-plan/boss-cards/LA<n>-*.md give
// each giant's name, its line, and what its line of body and gait says (a gait's name with its capital, or
// else "walks", "runs", "sprints"): that verb judges nothing now and stands in the READING alone, where it
// differs from the class. Nothing is typed: the speeds are the data's `speed_slow`, `speed_walk`,
// `speed_run`, `speed_sprint` of `knight_ride_speed_L_s`.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { levels, rosters } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import type { LevelId } from '../../../src/sim/contract/index';
import { NEAR, bossBody, bossFixture, enter, own, rideTo, tick } from './helpers';
import type { BossFixture } from './helpers';
import { ROOT } from './plan-kit';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture
 * and read the plan's cards, not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The gaits as the plan names them, each with the setting that holds its share of the riding speed. */
const GAITS: Record<string, SettingName> = { Slow: 'speed_slow', Walk: 'speed_walk', Run: 'speed_run', Sprint: 'speed_sprint' };

/** The regular a giant's card says it is made of, in the word the levels' rows write for it. */
const MADE_OF: Record<string, string> = { Swarmer: 'Swarmer', 'Pack Flanker': 'Pack Flanker', 'Telegraphed Charger': 'Charger', Heavy: 'Heavy' };

/** The same regular by its behaviour's whole name, as BALANCE.md's table and the rosters write it (ENEMIES-bosses.md l.604). */
const BEHAVIOUR: Record<string, string> = { Swarmer: 'Swarmer', 'Pack Flanker': 'Pack Flanker', Charger: 'Telegraphed Charger', Heavy: 'Heavy Shieldbearer' };

const DATA = bossFixture().data;

/** The speed class of a behaviour in the data's copy of BALANCE.md's table of the behaviours: the first word of its Speed. */
function classOf(behaviour: string): string {
  const table = DATA.tables.firstRun['enemies']!.tables.find((t) => t.header.includes('Behaviour') && t.header.includes('Speed'));
  if (!table) throw new Error('the data holds no table of the behaviours with a Speed (BALANCE.md l.184)');
  const row = table.rows.find((r) => r['Behaviour']?.raw === behaviour);
  const word = row?.['Speed']?.raw.match(/^[A-Za-z]+/)?.[0];
  if (word === undefined) throw new Error(`the table of the behaviours holds no Speed for ${behaviour}`);
  return word;
}

/** The speed class the land's roster gives its regular of a behaviour (its Stats: "Walk speed", "Walk gait"); null where the land has none. */
function rosterClass(land: number, behaviour: string): string | null {
  const body = rosters.find((l) => l.number === land)?.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
  const classes = body?.fields['Stats']?.classes;
  return (classes?.['speed'] ?? classes?.['gait'])?.class ?? null;
}

/** A gait's word as what a body does, with the gait it is. */
const DOES: Record<string, string> = { walks: 'Walk', runs: 'Run', sprints: 'Sprint' };

interface Card {
  land: number;
  giant: string;
  name: string;
  file: string;
  line: number;
  /** What the card's line of body and gait says; null where it holds no gait's name. It judges nothing (BUILD-53). */
  verb: string | null;
  /** The speed class of its regular, from the data: its gait. */
  gait: string;
}

/** Every giant's card of the plan, with the speed class of its regular and what its line of body and gait says. */
function cards(): Card[] {
  const folder = join(ROOT, 'game-plan', 'boss-cards');
  const out: Card[] = [];
  for (const file of readdirSync(folder).sort()) {
    const land = file.match(/^LA(\d)-.*\.md$/);
    if (!land) continue;
    const lines = readFileSync(join(folder, file), 'utf8').split('\n');
    lines.forEach((text, i) => {
      const head = text.match(/^#{2,3} (Giant .+?) \(giant of (?:the )?(Swarmer|Pack Flanker|Telegraphed Charger|Heavy)\b/);
      if (!head) return;
      let at = -1;
      for (let k = i + 1; k < lines.length && !lines[k]!.startsWith('#'); k++) {
        if (/^- [^:]*\bgait:/.test(lines[k]!)) {
          if (at >= 0) throw new Error(`${file} l.${i + 1}: two lines of body and gait`);
          at = k;
        }
      }
      if (at < 0) throw new Error(`${file} l.${i + 1}: ${head[1]} has no line of body and gait`);
      const words = lines[at]!.slice(lines[at]!.indexOf(':'));
      // (a) The gait's name with its capital; (b) where there is none, what the body does.
      const byName = [...new Set(words.match(/\b(Slow|Walk|Run|Sprint)\b/g) ?? [])];
      const does = [...new Set((words.match(/\b(walks|runs|sprints)\b/gi) ?? []).map((w) => DOES[w.toLowerCase()]!))];
      const named = byName.length > 0 ? byName : does;
      if (named.length > 1) throw new Error(`${file} l.${at + 1}: ${head[1]} names ${named.join(' and ')}`);
      const giant = MADE_OF[head[2]!]!;
      out.push({ land: Number(land[1]), giant, name: head[1]!, file, line: at + 1, verb: named[0] ?? null, gait: classOf(BEHAVIOUR[giant]!) });
    });
  }
  return out;
}

/** Each giant's fight the levels hold, once a land and regular it is made of. */
function fights(): { level: LevelId; fight: number; land: number; giant: string }[] {
  const out: { level: LevelId; fight: number; land: number; giant: string }[] = [];
  const seen = new Set<string>();
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((x, fight) => {
        const giant = x.giantOf?.[0];
        if (giant === undefined) return;
        const key = `${land.number} ${giant}`;
        if (seen.has(key)) return;
        seen.add(key);
        out.push({ level: `LA${land.number}.${lv.level}`, fight, land: land.number, giant });
      });
    }
  }
  return out;
}

/** A gait's speed in L a tick. */
function stride(f: BossFixture, gait: string): number {
  return (f.data.number(GAITS[gait]!) * f.data.number('knight_ride_speed_L_s')) / f.data.stepHz;
}

/**
 * The lengths of the steps a giant takes while it walks in a phase, the rider far enough that no step is cut
 * short at his body: every tick that begins and ends in the phase with room for a whole step of the fastest
 * gait. In a rest the rider is set across the ring from the giant, inside it, so that there is room to walk.
 */
function steps(where: { level: LevelId; fight: number }, phase: 'approach' | 'rest', wanted: number): number[] {
  const f = bossFixture({ level: where.level });
  const b = enter(f, where.fight);
  const reach = b.radius + f.data.number('rider_body_radius_L');
  const most = Math.max(...Object.keys(GAITS).map((g) => stride(f, g)));
  const out: number[] = [];
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && out.length < wanted; i++) {
    if (phase === 'rest' && own(f).phase === 'rest') {
      const ring = f.state.boss!.ring!;
      const dx = ring.x - b.pos.x;
      const dy = ring.y - b.pos.y;
      const d = Math.hypot(dx, dy);
      // Across the ring from the giant: half the ring's radius beyond its middle (or to one side of a giant
      // that stands on the middle).
      const ux = d > 0 ? dx / d : 1;
      const uy = d > 0 ? dy / d : 0;
      rideTo(f, { x: ring.x + (ux * ring.r) / 2, y: ring.y + (uy * ring.r) / 2 });
    }
    const before = { ...bossBody(f).pos };
    const was = own(f).phase;
    const room = Math.hypot(f.state.rider.pos.x - before.x, f.state.rider.pos.y - before.y) - reach;
    tick(f);
    if (was !== phase || own(f).phase !== phase || room <= most) continue;
    out.push(Math.hypot(bossBody(f).pos.x - before.x, bossBody(f).pos.y - before.y));
  }
  return out;
}

/** Steps of a test: enough to be a walk and not one tick; no number of the game. */
const STEPS = 8;

describe('a giant\'s gait is the speed class of its regular (BUILD-53)', () => {
  it('every giant of the levels has one card and a speed class of its regular, the same in the table of the behaviours and in its land\'s roster: the reading', () => {
    const all = cards();
    for (const x of fights()) {
      expect(all.filter((c) => c.land === x.land && c.giant === x.giant).length, `land ${x.land}, the giant of the ${x.giant}`).toBe(1);
    }
    for (const c of all) {
      expect(Object.keys(GAITS), `${c.name}: its class is a gait`).toContain(c.gait);
      expect(rosterClass(c.land, BEHAVIOUR[c.giant]!), `${c.name}: the roster of land ${c.land} gives its regular the table's class`).toBe(c.gait);
    }
    // BUILD-53's own words: the classes of the four regulars, and the four giants that change against J 43.
    expect(Object.fromEntries(Object.entries(BEHAVIOUR).map(([giant, behaviour]) => [giant, classOf(behaviour)]))).toEqual({ Swarmer: 'Walk', 'Pack Flanker': 'Run', Charger: 'Walk', Heavy: 'Slow' });
    const said = (name: string): string | undefined => all.find((c) => c.name === name)?.gait;
    expect([said('Giant Snow Stalker'), said('Giant Hellhound'), said('Giant Brazen Eye-Wheel'), said('Giant Blackthorn Knight')]).toEqual(['Run', 'Run', 'Run', 'Slow']);
    const differ = all.filter((c) => c.verb !== c.gait);
    console.log(`READING giants' gaits: ${all.length} cards; by the class of the regular: ${all.map((c) => `LA${c.land} ${c.name} ${c.gait}`).join('; ')}; the card's own line says another or none: ${differ.map((c) => `LA${c.land} ${c.name} l.${c.line} ${c.verb ?? 'none'}, class ${c.gait}`).join('; ')}`);
  });

  it('it comes at the rider at the speed class of its regular', () => {
    const all = cards();
    let other = 0;
    for (const x of fights()) {
      const card = all.find((c) => c.land === x.land && c.giant === x.giant)!;
      const got = steps(x, 'approach', STEPS);
      expect(got.length, `${card.name}: steps of its coming`).toBe(STEPS);
      const f = bossFixture({ level: x.level });
      const want = stride(f, card.gait);
      if (want !== stride(f, 'Walk')) other += 1;
      for (const step of got) expect(Math.abs(step - want), `${card.name} (${card.file} l.${card.line}, ${card.gait}): a step of ${step} L, its gait's ${want} L`).toBeLessThan(want * NEAR);
    }
    // The test judges something: a giant's gait that is not Walk.
    expect(other).toBeGreaterThan(0);
  });

  it('in a rest it walks at Walk and never faster than its own gait', () => {
    const all = cards();
    let slower = 0;
    for (const x of fights()) {
      const card = all.find((c) => c.land === x.land && c.giant === x.giant)!;
      const got = steps(x, 'rest', STEPS);
      expect(got.length, `${card.name}: steps of its rest`).toBe(STEPS);
      const f = bossFixture({ level: x.level });
      const walk = stride(f, 'Walk');
      const want = Math.min(walk, stride(f, card.gait));
      if (want < walk) slower += 1;
      for (const step of got) expect(Math.abs(step - want), `${card.name} (${card.file} l.${card.line}, ${card.gait}): a step of ${step} L in a rest, ${want} L`).toBeLessThan(want * NEAR);
    }
    expect(slower).toBeGreaterThan(0);
  });
});
