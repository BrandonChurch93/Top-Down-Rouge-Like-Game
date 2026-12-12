// The Stronger form line of each land's Breaker card, held on that land's own stronger Breaker (the roles'
// builder's br186 of Dec 10, 2026: seven lines of the cards that no test cited). The lines:
//   game-plan/boss-cards/LA1-borderland-keep.md l.43: "Added attack B4 Twin Charge as in the table, slotted
//     after Quake Stomp. If the first run ends in the wall, the Ogre takes Wall Stun and the second run is
//     cancelled before its lane shows"
//   LA2-blackwood-weald.md l.37: "Added B4 above, after B3; either wall impact uses B1's Wall Stun, and the
//     second lane never appears after a first-wall stop."
//   LA3-blighted-mire.md l.36: "B4 above after B3; ... Wall rules are unchanged."
//   LA4-scorched-wastes.md l.46: "Added attack: Twin Scuttle (B4) slotted after Carapace Quake before the
//     opening"
//   LA5-frostpeak-pass.md l.32: "Dread Avalanche Ettin adds Twin Avalanche (B4) to the loop."
//   LA6-ashen-citadel.md l.32: "Dread Basalt Behemoth adds Twin Magma Rush (B4) to the loop"
//   LA8-dawnreach-terrace.md l.61: "Added attack B4 Twin Charge, slotted after Quake Stomp. Only the first
//     column sheds drums."
// with the kit's own lines they stand on (game-plan/ENEMIES-bosses.md l.289 to l.298, card B4; l.203 "One
// added attack, slotted into the loop at a fixed place (it never replaces a plain attack)").
//
// The lands of this file are the lands whose line names the card B4: the file reads each card's own line
// and types no land. twin.test.ts holds the card B4 whole on the first land; breaker-la7.test.ts and
// tests/lands/la7/breaker-loop.test.ts hold the seventh land's line (l.58), which names no card.
//
// NOT HELD HERE: the look of the stronger body (the cards' pictures); the lengths of the loop's phases
// (twin.test.ts, on the first land); what a land's signature puts in a rest's place (each land's own test).
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { bossCards } from '../../../src/data/boss-cards';
import { levels } from '../../../src/data/index';
import { looseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import type { Drum } from '../../../src/sim/boss/breaker-la8';
import { solidGap } from '../../../src/sim/contract/index';
import type { LevelId, Vec } from '../../../src/sim/contract/index';
import { hypot } from '../../../src/core/math';
import { bossBody, bossFixture, enter, own, rideTo, tick } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. A limit of the test; no number of the game.
 */
const FIXTURE_TEST_MS = 120_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const CARDS = resolve(__dirname, '../../../game-plan/boss-cards');
const BREAKER = 'Breaker';
/** The kit card of the added attack, as the cards' lines write it. */
const ADDED = 'B4';
/** The frame's code names of the Breaker's attacks, in the loop's order (BossOwn.attack). */
const PLAIN = ['charge', 'smash', 'quake'];
const TWIN = 'twin';
const SMASH = PLAIN[1]!;
/** The name a mark of card B4 is made under (ENEMIES-bosses.md l.289). */
const TWIN_MARK = 'Twin Charge';

interface Line { land: number; code: string; file: string; body: string; at: number; text: string }

/** The Stronger form line of the Breaker's section of every land's card, with its place in the file. */
const LINES: Line[] = levels.flatMap((land) => {
  const code = `LA${land.number}`;
  const file = readdirSync(CARDS).find((name) => name.startsWith(`${code}-`));
  const body = bossCards[code]?.find((card) => card.role === BREAKER)?.name;
  if (file === undefined || body === undefined) return [];
  const lines = readFileSync(join(CARDS, file), 'utf8').split('\n');
  const head = lines.findIndex((l) => l.startsWith('#') && l.includes(body) && l.includes(BREAKER));
  if (head < 0) return [];
  for (let i = head + 1; i < lines.length && !lines[i]!.startsWith('#'); i++) {
    if (lines[i]!.startsWith('- Stronger form')) return [{ land: land.number, code, file, body, at: i + 1, text: lines[i]! }];
  }
  return [];
});

/** The lands whose line adds the card B4 by its name. */
const ADDS = LINES.filter((l) => l.text.includes(ADDED));

/** The first fight of the Breaker of a land, in the form asked: its level and its place among the fights. */
function fightOf(land: number, strong: boolean): { level: LevelId; fight: number } {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === BREAKER && (x.strongerForm === true) === strong);
    if (fight >= 0) return { level: `LA${land}.${lv.level}`, fight };
  }
  throw new Error(`land ${land} has no ${strong ? 'stronger' : 'plain'} Breaker`);
}

function breaker(land: number, strong: boolean): BossFixture {
  const where = fightOf(land, strong);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  expect(own(f).kind).toBe('breaker');
  expect(own(f).strong).toBe(strong);
  return f;
}

/** The ticks a fight is played for at the most: the level's own length. */
function limit(f: BossFixture): number {
  return f.ctx.ticks(f.data.number('level_length_s'));
}

/**
 * The rider stands where he stood, but for one case: a solid the fight laid lies under him (land 3's
 * sinkhole, laid where the Smash landed: on a rider who stood still). A rider on such a solid has no way
 * out of the next mark and the kit rests in its place, so the loop of a rider who never moves tells no
 * third attack there (MEASURED with this file's first form). He steps off it straight away from the
 * Breaker, a body's width at a time: the Breaker turns by nothing, so no signature that reads its turning
 * is asked. He stays in the ring.
 */
function stepOff(f: BossFixture): void {
  const bodyR = f.data.number('rider_body_radius_L');
  const ring = f.state.boss!.ring!;
  const under = (p: Vec): boolean => (f.state.field.barriers ?? []).some((b) => solidGap(b.shape, p.x, p.y, bodyR) < 0);
  const from = f.state.rider.pos;
  if (!under(from)) return;
  const boss = bossBody(f).pos;
  const away = hypot(from.x - boss.x, from.y - boss.y);
  expect(away).toBeGreaterThan(0);
  const way = { x: (from.x - boss.x) / away, y: (from.y - boss.y) / away };
  let p = { x: from.x, y: from.y };
  while (under(p)) {
    p = { x: p.x + way.x * bodyR, y: p.y + way.y * bodyR };
    expect(hypot(p.x - ring.x, p.y - ring.y), 'the rider steps off the solid inside the ring').toBeLessThan(ring.r - bodyR);
  }
  rideTo(f, p);
}

/** One tick of a fight of this file: the rider off any solid laid under him, then the world's tick. */
function step(f: BossFixture): void {
  stepOff(f);
  tick(f);
}

/** What the loop showed on a tick: the phase, the attack, the run of a Twin Charge and the loop's count. */
interface Seen { phase: string; attack: string; run: number; loop: number }

/** Every tick of the first loop, the rider standing where the fixture put him (but for `stepOff`). */
function firstLoop(f: BossFixture, each: () => void = () => undefined): Seen[] {
  const seen: Seen[] = [];
  for (let i = 0; i < limit(f) && own(f).loop === 0; i++) {
    seen.push({ phase: own(f).phase, attack: own(f).attack, run: own(f).run, loop: own(f).loop });
    each();
    step(f);
  }
  expect(own(f).loop, 'the first loop ended inside the level\'s length').toBeGreaterThan(0);
  return seen;
}

/** The attacks told, in order: one word a tell, the two tells of a Twin Charge as two. */
function told(seen: readonly Seen[]): string[] {
  const out: string[] = [];
  let last = '';
  for (const s of seen) {
    const key = s.phase === 'tell' ? `${s.attack}/${s.run}` : '';
    if (key !== '' && key !== last) out.push(s.attack);
    last = key;
  }
  return out;
}

/** The ids of the marks of card B4 on the floor. */
function twinMarks(f: BossFixture): number[] {
  return f.state.hazards.filter((h) => h.attack === TWIN_MARK).map((h) => h.id);
}

function place(f: BossFixture, pos: Vec): void {
  const b = bossBody(f);
  b.pos = { ...pos };
  b.prev = { ...pos };
}

describe('the cards\' Stronger form lines of the Breaker are read', () => {
  it('every land with a stronger Breaker writes the line in its Breaker\'s own section, and some of them add the card B4 by name', () => {
    const lands = levels.filter((land) => land.levels.some((lv) => lv.fights.some((x) => x.role === BREAKER && x.strongerForm === true)));
    expect(lands.length).toBeGreaterThan(0);
    expect(LINES.map((l) => l.land)).toEqual(lands.map((l) => l.number));
    expect(ADDS.length).toBeGreaterThan(0);
    console.log(`Stronger form lines of the Breaker: ${LINES.map((l) => `${l.file} l.${l.at}${l.text.includes(ADDED) ? ` (${ADDED})` : ''}`).join('; ')}`);
  });
});

describe.each(ADDS)('$file, the Stronger form line of $body', (line) => {
  it('the added attack is told after the three plain ones, in their order, and before the loop\'s one opening; the plain form of the land never tells it', () => {
    const f = breaker(line.land, true);
    const seen = firstLoop(f);
    const order = told(seen);
    // The three plain attacks keep their places (l.203 "it never replaces a plain attack"), the added one
    // comes after the last of them: one tell, or two where its second run is told.
    expect(order.slice(0, PLAIN.length)).toEqual(PLAIN);
    expect(order.slice(PLAIN.length).length).toBeGreaterThan(0);
    expect(order.slice(PLAIN.length).every((a) => a === TWIN)).toBe(true);
    // "before the opening": the loop's opening is the added attack's, and nothing is told after it begins.
    const opens = seen.findIndex((s) => s.phase === 'opening');
    const lastTell = seen.reduce((at, s, i) => (s.phase === 'tell' ? i : at), -1);
    expect(opens).toBeGreaterThan(lastTell);
    expect(seen.slice(opens).every((s) => s.phase === 'opening' && s.attack === TWIN)).toBe(true);
    // The plain form of the same land: the three, and no fourth.
    const plain = breaker(line.land, false);
    const plainSeen = firstLoop(plain, () => expect(twinMarks(plain)).toEqual([]));
    expect(told(plainSeen)).toEqual(PLAIN);
  });

  it('a first run that ends in the wall takes the Wall Stun, and the second lane is never shown: one mark of the card, one run, then the opening', () => {
    // The tick the added attack is told on, read from a fight of the same level that nothing steered.
    const dry = breaker(line.land, true);
    let at = 0;
    while (!(own(dry).attack === TWIN && own(dry).phase === 'tell')) {
      expect(at, 'the added attack is told inside the level\'s length').toBeLessThan(limit(dry));
      step(dry);
      at += 1;
    }
    const f = breaker(line.land, true);
    for (let i = 0; i + 1 < at; i++) step(f);
    // The Breaker on the ring's middle, the rider between it and the wall: the lane runs to the wall.
    const ring = f.state.boss!.ring!;
    place(f, { x: ring.x, y: ring.y });
    rideTo(f, { x: ring.x + ring.r / 2, y: ring.y });
    tick(f);
    expect(own(f).attack).toBe(TWIN);
    expect(own(f).phase).toBe('tell');
    expect(own(f).run).toBe(0);
    expect(own(f).toWall).toBe(true);
    const marks = new Set<number>();
    const phases: string[] = [];
    for (let i = 0; i < limit(f) && own(f).loop === 0; i++) {
      for (const id of twinMarks(f)) marks.add(id);
      if (phases[phases.length - 1] !== own(f).phase) phases.push(own(f).phase);
      expect(own(f).run, 'the second run is never begun').toBe(0);
      step(f);
    }
    expect(own(f).loop).toBeGreaterThan(0);
    expect(phases).toEqual(['tell', 'strike', 'wallStun', 'opening']);
    expect(marks.size).toBe(1);
  });
});

describe.each(ADDS.filter((l) => /sheds drums/.test(l.text)))('$file, "Only the first column sheds drums"', (line) => {
  it('the stronger body\'s Overhead Smash lays one drum, as the plain body\'s does, and its added attack lays none', () => {
    /** The drums a first loop laid, each with the attack under way on the tick it was first seen, and the Smashes the loop told. */
    const laid = (strong: boolean): { by: string[]; smashes: number } => {
      const f = breaker(line.land, strong);
      const known = new Set<Drum>();
      const by: string[] = [];
      const seen = firstLoop(f, () => {
        for (const drum of looseDrumOwn(f.state.boss!).drums) {
          if (known.has(drum)) continue;
          known.add(drum);
          by.push(own(f).attack);
        }
      });
      return { by, smashes: told(seen).filter((a) => a === SMASH).length };
    };
    for (const form of [laid(false), laid(true)]) {
      expect(form.smashes).toBeGreaterThan(0);
      // One drum a Smash, of one column or of two, and none by any other attack.
      expect(form.by.length).toBe(form.smashes);
      expect(form.by.every((a) => a === SMASH)).toBe(true);
    }
  });
});
