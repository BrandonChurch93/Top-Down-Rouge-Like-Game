// A giant's gait (the lead's ruling of Dec 4, 2026, 5:42 AM MT, point 5; the manager's BUILD-48, 6:12 AM MT):
// "The card's gait where a card names one (LA4 l.246 the Golem at Slow, l.225 the Jackal at Run, l.204 the
// Skitterer at Walk); where a card names none, Walk as today." And of a rest: "A giant runs the bosses' rules,
// ENEMIES-bosses.md l.601, and of a rest l.135 says \"The boss stands or walks at Walk and does not attack\".
// So in a rest a giant stands or walks at Walk, and never faster than its card's gait: the Golem rests at
// Slow."
// The gait a card names is read here from the card itself, game-plan/boss-cards/LA<n>-*.md: the giant's card
// by its heading "(giant of ...)", its line of body and gait, and in it the name of a gait as the plan writes
// the gaits (Slow, Walk, Run, Sprint: a whole word with its capital). A card whose line holds no such word
// names none ("Walks at the rider", "runs in a low springing lope"). Nothing is typed: the speeds are the
// data's `speed_slow`, `speed_walk`, `speed_run`, `speed_sprint` of `knight_ride_speed_L_s`.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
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

interface Card {
  land: number;
  giant: string;
  name: string;
  file: string;
  line: number;
  /** The gait the card names; null where its line of body and gait holds no gait's name. */
  gait: string | null;
}

/** Every giant's card of the plan, with the gait its line of body and gait names. */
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
      const named = [...new Set(lines[at]!.slice(lines[at]!.indexOf(':')).match(/\b(Slow|Walk|Run|Sprint)\b/g) ?? [])];
      if (named.length > 1) throw new Error(`${file} l.${at + 1}: ${head[1]} names ${named.join(' and ')}`);
      out.push({ land: Number(land[1]), giant: MADE_OF[head[2]!]!, name: head[1]!, file, line: at + 1, gait: named[0] ?? null });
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

describe('a giant\'s gait is its card\'s', () => {
  it('every giant of the levels has one card, and cards name a gait: the reading', () => {
    const all = cards();
    for (const x of fights()) {
      expect(all.filter((c) => c.land === x.land && c.giant === x.giant).length, `land ${x.land}, the giant of the ${x.giant}`).toBe(1);
    }
    const named = all.filter((c) => c.gait !== null);
    expect(named.length).toBeGreaterThan(0);
    // The three the ruling names by line stand among them.
    const la4 = all.filter((c) => c.land === 4).map((c) => `${c.name} l.${c.line} ${c.gait}`);
    expect(la4).toEqual(['Giant Sand Skitterer l.204 Walk', 'Giant Jackal Raider l.225 Run', 'Giant Sandstone Golem l.246 Slow']);
    console.log(`READING giants' gaits: ${all.length} cards; a gait named: ${named.map((c) => `LA${c.land} ${c.name} l.${c.line} ${c.gait}`).join('; ')}; none named: ${all.filter((c) => c.gait === null).map((c) => `LA${c.land} ${c.name} l.${c.line}`).join('; ')}`);
  });

  it('it comes at the rider at the gait its card names, and at Walk where its card names none', () => {
    const all = cards();
    let other = 0;
    for (const x of fights()) {
      const card = all.find((c) => c.land === x.land && c.giant === x.giant)!;
      const got = steps(x, 'approach', STEPS);
      expect(got.length, `${card.name}: steps of its coming`).toBe(STEPS);
      const f = bossFixture({ level: x.level });
      const want = stride(f, card.gait ?? 'Walk');
      if (want !== stride(f, 'Walk')) other += 1;
      for (const step of got) expect(Math.abs(step - want), `${card.name} (${card.file} l.${card.line}, ${card.gait ?? 'no gait named'}): a step of ${step} L, its gait's ${want} L`).toBeLessThan(want * NEAR);
    }
    // The test judges something: a giant's gait that is not Walk.
    expect(other).toBeGreaterThan(0);
  });

  it('in a rest it walks at Walk and never faster than its card\'s gait', () => {
    const all = cards();
    let slower = 0;
    for (const x of fights()) {
      const card = all.find((c) => c.land === x.land && c.giant === x.giant)!;
      const got = steps(x, 'rest', STEPS);
      expect(got.length, `${card.name}: steps of its rest`).toBe(STEPS);
      const f = bossFixture({ level: x.level });
      const walk = stride(f, 'Walk');
      const want = Math.min(walk, stride(f, card.gait ?? 'Walk'));
      if (want < walk) slower += 1;
      for (const step of got) expect(Math.abs(step - want), `${card.name} (${card.file} l.${card.line}, ${card.gait ?? 'no gait named'}): a step of ${step} L in a rest, ${want} L`).toBeLessThan(want * NEAR);
    }
    expect(slower).toBeGreaterThan(0);
  });
});
