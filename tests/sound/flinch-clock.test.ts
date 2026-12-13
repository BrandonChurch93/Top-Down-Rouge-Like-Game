// THE SOUND KEEPS THE PICTURE'S CLOCK: a row whose own words name the flinch starts its voice only on the hit
// that begins a flinch anew (the map's row O3310).
//
// HIS RULING (the lead's mail cm242 of Dec 12, 2026, 6:48 PM MT): "O3310, PICK 104: YES, and it is my ruling of
// the row: THE SOUND KEEPS THE PICTURES CLOCK. A row whose own words name the flinch starts its voice only on the
// hit that begins a flinch anew; a hit inside a flinch in course starts none; the three shared rows keep the
// hit. Pick 83 is turned for those rows."
//
// THE PLAN:
//   game-plan/sound/cues.tsv l.927, l.928 (the Briar Boggart, the Spore Duchess): "a flinch of this body
//     (0.18 s), over the shared flinch sound; not on every flinch"; l.315 (the first shared row): "each heavy hit
//     on a boss or giant of this material".
//   game-plan/SOUND.md l.152: "three shared sounds by what the body is made of are the sound of every flinch."
//   game-plan/ENEMIES-bosses.md l.228: `boss_flinch_s`, the length of a flinch.
//   The lead's ruling of Dec 9, 2026, 12:24 PM MT, kept by the picture (src/scenes/level/bodies.ts,
//     BodyMoments.hit): "a hit inside a flinch in course does not begin it anew".
//
// WHY THIS FILE: MEASURED before it stood (Dec 12, 2026, the head 7914907e6e4c3a8f99559c54b07d5dd6e1739600):
// every such row is told by every hit that lands on its body (src/sound/signals.ts, `enemyHit.body`), and what
// the engine started of it was held by the window of one play and the gap of l.152 alone, both of the ear's
// time; the picture begins a flinch by its own clock of ticks. The two were never read side by side.
//
// WHAT IS HELD, on made events, the scene's own keeper of a flinch ridden beside the sound (./flinch-picture.ts):
//   (A) THE ROWS: rows of the list name the flinch in their own words of when they play; each is told by one
//       line, a hit on one body; the three shared rows do not name it; rows of both kinds meet on one body.
//   (B) THE CLOCK: for every such row, on blows laid around the length of a flinch, a voice starts on exactly
//       the blows where the picture begins a flinch anew, and on no blow inside one in course.
//   (C) WHAT IS NO BLOW MOVES NO CLOCK: a hit a guard halved and a tick of a status begin no flinch for the
//       sound, as they begin none for the picture: the blow after them is heard as the picture shows it.
//   (D) EACH BODY ITS OWN CLOCK: two bodies of one kind, struck in turn, are each heard by their own.
//   (E) THE SHARED ROWS KEEP THE HIT: a shared row told beside such a row starts a voice on every blow.
//   (F) THE COUNT IS NOT MOVED (the cure's PICK 105): every blow tells and counts the row as before.
//   (G) A THING LEFT OUT IS NOT HELD: under a budget that does not keep the clock every blow is a voice; the
//       plan's own budget keeps it, and under it no voice of such a row starts on a blow inside a flinch.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the budget of (B) to (F)): the clock alone, taken out of the plan's own budget by its name, so that
//       no other rule of the budget (the window of one play, the gap, the caps) stands between a blow and its
//       voice. (G) rides the plan's whole budget.
//   PICK 2 (the time of (G)): the audio context's time is the loop's, a tick's part of a second.
//   PICK 3 (the blows): laid by the picture's own length of a flinch, on its first tick, inside it, on its last
//       tick, on the tick after it and later; the bodies' numbers and the first tick are the test's own.
//
// No number of the game is typed here: each is asked of the data, or of the scene, by its name.
import { describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../src/data/index';
import { flinchTicks } from '../../src/scenes/level/bodies';
import { ticksOf } from '../../src/sim/contract/index';
import type { SimEvent } from '../../src/sim/contract/index';
import { ANY, CUE_IDS, KEY_JOIN, SoundEngine, SoundSession, pairing, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, SoundBudget, SourceLike } from '../../src/sound/index';
import { start } from '../sim/integration/bed';
import { ANY_WORD } from './events';
import { pictureClock } from './flinch-picture';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

/** The word of a flinch in a row's own words of when it plays, and the name the three shared rows begin with. */
const FLINCH_WORD = 'flinch';
const SHARED_ROW = 'boss flinch';
/** The trigger of a hit on a body, by which every such row is told. */
const HIT_OF_BODY = 'enemyHit.body';
/** The name of the clock in the budget (src/sound/budget.ts). */
const CLOCK = 'flinchClock';

const rows = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;
const whenOf = (cue: string): string => String(rows[cue]?.['plays_when'] ?? '');
const nameOf = (cue: string): string => String(rows[cue]?.['name'] ?? '');

/** The rows whose own words of when they play name the flinch, and the three shared rows. */
const flinchRows = CUE_IDS.filter((cue) => whenOf(cue).toLowerCase().includes(FLINCH_WORD));
const sharedRows = CUE_IDS.filter((cue) => nameOf(cue).startsWith(SHARED_ROW));
/** The body whose hit tells a row: the key of its first line. */
const bodyOf = (cue: string): string => pairing[cue]?.[0]?.key ?? '';

/** PICK 1: the plan's budget with every thing but the clock left out; and with the clock alone left out. */
const clockAlone = (): SoundBudget => Object.fromEntries(Object.entries(planBudget()).filter(([name]) => name === CLOCK)) as unknown as SoundBudget;
const noClock = (): SoundBudget => Object.fromEntries(Object.entries(planBudget()).filter(([name]) => name !== CLOCK)) as unknown as SoundBudget;

/** PICK 3: the test's own numbers: the first tick, the bodies, a hit's amount and place, one tick, one second. */
const FIRST_TICK = 0;
const BODY_ONE = 1;
const BODY_TWO = 2;
const AMOUNT = 1;
const AT = { x: 0, y: 0 };
const ONE = 1;
const TWICE = 2;
const THRICE = 3;
const ONE_S = 1;
/** The picture's whole flinch in ticks (src/scenes/level/bodies.ts). */
const F = flinchTicks();
/** PICK 2: the context's time at a tick. */
const sAt = (tick: number): number => tick / ticksOf(ONE_S);

/** What a hit is beside a blow. */
type Kind = 'blow' | 'guarded' | 'status';
interface Hit {
  id: number;
  tick: number;
  kind: Kind;
}
const blow = (tick: number, id = BODY_ONE): Hit => ({ id, tick, kind: 'blow' });

const spawned = (id: number, body: string): SimEvent => ({ type: 'enemySpawned', id, body, form: 'regular', pos: AT, tick: FIRST_TICK });
const struck = (hit: Hit): SimEvent => ({
  type: 'enemyHit', id: hit.id, weapon: ANY_WORD, amount: AMOUNT, crit: false, pos: AT, tick: hit.tick,
  ...(hit.kind === 'guarded' ? { guarded: true } : {}),
  ...(hit.kind === 'status' ? { kind: 'status' as const } : {}),
});

interface FakeSource extends SourceLike { started: number }

/** A stand-in for the browser's audio context, with a time a test sets; it keeps every voice made. */
class FakeContext implements ContextLike {
  state = 'running';
  currentTime: number | undefined = sAt(FIRST_TICK);
  readonly destination = { name: 'destination' };
  readonly sources: FakeSource[] = [];
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): GainLike {
    return { gain: { value: 1 }, connect(to) { return to; } };
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = { buffer: null, loop: false, started: 0, connect(to) { return to; }, start() { this.started++; }, stop() { /* a voice of a test is never heard */ } };
    this.sources.push(source);
    return source;
  }
}

/** What one hit did: the picture's word of it, the cues it told, and those of them a voice started for. */
interface Heard {
  hit: Hit;
  /** null where the picture takes it for no blow; true where it began a flinch anew; false inside one in course. */
  began: boolean | null;
  fire: string[];
  voices: string[];
}

/**
 * A sitting as the app holds it (src/app/sound-door.ts): a session whose moves an engine hears, the engine
 * with a buffer for the rows a test asks of and for no other, and the picture beside them. The bodies come
 * first; then the hits, in their order.
 */
function ride(budget: SoundBudget, cues: readonly string[], bodies: readonly { id: number; body: string }[], hits: readonly Hit[]) {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  for (const cue of cues) sound.hold(cue, { cue });
  const session = new SoundSession();
  sound.hear(session.runBegins(start));
  for (const { id, body } of bodies) sound.hear(session.event(spawned(id, body)));
  const picture = pictureClock();
  const heard: Heard[] = hits.map((hit) => {
    const event = struck(hit);
    context.currentTime = sAt(hit.tick);
    const before = context.sources.length;
    const moves = session.event(event);
    sound.hear(moves);
    const voices = context.sources.slice(before).filter((source) => source.started > 0).map((source) => (source.buffer as { cue: string }).cue);
    return { hit, began: picture(event), fire: [...moves.fire], voices };
  });
  return { heard, counts: session.counts() };
}

/** PICK 3: blows on one body around the length of a flinch: its first tick, inside, its last tick, the tick after it, and on. */
const AROUND: readonly Hit[] = [
  blow(FIRST_TICK), blow(FIRST_TICK + ONE), blow(FIRST_TICK + F - ONE), blow(FIRST_TICK + F), blow(FIRST_TICK + F), blow(FIRST_TICK + F + ONE),
  blow(FIRST_TICK + TWICE * F - ONE), blow(FIRST_TICK + TWICE * F), blow(FIRST_TICK + THRICE * F + ONE),
];

describe('the sound keeps the picture\'s clock of a flinch (the lead\'s cm242, the map\'s row O3310)', () => {
  it('(A) rows name the flinch in their own words, each told by one line, a hit on one body; the three shared rows do not; both kinds meet on one body', () => {
    expect(flinchRows.length).toBeGreaterThan(0);
    expect(sharedRows.length).toBeGreaterThan(0);
    expect(sharedRows.filter((cue) => flinchRows.includes(cue))).toEqual([]);
    const faults: string[] = [];
    for (const cue of flinchRows) {
      const lines = pairing[cue] ?? [];
      if (lines.length !== ONE || lines[0]!.trigger !== HIT_OF_BODY) faults.push(`${cue}: not told by one line of a hit on a body`);
      else if (lines[0]!.key === '' || lines[0]!.key.includes(ANY) || lines[0]!.key.includes(KEY_JOIN)) faults.push(`${cue}: the key "${lines[0]!.key}" names no one body`);
    }
    expect(faults).toEqual([]);
    // The length of a flinch leaves room for the blows of PICK 3: its first tick, one inside, its last.
    expect(F).toBeGreaterThan(TWICE);
    const met = flinchRows.filter((cue) => ride(clockAlone(), [], [{ id: BODY_ONE, body: bodyOf(cue) }], [blow(FIRST_TICK)]).heard[0]!.fire.some((told) => sharedRows.includes(told)));
    expect(met.length).toBeGreaterThan(0);
    console.log(`flinch clock: ${flinchRows.length} rows name the flinch (${flinchRows.join(', ')}); ${sharedRows.length} shared rows (${sharedRows.join(', ')}); ${met.length} of the rows are told beside a shared row; a flinch is ${F} ticks`);
  });

  it('(B) a voice starts on exactly the blows where the picture begins a flinch anew, and on no blow inside a flinch in course', () => {
    const faults: string[] = [];
    for (const cue of flinchRows) {
      const { heard } = ride(clockAlone(), [cue], [{ id: BODY_ONE, body: bodyOf(cue) }], AROUND);
      for (const h of heard) {
        if (!h.fire.includes(cue)) faults.push(`${cue}: not told by the blow at tick ${h.hit.tick}`);
        const voice = h.voices.includes(cue);
        if (voice !== (h.began === true)) faults.push(`${cue}: at tick ${h.hit.tick} the picture ${h.began === true ? 'begins a flinch' : 'is inside a flinch'} and the sound ${voice ? 'starts a voice' : 'starts none'}`);
      }
      // Not idle: the blows hold some of each kind.
      if (!heard.some((h) => h.began === true) || !heard.some((h) => h.began === false)) faults.push(`${cue}: the blows hold no flinch begun, or none inside one`);
    }
    expect(faults).toEqual([]);
  });

  it('(C) a hit a guard halved and a tick of a status move no clock: the blow after them is heard as the picture shows it', () => {
    // A blow; then, on the tick the flinch is over, what is no blow; then a blow a tick later: were the hit
    // between them a blow, this one would fall inside its flinch.
    const between = (kind: Kind): Hit[] => [blow(FIRST_TICK), { id: BODY_ONE, tick: FIRST_TICK + F, kind }, blow(FIRST_TICK + F + ONE), blow(FIRST_TICK + F + TWICE)];
    const faults: string[] = [];
    for (const cue of flinchRows) {
      for (const kind of ['guarded', 'status'] as const) {
        const { heard } = ride(clockAlone(), [cue], [{ id: BODY_ONE, body: bodyOf(cue) }], between(kind));
        const [first, no, after, inside] = heard;
        if (no!.began !== null || no!.voices.includes(cue)) faults.push(`${cue}: a ${kind} hit is a blow to the picture, or starts a voice of the row`);
        if (first!.began !== true || after!.began !== true || inside!.began !== false) faults.push(`${cue}: the picture does not show the blows around a ${kind} hit as laid`);
        for (const h of [first!, after!, inside!]) {
          if (h.voices.includes(cue) !== (h.began === true)) faults.push(`${cue}: around a ${kind} hit, at tick ${h.hit.tick}, the sound ${h.voices.includes(cue) ? 'starts a voice' : 'starts none'} against the picture`);
        }
      }
    }
    expect(faults).toEqual([]);
  });

  it('(D) each body its own clock: two bodies of one kind struck in turn are each heard by their own', () => {
    const turns: Hit[] = [
      blow(FIRST_TICK, BODY_ONE), blow(FIRST_TICK + ONE, BODY_TWO), blow(FIRST_TICK + TWICE, BODY_ONE), blow(FIRST_TICK + F, BODY_TWO),
      blow(FIRST_TICK + F, BODY_ONE), blow(FIRST_TICK + F + ONE, BODY_TWO), blow(FIRST_TICK + F + ONE, BODY_ONE),
    ];
    const faults: string[] = [];
    for (const cue of flinchRows) {
      const body = bodyOf(cue);
      const { heard } = ride(clockAlone(), [cue], [{ id: BODY_ONE, body }, { id: BODY_TWO, body }], turns);
      for (const h of heard) {
        if (h.voices.includes(cue) !== (h.began === true)) faults.push(`${cue}: body ${h.hit.id} at tick ${h.hit.tick}: the sound ${h.voices.includes(cue) ? 'starts a voice' : 'starts none'} against the picture`);
      }
      for (const id of [BODY_ONE, BODY_TWO]) {
        const own = heard.filter((h) => h.hit.id === id);
        if (!own.some((h) => h.began === true) || !own.some((h) => h.began === false)) faults.push(`${cue}: body ${id} has no flinch begun, or no blow inside one`);
      }
    }
    expect(faults).toEqual([]);
  });

  it('(E) the shared rows keep the hit: a shared row told beside such a row starts a voice on every blow', () => {
    let met = 0;
    const faults: string[] = [];
    for (const cue of flinchRows) {
      const { heard } = ride(clockAlone(), [cue, ...sharedRows], [{ id: BODY_ONE, body: bodyOf(cue) }], AROUND);
      for (const h of heard) {
        for (const shared of h.fire.filter((told) => sharedRows.includes(told))) {
          met += 1;
          if (!h.voices.includes(shared)) faults.push(`${shared} beside ${cue}: no voice on the blow at tick ${h.hit.tick}`);
        }
      }
    }
    expect(met).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });

  it('(F) the count is not moved: every blow tells and counts the row, begun anew or inside a flinch', () => {
    const faults: string[] = [];
    for (const cue of flinchRows) {
      const { heard, counts } = ride(clockAlone(), [cue], [{ id: BODY_ONE, body: bodyOf(cue) }], AROUND);
      const told = heard.filter((h) => h.fire.includes(cue)).length;
      if (told !== AROUND.length) faults.push(`${cue}: told by ${told} of ${AROUND.length} blows`);
      if (counts[cue] !== AROUND.length) faults.push(`${cue}: counted ${String(counts[cue])} times in ${AROUND.length} blows`);
    }
    expect(faults).toEqual([]);
  });

  it('(G) a budget that does not keep the clock holds none; the plan\'s own budget keeps it, and under it no voice of such a row starts inside a flinch', () => {
    expect((planBudget() as Readonly<Record<string, unknown>>)[CLOCK]).toBe(true);
    expect(Object.keys(clockAlone())).toEqual([CLOCK]);
    expect(Object.keys(noClock())).not.toContain(CLOCK);
    const faults: string[] = [];
    for (const cue of flinchRows) {
      const bodies = [{ id: BODY_ONE, body: bodyOf(cue) }];
      // With no rule at all every blow is a voice.
      const free = ride({}, [cue], bodies, AROUND).heard;
      if (free.some((h) => !h.voices.includes(cue))) faults.push(`${cue}: held with no budget`);
      // The plan's whole budget: the first blow is a voice, and none starts on a blow inside a flinch in course.
      const plan = ride(planBudget(), [cue], bodies, AROUND).heard;
      if (!plan[0]!.voices.includes(cue)) faults.push(`${cue}: the first blow starts no voice under the plan's budget`);
      for (const h of plan) if (h.voices.includes(cue) && h.began !== true) faults.push(`${cue}: under the plan's budget a voice at tick ${h.hit.tick}, inside a flinch in course`);
    }
    expect(faults).toEqual([]);
  });
});
