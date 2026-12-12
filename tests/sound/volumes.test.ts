// WHICH VOLUME A CUE FOLLOWS (game-plan/SOUND.md l.207, a PROPOSAL of the plan, a ruling of Project Planner of
// Dec 2, 12:40 PM: "this file adds no setting. The ambience beds, the eight war horns (S009 to S016) and the
// warning drum (S017) follow Effects volume. The reason: a player with Music at 0 and Effects on must still hear
// the boss warning, which is a sound effect (5.6) and a cue that carries meaning (5.9). The looping tracks and the
// 6 stingers (S019, S022, S023, S025, S030, S031) follow Music volume; the moment of each stinger keeps a sound on
// Effects volume (the table in section 7)."; l.178: "ambience follows the Effects slider and sits low in the mix.
// There is no fourth slider."; the settings table, l.200 to l.202).
//
// HIS RULING (the lead's mail cm209 of Dec 12, 2026): "you pick your next piece inside your own folders, with its
// reason in your record, and build on ... the next sweep of your own folders for a rule of the plan that no test
// holds, a failing test first."
//
// READ BEFORE THE TEST (the tree of f306d68d): the engine sends a cue of the music list to the music's volume and
// every other cue to the effects' (src/sound/engine.ts, `voice`), and tests/sound/engine.test.ts holds that of ONE
// track and ONE cue; tests/sound/vary.test.ts holds where a voice sounds into by the music list, not by the plan's
// words. No test said that the horns and the drum, which stand in the list's group of the music, are no rows of
// the music list; none fired every cue of the list; none moved a volume to nothing and read who is still heard.
//
// It types no number of the game and no cue id: the ids are read out of the plan's own words and the data, the
// three settings and their ranges out of the plan's table.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand, and its table of the settings has three volumes, each a setting of the data with
//       the table's start.
//   (B) THE HORNS AND THE DRUM of the plan's words are rows of the sound list and none of the music list; they are
//       every row of the music's group of the list that the music list does not hold; a horn for each land.
//   (C) THE STINGERS of the plan's words are the music list's stingers, all of them; every other row of the music
//       list is a track.
//   (D) EVERY CUE OF THE LIST, fired at an engine that holds the plan's budget: each voice it gets reaches one of
//       the two volumes and never the master past them; a row of the music list the music's, every other the
//       effects': the horns, the drum and the beds among them.
//   (E) MUSIC AT THE BOTTOM OF ITS RANGE, Effects as the plan starts it: what the horns, the drum, the beds and
//       every other effect follow is not moved and is more than nothing; what a track or a stinger follows is
//       nothing. The other way round with Effects at the bottom; with the master there, all is nothing.
//   (F) NO FOURTH: the engine makes at its tap as many volumes as the plan's table has, the levels it is handed
//       are those three, and each alone moves one volume, no two the same.
//   (G) THE MOMENT OF EACH STINGER KEEPS A SOUND ON EFFECTS VOLUME: the music list names, beside each stinger, the
//       cues of its moment; they are rows of the sound list and none of the music list, and for every line of the
//       pairing that fires the stinger one of them is fired by a line of the same trigger that holds its key.
//
// PICKS, each the reading easiest to undo, for the first listening stop; they go on from the thirty-one of
// tests/sound/one-track.test.ts:
//  32. "FOLLOWS" a volume: the voice sounds into that volume's node, through a volume of its own or not, and that
//      node into the master. What it follows is read as the product of the two.
//  33. "THE MOMENT OF EACH STINGER": the cues the music list's column `beside` names for it (the table in section
//      7), and "keeps a sound": one of them at each line of the stinger, by the pairing's lines. Whether the app
//      sends that line is another test's (tests/sound/callers.test.ts).
//  34. "THE AMBIENCE BEDS": the loops that are no effect voice and no row of the music list (the budget's own
//      reading, src/sound/budget.ts, `factsOf`).
//
// NOT HELD, each said: how loud anything is by ear (nothing is heard; ElevenLabs is 0); "sits low in the mix"
// (the plan gives it no number); whether the settings screen hands the engine its three levels (the app's).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { musicList, settingNumber, soundCues } from '../../src/data/index';
import { ANY, CUE_IDS, KEY_JOIN, LOOP_CUES, SoundEngine, factsOf, isLoop, isTrack, pairing, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, SoundLevels, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.207, l.178), the ids of each read out of them. */
const NO_SETTING = 'this file adds no setting';
const EFFECTS_WORDS = /The ambience beds, the \w+ war horns \(([A-Z]\d+) to ([A-Z]\d+)\) and the warning drum \(([A-Z]\d+)\) follow Effects volume/;
const MUSIC_WORDS = /The looping tracks and the (\d+) stingers \(([A-Z\d, ]+)\) follow Music volume; the moment of each stinger keeps a sound on Effects volume/;
const REASON = 'a player with Music at 0 and Effects on must still hear the boss warning';
const NO_FOURTH = 'ambience follows the Effects slider and sits low in the mix. There is no fourth slider.';
/** A row of the plan's table of the settings that is a volume: its name, its key, its start, its range. */
const VOLUME_ROW = /^\| (\w+) volume \| `(\w+)` \| (\d+) \| (\d+) to (\d+), step (\d+) \|/gm;

interface Slider { name: string; key: string; start: number; bottom: number; top: number }
const SLIDERS: Slider[] = [...PLAN.matchAll(VOLUME_ROW)].map(([, name, key, start, bottom, top]) => (
  { name: name!, key: key!, start: Number(start), bottom: Number(bottom), top: Number(top) }
));
const slider = (name: string): Slider => SLIDERS.find((row) => row.name === name)!;
/** The level of the engine that each volume of the plan's table is: this file's own reading of the three. */
const LEVEL_OF: Readonly<Record<string, keyof SoundLevels>> = { Master: 'masterPct', Music: 'musicPct', Effects: 'sfxPct' };

const rows = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;
const music = musicList as unknown as Readonly<Record<string, Record<string, string | number | null>>>;
const LIST = Object.keys(rows);
const wordOf = (cue: string, column: string): string => String(rows[cue]?.[column] ?? '');

/** The plan's ids. */
const [, FIRST_HORN, LAST_HORN, DRUM] = EFFECTS_WORDS.exec(PLAN) ?? [];
const [, STINGER_COUNT, STINGER_IDS] = MUSIC_WORDS.exec(PLAN) ?? [];
/** The horns: the rows of the list from the first the plan names to the last, in the list's order. */
const HORNS = LIST.slice(LIST.indexOf(FIRST_HORN ?? ''), LIST.indexOf(LAST_HORN ?? '') + 1);
const PLAN_STINGERS = (STINGER_IDS ?? '').split(', ');
/** The word of the music list's column `kind` for a stinger; the words a horn's and the drum's name hold. */
const STINGER_KIND = 'stinger';
const HORN_NAME = 'war horn';
const DRUM_NAME = 'warning drum';
/** The start of a horn's name: its land. */
const LAND_OF_NAME = /^(LA\d+) /;
/** The beds (pick 34). */
const BEDS = LOOP_CUES.filter((cue) => !factsOf(cue).effect && !(cue in musicList));
/** A cue id as the lists write one. */
const CUE_ID = /\b[A-Z]\d{3}\b/g;

/** A made reading of the audio context's own time, in seconds, and a made step of it longer than every time of the plan's budget. */
const NOW_S = 12;
const LONG_S = 50;
/** The three volumes the engine makes at its tap, in the order it makes them: the master, the effects, the music. */
const MASTER = 0;
const FULL = 1;
/** One and none: counts of a test, not numbers of the game. */
const ONE = 1;
const NONE = 0;

interface FakeGain extends GainLike { to: unknown[] }
interface FakeSource extends SourceLike { to: unknown[] }

/** A context with no filter and no limiter: the engine then makes its three volumes and nothing beside them. */
class FakeContext implements ContextLike {
  state = 'running';
  currentTime = NOW_S;
  readonly destination = {};
  readonly gains: FakeGain[] = [];
  readonly sources: FakeSource[] = [];
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const gain: FakeGain = { gain: { value: FULL }, to: [], connect(to) { this.to.push(to); return to; } };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = { buffer: null, loop: false, to: [], connect(to) { this.to.push(to); return to; }, start() {}, stop() {} };
    this.sources.push(source);
    return source;
  }
}

/** An engine after its tap with a buffer for every cue, holding the plan's levels and the plan's budget. */
function engine() {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context);
  sound.tap();
  const made = context.gains.length;
  for (const cue of CUE_IDS) sound.hold(cue, { cue });
  const [master, sfx, tracks] = context.gains as [FakeGain, FakeGain, FakeGain];
  const buses = context.gains.slice(NONE, made);
  /** The volume a voice sounds into: through the volumes of its own to the first of the engine's. */
  const into = (source: FakeSource): { bus: unknown; steps: number } => {
    let at: unknown = source.to[NONE];
    let steps = NONE;
    while (!buses.includes(at as FakeGain) && context.gains.includes(at as FakeGain)) {
      at = (at as FakeGain).to[NONE];
      steps++;
    }
    return { bus: at, steps };
  };
  /** The voices one firing of a cue gets, well after the one before; each has played out when this returns. */
  const voices = (cue: string): FakeSource[] => {
    context.currentTime += LONG_S;
    const before = context.sources.length;
    expect(sound.fire(cue), cue).toBe(true);
    const got = context.sources.slice(before);
    if (isLoop(cue)) sound.stop(cue);
    for (const source of got) source.onended?.(undefined as never);
    return got;
  };
  /** What a volume of the engine's lets through to the master's end (pick 32). */
  const follows = (bus: FakeGain): number => bus.gain.value * (bus === master ? FULL : master.gain.value);
  return { sound, context, master, sfx, tracks, buses, made, into, voices, follows };
}

/** True where a line's key holds another's: each part the same, or any. */
const holds = (wide: string, narrow: string): boolean => {
  const [a, b] = [wide.split(KEY_JOIN), narrow.split(KEY_JOIN)];
  return a.length === b.length && a.every((part, nth) => part === ANY || part === b[nth]);
};

describe('the plan\'s words of the volume a cue follows', () => {
  it('(A) the plan\'s words stand, and its table has three volumes, each a setting of the data with the table\'s start', () => {
    expect(PLAN).toContain(NO_SETTING);
    expect(PLAN).toMatch(EFFECTS_WORDS);
    expect(PLAN).toMatch(MUSIC_WORDS);
    expect(PLAN).toContain(REASON);
    expect(PLAN).toContain(NO_FOURTH);
    expect(SLIDERS.map((row) => row.name).sort()).toEqual(Object.keys(LEVEL_OF).sort());
    const levels = planLevels();
    for (const row of SLIDERS) {
      expect(settingNumber(row.key as Parameters<typeof settingNumber>[0]), row.key).toBe(row.start);
      expect(levels[LEVEL_OF[row.name]!], row.key).toBe(row.start);
      expect(row.bottom, row.key).toBeLessThan(row.start);
      expect(row.start, row.key).toBeLessThanOrEqual(row.top);
    }
  });

  it('(B) the horns and the drum are rows of the sound list and none of the music list: every row of the music\'s group that the music list does not hold', () => {
    expect(HORNS.length).toBeGreaterThan(ONE);
    expect(HORNS[NONE]).toBe(FIRST_HORN);
    expect(HORNS.at(-ONE)).toBe(LAST_HORN);
    for (const cue of [...HORNS, DRUM!]) {
      expect(CUE_IDS, cue).toContain(cue);
      expect(cue in musicList, cue).toBe(false);
      expect(isTrack(cue), cue).toBe(false);
    }
    for (const horn of HORNS) expect(wordOf(horn, 'name').toLowerCase(), horn).toContain(HORN_NAME);
    expect(wordOf(DRUM!, 'name').toLowerCase()).toContain(DRUM_NAME);
    // A horn for each land, no land twice.
    const lands = HORNS.map((horn) => LAND_OF_NAME.exec(wordOf(horn, 'name'))?.[ONE]);
    expect(lands.every((land) => land !== undefined)).toBe(true);
    expect(new Set(lands).size).toBe(HORNS.length);
    // The list's group of the music: the group of its tracks. What of it the music list does not hold.
    const groups = new Set(Object.keys(music).map((cue) => wordOf(cue, 'group')));
    expect(groups.size).toBe(ONE);
    const beside = LIST.filter((cue) => groups.has(wordOf(cue, 'group')) && !(cue in musicList));
    expect(beside).toEqual([...HORNS, DRUM]);
    console.log(`volumes: ${HORNS.length} horns (${FIRST_HORN} to ${LAST_HORN}) and the drum ${DRUM} stand in the list's group ${[...groups].join()} and in no row of the music list; ${BEDS.length} beds`);
  });

  it('(C) the stingers of the plan\'s words are the music list\'s stingers, all of them; every other row of it is a track', () => {
    const stingers = Object.keys(music).filter((cue) => music[cue]!['kind'] === STINGER_KIND);
    expect(PLAN_STINGERS.length).toBe(Number(STINGER_COUNT));
    expect(stingers).toEqual(PLAN_STINGERS);
    for (const cue of Object.keys(music)) {
      expect(CUE_IDS, cue).toContain(cue);
      expect(isTrack(cue), cue).toBe(!stingers.includes(cue));
    }
    expect(BEDS.length).toBeGreaterThan(NONE);
    for (const bed of BEDS) expect(isLoop(bed) && !(bed in musicList), bed).toBe(true);
  });
});

describe('an engine that holds the plan\'s budget sends each cue to the volume the plan says', () => {
  it('(D) every cue of the list: each voice reaches one of the two volumes, a row of the music list the music\'s and every other the effects\'', () => {
    const { voices, into, sfx, tracks, master, buses, context } = engine();
    const count = { music: NONE, effects: NONE, voices: NONE };
    for (const cue of CUE_IDS) {
      const got = voices(cue);
      expect(got.length, cue).toBeGreaterThanOrEqual(ONE);
      for (const source of got) {
        expect(source.to.length, cue).toBe(ONE);
        const { bus } = into(source);
        expect(bus === master, cue).toBe(false);
        expect(bus === context.destination, cue).toBe(false);
        expect(bus, cue).toBe(cue in musicList ? tracks : sfx);
        count.voices++;
      }
      if (cue in musicList) count.music++;
      else count.effects++;
    }
    // The two volumes sound into the master and nowhere else; the master is the end of both.
    expect(buses.length).toBe(SLIDERS.length);
    expect(sfx.to).toEqual([master]);
    expect(tracks.to).toEqual([master]);
    expect(master.to).toEqual([context.destination]);
    expect(count.music).toBe(Object.keys(music).length);
    expect(count.music + count.effects).toBe(CUE_IDS.length);
    console.log(`volumes: ${CUE_IDS.length} cues fired, ${count.voices} voices: ${count.music} cues into the music's volume, ${count.effects} into the effects'`);
  });

  it('(D) the horns, the drum and the beds sound into the effects\' volume; the tracks and the stingers into the music\'s', () => {
    const { voices, into, sfx, tracks } = engine();
    for (const cue of [...HORNS, DRUM!, ...BEDS]) for (const source of voices(cue)) expect(into(source).bus, cue).toBe(sfx);
    for (const cue of Object.keys(music)) for (const source of voices(cue)) expect(into(source).bus, cue).toBe(tracks);
  });

  it('(E) Music at the bottom of its range: the horns, the drum, the beds and every effect are heard as before, a track and a stinger not at all; and the other way round', () => {
    const { sound, sfx, tracks, follows } = engine();
    const plan = planLevels();
    const before = { effects: follows(sfx), music: follows(tracks) };
    expect(before.effects).toBeGreaterThan(NONE);
    expect(before.music).toBeGreaterThan(NONE);
    // "a player with Music at 0 and Effects on must still hear the boss warning".
    sound.setLevels({ ...plan, [LEVEL_OF['Music']!]: slider('Music').bottom });
    expect(follows(tracks)).toBe(NONE);
    expect(follows(sfx)).toBe(before.effects);
    // The other way round: `Background music off, sound effects on` has its mirror.
    sound.setLevels({ ...plan, [LEVEL_OF['Effects']!]: slider('Effects').bottom });
    expect(follows(sfx)).toBe(NONE);
    expect(follows(tracks)).toBe(before.music);
    // The master scales all game audio together.
    sound.setLevels({ ...plan, [LEVEL_OF['Master']!]: slider('Master').bottom });
    expect(follows(sfx)).toBe(NONE);
    expect(follows(tracks)).toBe(NONE);
    sound.setLevels(plan);
    expect(follows(sfx)).toBe(before.effects);
    expect(follows(tracks)).toBe(before.music);
  });

  it('(F) no fourth: the engine makes as many volumes at its tap as the plan\'s table has; its levels are those three and each alone moves one volume', () => {
    const { sound, buses, made } = engine();
    expect(made).toBe(SLIDERS.length);
    const plan = planLevels();
    expect(Object.keys(plan).sort()).toEqual(Object.values(LEVEL_OF).sort());
    const read = (): number[] => buses.map((bus) => bus.gain.value);
    const moved = new Set<number>();
    for (const row of SLIDERS) {
      sound.setLevels(plan);
      const before = read();
      sound.setLevels({ ...plan, [LEVEL_OF[row.name]!]: row.bottom });
      const after = read();
      const turned = before.map((value, nth) => (value === after[nth] ? -ONE : nth)).filter((nth) => nth >= NONE);
      expect(turned.length, row.name).toBe(ONE);
      expect(after[turned[NONE]!], row.name).toBe(NONE);
      moved.add(turned[NONE]!);
    }
    expect(moved.size).toBe(SLIDERS.length);
    expect(moved.has(MASTER)).toBe(true);
  });
});

describe('the moment of each stinger keeps a sound on Effects volume', () => {
  it('(G) the cues the music list names beside a stinger are rows of the sound list, none of the music list, and one of them is fired at each line of the stinger', () => {
    const { voices, into, sfx } = engine();
    const said: string[] = [];
    for (const stinger of PLAN_STINGERS) {
      const named = [...String(music[stinger]!['beside'] ?? '').matchAll(CUE_ID)].map(([id]) => id).filter((id) => id !== stinger);
      expect(named.length, stinger).toBeGreaterThanOrEqual(ONE);
      for (const cue of named) {
        expect(CUE_IDS, `${stinger}: ${cue}`).toContain(cue);
        expect(cue in musicList, `${stinger}: ${cue}`).toBe(false);
        for (const source of voices(cue)) expect(into(source).bus, `${stinger}: ${cue}`).toBe(sfx);
      }
      const lines = pairing[stinger] ?? [];
      expect(lines.length, stinger).toBeGreaterThanOrEqual(ONE);
      for (const line of lines) {
        const beside = named.filter((cue) => (pairing[cue] ?? []).some((other) => other.trigger === line.trigger && holds(other.key, line.key)));
        expect(beside.length, `${stinger} at ${line.trigger} ${line.key}: none of ${named.join(', ')} is fired there`).toBeGreaterThanOrEqual(ONE);
        said.push(`${stinger} at ${line.trigger}${line.key === '' ? '' : ` ${line.key}`}: ${beside.join(', ')}`);
      }
    }
    console.log(`volumes: the moment of each stinger keeps a sound on Effects volume: ${said.join('; ')}`);
  });
});
