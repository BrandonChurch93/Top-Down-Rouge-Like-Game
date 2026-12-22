// The proof of the sound's counts (S1 of work/PHASE-2-MAP.md): the count of cues with a trigger, the list
// without one, and that no cue fires that the list does not name: over made events of every event name of
// the contract, and over whole runs of the first level on the modules of today.
import { describe, expect, it, vi } from 'vitest';
import { musicList, soundCues } from '../../src/data/index';
import type { SimEvent } from '../../src/sim/index';
import {
  ANY, CUES_OF_TODAY, CUE_IDS, KEY_JOIN, OWN_TRACKS, SoundCounter, TRIGGERS, TRIGGER_NAMES, TRIGGER_SOURCES, cueCounts, cuesFrom, cuesOf, cuesOfSignals, cuesWaiting, eliteLines, ends, isLoop, newMemory, pairing, reachOf, signalsOf, signalsOfStart, sourceOf, sourcesOf,
} from '../../src/sound/index';
import type { TriggerFacts } from '../../src/sound/index';
import { EVENT_NAMES, madeFor, theRest } from './events';
import { BED_SEEDS, ride, start } from './ride';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead } from './read';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

// The map's row O1556 (tests/sound/read.ts): no ride of this file is ridden where it is read.
nothingRiddenAtTheRead();

/**
 * The attacks the sound has a name for: the body and the attack of every line of an attack's beat (at any beat),
 * of the pairing and of the elite forms' moves (src/sound/elite.ts: the regular's cue at the rate; the lead's
 * order of Dec 5, 2026, 3:30 AM MT: no row of an elite form's move goes into the pairing). The rides below hold
 * what the rules send against it.
 */
function knownAttacks(): Set<string> {
  return new Set([...CUE_IDS.flatMap((cue) => pairing[cue]!), ...Object.values(eliteLines).flat()]
    .filter((pair) => pair.trigger === 'attackBeat').map((pair) => pair.key.split(KEY_JOIN).slice(0, 2).join(KEY_JOIN)));
}

/** How long a whole run may take on a slow machine, in milliseconds of the test's own patience. */
const RIDE_MS = 300_000;

const ALL = Object.keys(soundCues);
const today = new Set(CUES_OF_TODAY);

/** Every line of the pairing whose trigger the rules of today carry, with the made events that carry it. */
const lines = CUE_IDS.flatMap((cue) => pairing[cue]!.filter((pair) => sourceOf(pair.trigger) === 'rules').map((pair) => ({ cue, pair, made: madeFor(pair.trigger, pair.key, start) })));

describe('the cues and their triggers', () => {
  it('every cue of the sound list has a trigger, and the cues of today and the cues that wait are the whole list', () => {
    expect(CUE_IDS).toEqual(ALL);
    const waiting = cuesWaiting().map((w) => w.cue);
    expect(CUES_OF_TODAY.length + waiting.length).toBe(ALL.length);
    expect([...CUES_OF_TODAY, ...waiting].sort()).toEqual([...ALL].sort());
    for (const w of cuesWaiting()) {
      expect(w.waits.length).toBeGreaterThan(0);
      expect(w.waits).not.toContain('rules');
    }
  });

  it('the heard things are the cues of the sound list, each once, and every music line is one of them, counted once', () => {
    // BUILD-19 (1): "all 24 ids are rows of cues.tsv ... So the heard things are 1,356" (game-plan/SOUND.md l.133).
    expect(new Set(CUE_IDS).size).toBe(CUE_IDS.length);
    const music = Object.keys(musicList);
    expect(music.length).toBeGreaterThan(0);
    for (const id of music) expect(CUE_IDS.filter((cue) => cue === id).length, id).toBe(1);
    expect(new Set([...CUE_IDS, ...music]).size).toBe(ALL.length);
  });

  it('a count is read against the lists: what fired, what was not reached, what is outside', () => {
    const made = madeFor('revived', '', start)!;
    const reach = reachOf(cueCounts(made.events, made.start));
    expect(reach.outside).toEqual([]);
    expect(reach.fired.length).toBeGreaterThan(0);
    expect([...reach.fired, ...reach.notReached].sort()).toEqual([...CUES_OF_TODAY].sort());
    const waiting = cuesWaiting()[0]!.cue;
    expect(reachOf({ [waiting]: made.events.length, 'no cue of the list': made.events.length }).outside).toEqual([waiting, 'no cue of the list']);
  });

  it('every trigger is used by a cue or by the end of a loop, and every trigger of the rules names an event of the contract or the start', () => {
    const used = new Set([...CUE_IDS.flatMap((cue) => pairing[cue]!), ...Object.values(ends).flat()].map((pair) => pair.trigger));
    expect(TRIGGER_NAMES.filter((name) => !used.has(name))).toEqual([]);
    for (const name of TRIGGER_NAMES) {
      const facts: TriggerFacts = TRIGGERS[name];
      if (facts.event !== undefined) expect(EVENT_NAMES).toContain(facts.event);
      if (facts.source !== 'rules') expect(facts.event).toBeUndefined();
    }
  });

  it('every cue of today is fired by made events of the contract, through the count the riders call', () => {
    expect(lines.filter((line) => line.made === null).map((line) => line.pair.trigger)).toEqual([]);
    const reached = new Set<string>();
    for (const line of lines) {
      const made = line.made!;
      // A track of a place's own fires where its file is supplied (src/sound/tracks.ts): here it is.
      const counts = cueCounts(made.events, made.start, line.cue in OWN_TRACKS ? new Set([line.cue]) : undefined);
      expect(counts[line.cue], `${line.cue} by ${line.pair.trigger} ${line.pair.key}`).toBeGreaterThan(0);
      for (const cue of Object.keys(counts)) reached.add(cue);
    }
    expect([...reached].sort()).toEqual([...CUES_OF_TODAY].sort());
  });

  it('no made event fires a cue the list of today does not name, and an event sends only signals of the rules', () => {
    const memory = newMemory(start);
    const events: SimEvent[] = [...lines.flatMap((line) => line.made!.events), ...theRest()];
    expect([...new Set(events.map((event) => event.type))].sort()).toEqual([...EVENT_NAMES].sort());
    for (const event of events) {
      for (const signal of signalsOf(event, memory)) {
        expect(sourceOf(signal.trigger)).toBe('rules');
        for (const cue of cuesOf(signal)) expect(today.has(cue), `${cue} by ${signal.trigger}`).toBe(true);
      }
    }
    for (const signal of signalsOfStart(newMemory(start), start)) expect(sourceOf(signal.trigger)).toBe('rules');
  });

  it('an event with no cue of the plan fires none: a removal, a closed opening, experience, a checkpoint', () => {
    const counter = new SoundCounter(start);
    for (const event of theRest()) expect(counter.event(event), event.type).toEqual([]);
    expect(counter.counts()).toEqual({});
  });

  it('a cue that two signals of one moment both name is counted once', () => {
    const signal = signalsOfStart(newMemory(start), start)[0]!;
    const once = cuesOf(signal);
    expect(once.length).toBeGreaterThan(0);
    expect(cuesOfSignals([signal, signal])).toEqual(once);
  });

  it('pairs the clear with the last payout, not the warning field clear or the end of settlement', () => {
    // SOUND.md l.1547, l.1705–1706: the sweep accompanies S023, but a lord has his own stinger at the hit.
    expect(pairing.R029).toEqual([{ trigger: 'bossKilled.last', key: ANY }]);
    expect(pairing.S023).toEqual([{ trigger: 'bossKilled.last', key: 'ordinary' }]);
    expect(cuesOf({ trigger: 'bossKilled.last', key: 'ordinary' })).toEqual(['R029', 'S023']);
    expect(cuesOf({ trigger: 'bossKilled.last', key: 'lord' })).toEqual(['R029']);
  });

  it('the final blow alone identifies a lord through the ring break when no earlier role was told', () => {
    const counter = new SoundCounter(start);
    counter.begin();
    const { events } = madeFor('bossKilled.last', 'lord', start)!;
    const heard = events.map((event) => counter.event(event).filter((cue) => ['D007', 'R029', 'S019', 'S022', 'S023'].includes(cue)));
    expect(heard).toEqual([['D007', 'S022'], [], ['R029']]);
  });

  it('names no source that no trigger comes from (the map\'s row O217: a dead word of the sound\'s files)', () => {
    const dead = TRIGGER_SOURCES.filter((source) => !TRIGGER_NAMES.some((name) => sourceOf(name) === source));
    expect(dead, `a source of src/sound/triggers.ts that no trigger has: ${dead.join(', ')}`).toEqual([]);
  });

  it('the sources of the cues add up, and a count is printed for the report', () => {
    const by = { rules: cuesFrom('rules').length, app: cuesFrom('app').length, scene: cuesFrom('scene').length };
    const only = (source: string) => CUE_IDS.filter((cue) => sourcesOf(cue).join() === source).length;
    console.log(`SOUND cues ${CUE_IDS.length}; with a trigger of today's rules ${by.rules}; waiting ${cuesWaiting().length}: only the app ${only('app')}, only the scene ${only('scene')}, mixed ${cuesWaiting().length - only('app') - only('scene')}`);
    expect(by.rules).toBe(CUES_OF_TODAY.length);
    expect(by.rules + cuesWaiting().length).toBe(CUE_IDS.length);
  });
});

describe('whole runs of the first level', () => {
  const rides = [
    { name: 'the scripted rider', seed: BED_SEEDS[0], everyTick: false },
    { name: 'the rider who steers every tick', seed: BED_SEEDS[0], everyTick: true },
  ];
  for (const r of rides) {
    it(`${r.name}: no cue fires that the list of today does not name, and the count is the same twice`, () => {
      const { events } = ride(r.seed, r.everyTick);
      const counts = cueCounts(events, start);
      const fired = Object.keys(counts);
      expect(fired.length).toBeGreaterThan(0);
      expect(fired.filter((cue) => !today.has(cue))).toEqual([]);
      expect(reachOf(counts).outside).toEqual([]);
      expect(cueCounts(events, start)).toEqual(counts);
      // Every body the rules hit or killed was known to the sound by its spawn: no hit went unheard for want of a body.
      const memory = newMemory(start);
      let unheard = 0;
      for (const event of events) {
        if (event.type === 'enemyHit' && memory.bodies[event.id] === undefined) unheard++;
        signalsOf(event, memory);
      }
      expect(unheard).toBe(0);
      // The loops: each one the ride started is ended by the ride's own events, and none sounds on after the run's end.
      const counter = new SoundCounter(start);
      counter.begin();
      const begun = new Set(counter.loops());
      for (const event of events) for (const cue of counter.event(event)) if (isLoop(cue)) begun.add(cue);
      expect(events.filter((event) => event.type === 'runEnded').length).toBe(1);
      expect(counter.loops()).toEqual([]);
      expect(Object.keys(counter.ended()).sort()).toEqual([...begun].sort());
      expect(counter.counts()).toEqual(counts);
      console.log(`SOUND ride ${r.name}, seed ${r.seed}: ${events.length} events, ${fired.length} cues of ${CUES_OF_TODAY.length} fired; `
        + `${begun.size} loops started and ended, none left sounding: ${[...begun].sort().map((cue) => `${cue} ${counter.ended()[cue]}`).join(', ')}`);
      // The attacks the rules sent: each beat's body and attack are a body and an attack some line of the pairing
      // names (at any beat: a beat no row sounds at, a recovery, is no fault). A name the owner sends another way
      // than the plan's card writes it would be a cue that never sounds.
      const known = knownAttacks();
      const sent = new Set(events.flatMap((event) => (event.type === 'attackBeat' ? [[event.body, event.attack].join(KEY_JOIN)] : [])));
      const unknown = [...sent].filter((word) => !known.has(word) && !known.has([ANY, word.split(KEY_JOIN)[1]].join(KEY_JOIN)));
      console.log(`SOUND ride ${r.name}: ${events.filter((event) => event.type === 'attackBeat').length} beats of attacks sent, of ${sent.size} attacks `
        + `(${[...sent].sort().join(', ')}); ${unknown.length} the pairing does not name`);
      expect(unknown).toEqual([]);
    }, RIDE_MS);
  }
});

describe('the attacks the count knows', () => {
  it('holds the body and the card of every line of an elite form\'s move: the sound plays them, at the rate (the lead\'s order of Dec 5, 2026, 3:30 AM MT)', () => {
    // An elite form's card has no line in the pairing (the regular's cue goes once, low: src/sound/elite.ts); its
    // lines are the data's (views.eliteMoveSounds.cues). A ride where an elite strikes sends the card's name, and
    // the rides above must know it (the enemies' ride of the Gargoyle Hound's Crossing Pair, the map's row O1405).
    const known = knownAttacks();
    const lines = Object.values(eliteLines).flat();
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) expect(line.trigger).toBe('attackBeat');
    const unknown = [...new Set(lines.map((line) => line.key.split(KEY_JOIN).slice(0, 2).join(KEY_JOIN)))].filter((word) => !known.has(word));
    expect(unknown, `attacks of the elite forms' lines the count does not know:\n${unknown.join('\n')}\n`).toEqual([]);
    // And the sound does play each: the signal of the line asks for its cue.
    for (const [cue, pairs] of Object.entries(eliteLines)) for (const pair of pairs) expect(cuesOf({ trigger: pair.trigger, key: pair.key }), `${cue} ${pair.key}`).toContain(cue);
  });
});
