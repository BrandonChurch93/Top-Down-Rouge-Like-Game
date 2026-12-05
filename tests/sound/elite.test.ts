// The elite form of a regular's move plays the regular's sound at the plan's rate (game-plan/SOUND.md l.157,
// section 5.3: "the elite form of a regular enemy's move plays the regular's sound one fixed step lower, set
// once here: a playback rate of ..."; the lead's ruling of Dec 4, 2026, 11:37 PM MT).
//
// THE LINES are the data's rows (views.eliteMoveSounds, read through src/data/index: `eliteMoveSoundLines`,
// the rate beside them): a line of a regular's move with the elite card's attack in its place, same body, same
// beat. The sound lays them beside the pairing: a signal of an elite's move fires the regular's cue, and the
// moves of that moment name the cue under `low`; the engine starts its voice at the rate.
//
// HIS RULINGS (the lead's mail of Dec 4, 2026, 11:57 PM MT, point 3): the two elite cards with a sound of their
// own take the regular's lines at the rate as well; the elite Splitter's death goes at the rate too.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { eliteMoveDeathLines, eliteMoveSoundLines, soundCues, views } from '../../src/data/index';
import type { EliteMoveCard } from '../../src/data/index';
import type { EnemyForm, SimEvent } from '../../src/sim/index';
import { CUE_IDS, ELITE_FALL_CUES, ELITE_RATE, KEY_JOIN, SoundCounter, SoundEngine, SoundSession, cuesOf, eliteFallCuesFitting, eliteFallLines, eliteLines, isLoop, movesOf, pairing } from '../../src/sound/index';
import type { ContextLike, GainLike, Signal, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { start } from './ride';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const view = views.eliteMoveSounds;
const cards = view.order.map((card) => ({ card, ...view.cards[card] }));
/** The card of an elite's attack, by the attack's name. */
const cardOf = (attack: string) => cards.find((card) => card.attack === attack);

/** Every line of the data's rows, with its cue and the parts of its key: the body, the elite's attack, the beat. */
const LINES = Object.entries(view.cues).flatMap(([cue, lines]) =>
  lines.map((line) => {
    const [body, attack, beat] = line.key.split(KEY_JOIN) as [string, string, string];
    return { cue, line, body, attack, beat };
  }));

const signalOf = (trigger: Signal['trigger'], ...parts: string[]): Signal => ({ trigger, key: parts.join(KEY_JOIN) });

/** The parts of the fake a test reads: the rate a voice was started at; untouched it is no number. */
interface FakeSource extends SourceLike { playbackRate: { value: number }; started: number }

class FakeContext implements ContextLike {
  state = 'running';
  readonly destination = {};
  readonly sources: FakeSource[] = [];
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): GainLike {
    return { gain: { value: Number.NaN }, connect: (to) => to };
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = { buffer: null, loop: false, playbackRate: { value: Number.NaN }, started: 0, connect: (to) => to, start() { this.started++; }, stop: () => undefined };
    this.sources.push(source);
    return source;
  }
}

/** An engine after its tap, with a buffer for each cue named. */
function engineWith(...cues: string[]) {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context);
  sound.tap();
  for (const cue of cues) sound.hold(cue, { of: cue });
  return { sound, context };
}

const AT = { x: 0, y: 0 };
const TICK = 0;
const BODY_NO = 1;
const comes = (body: string, form: EnemyForm): SimEvent => ({ type: 'enemySpawned', id: BODY_NO, body, form, pos: AT, tick: TICK }) as SimEvent;
const falls = (body: string, form: EnemyForm): SimEvent => ({ type: 'enemyKilled', id: BODY_NO, body, form, weapon: null, credit: true, pos: AT, tick: TICK }) as SimEvent;

describe('the elite form of a regular\'s move: the regular\'s sound at the plan\'s rate', () => {
  it('reads the rate from the data, and the data from the plan\'s line', () => {
    expect(ELITE_RATE).toBe(view.rate);
    expect(readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8')).toContain(`a playback rate of ${ELITE_RATE},`);
  });

  it('lays the data\'s rows whole: every line, on a cue of the list that is no loop and that the regular\'s own line fires', () => {
    expect(eliteLines).toEqual(view.cues);
    expect(LINES.length).toBe(view.counts.lines);
    expect(Object.keys(view.cues).length).toBe(view.counts.cues);
    const faults: string[] = [];
    for (const { cue, line, body, attack, beat } of LINES) {
      const at = `${cue} ${line.key}`;
      if (!CUE_IDS.includes(cue)) faults.push(`${at}: no cue of the list`);
      if (isLoop(cue)) faults.push(`${at}: a loop has one voice and one rate`);
      if (line.trigger !== view.trigger) faults.push(`${at}: at ${line.trigger}`);
      if (!eliteMoveSoundLines(cue).includes(line)) faults.push(`${at}: not among the lines the data's door gives for its cue`);
      const card = cardOf(attack);
      if (!card) {
        faults.push(`${at}: no elite card has the attack`);
        continue;
      }
      const regular = signalOf(line.trigger, body, card.regularAttack, beat);
      if (!(pairing[cue] ?? []).some((pair) => pair.trigger === regular.trigger && pair.key === regular.key)) faults.push(`${at}: the pairing holds no line of the regular's ${card.regularAttack} for it`);
    }
    expect(faults, faults.join('\n')).toEqual([]);
  });

  it('fires the regular\'s cue at an elite\'s move and names it low; the regular\'s own move names nothing low', () => {
    const faults: string[] = [];
    for (const { cue, line, body, attack, beat } of LINES) {
      const elite = signalOf(line.trigger, body, attack, beat);
      const at = `${cue} ${line.key}`;
      if (!cuesOf(elite).includes(cue)) faults.push(`${at}: the cue is not asked for`);
      const moves = movesOf([elite]);
      if (!moves.fire.includes(cue)) faults.push(`${at}: the cue does not fire`);
      if (!moves.low?.includes(cue)) faults.push(`${at}: the cue is not named low`);
      for (const low of moves.low ?? []) if (!moves.fire.includes(low)) faults.push(`${at}: ${low} is named low and does not fire`);
      const regular = movesOf([signalOf(line.trigger, body, cardOf(attack)!.regularAttack, beat)]);
      if (!regular.fire.includes(cue)) faults.push(`${at}: the regular's move does not fire the cue`);
      if (regular.low?.length !== 0) faults.push(`${at}: the regular's move names ${regular.low} low`);
    }
    expect(faults, faults.slice(0, 20).join('\n')).toEqual([]);
  });

  it('a card with a sound of its own plays it at its own rate, beside the regular\'s at the plan\'s (the ruling)', () => {
    const own = cards.filter((card) => card.ownSound);
    expect(own.length).toBe(view.counts.ownSounds);
    for (const card of own) {
      const mine = LINES.filter((line) => line.attack === card.attack);
      expect(mine.length, card.card).toBe(card.lines);
      expect(mine.length, card.card).toBeGreaterThan(0);
      /** The cues of the card's own: fired at a move of the elite, by a line of the pairing, at no changed rate. */
      const plain = new Set<string>();
      for (const { line, body, attack, beat } of mine) {
        const moves = movesOf([signalOf(line.trigger, body, attack, beat)]);
        for (const cue of moves.fire) if (!moves.low.includes(cue)) plain.add(cue);
      }
      expect(plain.size, `${card.card}: its own sound`).toBeGreaterThan(0);
      for (const cue of plain) expect(cue in view.cues, `${card.card}: ${cue} is a regular's cue and plays at its own rate`).toBe(false);
    }
  });

  it('reads what goes low at an elite\'s fall from the data\'s row of the cards played at a death, line by line', () => {
    const onDeath = view.onDeath;
    expect(onDeath.order.length).toBe(view.counts.onDeathCards);
    expect(onDeath.order.length).toBeGreaterThan(0);
    /** The data's rows, flat: a cue, and a line that starts it at the rate where the body that fell is an elite. */
    const rows = onDeath.order.flatMap((card) => Object.entries(onDeath.cards[card]!.cues).flatMap(([cue, lines]) => lines.map((line) => ({ card, cue, ...line }))));
    expect(rows.length).toBeGreaterThan(0);
    const cues = [...new Set(rows.map((row) => row.cue))];
    expect(Object.keys(eliteFallLines)).toEqual(cues);
    expect([...ELITE_FALL_CUES]).toEqual(cues);
    for (const cue of cues) {
      expect(eliteFallLines[cue], cue).toEqual(eliteMoveDeathLines(cue));
      expect(CUE_IDS, cue).toContain(cue);
      expect(isLoop(cue), cue).toBe(false);
    }
    for (const row of rows) {
      // A row is the regular's own line: the pairing fires the cue at the same signal, at its own rate.
      expect(pairing[row.cue]!.some((pair) => pair.trigger === row.trigger && pair.key === row.key), `${row.cue} ${row.key}`).toBe(true);
      expect(eliteFallCuesFitting({ trigger: row.trigger, key: row.key }), `${row.cue} ${row.key}`).toContain(row.cue);
    }
    // No second reading stands beside the data's row: the file that says what goes low derives nothing from the
    // cards with no line (the PICK of SOUND 31, undone here).
    const low = readFileSync(join(ROOT, 'src/sound/low.ts'), 'utf8');
    expect(low).toContain('views.eliteMoveSounds.onDeath');
    expect(low).not.toContain('PICK');
  });

  it('the fall of an elite whose regular sounds at its fall: that sound at the rate, the body\'s own fall as it is (the ruling)', () => {
    /** The cards whose regular's move sounds at no beat of an attack: the data lays no line for them. */
    const atFall = cards.filter((card) => card.lines === 0);
    expect(atFall.map((card) => card.card)).toEqual((['Backlog Brood, elite Splitter on death'] satisfies EliteMoveCard[]));
    expect(view.onDeath.order, 'the data\'s row of the cards played at a death names the same cards').toEqual(atFall.map((card) => card.card));
    // The second reading of which cues those are: the cues of the list named by the regular's attack (the
    // pairing's maker reads them so: tests/sound/gen/pairing-gen.ts, "Split on a fall").
    const named = CUE_IDS.filter((cue) => atFall.some((card) => String(soundCues[cue as keyof typeof soundCues]?.['name']).startsWith(`${card.regularAttack} `)));
    expect(named.length).toBeGreaterThan(0);
    expect([...ELITE_FALL_CUES]).toEqual(named);
    const ELITE: EnemyForm = 'elite';
    const others = (['regular', 'namedElite', 'giant', 'boss', 'helper', 'event', 'child', 'part'] satisfies EnemyForm[]);
    let fallen = 0;
    for (const cue of named) {
      for (const pair of pairing[cue]!) {
        expect(pair.trigger, cue).toBe('enemyKilled.body');
        const counter = new SoundCounter(start);
        counter.event(comes(pair.key, ELITE));
        const moves = counter.eventMoves(falls(pair.key, ELITE));
        expect(moves.fire, `${cue} ${pair.key}`).toContain(cue);
        expect(moves.low, `${cue} ${pair.key}`).toEqual([cue]);
        expect(moves.fire.length, `${pair.key}: the body's own fall sounds beside it`).toBeGreaterThan(moves.low.length);
        expect(counter.lowered(), pair.key).toEqual({ [cue]: 1 });
        fallen++;
        for (const form of others) {
          const plain = new SoundCounter(start);
          plain.event(comes(pair.key, form));
          const as = plain.eventMoves(falls(pair.key, form));
          expect(as.fire, `${cue} ${pair.key} ${form}`).toContain(cue);
          expect(as.low, `${cue} ${pair.key} ${form}`).toEqual([]);
          expect(plain.lowered()).toEqual({});
        }
      }
    }
    expect(fallen).toBeGreaterThan(0);
  });

  it('the engine starts a low cue\'s voice at the rate and every other voice at its own', () => {
    const { cue } = LINES[0]!;
    const other = CUE_IDS.find((id) => id !== cue && !isLoop(id) && !(id in view.cues))!;
    const { sound, context } = engineWith(cue, other);
    sound.hear({ end: [], cut: [], fire: [cue, other], low: [cue] });
    expect(context.sources.map((source) => source.started)).toEqual([1, 1]);
    expect(context.sources[0]!.playbackRate.value).toBe(ELITE_RATE);
    expect(context.sources[1]!.playbackRate.value).toBeNaN();
    // The same cue at a regular's move: its own rate.
    sound.hear({ end: [], cut: [], fire: [cue], low: [] });
    expect(context.sources[2]!.playbackRate.value).toBeNaN();
    // A cue named low that does not fire starts nothing.
    sound.hear({ end: [], cut: [], fire: [], low: [cue] });
    expect(context.sources.length).toBe(3);
    // By its own name as well.
    expect(sound.fire(cue, true)).toBe(true);
    expect(context.sources[3]!.playbackRate.value).toBe(ELITE_RATE);
  });

  it('a voice with no rate to set (an older stand-in) is started as it is, and nothing throws', () => {
    const { cue } = LINES[0]!;
    const sources: (SourceLike & { started: number })[] = [];
    const context: ContextLike = {
      state: 'running', destination: {}, resume: () => Promise.resolve(),
      createGain: () => ({ gain: { value: Number.NaN }, connect: (to) => to }),
      createBufferSource() {
        const source = { buffer: null, loop: false, started: 0, connect: (to: unknown) => to, start() { this.started++; }, stop: () => undefined };
        sources.push(source);
        return source;
      },
    };
    const sound = new SoundEngine(() => context);
    sound.tap();
    sound.hold(cue, {});
    expect(sound.fire(cue, true)).toBe(true);
    expect(sources.map((source) => source.started)).toEqual([1]);
  });

  it('a run\'s count and a sitting\'s say what went low: an elite\'s beat is one firing, at the rate', () => {
    const { cue, line, body, attack, beat } = LINES[0]!;
    const event = (by: string): SimEvent => ({ type: 'attackBeat', id: BODY_NO, hazard: BODY_NO, body, attack: by, class: 'none', beat, pos: AT, tick: TICK }) as SimEvent;
    expect(line.trigger).toBe('attackBeat');
    const counter = new SoundCounter(start);
    expect(counter.eventMoves(event(attack)).low).toEqual([cue]);
    expect(counter.eventMoves(event(cardOf(attack)!.regularAttack)).low).toEqual([]);
    expect(counter.counts()[cue]).toBe([attack, cardOf(attack)!.regularAttack].length);
    expect(counter.lowered()).toEqual({ [cue]: 1 });
    const session = new SoundSession();
    session.runBegins(start);
    expect(session.event(event(attack)).low).toEqual([cue]);
    expect(session.event({ type: 'freezeEnded' } as never).low).toEqual([]);
  });
});
