// The Crag Wyvern Matriarch's breath and her Call, heard (the lead's mail of Dec 3, 2026, 3:22 PM MT). HIS RULING:
// "the boss side says 'Rookery Call', NO key move: the plan's keys stand and B571 holds to an uninterrupted breath
// (SOUND.md l.1144)"; and on the inhale and the family's shriek on one tell: "yes, both, as the plan lists both for
// her". OWED by the same mail: "the eight rides of the Matriarch again (Call tell and strike ticks beside the
// breath's), the UNKNOWN of B571 closed by a ride that cuts her breath".
// The plan: game-plan/SOUND.md l.813 (B230, "warning (tell) of Interruptible Frost Breath"), l.1144 (B571, "strike of
// S3 Glacial Breath and Call, with the breath, only when the breath is not interrupted: the call that brings up to 3
// Crag Wyverns"), l.1259 (B686, "tell of S3 Rookery Call on every member card");
// game-plan/boss-cards/LA5-frostpeak-pass.md l.107 ("If the rider strikes her exposed flanks or back during the 1.0 s
// inhale or 0.4 s breath, the blow cuts her breath short ..., cancels the Crag Wyvern call for that loop").
// Her names are read from the sound's own pairing, her body's from it too. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { KEY_JOIN, cuesOf, newMemory, pairing, signalsOf } from '../../src/sound/index';
import { breathOwn } from '../../src/sim/boss/skylord-la5';
import type { RunStart, SimEvent } from '../../src/sim/index';
import { at, bossBody, bossFixture, hit, rideTo, tick, warn } from '../sim/boss/helpers';
import type { BossFixture } from '../sim/boss/helpers';
import { start } from '../sim/integration/bed';
import { bossRide, middleBosses } from './bosses';
import type { BossRow, End, Rider } from './bosses';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead } from './read';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

// The map's row O1556 (tests/sound/read.ts): no ride of this file is ridden where it is read.
nothingRiddenAtTheRead();

/** The three cues, by the plan's ids. */
const INHALE = 'B230';
const SHRIEK = 'B686';
const CALL = 'B571';

type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
const TELL: Beat['beat'] = 'tell';
const STRIKE: Beat['beat'] = 'strike';

/** The one line of a cue: its body, its attack, its beat. */
function lineOf(cue: string, body?: string): { body: string; attack: string; beat: string } {
  const lines = (pairing[cue] ?? []).filter((p) => p.trigger === 'attackBeat').map((p) => p.key.split(KEY_JOIN));
  const mine = body === undefined ? lines : lines.filter((l) => l[0] === body);
  if (mine.length !== [cue].length) throw new Error(`${cue}: ${mine.length} lines${body ? ` of ${body}` : ''} in the pairing, one was looked for`);
  return { body: mine[0]![0]!, attack: mine[0]![1]!, beat: mine[0]![2]! };
}

/** She, by the body of her signature's tell; the breath's name by that line, the Call's by her line of the family's row. */
const SHE = lineOf(INHALE).body;
const BREATH = lineOf(INHALE).attack;
const CALL_NAME = lineOf(SHRIEK, SHE).attack;

/** The script's own: the blow that cuts her breath takes this share of her health. */
const BLOW = 0.01;

const RIDES: readonly (readonly [Rider, End])[] = [['standing', 'long'], ['chasing', 'long'], ['sweeping', 'long'], ['chasing', 'kill']];

interface Heard {
  /** The ticks each cue was asked for at. */
  asked: Record<string, number[]>;
  /** The ticks her beats were said at, by `attack|beat`. */
  said: Record<string, number[]>;
}

/** Events heard through the sound's own reader: what was asked for, and what she said, tick by tick. */
function hear(events: readonly SimEvent[], runStart: RunStart, from = 0): Heard {
  const memory = newMemory(runStart);
  const out: Heard = { asked: { [INHALE]: [], [SHRIEK]: [], [CALL]: [] }, said: {} };
  events.forEach((event, n) => {
    const signals = signalsOf(event, memory);
    if (n < from) return;
    for (const signal of signals) for (const cue of cuesOf(signal)) out.asked[cue]?.push(event.tick);
    if (event.type === 'attackBeat' && event.body === SHE) (out.said[`${event.attack}${KEY_JOIN}${event.beat}`] ??= []).push(event.tick);
  });
  return out;
}

const saidAt = (h: Heard, attack: string, beat: string): number[] => h.said[`${attack}${KEY_JOIN}${beat}`] ?? [];

/** Her rows of the data: the plain form and the stronger. */
function herRows(): BossRow[] {
  const land = Number(/_la(\d+)_/.exec(SHE)![1]);
  return middleBosses().filter((row) => row.land === land && row.role === 'Skylord');
}

describe('the Crag Wyvern Matriarch: her breath told and her Call, as the plan keys them', () => {
  it('the pairing keeps the plan\'s keys: the family\'s shriek and her call on the kit card, her inhale on the signature', () => {
    expect(lineOf(SHRIEK, SHE)).toEqual({ body: SHE, attack: CALL_NAME, beat: TELL });
    expect(lineOf(CALL, SHE)).toEqual({ body: SHE, attack: CALL_NAME, beat: STRIKE });
    expect(lineOf(INHALE)).toEqual({ body: SHE, attack: BREATH, beat: TELL });
    expect(CALL_NAME).not.toBe(BREATH);
  });

  it('on each of her eight rides the shriek and the inhale are asked for on one tick, and her call only after a breath that struck', () => {
    const rows = herRows();
    expect(rows.map((row) => row.strong).sort()).toEqual([false, true]);
    const lines: string[] = [];
    for (const row of rows) {
      for (const [rider, end] of RIDES) {
        const ride = bossRide(row, rider, end);
        const what = `${row.level} ${rider} ${end}`;
        expect(ride.body, what).toBe(SHE);
        const h = hear(ride.events, ride.start);
        const inhale = h.asked[INHALE]!;
        const shriek = h.asked[SHRIEK]!;
        const call = h.asked[CALL]!;
        const breathStruck = saidAt(h, BREATH, STRIKE);
        expect(inhale.length, `${what}: the inhale is asked for`).toBeGreaterThan(0);
        // THE ORDER OF THE NEXT THREE (the map's row O3804; the lead's order cm262 (3): a find is "cured as a test alone
        // that makes the clause bite"). PICK C1, mine: each of the three is turned red at its own line by one line of src
        // with the ones before it green: the inhale asked for off the breath's tells; then the shriek off the Call's
        // tells; then, both held, the Call told on another tick than the breath. With the shriek against the inhale
        // FIRST, as the three stood, the shriek against the Call's tells could not be turned alone: it said once more
        // what the two over it had said. To undo: the last of the three moved back over the other two.
        expect(inhale, `${what}: the inhale at the breath's tells`).toEqual(saidAt(h, BREATH, TELL));
        expect(shriek, `${what}: the shriek at the Call's tells`).toEqual(saidAt(h, CALL_NAME, TELL));
        expect(shriek, `${what}: the shriek on the inhale's ticks`).toEqual(inhale);
        expect(call, `${what}: her call at the Call's strikes`).toEqual(saidAt(h, CALL_NAME, STRIKE));
        // Each call belongs to one breath: the last told before it, which struck before the call or on its tick.
        const owners = call.map((t) => inhale.filter((told) => told <= t).length);
        expect(new Set(owners).size, `${what}: no breath calls twice`).toBe(owners.length);
        for (const t of call) {
          const told = Math.max(...inhale.filter((x) => x <= t));
          expect(breathStruck.some((s) => s >= told && s <= t), `${what}: the call of tick ${t} follows its breath's strike`).toBe(true);
        }
        if (end === 'long') expect(call.length, `${what}: a breath left alone calls`).toBeGreaterThan(0);
        lines.push(`${what}: breath tell x${inhale.length} at ${inhale.slice(0, RIDES.length).join(', ')}; breath strike x${breathStruck.length} at ${breathStruck.slice(0, RIDES.length).join(', ')}; `
          + `Call tell x${shriek.length} at ${shriek.slice(0, RIDES.length).join(', ')}; Call strike x${call.length} at ${call.slice(0, RIDES.length).join(', ')}`);
      }
    }
    console.log(`SOUND, the Matriarch's rides (${BREATH} beside ${CALL_NAME}):\n${lines.join('\n')}`);
  }, SOUND_TEST_LIMIT_MS);

  /** Her first breath in a fight of her plain form, ridden to its tell. */
  function toFirstTell(): { f: BossFixture; runStart: RunStart; limit: number } {
    const row = herRows().find((r) => !r.strong)!;
    const f = bossFixture({ level: row.level });
    warn(f, row.fight);
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    const runStart = { ...start, level: row.level };
    for (let n = 0; n < limit; n++) {
      tick(f);
      if (saidAt(hear(f.ctx.events as SimEvent[], runStart), BREATH, TELL).length > 0) return { f, runStart, limit };
    }
    throw new Error('her breath was never told');
  }

  /** A blow from straight behind her, where the breath's cone was locked. */
  function cutFromBehind(f: BossFixture): void {
    const body = bossBody(f);
    rideTo(f, at(body.pos, breathOwn(f.state.boss!).dir + Math.PI, body.radius));
    hit(f, body.maxHp * BLOW);
  }

  /** On to her next tell after the first breath's; what was heard from the first tell on. */
  function toNextTell(f: BossFixture, runStart: RunStart, limit: number): Heard {
    const events = f.ctx.events as SimEvent[];
    const tells = (): number => events.filter((e) => e.type === 'attackBeat' && e.body === SHE && e.beat === TELL && e.attack !== CALL_NAME).length;
    const before = tells();
    for (let n = 0; n < limit && tells() === before; n++) tick(f);
    expect(tells(), 'her next attack is told').toBeGreaterThan(before);
    return hear(events, runStart);
  }

  it('a breath cut in her inhale asks for no call; a breath cut while it is live asks for none; a breath left alone asks for one (red control)', () => {
    // Left alone.
    const alone = toFirstTell();
    const heardAlone = toNextTell(alone.f, alone.runStart, alone.limit);
    expect(breathOwn(alone.f.state.boss!).cut, 'left alone, not cut').toBe(false);
    expect(heardAlone.asked[CALL], 'left alone: her call once').toHaveLength([CALL].length);
    expect(heardAlone.asked[SHRIEK], 'left alone: the shriek once').toHaveLength([SHRIEK].length);

    // Cut in the inhale: on the tick after the tell.
    const early = toFirstTell();
    cutFromBehind(early.f);
    expect(breathOwn(early.f.state.boss!).cut, 'cut in the inhale').toBe(true);
    const heardEarly = toNextTell(early.f, early.runStart, early.limit);
    expect(saidAt(heardEarly, BREATH, STRIKE), 'cut in the inhale: the breath never struck').toEqual([]);
    expect(heardEarly.asked[CALL], 'cut in the inhale: no call').toEqual([]);
    expect(heardEarly.asked[SHRIEK], 'cut in the inhale: the shriek was told once').toHaveLength([SHRIEK].length);

    // Cut while the breath is live: on the tick its strike is said.
    const late = toFirstTell();
    for (let n = 0; n < late.limit && saidAt(hear(late.f.ctx.events as SimEvent[], late.runStart), BREATH, STRIKE).length === 0; n++) tick(late.f);
    expect(saidAt(hear(late.f.ctx.events as SimEvent[], late.runStart), BREATH, STRIKE), 'the breath struck').toHaveLength([BREATH].length);
    cutFromBehind(late.f);
    expect(breathOwn(late.f.state.boss!).cut, 'cut while live').toBe(true);
    const heardLate = toNextTell(late.f, late.runStart, late.limit);
    // The breath's own strike was said and no call followed: keyed by the breath's strike, her call would sound here.
    expect(saidAt(heardLate, BREATH, STRIKE), 'cut while live: the breath had struck').toHaveLength([BREATH].length);
    expect(saidAt(heardLate, CALL_NAME, STRIKE), 'cut while live: the Call never struck').toEqual([]);
    expect(heardLate.asked[CALL], 'cut while live: no call, though the breath had struck').toEqual([]);
  }, SOUND_TEST_LIMIT_MS);
});
