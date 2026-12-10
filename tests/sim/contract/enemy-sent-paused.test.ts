// A HELPER ITS BOSS SENDS, AND ONE IT STANDS STILL (OWED O297; work/CONTRACT-3-ASKS.md N5 and N6, the boss
// roles builder's ask; the lead's order of Dec 6, 2026, 8:52 PM MT). The plan: "Already risen guards walk to
// the indicated bank, harmless while moving" (boss-cards/LA3-blighted-mire.md) and "pauses that opposite
// flank's guards for 1.0 s" (boss-cards/LA4-scorched-wastes.md). Until now the place and the pause stood in
// the Warlord's own bag, which the body's owner cannot read, so a sent guard chased the knight with a touch
// that hurt and a paused guard walked.
// Three keys of `Enemy`, each a may: `goTo` (the place its boss sends it), `harmlessUntil` (its touch deals
// nothing before this tick), `pausedUntil` (it does not walk before this tick). Additive: a body that says
// none is what it was.
// Held here: the keys' form, the ONE reading of each (sentTo, harmlessAt, pausedAt), the guard sentStrays,
// the keys' place in the hash and in a save's form, the sentence over each key with the plan's lines, and
// that the bed asks the guard of every ride. The writer (the boss's roles) and the readers (the enemies')
// are held by their own tests.
// No number of the game is typed: the sizes and the lengths are settings of the plan.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import * as contract from '../../../src/sim/contract/index';
import { NO_TICK, addEnemy, hashState, makeFixture } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, Tick, Vec } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const BODY = settingNumber('rider_body_radius_L');
const ROOT = path.resolve(__dirname, '../../..');
/** Fills of this file's body and clock, no numbers of the game: it stands still, nothing slows it (a multiplier of one), and a step of the clock is one tick. */
const STILL = 0;
const NO_SLOW = 1;
const ONE_TICK = 1;

/** A body with the keys, as the contract is to say them: read by name so that this file runs where they are not yet. */
type Sent = Enemy & { goTo?: Vec; harmlessUntil?: Tick; pausedUntil?: Tick };
/** The readings and the guard this file is about, taken by name for the same reason. */
const words = contract as unknown as {
  sentTo: (enemy: Enemy) => Vec | undefined;
  harmlessAt: (enemy: Enemy, tick: Tick) => boolean;
  pausedAt: (enemy: Enemy, tick: Tick) => boolean;
  sentStrays: (enemies: readonly Enemy[]) => string[];
};
const TICK_KEYS = ['harmlessUntil', 'pausedUntil'] as const;

/** A helper of a boss beside the rider: a body of this file, its fills no number of the game. */
function guard(f: Fixture): Sent {
  const at = { x: f.state.rider.pos.x + BODY + BODY, y: f.state.rider.pos.y };
  return addEnemy(f.state, {
    body: 'guard_of_this_file', role: '', hpClass: '', form: 'helper', owner: 'enemies', pos: { ...at }, prev: { ...at }, vel: { x: STILL, y: STILL },
    radius: BODY, hurtRadius: BODY, hp: BODY, maxHp: BODY, spawnTick: f.state.clock.tick, onScreenTick: f.state.clock.tick, targetable: true, contact: true, contactClass: 'Graze',
    slowMult: NO_SLOW, stunUntil: f.state.clock.tick, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/** The tick a length of the plan ends, counted from the fixture's clock: the transfer's window of LA3, the pause of LA4. */
function endOf(f: Fixture, setting: 'bellcaptain.clapper.window_s' | 'sandkhan.fork_pause_s'): Tick {
  const span = f.ctx.ticks(settingNumber(setting));
  expect(span, setting).toBeGreaterThan(ONE_TICK);
  return f.state.clock.tick + span;
}

/** The sentence over a key in the contract's Enemy, as one run of words: the comment's stars and line ends taken out. */
function sentenceOf(line: string): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line "${line.trim()}" in src/sim/contract/types.ts`).toBeGreaterThan(-1);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('Enemy.goTo, harmlessUntil, pausedUntil: a helper its boss sends to a place, and one it stands still', () => {
  it('each key is a may: the place is a pair, the two others are ticks (held by tsc)', () => {
    const mays: [undefined extends Enemy['goTo'] ? true : false, undefined extends Enemy['harmlessUntil'] ? true : false, undefined extends Enemy['pausedUntil'] ? true : false] = [true, true, true];
    const place: [NonNullable<Enemy['goTo']>] extends [Vec] ? true : false = true;
    const ticks: [NonNullable<Enemy['harmlessUntil']>, NonNullable<Enemy['pausedUntil']>] extends [Tick, Tick] ? true : false = true;
    expect([...mays, place, ticks]).toEqual([true, true, true, true, true]);
  });

  it('a body that says none is what it was: it is sent nowhere, its touch is its own, it is not paused, and the guard finds nothing', () => {
    const f = makeFixture({});
    const plain = guard(f);
    for (const key of ['goTo', ...TICK_KEYS]) expect(key in plain, key).toBe(false);
    expect(words.sentTo(plain)).toBeUndefined();
    expect(words.harmlessAt(plain, f.state.clock.tick)).toBe(false);
    expect(words.pausedAt(plain, f.state.clock.tick)).toBe(false);
    expect(words.sentStrays(f.state.enemies)).toEqual([]);
  });

  it('goTo: the one reading gives the place its boss named, and none again once the key is taken off', () => {
    const f = makeFixture({});
    const sent = guard(f);
    const bank = { x: sent.pos.x + BODY, y: sent.pos.y - BODY };
    sent.goTo = { ...bank };
    expect(words.sentTo(sent)).toEqual(bank);
    expect(words.sentStrays(f.state.enemies)).toEqual([]);
    delete sent.goTo;
    expect(words.sentTo(sent)).toBeUndefined();
  });

  it('harmlessUntil: its touch deals nothing on every tick before the tick named, and is its own again on that tick and after', () => {
    const f = makeFixture({});
    const sent = guard(f);
    const until = endOf(f, 'bellcaptain.clapper.window_s');
    sent.harmlessUntil = until;
    expect(words.harmlessAt(sent, f.state.clock.tick)).toBe(true);
    expect(words.harmlessAt(sent, until - ONE_TICK)).toBe(true);
    expect(words.harmlessAt(sent, until)).toBe(false);
    expect(words.harmlessAt(sent, until + ONE_TICK)).toBe(false);
    expect(words.pausedAt(sent, f.state.clock.tick)).toBe(false);
    expect(words.sentStrays(f.state.enemies)).toEqual([]);
  });

  it('pausedUntil: it does not walk on every tick before the tick named, and walks again on that tick and after', () => {
    const f = makeFixture({});
    const held = guard(f);
    const until = endOf(f, 'sandkhan.fork_pause_s');
    held.pausedUntil = until;
    expect(words.pausedAt(held, f.state.clock.tick)).toBe(true);
    expect(words.pausedAt(held, until - ONE_TICK)).toBe(true);
    expect(words.pausedAt(held, until)).toBe(false);
    expect(words.pausedAt(held, until + ONE_TICK)).toBe(false);
    expect(words.harmlessAt(held, f.state.clock.tick)).toBe(false);
    expect(words.sentStrays(f.state.enemies)).toEqual([]);
  });

  it('the guard: a place that is no pair of finite numbers is a fault that names the body and the key, one line for each', () => {
    for (const wrong of [null, 'bank', { x: BODY }, { x: Number.NaN, y: BODY }, { x: BODY, y: Number.POSITIVE_INFINITY }] as const) {
      const f = makeFixture({});
      guard(f);
      const stray = guard(f);
      (stray as unknown as { goTo: unknown }).goTo = wrong;
      const faults = words.sentStrays(f.state.enemies);
      expect([JSON.stringify(wrong), faults.length]).toEqual([JSON.stringify(wrong), f.state.enemies.filter((e) => e === stray).length]);
      expect(faults[0]).toContain(`enemy ${stray.id} (${stray.body})`);
      expect(faults[0]).toContain('goTo');
    }
  });

  it('the guard: a tick that is no whole number from nought on is a fault that names the body and the key (the key is taken off, never written as no tick)', () => {
    const half = makeFixture({}).state.clock.tick + BODY;
    expect(Number.isInteger(half), 'the body\'s radius is no whole number, so a tick moved by it is none').toBe(false);
    for (const key of TICK_KEYS) {
      for (const wrong of [null, true, 'soon', NO_TICK, half, Number.NaN] as const) {
        const f = makeFixture({});
        guard(f);
        const stray = guard(f);
        (stray as unknown as Record<string, unknown>)[key] = wrong;
        const faults = words.sentStrays(f.state.enemies);
        expect([key, String(wrong), faults.length]).toEqual([key, String(wrong), f.state.enemies.filter((e) => e === stray).length]);
        expect(faults[0]).toContain(`enemy ${stray.id} (${stray.body})`);
        expect(faults[0]).toContain(key);
      }
    }
  });

  it('the hash: a body with no word hashes as before the keys; each word moves it, and taken off it is as it was', () => {
    const f = makeFixture({});
    const sent = guard(f);
    const rest = hashState(f.state);
    const seen = new Set([rest]);
    sent.goTo = { x: sent.pos.x, y: sent.pos.y };
    seen.add(hashState(f.state));
    delete sent.goTo;
    for (const key of TICK_KEYS) {
      expect(hashState(f.state), key).toBe(rest);
      sent[key] = endOf(f, 'sandkhan.fork_pause_s');
      seen.add(hashState(f.state));
      delete sent[key];
    }
    expect(hashState(f.state)).toBe(rest);
    expect(seen.size).toBe(['rest', 'goTo', ...TICK_KEYS].length);
  });

  it('a save\'s form keeps the three words as they stood, and the guard finds nothing in what it gives back', () => {
    const f = makeFixture({});
    const sent = guard(f);
    sent.goTo = { x: sent.pos.x + BODY, y: sent.pos.y };
    sent.harmlessUntil = endOf(f, 'bellcaptain.clapper.window_s');
    sent.pausedUntil = endOf(f, 'sandkhan.fork_pause_s');
    const back = JSON.parse(JSON.stringify(f.state.enemies)) as Enemy[];
    const again = back.find((e) => e.id === sent.id)!;
    expect(words.sentTo(again)).toEqual(sent.goTo);
    expect(words.harmlessAt(again, f.state.clock.tick)).toBe(true);
    expect(words.pausedAt(again, f.state.clock.tick)).toBe(true);
    expect(words.sentStrays(back)).toEqual([]);
  });

  it('the sentence over each key names its one reading and says the plan\'s line by its number and in its words', () => {
    for (const [line, reading, file, said] of [
      ['  goTo?: Vec;', 'sentTo', 'game-plan/boss-cards/LA3-blighted-mire.md', 'Already risen guards walk to the indicated bank, harmless while moving'],
      ['  harmlessUntil?: Tick;', 'harmlessAt', 'game-plan/boss-cards/LA3-blighted-mire.md', 'harmless while moving'],
      ['  pausedUntil?: Tick;', 'pausedAt', 'game-plan/boss-cards/LA4-scorched-wastes.md', 'pauses that opposite flank\'s guards for'],
    ] as const) {
      const sentence = sentenceOf(line);
      expect(sentence, line).toContain(reading);
      expect(sentence, line).toContain('sentStrays');
      const plan = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
      const at = plan.findIndex((row) => row.includes(said)) + 1;
      expect(at, said).toBeGreaterThan(0);
      expect(sentence, said).toContain(said);
      expect(sentence, said).toContain(`${path.basename(file)} l.${at}`);
    }
  });

  it('the sentences of harmlessUntil and pausedUntil hold both forms their boss writes them in, a lord\'s for its own helpers among them, with the lords\' line', () => {
    // The lords' builder's ask of Dec 9, 2026, 6:28 PM MT (the lead's ld5g, row O2434): a lord's frame, in
    // boss.move, writes the first once to the end of a helper's life and the second anew on each paced tick.
    const file = 'game-plan/ENEMIES-lords.md';
    const plan = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
    /** Counts of lines of a file, no numbers of the game. */
    const NO_LINE = 0;
    const ONE_LINE = 1;
    for (const [line, forms, said] of [
      ['  harmlessUntil?: Tick;', ['a tick ahead for as long as the body is to be harmless', 'or once, with the tick the time ends', 'the present tick on a body let go sooner'], 'Outside that window helpers never attack, deal contact damage or block the rider\'s escape'],
      ['  pausedUntil?: Tick;', ['once, with the tick the pause ends', 'or anew on each tick its boss keeps the body standing, two ticks ahead', 'it ends by itself'], 'keep pacing and recheck while time remains'],
    ] as const) {
      const sentence = sentenceOf(line);
      expect(sentence, line).toContain('WRITTEN by its boss alone (a lord for its own helpers), in boss.move');
      for (const form of forms) expect(sentence, form).toContain(form);
      const rows = plan.map((row, i) => (row.includes(said) ? i + ONE_LINE : NO_LINE)).filter((row) => row > NO_LINE);
      expect(rows.length, said).toBeGreaterThan(NO_LINE);
      expect(sentence, said).toContain(said);
      expect(sentence, said).toContain(`${path.basename(file)} l.${rows[NO_LINE]}`);
    }
  });

  it('the bed asks sentStrays of the bodies of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/sentStrays\(state\.enemies\)/);
  });
});
