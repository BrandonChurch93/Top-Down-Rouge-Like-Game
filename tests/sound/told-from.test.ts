// What the table of the triggers says of each (src/sound/triggers.ts, TriggerFacts): "The event of today's
// contract it is told from, for a trigger of the rules; none for the run's start", and at the two that name
// none though events tell them, "told from `enemyBeat` and `enemyKilled`, two events, so it names none". The
// budget reads that word to know the hurt sound and a hit row (src/sound/budget.ts, factsOf; game-plan/SOUND.md
// l.166, l.170). tests/sound/count.test.ts holds that the word is an event name of the contract; here it is held
// to be the event that sends the trigger, for every trigger of the rules, over made events of the test's own
// (tests/sound/events.ts); and the budget's two readings of it are held to the senders themselves, not to the
// table's word: "A HIT ROW (l.166) is a cue a line of which is told from a hit on an enemy. THE HURT SOUND is a
// cue a line of which is told from a hit on the knight" (src/sound/budget.ts, factsOf). And the sources of a
// loop's ends (src/sound/ends.ts) are named each once.
//
// The ids, the ticks and the words of the made events are the test's own; no number of the game is among them.
import { describe, expect, it, vi } from 'vitest';
import { musicList } from '../../src/data/index';
import type { SimEvent } from '../../src/sim/index';
import { CUE_IDS, KEY_JOIN, LOOP_CUES, TRIGGERS, TRIGGER_NAMES, endSourcesOf, ends, factsOf, newMemory, pairing, signalsOf, signalsOfStart, sourceOf } from '../../src/sound/index';
import type { TriggerFacts, TriggerName } from '../../src/sound/index';
import { ANY_WORD, madeFor, theRest } from './events';
import type { Made } from './events';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead } from './read';
import { start } from './ride';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

nothingRiddenAtTheRead();

/** What sends a trigger where no event does: the run's start (src/sound/signals.ts, signalsOfStart). */
const THE_START = 'the start';

type Beat = Extract<SimEvent, { type: 'enemyBeat' }>['beat'];
const UNDER: Beat = 'under';
const UP: Beat = 'surface';

/** The events of a hit on an enemy and of a hit on the knight, by the contract's names. */
const A_HIT: SimEvent['type'] = 'enemyHit';
const A_HURT: SimEvent['type'] = 'riderHit';

const eventsOf = (trigger: TriggerName, ...parts: string[]): SimEvent[] => madeFor(trigger, parts.join(KEY_JOIN), start)!.events;

/**
 * The made events no one line of the pairing carries, each a thing told over more than one event: a body that
 * came and fell (the last of its kind is gone); a body under the ground that came up, and one that fell while
 * under; a weapon laid down at an evolution, and one at a fusion.
 */
function told(): Made[] {
  const fused = eventsOf('fused', ANY_WORD).map((event): SimEvent => (event.type === 'fused' ? { ...event, parents: [ANY_WORD] } : event));
  return [
    [...eventsOf('enemySpawned.body', ANY_WORD), ...eventsOf('enemyKilled.body', ANY_WORD)],
    [...eventsOf('enemyBeat', ANY_WORD, UNDER), ...eventsOf('enemyBeat', ANY_WORD, UP)],
    [...eventsOf('enemyBeat', ANY_WORD, UNDER), ...eventsOf('enemyKilled.body', ANY_WORD)],
    eventsOf('evolved', ANY_WORD),
    fused,
  ].map((events) => ({ start, events }));
}

/** For every trigger sent, the names of what sent it: the events' names, and the start. */
function senders(): Map<TriggerName, Set<string>> {
  const lines = [...CUE_IDS.flatMap((cue) => pairing[cue]!), ...Object.values(ends).flat()].filter((pair) => sourceOf(pair.trigger) === 'rules');
  const made = [...lines.map((pair) => madeFor(pair.trigger, pair.key, start)).filter((of): of is Made => of !== null), ...told(), { start, events: theRest() }];
  const sent = new Map<TriggerName, Set<string>>();
  const note = (trigger: TriggerName, by: string): void => {
    sent.set(trigger, (sent.get(trigger) ?? new Set<string>()).add(by));
  };
  for (const one of made) {
    const memory = newMemory(one.start);
    for (const signal of signalsOfStart(memory, one.start)) note(signal.trigger, THE_START);
    for (const event of one.events) for (const signal of signalsOf(event, memory)) note(signal.trigger, event.type);
  }
  return sent;
}

describe('the event a trigger of the rules names', () => {
  const sent = senders();
  const ofRules = TRIGGER_NAMES.filter((name) => sourceOf(name) === 'rules');

  it('every trigger of the rules is sent by a made event or by the start, and no other trigger is', () => {
    expect(ofRules.filter((name) => !sent.has(name))).toEqual([]);
    expect([...sent.keys()].filter((name) => sourceOf(name) !== 'rules')).toEqual([]);
  });

  it('a trigger that names an event is sent by events of that name and by nothing else', () => {
    const named = ofRules.filter((name) => (TRIGGERS[name] as TriggerFacts).event !== undefined);
    expect(named.length).toBeGreaterThan(0);
    for (const name of named) expect([...sent.get(name)!], name).toEqual([(TRIGGERS[name] as TriggerFacts).event]);
  });

  it('a trigger that names none is sent by the start, or by events of more than one name', () => {
    const unnamed = ofRules.filter((name) => (TRIGGERS[name] as TriggerFacts).event === undefined);
    expect(unnamed.length).toBeGreaterThan(0);
    for (const name of unnamed) {
      const by = sent.get(name)!;
      expect(by.has(THE_START) || by.size > 1, `${name}: sent by ${[...by].join(', ')}`).toBe(true);
    }
    console.log(`triggers of the rules: ${ofRules.length}; naming no event: ${unnamed.map((name) => `${name} (${[...sent.get(name)!].join(', ')})`).join('; ')}`);
  });

  it('a hit row is a cue a line of which a hit on an enemy alone sends; the hurt sound, one a hit on the knight alone sends', () => {
    const by = (event: string): string[] =>
      CUE_IDS.filter((cue) => pairing[cue]!.some((pair) => { const of = sent.get(pair.trigger); return of !== undefined && of.size === 1 && of.has(event); }));
    const hitRows = by(A_HIT).filter((cue) => !(cue in musicList));
    const hurts = by(A_HURT);
    expect(hitRows.length).toBeGreaterThan(0);
    expect(hurts.length).toBeGreaterThan(0);
    expect(CUE_IDS.filter((cue) => factsOf(cue).same === 'hit')).toEqual(hitRows);
    expect(CUE_IDS.filter((cue) => factsOf(cue).hurt)).toEqual(hurts);
  });
});

describe('the sources of the ends of a loop', () => {
  it('are named each once, and are the sources of its lines', () => {
    const many = LOOP_CUES.filter((cue) => (ends[cue] ?? []).length > new Set((ends[cue] ?? []).map((pair) => sourceOf(pair.trigger))).size);
    // The control: without a loop two of whose ends come from one source, this would hold nothing.
    expect(many.length).toBeGreaterThan(0);
    for (const cue of LOOP_CUES) {
      const of = endSourcesOf(cue);
      expect(new Set(of).size, cue).toBe(of.length);
      expect([...of].sort(), cue).toEqual([...new Set((ends[cue] ?? []).map((pair) => sourceOf(pair.trigger)))].sort());
    }
  });
});
