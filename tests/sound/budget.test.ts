// How many sounds play at once, and which wins (game-plan/SOUND.md section 5.4, l.159 to l.172).
// HIS RULING (the lead's mail of Dec 5, 2026, 2:30 PM MT): "The voice budget of game-plan/SOUND.md 5.4 (l.164 to
// l.170): YES, built after SOUND 35, every number read from the data by name, none typed in code."
//
// The engine is handed its budget (src/sound/budget.ts, SoundBudget). EVERY NUMBER OF THE BUDGET HERE IS A MADE ONE
// OF THIS FILE, NOT THE PLAN'S, and each differs from the plan's own so that no test stands on the plan's number by
// chance: the plan's are read by name where the data has their rows.
import { describe, expect, it, vi } from 'vitest';
import { musicList, soundCues } from '../../src/data/index';
import { CUE_IDS, CUT_CUES, LOOP_CUES, PRIORITY_GROUPS, SoundEngine, factsOf, isLoop, pairing, planLevels, sameCapOf } from '../../src/sound/index';
import type { ContextLike, CueFacts, GainLike, PriorityGroup, SoundBudget, SourceLike } from '../../src/sound/index';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

/** A made budget: any numbers over nothing, none the plan's own. */
const MADE = {
  effectVoices: 6,
  sameWeapon: 2,
  sameEnemy: 3,
  sameInterface: 2,
  hitVoices: 4,
  onceWindowS: 0.25,
  gemTicksPerS: 2,
  mountEffects: 2,
} as const satisfies SoundBudget;

/** A made reading of the audio context's own time, in seconds, and a step longer than every window of the made budget. */
const NOW_S = 12;
const LONG_S = 5;
/** A step inside the made window of one play, and one outside it but inside the made time between two gem ticks. */
const INSIDE_S = MADE.onceWindowS / 2;
const BETWEEN_S = (MADE.onceWindowS + 1 / MADE.gemTicksPerS) / 2;

interface FakeGain extends GainLike { to: unknown[] }
interface FakeSource extends SourceLike { to: unknown[]; started: number; stops: (number | undefined)[]; cue?: string }

/** A stand-in for the browser's audio context, with a time of its own that a test sets. */
class FakeContext implements ContextLike {
  state = 'running';
  currentTime: number | undefined = NOW_S;
  readonly destination = { name: 'destination' };
  readonly gains: FakeGain[] = [];
  readonly sources: FakeSource[] = [];
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const gain: FakeGain = { gain: { value: 1 }, to: [], connect(to) { this.to.push(to); return to; } };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, to: [], started: 0, stops: [],
      connect(to) { this.to.push(to); return to; }, start() { this.started++; }, stop(at?: number) { this.stops.push(at); },
    };
    this.sources.push(source);
    return source;
  }
}

/** A buffer that names its cue, so that a voice can be told by what it plays. */
const bufferOf = (cue: string) => ({ cue });

function engine(budget: SoundBudget = MADE) {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  for (const cue of CUE_IDS) sound.hold(cue, bufferOf(cue));
  /** Fires a cue a step of the context's time after the last, so that no window of the budget holds it. */
  const later = (cue: string): boolean => {
    context.currentTime = (context.currentTime ?? NOW_S) + LONG_S;
    return sound.fire(cue);
  };
  /** The cues of the voices that sound: started, not stopped, not played out. */
  const sounding = (): string[] => context.sources.filter((source) => source.stops.length === 0 && !over.has(source)).map((source) => (source.buffer as { cue: string }).cue);
  const over = new Set<FakeSource>();
  /** The browser says a voice has played out. */
  const playOut = (source: FakeSource): void => {
    over.add(source);
    source.onended?.({} as never);
  };
  return { sound, context, later, sounding, playOut };
}

const once = CUE_IDS.filter((cue) => !isLoop(cue) && !CUT_CUES.includes(cue));
const where = (test: (facts: CueFacts) => boolean): string[] => once.filter((cue) => test(factsOf(cue)));
/** The cues played once of a group of priority that no cap of a kind holds: only the cap of all the effects does. */
const plainOf = (group: PriorityGroup): string[] => where((facts) => facts.group === group && facts.same === null && facts.effect && !facts.hurt && !facts.gem && !facts.mount && !facts.flood);

const weapons = where((facts) => facts.same === 'weapon');
const families = where((facts) => facts.same === 'enemy');
const presses = where((facts) => facts.same === 'interface');
const hits = where((facts) => facts.same === 'hit');
const hurts = where((facts) => facts.hurt);
const gems = where((facts) => facts.gem);
const floods = where((facts) => facts.flood);
const mounts = where((facts) => facts.mount);
const lords = plainOf('elites, bosses and lords');
const rewards = plainOf('rewards');
const pickups = plainOf('pickups');
const airs = plainOf('ambience');
const horns = where((facts) => facts.group === 'warnings and hurt' && facts.effect && !facts.hurt);
const effectLoops = LOOP_CUES.filter((cue) => factsOf(cue).effect);
const beds = LOOP_CUES.filter((cue) => !factsOf(cue).effect && !(cue in musicList));
const tracks = Object.keys(musicList).filter((cue) => CUE_IDS.includes(cue));
/** How many tracks of the music sound at once: a count of a test, the plan's "one track plays at a time" (l.184). */
const ONE_TRACK = 1;

describe('what a cue is to the budget', () => {
  it('every cue of the list has a group of priority, one of the plan\'s seven, and every group of the seven has cues', () => {
    const count: Record<string, number> = {};
    for (const cue of CUE_IDS) {
      const facts = factsOf(cue);
      expect(PRIORITY_GROUPS).toContain(facts.group);
      expect(facts.place).toBe(PRIORITY_GROUPS.indexOf(facts.group));
      count[facts.group] = (count[facts.group] ?? 0) + 1;
    }
    for (const group of PRIORITY_GROUPS) expect(count[group] ?? 0, group).toBeGreaterThan(0);
    console.log(`sound budget, cues by group of priority: ${PRIORITY_GROUPS.map((group) => `${group} ${count[group]}`).join('; ')}`);
  });

  it('the list has cues of every kind the budget caps, the hurt sound, a gem tick, mount effects, loops of the effects and beds', () => {
    for (const [name, list] of Object.entries({ weapons, families, presses, hits, hurts, gems, mounts, lords, rewards, pickups, airs, horns, effectLoops, beds, tracks })) {
      expect(list.length, name).toBeGreaterThan(0);
    }
    console.log(`sound budget, cues played once: weapon ${weapons.length}; enemy family ${families.length}; interface ${presses.length}; hit rows ${hits.length}; hurt ${hurts.join(' ')}; gem ticks ${gems.join(' ')}; mount effects ${mounts.length}`);
  });

  it('the hurt sound is a cue of a hit on the knight and stands in the first group; a hit row is a cue of a hit on an enemy; a gem tick is a cue of a collected gem', () => {
    for (const cue of hurts) {
      expect(pairing[cue]!.some((pair) => pair.trigger === 'riderHit'), cue).toBe(true);
      expect(factsOf(cue).place, cue).toBe(0);
    }
    for (const cue of hits) expect(pairing[cue]!.some((pair) => pair.trigger.startsWith('enemyHit')), cue).toBe(true);
    for (const cue of gems) expect(pairing[cue]!.every((pair) => pair.trigger.startsWith('pickupCollected')), cue).toBe(true);
  });

  it('a mount effect is played once, the music and an ambience loop are no effect voices, and every other voice is one', () => {
    for (const cue of mounts) expect(isLoop(cue), cue).toBe(false);
    // The map's row O4477: the list above is drawn from the cues that do not loop, so that ask cannot fall; the
    // budget itself is asked here, over every loop of the list: it calls none a mount effect.
    for (const cue of LOOP_CUES) expect(factsOf(cue).mount, cue).toBe(false);
    for (const cue of CUE_IDS) {
      const bed = isLoop(cue) && factsOf(cue).group === 'ambience';
      expect(factsOf(cue).effect, cue).toBe(!(cue in musicList) && !bed);
    }
  });

  it('a kind has the cap the budget hands for it, and none where the budget has none', () => {
    expect(sameCapOf('weapon', MADE)).toBe(MADE.sameWeapon);
    expect(sameCapOf('enemy', MADE)).toBe(MADE.sameEnemy);
    expect(sameCapOf('interface', MADE)).toBe(MADE.sameInterface);
    expect(sameCapOf('hit', MADE)).toBe(MADE.hitVoices);
    expect(sameCapOf(null, MADE)).toBeUndefined();
    expect(sameCapOf('weapon', {})).toBeUndefined();
  });

  it('a cue of a group the table does not hold is thrown, not placed in silence', () => {
    expect(() => factsOf('no cue of the list')).toThrow(/no group of priority/);
    expect(Object.keys(soundCues).length).toBe(CUE_IDS.length);
  });
});

describe('with no budget handed nothing is held', () => {
  it('every firing of a cue is a voice, as it was', () => {
    const { sound, context } = engine({});
    const cue = weapons[0]!;
    const many = MADE.effectVoices * MADE.effectVoices;
    for (let n = 0; n < many; n++) expect(sound.fire(cue)).toBe(true);
    expect(context.sources.length).toBe(many);
    expect(context.sources.every((source) => source.stops.length === 0)).toBe(true);
    // A voice of a cue no moment cuts short is not kept: the engine hears nothing of its end.
    expect(context.sources.every((source) => (source.onended ?? null) === null)).toBe(true);
  });
});

describe('of the same sound at once', () => {
  for (const [kind, list, cap] of [['a weapon', weapons, MADE.sameWeapon], ['an enemy family', families, MADE.sameEnemy], ['an interface sound', presses, MADE.sameInterface], ['a hit row', hits, MADE.hitVoices]] as const) {
    it(`${kind}: a new play over the cap replaces the oldest, which stops at once`, () => {
      const { later, context, sounding } = engine({ ...MADE, effectVoices: undefined });
      const cue = list[0]!;
      for (let n = 0; n < cap; n++) expect(later(cue)).toBe(true);
      expect(context.sources.every((source) => source.stops.length === 0)).toBe(true);
      expect(later(cue)).toBe(true);
      expect(context.sources.length).toBe(cap + 1);
      expect(context.sources.map((source) => source.stops.length)).toEqual([1, ...Array.from({ length: cap }, () => 0)]);
      expect(context.sources[0]!.stops).toEqual([undefined]);
      expect(sounding().length).toBe(cap);
    });
  }

  it('the cap is of one sound: another sound of the same kind is not counted with it', () => {
    const { later, context } = engine({ ...MADE, effectVoices: undefined });
    for (let n = 0; n < MADE.sameWeapon; n++) later(weapons[0]!);
    expect(later(weapons[1]!)).toBe(true);
    expect(context.sources.every((source) => source.stops.length === 0)).toBe(true);
  });

  it('a voice that has played out holds no place: the next play replaces none', () => {
    const { later, context, playOut } = engine({ ...MADE, effectVoices: undefined });
    const cue = weapons[0]!;
    for (let n = 0; n < MADE.sameWeapon; n++) later(cue);
    playOut(context.sources[0]!);
    expect(later(cue)).toBe(true);
    expect(context.sources.every((source) => source.stops.length === 0)).toBe(true);
    expect(later(cue)).toBe(true);
    expect(context.sources.map((source) => source.stops.length)).toEqual([0, 1, 0, 0]);
  });

  it('a sound of a group the plan names no kind for has no cap of its own', () => {
    const { later, context } = engine({ ...MADE, effectVoices: undefined });
    const many = MADE.effectVoices * MADE.effectVoices;
    for (let n = 0; n < many; n++) expect(later(lords[0]!)).toBe(true);
    expect(context.sources.every((source) => source.stops.length === 0)).toBe(true);
  });
});

describe('one play inside the window', () => {
  it('a cue fired again inside the window plays once; after the window it plays again', () => {
    const { sound, context } = engine();
    const cue = lords[0]!;
    expect(sound.fire(cue)).toBe(true);
    expect(sound.fire(cue)).toBe(false);
    context.currentTime = NOW_S + INSIDE_S;
    expect(sound.fire(cue)).toBe(false);
    expect(context.sources.length).toBe(1);
    context.currentTime = NOW_S + MADE.onceWindowS;
    expect(sound.fire(cue)).toBe(true);
    expect(context.sources.length).toBe(2);
    expect(context.sources.every((source) => source.stops.length === 0)).toBe(true);
  });

  it('the window is of one sound: two sounds of one moment both play', () => {
    const { sound } = engine();
    expect(sound.fire(lords[0]!)).toBe(true);
    expect(sound.fire(lords[1]!)).toBe(true);
  });

  it('the moves of a moment that name a cue the window holds start no voice for it', () => {
    const { sound, context } = engine();
    sound.hear({ end: [], fire: [lords[0]!] });
    sound.hear({ end: [], fire: [lords[0]!, lords[1]!] });
    expect(context.sources.map((source) => (source.buffer as { cue: string }).cue)).toEqual([lords[0], lords[1]]);
  });

  it('a firing that started no voice (a cover) opens no window', () => {
    const { sound } = engine();
    sound.cover();
    expect(sound.fire(lords[0]!)).toBe(false);
    sound.uncover();
    expect(sound.fire(lords[0]!)).toBe(true);
  });

  it('a browser whose context tells no time holds no window, and the caps of voices stand', () => {
    const { sound, context, sounding } = engine();
    context.currentTime = undefined;
    const cue = weapons[0]!;
    for (let n = 0; n <= MADE.sameWeapon; n++) expect(sound.fire(cue)).toBe(true);
    expect(sounding().length).toBe(MADE.sameWeapon);
  });
});

describe('the gem tick', () => {
  it('is held to the budget\'s ticks a second: a tick sooner than that after the last starts no voice', () => {
    const { sound, context } = engine();
    const cue = gems[0]!;
    expect(sound.fire(cue)).toBe(true);
    context.currentTime = NOW_S + BETWEEN_S;
    expect(sound.fire(cue)).toBe(false);
    context.currentTime = NOW_S + 1 / MADE.gemTicksPerS;
    expect(sound.fire(cue)).toBe(true);
    expect(context.sources.length).toBe(2);
  });

  it('another sound is not held to it', () => {
    const { sound, context } = engine();
    const cue = pickups[0]!;
    expect(sound.fire(cue)).toBe(true);
    context.currentTime = NOW_S + BETWEEN_S;
    expect(sound.fire(cue)).toBe(true);
  });
});

describe('a flood of gems is one sound (game-plan/SOUND.md l.170)', () => {
  it('the flood is one row of the list: a pickup\'s, played once, no gem tick, and its row says many gems reach the knight', () => {
    expect(floods.length).toBe([floods[0]].length);
    const cue = floods[0]!;
    const facts = factsOf(cue);
    expect(facts.gem).toBe(false);
    expect(facts.group).toBe(factsOf(gems[0]!).group);
    expect(isLoop(cue)).toBe(false);
    // The map's row O4477: the flood above is drawn from the cues that do not loop, so that ask cannot fall; the
    // budget itself is asked here, over every row of the list it calls a flood: none loops.
    for (const other of CUE_IDS) if (factsOf(other).flood) expect(isLoop(other), other).toBe(false);
    expect(String(soundCues[cue as keyof typeof soundCues]?.plays_when)).toMatch(/many gems reach the knight/i);
    for (const other of CUE_IDS) if (other !== cue) expect(factsOf(other).flood, other).toBe(false);
    console.log(`sound budget, the flood of gems: ${floods.join(' ')}; the gem ticks it holds: ${gems.join(' ')}`);
  });

  it('while the flood sounds no gem tick starts a voice, however long after the last tick', () => {
    const { later, sounding } = engine();
    expect(later(floods[0]!)).toBe(true);
    for (const cue of gems) expect(later(cue), cue).toBe(false);
    expect(sounding()).toEqual([floods[0]]);
  });

  it('when the flood has played out the ticks sound again', () => {
    const { later, context, playOut, sounding } = engine();
    expect(later(floods[0]!)).toBe(true);
    expect(later(gems[0]!)).toBe(false);
    playOut(context.sources[0]!);
    expect(later(gems[0]!)).toBe(true);
    expect(sounding()).toEqual([gems[0]]);
  });

  it('of two floods the ticks wait for the last to play out', () => {
    const { later, context, playOut } = engine();
    expect(later(floods[0]!)).toBe(true);
    expect(later(floods[0]!)).toBe(true);
    playOut(context.sources[0]!);
    expect(later(gems[0]!)).toBe(false);
    playOut(context.sources[1]!);
    expect(later(gems[0]!)).toBe(true);
  });

  it('a tick that sounds when the flood comes sounds on, and another sound is not held by the flood', () => {
    const { later, context, sounding } = engine();
    expect(later(gems[0]!)).toBe(true);
    expect(later(floods[0]!)).toBe(true);
    expect(context.sources.every((source) => source.stops.length === 0)).toBe(true);
    expect(later(pickups[0]!)).toBe(true);
    expect(sounding()).toEqual([gems[0], floods[0], pickups[0]]);
  });

  it('a budget that hands no ticks a second holds no flood either: the two are one sentence of the plan', () => {
    const { later } = engine({ ...MADE, gemTicksPerS: undefined });
    expect(later(floods[0]!)).toBe(true);
    expect(later(gems[0]!)).toBe(true);
    const bare = engine({ effectVoices: MADE.effectVoices });
    expect(bare.later(floods[0]!)).toBe(true);
    expect(bare.later(gems[0]!)).toBe(true);
  });

  it('with the ticks a second alone handed, and nothing counted, the flood still holds the ticks', () => {
    const { later, context, playOut } = engine({ gemTicksPerS: MADE.gemTicksPerS });
    expect(later(floods[0]!)).toBe(true);
    expect(later(gems[0]!)).toBe(false);
    playOut(context.sources[0]!);
    expect(later(gems[0]!)).toBe(true);
  });
});

describe('the mount effects', () => {
  it('sound at most as many at once as the budget hands, whatever sounds they are: a new one replaces the oldest', () => {
    const { later, context, sounding } = engine({ ...MADE, effectVoices: undefined });
    const some = mounts.slice(0, MADE.mountEffects + 1);
    expect(some.length).toBe(MADE.mountEffects + 1);
    for (const cue of some) expect(later(cue)).toBe(true);
    expect(context.sources.map((source) => source.stops.length)).toEqual([1, ...Array.from({ length: MADE.mountEffects }, () => 0)]);
    expect(sounding()).toEqual(some.slice(1));
  });

  it('the hurt sound is none of them', () => {
    const { later, context } = engine({ ...MADE, effectVoices: undefined });
    for (const cue of mounts.slice(0, MADE.mountEffects)) later(cue);
    expect(later(hurts[0]!)).toBe(true);
    expect(context.sources.every((source) => source.stops.length === 0)).toBe(true);
  });
});

describe('all the effect voices', () => {
  /** Starts `n` voices of the cues of a list, one after the other, round the list where it is shorter. The cues, in order. */
  const fill = (later: (cue: string) => boolean, list: readonly string[], n: number, from = 0): string[] => {
    const some = Array.from({ length: n }, (_, i) => list[(from + i) % list.length]!);
    for (const cue of some) expect(later(cue), cue).toBe(true);
    return some;
  };

  it('are at most as many as the budget hands: a new play takes the oldest voice of its own group', () => {
    const { later, sounding, sound } = engine();
    const some = fill(later, lords, MADE.effectVoices);
    expect(sound.effects).toBe(MADE.effectVoices);
    const next = lords[MADE.effectVoices % lords.length]!;
    expect(later(next)).toBe(true);
    expect(sounding()).toEqual([...some.slice(1), next]);
    expect(sound.effects).toBe(MADE.effectVoices);
  });

  it('a higher group takes a voice from the lowest group that sounds, the oldest of it, though a younger voice of a higher one sounds too', () => {
    const { later, sounding } = engine();
    const low = fill(later, pickups, 2);
    const mid = fill(later, lords, MADE.effectVoices - 2);
    expect(later(rewards[0]!)).toBe(true);
    expect(sounding()).toEqual([low[1], ...mid, rewards[0]]);
  });

  it('a lower group never takes a voice from a higher one: its play starts no voice', () => {
    const { later, sounding, context } = engine();
    const some = fill(later, lords, MADE.effectVoices);
    expect(later(pickups[0]!)).toBe(false);
    expect(later(airs[0]!)).toBe(false);
    expect(sounding()).toEqual(some);
    expect(context.sources.length).toBe(MADE.effectVoices);
  });

  it('the hurt sound always wins: it takes a voice of the first group itself, and no voice takes the hurt sound\'s', () => {
    const { later, sounding } = engine();
    const some = fill(later, horns, MADE.effectVoices);
    expect(later(hurts[0]!)).toBe(true);
    expect(sounding()).toEqual([...some.slice(1), hurts[0]]);
    // The house is all horns but the hurt sound: a horn takes the oldest horn, never the hurt sound.
    fill(later, horns, MADE.effectVoices, MADE.effectVoices);
    expect(sounding()).toContain(hurts[0]);
    expect(sounding().length).toBe(MADE.effectVoices);
  });

  it('a voice that has played out holds no place', () => {
    const { later, sounding, context, playOut, sound } = engine();
    const some = fill(later, lords, MADE.effectVoices);
    playOut(context.sources[0]!);
    expect(sound.effects).toBe(MADE.effectVoices - 1);
    expect(later(pickups[0]!)).toBe(true);
    expect(sounding()).toEqual([...some.slice(1), pickups[0]]);
  });

  it('the music and an ambience bed are beside them: they take no place and none takes theirs', () => {
    const { later, sound, context } = engine();
    expect(sound.fire(beds[0]!)).toBe(true);
    // One track of the music: a second would end the first (game-plan/SOUND.md l.184, "one track plays at a time";
    // tests/sound/one-track.test.ts), which is no taking of a place by an effect.
    for (const cue of tracks.slice(0, ONE_TRACK)) expect(sound.fire(cue)).toBe(true);
    expect(sound.effects).toBe(0);
    fill(later, lords, MADE.effectVoices + 1);
    const kept = context.sources.filter((source) => [beds[0], ...tracks.slice(0, ONE_TRACK)].includes((source.buffer as { cue: string }).cue));
    expect(kept.length).toBeGreaterThan(0);
    expect(kept.every((source) => source.stops.length === 0)).toBe(true);
  });

  it('a loop of the effects holds a place and is never taken; a house of loops alone starts no new voice but a loop', () => {
    const { later, sound, sounding } = engine();
    const loops = effectLoops.slice(0, MADE.effectVoices - 1);
    expect(loops.length).toBe(MADE.effectVoices - 1);
    for (const cue of loops) expect(sound.fire(cue)).toBe(true);
    expect(sound.effects).toBe(MADE.effectVoices - 1);
    expect(later(lords[0]!)).toBe(true);
    expect(later(rewards[0]!)).toBe(true);
    expect(sounding()).toEqual([...loops, rewards[0]]);
    // The last place goes to a loop, and one more loop is asked for: a loop is held as it always was.
    for (const cue of effectLoops.slice(MADE.effectVoices - 1, MADE.effectVoices + 1)) expect(sound.fire(cue)).toBe(true);
    // Over the cap by the loops alone: the one voice played once that could be taken would not make room, so it stays.
    expect(later(horns[0]!)).toBe(false);
    expect(sounding()).toContain(rewards[0]);
    for (const cue of effectLoops.slice(0, MADE.effectVoices + 1)) expect(sound.sounding(cue), cue).toBe(true);
  });

  it('a cue a moment cuts short gives its place back when it is cut', () => {
    const { later, sound } = engine();
    const cut = CUT_CUES.find((cue) => !isLoop(cue))!;
    expect(later(cut)).toBe(true);
    expect(sound.effects).toBe(1);
    sound.cut(cut);
    expect(sound.effects).toBe(0);
    expect(sound.shotsOf(cut)).toBe(0);
  });
});
