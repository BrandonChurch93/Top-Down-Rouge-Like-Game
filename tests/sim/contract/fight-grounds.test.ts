// A SIGNATURE'S NEUTRAL GROUND (kit/REQUESTS.md R26, the lead's yes of Dec 3, 2026, 4:12 AM MT; the mapper's
// row O275; my line to the lead of Dec 6, 2026, 4:58 PM MT). The fault a player meets: the Hollow Sentinel of
// land 2 tells him to "Ride across the marked seam" (game-plan/boss-cards/LA2-blackwood-weald.md, Crossed
// Graft) and no seam is drawn: the signature keeps it in its own bag (src/sim/boss/breaker-la2.ts,
// fight.own['breaker.la2']), which the picture has no word to read.
// `BossFight.grounds`, optional, a list of `FightGround { id, kind, shape, since, until, state?, stateSince?,
// side? }`: the neutral grounds of the fight's signature that are shown on this tick. Additive: a fight that
// says none is what it was, and no rule reads the key.
// Held here: the key's form (by tsc too), its reader groundsOf, its guard groundStrays, its place in the
// hash, the sentences with the plan's lines, and that the bed asks the guard of every ride. What the
// signature writes and what the scene lays are held by their own tests.
// No number of the game is typed: the sizes and the time are settings of the plan.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import * as contract from '../../../src/sim/contract/index';
import { hashState, makeFixture } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, Shape, Tick } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');
/** The seam's word, and a word of a state, as this file writes them: the owner's to give, any word here. */
const SEAM = 'seam';
const CROSSED = 'crossed';
/** The two sides of a line. */
const SIDES = [1, -1] as const;
/** One tick, and a step along a list: a count of this file, no number of the game. */
const ONE = 1;

/** A ground with the key, as the contract is to say it: read by name so that this file runs where it is not yet. */
type Ground = { id: number; kind: string; shape: Shape; since: Tick; until: Tick; state?: string; stateSince?: Tick; side?: 1 | -1 };
type Fight = BossFight & { grounds?: Ground[] };
/** The reader and the guard this file is about, taken by name for the same reason. */
const byName = contract as unknown as {
  groundsOf: (fight: BossFight | null) => readonly Ground[];
  groundStrays: (fight: BossFight | null, tick?: Tick) => string[];
};
const groundsOf: typeof byName.groundsOf = (fight) => byName.groundsOf(fight);
const groundStrays: typeof byName.groundStrays = (fight, tick) => byName.groundStrays(fight, tick);

/** A fight as the stub boss makes one at a level's first fight. */
function fightOf(f: Fixture): Fight {
  const fight: BossFight = {
    fight: 0, last: true, card: '', enemyId: -1, stage: 'fight', warningUntil: f.state.clock.tick, ring: null, open: false, openUntil: f.state.clock.tick, own: {},
  };
  f.state.boss = fight;
  return fight;
}

/** A seam beside the rider: a line (a capsule of no breadth) two bodies long, shown from this tick for a while. */
function seamOf(f: Fixture, id: number): Ground {
  const at = f.state.rider.pos;
  const since = f.state.clock.tick;
  return { id, kind: SEAM, shape: { kind: 'capsule', x0: at.x + BODY, y0: at.y - BODY, x1: at.x + BODY, y1: at.y + BODY, r: 0 }, since, until: since + f.ctx.ticks(A_WHILE_S) };
}

/** The sentence over a line of the contract's types, as one run of words: the comment's stars and line ends taken out. */
function sentenceOver(line: string): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
  const at = text.indexOf(line);
  expect(at, `${line} in src/sim/contract/types.ts`).toBeGreaterThan(-1);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}
const KEY_LINE = '  grounds?: FightGround[];';
const TYPE_LINE = 'export interface FightGround {';

describe('BossFight.grounds: the neutral grounds of a fight\'s signature', () => {
  it('the key is a may: a fight that says none is what it was, the reader gives an empty list and nothing strays; no fight, the same', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    expect('grounds' in fight).toBe(false);
    expect(groundsOf(fight)).toEqual([]);
    expect(groundStrays(fight, f.state.clock.tick)).toEqual([]);
    expect(groundsOf(null)).toEqual([]);
    expect(groundStrays(null, f.state.clock.tick)).toEqual([]);
  });

  it('a ground is a number, a word, a shape and two ticks, with a state, its tick and a side that may be absent (held by tsc); the reader gives the list as written', () => {
    type Typed = NonNullable<contract.BossFight['grounds']>[number];
    const must: [Typed['id'], Typed['kind'], Typed['shape'], Typed['since'], Typed['until']] extends [number, string, Shape, Tick, Tick] ? true : false = true;
    const may: [undefined extends Typed['state'] ? true : false, undefined extends Typed['stateSince'] ? true : false, undefined extends Typed['side'] ? true : false] = [true, true, true];
    const sides: NonNullable<Typed['side']> extends (typeof SIDES)[number] ? true : false = true;
    const optional: undefined extends contract.BossFight['grounds'] ? true : false = true;
    expect([must, ...may, sides, optional]).toEqual([true, true, true, true, true, true]);
    const f = makeFixture({});
    const fight = fightOf(f);
    const first = seamOf(f, 0);
    const second: Ground = { ...seamOf(f, ONE), state: CROSSED, stateSince: f.state.clock.tick, side: SIDES[0] };
    fight.grounds = [first, second];
    expect(groundsOf(fight)).toBe(fight.grounds);
    expect(groundStrays(fight, f.state.clock.tick)).toEqual([]);
    // With no tick the form alone is judged.
    expect(groundStrays(fight)).toEqual([]);
  });

  it('the guard names the ground: no list, an empty list, a number given twice, no word, no shape, ticks that run backwards, a state that is no word, a side that is none or on no line', () => {
    const wrongs: [string, (fight: Fight, f: Fixture) => void][] = [
      ['no list', (fight) => { fight.grounds = SEAM as unknown as Ground[]; }],
      ['an empty list', (fight) => { fight.grounds = []; }],
      ['no ground', (fight) => { fight.grounds![0] = null as unknown as Ground; }],
      ['a number given twice', (fight) => { fight.grounds![ONE]!.id = fight.grounds![0]!.id; }],
      ['a number that is not whole', (fight) => { fight.grounds![0]!.id = BODY / (BODY + BODY); }],
      ['a number under nought', (fight) => { fight.grounds![0]!.id = -ONE; }],
      ['an empty word', (fight) => { fight.grounds![0]!.kind = ''; }],
      ['a number for a word', (fight) => { fight.grounds![0]!.kind = BODY as unknown as string; }],
      ['no shape', (fight) => { delete (fight.grounds![0] as Partial<Ground>).shape; }],
      ['a shape of no kind', (fight) => { (fight.grounds![0]!.shape as { kind: string }).kind = SEAM; }],
      ['a shape with a number that is none', (fight) => { (fight.grounds![0]!.shape as { x0: number }).x0 = Number.NaN; }],
      ['a breadth under nought', (fight) => { (fight.grounds![0]!.shape as { r: number }).r = -BODY; }],
      ['a ring turned inside out', (fight, f) => { fight.grounds![0]!.shape = { kind: 'ring', x: f.state.rider.pos.x, y: f.state.rider.pos.y, rInner: BODY + BODY, rOuter: BODY }; }],
      ['an end before its start', (fight) => { fight.grounds![0]!.until = fight.grounds![0]!.since - ONE; }],
      ['a start that is no tick', (fight) => { fight.grounds![0]!.since = BODY / (BODY + BODY); }],
      ['a state that is an empty word', (fight) => { fight.grounds![0]!.state = ''; }],
      ['a state\'s tick with no state', (fight, f) => { fight.grounds![0]!.stateSince = f.state.clock.tick; }],
      ['a state\'s tick before its start', (fight) => { fight.grounds![0]!.state = CROSSED; fight.grounds![0]!.stateSince = fight.grounds![0]!.since - ONE; }],
      ['a side that is none', (fight) => { fight.grounds![0]!.side = 0 as unknown as 1; }],
      ['a side on a shape that is no line', (fight, f) => { fight.grounds![0]!.shape = { kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: BODY }; fight.grounds![0]!.side = SIDES[0]; }],
    ];
    for (const [what, spoil] of wrongs) {
      const f = makeFixture({});
      // The ride is a tick on, so that a tick before the ground's start is still a tick.
      f.state.clock.tick += ONE;
      const fight = fightOf(f);
      fight.grounds = [seamOf(f, 0), seamOf(f, ONE)];
      expect(groundStrays(fight, f.state.clock.tick), what).toEqual([]);
      spoil(fight, f);
      const faults = groundStrays(fight, f.state.clock.tick);
      expect(faults.length, what).toBeGreaterThan(0);
      for (const fault of faults) expect(fault, what).toMatch(/ground/);
    }
  });

  it('asked with the world\'s tick: a ground stands only from its start and while its end is ahead; on the tick of its end it is out', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    const seam = seamOf(f, 0);
    fight.grounds = [seam];
    expect(groundStrays(fight, seam.since)).toEqual([]);
    expect(groundStrays(fight, seam.until - ONE)).toEqual([]);
    expect(groundStrays(fight, seam.until).length).toBeGreaterThan(0);
    expect(groundStrays(fight, seam.until + ONE).length).toBeGreaterThan(0);
    // A ground said before it is shown: its start lies ahead of the world's tick.
    seam.since += ONE;
    expect(groundStrays(fight, seam.since - ONE).length).toBeGreaterThan(0);
    // The form alone, with no tick, is whole all the while.
    expect(groundStrays(fight)).toEqual([]);
  });

  it('the hash: a fight with no grounds hashes as before the key; a list given moves it, and so do a ground\'s word, its shape, its state and its side; its turn in the list does not (a ground is known by its id)', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    const rest = hashState(f.state);
    const seen = new Set([rest]);
    const moved = (what: string): void => {
      const hash = hashState(f.state);
      expect([what, seen.has(hash)]).toEqual([what, false]);
      seen.add(hash);
    };
    fight.grounds = [seamOf(f, 0), seamOf(f, ONE)];
    moved('a list given');
    fight.grounds[0]!.kind = `${SEAM}.${SEAM}`;
    moved('a word');
    (fight.grounds[0]!.shape as { x0: number }).x0 += BODY;
    moved('a shape');
    fight.grounds[0]!.state = CROSSED;
    moved('a state');
    fight.grounds[0]!.side = SIDES[0];
    moved('a side');
    // Rule 3 of hash.ts: a list of things that each hold a whole-number id is hashed in id order.
    const before = hashState(f.state);
    fight.grounds.reverse();
    expect(hashState(f.state)).toBe(before);
    fight.grounds[0]!.id += fight.grounds.length;
    moved('a number');
    delete fight.grounds;
    expect(hashState(f.state)).toBe(rest);
  });

  it('the sentence over the ground says the plan\'s lines by their numbers and in their words', () => {
    const said = sentenceOver(TYPE_LINE);
    const plan = fs.readFileSync(path.join(ROOT, 'game-plan/boss-cards/LA2-blackwood-weald.md'), 'utf8').split('\n');
    for (const words of [
      'A dashed seam sentinel.graft.seam_L',
      'has hoof ticks on both sides',
      'light the nearer side\'s ticks first',
      'No damage, solid wall or slow',
      'At the first crossing through the seam, thin pale roots follow under the horse and the far ticks turn into return arrows',
      'Ride across the marked seam',
    ]) {
      const line = plan.findIndex((row) => row.replace(/`/g, '').includes(words)) + 1;
      expect(line, words).toBeGreaterThan(0);
      expect(said, words).toContain(words);
      expect(said, words).toContain(`l.${line}`);
    }
    expect(said).toContain('game-plan/boss-cards/LA2-blackwood-weald.md');
  });

  it('the sentences say what a ground is, each of its keys, who writes and who reads, when it goes, and what absent means', () => {
    const ground = sentenceOver(TYPE_LINE);
    for (const bound of [
      'a NEUTRAL GROUND of a fight\'s signature',
      'It hurts nobody, stops nobody and slows nobody',
      'no rule of another module reads it',
      'id: which ground of the fight, a whole number its owner gives, nought or more',
      'no two grounds of one list say the same',
      'kind: the ground\'s word, one a look, an open word its owner gives and lists',
      'shape: where it lies, in L on the state\'s ground; a capsule of the radius nought is a line',
      'since, until: the tick it is shown from and the tick it is over',
      'only while until is ahead of the world\'s tick',
      'its owner takes it out in its own step of the tick until',
      'state: the word of its state, by which the picture changes',
      'absent: its first state',
      'stateSince: the tick state was written; absent where state is',
      'side: on a ground that is a line, the side its owner speaks of: 1 or -1',
      '(x1 - x0) * (py - y0) - (y1 - y0) * (px - x0)',
    ]) expect(ground, bound).toContain(bound);
    const key = sentenceOver(KEY_LINE);
    for (const bound of [
      'the neutral grounds of the fight\'s signature that are shown on this tick',
      'A ground is known by its id, not by its turn in the list',
      'Written by the boss module alone',
      'read by the scene, with groundsOf(fight) of grounds.ts',
      'No rule reads it',
      'Absent: none is shown; never empty, never null',
      'Hashed where given, in id order (rules 3 and 5 of hash.ts)',
      'groundStrays of grounds.ts',
      'kit/REQUESTS.md',
      'R26',
    ]) expect(key, bound).toContain(bound);
  });

  it('the bed asks groundStrays of the fight of every ride, with the world\'s tick', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/groundStrays\(state\.boss, state\.clock\.tick\)/);
  });
});
