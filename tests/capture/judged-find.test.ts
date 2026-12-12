// The rules that find a judged view's moment in a ride (tools/lib/judged-find.mjs): each on a made-up trace,
// where the step it must find is known by how the trace was made. No rules of the game are run here, and no
// number of the game stands here: the counts below are of this file's own traces.
import { describe, expect, it, vi } from 'vitest';
import { FINDERS, SEVERAL, SEVERAL_LEAST, SEVERAL_SAID, SHOW_PEAK, findMoment } from '../../tools/lib/judged-find.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit, which a loaded machine has run a test
 * of seven times over (the lead's rule of Dec 4, 2026, 1:22 AM MT; tests/capture/time-limits.test.ts).
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

type Boss = { fight: number; last: boolean; stage: string; phase?: number; phases?: number; whole?: boolean; flash?: boolean };
type Step = { step: number; inView: number; overlay: string | null; stage: string | null; paused: boolean; boss: Boss | null; bossMarks: number; ended: boolean; pace: number; held: string; mutation?: string; mutationFinal?: string; pickupsInView?: number; statusInView?: number; named?: string; namedWhole?: string; chests?: string; drops?: string; bare?: string; show?: { moment: string; place: number | null; step: number; of: number } };
type Part = Partial<Omit<Step, 'step'>>;

/** A trace from its parts in order: `[count, part]` is that many following steps alike. */
function traceOf(...parts: [number, Part][]): Step[] {
  const out: Step[] = [];
  for (const [count, part] of parts) {
    for (let n = 0; n < count; n++) out.push({ step: out.length, inView: 0, overlay: null, stage: null, paused: false, boss: null, bossMarks: 0, ended: false, pace: 0, held: ONE, ...part });
  }
  return out;
}
/** What a made-up ride begins with: one weapon at its first rank. */
const ONE = 'a_sword:1:base';
const hand: Part = { overlay: 'hand' };
const firstBoss: Boss = { fight: 0, last: false, stage: 'fight' };
const lastBoss: Boss = { fight: 1, last: true, stage: 'fight' };

describe('the densest crowd', () => {
  it('is the first step of the most enemies in the view while the world moves', () => {
    const trace = traceOf([3, { inView: 2 }], [2, { inView: 7 }], [4, { inView: 5 }], [2, { inView: 7 }]);
    expect(findMoment('densestCrowd', trace)).toEqual({ step: 3, words: '7 enemies in the view, the most of the ride' });
  });

  it('passes over a step under a hand, a chest, a pause or the end, however full it is', () => {
    const trace = traceOf([2, { inView: 4 }], [2, { inView: 9, ...hand }], [1, { inView: 9, overlay: 'chest', stage: 'reveal' }], [1, { inView: 9, paused: true }], [1, { inView: 6 }], [1, { inView: 9, ended: true }]);
    expect(findMoment('densestCrowd', trace).step).toBe(6);
  });

  it('says so when the ride never has an enemy in its view', () => {
    expect(() => findMoment('densestCrowd', traceOf([5, {}]))).toThrow(/never has an enemy/);
  });
});

describe('a boss with its marks on the ground', () => {
  const trace = traceOf(
    [2, { inView: 1 }],
    [1, { boss: { ...firstBoss, stage: 'warning' }, bossMarks: 5 }],
    [2, { boss: firstBoss, bossMarks: 1 }], [2, { boss: firstBoss, bossMarks: 3 }], [1, { boss: firstBoss, bossMarks: 2 }],
    [1, { boss: { ...firstBoss, stage: 'dead' }, bossMarks: 6 }],
    [3, {}],
    [1, { boss: lastBoss, bossMarks: 2 }], [1, { boss: lastBoss, bossMarks: 4, ...hand }], [2, { boss: lastBoss, bossMarks: 2 }],
  );

  it('the first boss: the first step of the most marks in the first fight the ride meets, the warning and the death left out', () => {
    expect(findMoment('firstBossMarks', trace)).toEqual({ step: 5, words: 'the first boss (fight 1) with 3 of its marks on the ground, the most of the fight' });
  });

  it('the last boss: the same in the fight the data calls the level\'s last, a step under a hand left out', () => {
    expect(findMoment('lastBossMarks', trace)).toEqual({ step: 12, words: "the level's last boss (fight 2) with 2 of its marks on the ground, the most of the fight" });
  });

  it('says what the ride lacks: no boss, no last boss, or a fight with no mark', () => {
    expect(() => findMoment('firstBossMarks', traceOf([4, { inView: 1 }]))).toThrow(/never meets a boss/);
    expect(() => findMoment('lastBossMarks', traceOf([2, { boss: firstBoss, bossMarks: 1 }]))).toThrow(/never fights the level's last boss/);
    expect(() => findMoment('lastBossMarks', traceOf([2, { boss: lastBoss }]))).toThrow(/never lays a mark/);
  });
});

describe('the hands', () => {
  const trace = traceOf([2, { inView: 1 }], [3, { ...hand, inView: 2 }], [4, { inView: 8 }], [2, { ...hand, inView: 8 }], [1, { ...hand, inView: 8, paused: true }], [2, { inView: 3 }], [2, { ...hand, inView: 8 }]);

  it('the first hand: its last picture', () => {
    expect(findMoment('firstHand', trace)).toEqual({ step: 4, words: 'the first hand of the ride (steps 2 to 4)' });
  });

  it('the hand over the field: the first of the hands over the most enemies, at its last picture with no pause on it', () => {
    expect(findMoment('crowdedHand', trace)).toEqual({ step: 10, words: 'hand 2 of 3, over 8 enemies in the view' });
  });

  it('says so when the ride never opens a hand', () => {
    for (const rule of ['firstHand', 'crowdedHand']) expect(() => findMoment(rule, traceOf([3, { inView: 1 }])), rule).toThrow(/never opens a hand/);
  });
});

describe('the chest', () => {
  const chest = (stage: string | null): Part => ({ overlay: 'chest', stage });
  const trace = traceOf([2, {}], [1, chest('lands')], [5, chest('reveal')], [3, chest('summary')], [2, {}], [2, chest('reveal')]);

  it('a chest opening: the middle of the first chest\'s reveal', () => {
    expect(findMoment('chestOpening', trace)).toEqual({ step: 5, words: "the middle of the first chest's reveal (steps 3 to 7)" });
  });

  /** A step of the first chest's reveal with the app's show on it, as the trace holds it: the moment by the app's word, the show's step and its length. */
  const shown = (moment: string, step: number, of: number, paused = false): [number, Part] => [1, { ...chest('reveal'), paused, show: { moment, place: null, step, of } }];
  /** A made-up show of nine steps: four before its peak, three of the peak, and its end told on step 9. */
  const OF = 9;
  const before = [0, 1, 2, 3].map((step) => shown('rise', step, OF));

  it('a chest opening where the trace holds the show of the first chest: the first picture of its peak, with the step of the show, its length and the rule in the words', () => {
    // Two steps of the ride, then the show from its step 0: its peak begins on the ride's step 2 + 4.
    const withShow = traceOf([2, {}], ...before, shown(SHOW_PEAK, 4, OF), shown(SHOW_PEAK, 5, OF), shown(SHOW_PEAK, 6, OF), [2, chest('reveal')], [3, chest('summary')]);
    const found = findMoment('chestOpening', withShow);
    expect(found.step).toBe(2 + 4);
    expect(found.words).toBe(`the peak of the first chest's show at its first picture: step 4 of the show's ${OF}, found by the name of the app's moment "${SHOW_PEAK}" (the ride's steps 6 to 8 hold it)`);
  });

  it('a picture of the peak under Pause is passed over: the first of the peak with no pause on it, and the words say the show\'s step it stands on', () => {
    // Pause falls on the step the peak begins on; the show's count stands under it and the picture after it holds the same step of the show.
    const paused = traceOf([2, {}], ...before, shown(SHOW_PEAK, 4, OF, true), shown(SHOW_PEAK, 4, OF, true), shown(SHOW_PEAK, 4, OF), shown(SHOW_PEAK, 5, OF), [2, chest('summary')]);
    const found = findMoment('chestOpening', paused);
    expect(found.step).toBe(2 + 4 + 2);
    expect(found.words).toContain(`step 4 of the show's ${OF}`);
  });

  it('a first chest whose show reaches no peak (its rider did not wait, or a change stood ready) gives the middle of its reveal as before, and the words say that no peak stood', () => {
    const cut = traceOf([2, {}], ...before, [3, chest('summary')]);
    expect(findMoment('chestOpening', cut)).toEqual({ step: 4, words: `the middle of the first chest's reveal (steps 2 to 5): its show reaches no peak in this ride (it stood ${before.length} of its ${OF} steps)` });
  });

  it('a chest that opens with no reveal gives its first picture', () => {
    expect(findMoment('chestOpening', traceOf([1, {}], [3, chest('summary')])).step).toBe(1);
  });

  it('the chest\'s summary: its last picture', () => {
    expect(findMoment('chestSummary', trace)).toEqual({ step: 10, words: "the first chest's summary (steps 8 to 10)" });
    expect(() => findMoment('chestSummary', traceOf([2, chest('reveal')]))).toThrow(/never shows its summary/);
  });

  it('says so when the ride never opens a chest', () => {
    for (const rule of ['chestOpening', 'chestSummary']) expect(() => findMoment(rule, traceOf([3, {}])), rule).toThrow(/never opens a chest/);
  });
});

describe('the start and the end', () => {
  it('the opening is the ride\'s first step; the results its last, where it is over', () => {
    const trace = traceOf([4, {}], [1, { ended: true }]);
    expect(findMoment('opening', trace).step).toBe(0);
    expect(findMoment('results', trace)).toMatchObject({ step: 4, atEnd: true });
    // No other rule's step is a ride's end to be named.
    expect(findMoment('opening', trace).atEnd).toBeUndefined();
  });

  it('a ride with no step or no end is said', () => {
    expect(() => findMoment('opening', [])).toThrow(/has no step/);
    expect(() => findMoment('results', traceOf([4, {}]))).toThrow(/reaches no end/);
  });
});

describe('a rule by its name', () => {
  it('refuses a name there is no rule for, naming the rules', () => {
    expect(() => findMoment('noSuchRule', [])).toThrow(/There is no rule "noSuchRule".*densestCrowd/);
    for (const rule of Object.keys(FINDERS)) expect(typeof (FINDERS as Record<string, unknown>)[rule], rule).toBe('function');
  });

  it('gives the same step on the same trace, every time', () => {
    const trace = traceOf([2, { inView: 3 }], [2, hand], [3, { inView: 5 }], [1, { ended: true }]);
    for (const rule of ['densestCrowd', 'firstHand', 'crowdedHand', 'opening', 'results']) expect(findMoment(rule, trace), rule).toEqual(findMoment(rule, structuredClone(trace)));
  });
});

describe('the knight at a gallop in a crowd', () => {
  it('is the first step of the most enemies in the view while he rides at the whole of his mount\'s speed', () => {
    const trace = traceOf([2, { inView: 9, pace: 0.5 }], [2, { inView: 4, pace: 1 }], [3, { inView: 6, pace: 1 }], [1, { inView: 8, pace: 0.999 }], [2, { inView: 6, pace: 1.2 }]);
    expect(findMoment('gallopInCrowd', trace)).toEqual({ step: 4, words: "6 enemies in the view, the most while the knight rides at the whole of his mount's speed" });
  });

  it('passes over a gallop under a hand or a pause, and says what the ride lacks', () => {
    const trace = traceOf([2, { inView: 9, pace: 1, ...hand }], [1, { inView: 9, pace: 1, paused: true }], [2, { inView: 3, pace: 1 }]);
    expect(findMoment('gallopInCrowd', trace).step).toBe(3);
    expect(() => findMoment('gallopInCrowd', traceOf([4, { inView: 5, pace: 0.5 }]))).toThrow(/never rides at the whole/);
    expect(() => findMoment('gallopInCrowd', traceOf([4, { pace: 1 }]))).toThrow(/never gallops with an enemy/);
  });
});

describe('one weapon at its first level against a few enemies', () => {
  it('is the most enemies in the view while the knight holds the one weapon the ride began with', () => {
    const trace = traceOf([2, {}], [2, { inView: 2 }], [3, { inView: 4 }], [1, { inView: 4, ...hand }], [3, { inView: 30, held: `${ONE},a_bow:1:base` }], [2, { inView: 40, held: 'a_sword:2:base' }]);
    expect(findMoment('oneWeaponFewEnemies', trace)).toEqual({ step: 4, words: `4 enemies in the view, the most while the knight holds the one weapon he began with (${ONE})` });
  });

  it('refuses a ride that begins with no weapon or with two, and a ride with no enemy before the build moves', () => {
    expect(() => findMoment('oneWeaponFewEnemies', traceOf([3, { inView: 2, held: '' }]))).toThrow(/does not begin with one weapon/);
    expect(() => findMoment('oneWeaponFewEnemies', traceOf([3, { inView: 2, held: `${ONE},a_bow:1:base` }]))).toThrow(/does not begin with one weapon/);
    expect(() => findMoment('oneWeaponFewEnemies', traceOf([2, {}], [3, { inView: 5, held: 'a_sword:2:base' }]))).toThrow(/no enemy comes into the view/);
  });
});

describe('the HUD in a boss fight', () => {
  it('is the middle of the steps on which the world moves in the last fight', () => {
    const trace = traceOf([2, {}], [3, { boss: firstBoss }], [2, {}], [2, { boss: lastBoss }], [2, { boss: lastBoss, ...hand }], [3, { boss: lastBoss }], [1, { boss: { ...lastBoss, stage: 'dead' } }]);
    // The last fight moves on steps 7, 8, 11, 12 and 13: five steps, the third of them the middle.
    expect(findMoment('lastBossMidFight', trace)).toEqual({ step: 11, words: "the level's last boss (fight 2), the middle of the fight's 5 moving steps (steps 7 to 13)" });
  });

  it('says so when the ride never fights the last boss', () => {
    expect(() => findMoment('lastBossMidFight', traceOf([2, {}], [3, { boss: firstBoss }]))).toThrow(/never fights the level's last boss/);
  });
});

describe('the last hand of a ride', () => {
  it('is the last picture of the last hand', () => {
    const trace = traceOf([2, {}], [2, hand], [3, {}], [3, hand], [1, { ...hand, paused: true }], [2, {}]);
    expect(findMoment('lastHand', trace)).toEqual({ step: 9, words: 'the last hand of the ride, hand 2 of 2 (steps 7 to 9)' });
    expect(() => findMoment('lastHand', traceOf([3, {}]))).toThrow(/never opens a hand/);
  });
});

describe('a mutation at its last stage in play', () => {
  const low: Part = { mutation: 'Iron:1,Light:2', mutationFinal: '' };
  const top: Part = { mutation: 'Iron:1,Light:9', mutationFinal: 'Light' };

  it('is the most enemies in the view while the world moves and a mutation stands at its last stage', () => {
    const trace = traceOf([3, { ...low, inView: 50 }], [2, { ...top, inView: 4, ...hand }], [2, { ...top, inView: 6 }], [1, { ...top, inView: 8 }], [2, { ...top, inView: 8 }]);
    expect(findMoment('mutationFinalStage', trace)).toEqual({ step: 7, words: '8 enemies in the view, the most while a mutation stands at its last stage (Light)' });
  });

  it('says what the ride lacks', () => {
    expect(() => findMoment('mutationFinalStage', traceOf([4, { ...low, inView: 5 }]))).toThrow(/no mutation reaches its last stage/);
    expect(() => findMoment('mutationFinalStage', traceOf([4, { inView: 5 }]))).toThrow(/no mutation reaches its last stage/);
    expect(() => findMoment('mutationFinalStage', traceOf([2, { ...low, inView: 5 }], [3, top]))).toThrow(/no enemy comes into the view/);
  });
});

describe('a mutation rising through its stages', () => {
  const stage = (light: number, top = false): Part => ({ mutation: `Iron:1,Light:${light}`, mutationFinal: top ? 'Light' : '' });

  it('lays the first rise to a last stage in the middle of the clip, and says the rises before it', () => {
    const trace = traceOf([4, { mutation: 'Iron:1', mutationFinal: '' }], [6, stage(1)], [10, stage(2)], [5, stage(3, true)]);
    // The rise is at step 20; a clip of 9 steps has 8 left over, 4 of them before it.
    expect(findMoment('mutationRising', trace, { clipSteps: 9 })).toEqual({ step: 16, words: 'the mutation Light rises to its last stage at step 20, in the middle of the clip (stage 1 at step 4, stage 2 at step 10, stage 3 at step 20)' });
    // A clip longer than the ride before the rise begins at the ride's start.
    expect(findMoment('mutationRising', trace, { clipSteps: 100 }).step).toBe(0);
  });

  it('asks for the clip\'s length, and says so when no mutation reaches its last stage', () => {
    const trace = traceOf([4, stage(1)], [4, stage(2, true)]);
    expect(() => findMoment('mutationRising', trace)).toThrow(/asked with no length of the clip/);
    expect(() => findMoment('mutationRising', trace, { clipSteps: 0 })).toThrow(/asked with no length of the clip/);
    expect(() => findMoment('mutationRising', traceOf([4, stage(1)]), { clipSteps: 4 })).toThrow(/no mutation reaches its last stage/);
  });
});

describe('several evolved weapons in a crowd', () => {
  const held = (...forms: string[]): Part => ({ held: forms.map((form, n) => `w${n}:5:${form}`).join(',') });

  it('is the most enemies in the view while the knight holds the most evolved weapons of the ride at once', () => {
    const three = held(...Array.from({ length: SEVERAL }, () => 'evolved'), 'base', 'fusion');
    const trace = traceOf([2, { ...held('evolved', 'base'), inView: 90 }], [2, { ...three, inView: 5, ...hand }], [2, { ...three, inView: 3 }], [2, { ...three, inView: 7 }]);
    const found = findMoment('evolvedInCrowd', trace);
    expect(found.step).toBe(6);
    expect(Object.hasOwn(found, 'limit')).toBe(false);
    expect(found.words).toBe(`7 enemies in the view, the most while the knight holds ${SEVERAL} evolved weapons (${Array.from({ length: SEVERAL }, (_, n) => `w${n}`).join(', ')}), the most of the ride at once`);
  });

  it('says the count as a limit under SEVERAL, and refuses a ride under SEVERAL_LEAST', () => {
    expect(SEVERAL_LEAST).toBeLessThan(SEVERAL);
    const few = held(...Array.from({ length: SEVERAL_LEAST }, () => 'evolved'), 'base');
    const found = findMoment('evolvedInCrowd', traceOf([2, { ...few, inView: 2 }]));
    expect(found.words).toContain(`holds ${SEVERAL_LEAST} evolved weapons`);
    const limit = (found as { limit?: string }).limit;
    expect(limit).toBe(`A LIMIT: the kit's word is several (${SEVERAL_SAID}) and this ride shows ${SEVERAL_LEAST} evolved weapons at once, never ${SEVERAL}.`);
    expect(found.words.endsWith(`; ${limit}`)).toBe(true);
    const under = held(...Array.from({ length: SEVERAL_LEAST - 1 }, () => 'evolved'), 'base', 'fusion');
    expect(() => findMoment('evolvedInCrowd', traceOf([3, { ...under, inView: 9 }]))).toThrow(new RegExp(`never holds ${SEVERAL_LEAST} evolved weapons at once`));
    expect(() => findMoment('evolvedInCrowd', traceOf([3, few]))).toThrow(/no enemy comes into the view/);
  });

  it('asked whole, refuses a ride under SEVERAL and gives no limit on one that holds SEVERAL', () => {
    const few = held(...Array.from({ length: SEVERAL_LEAST }, () => 'evolved'), 'base');
    expect(() => findMoment('evolvedInCrowd', traceOf([2, { ...few, inView: 2 }]), { whole: true })).toThrow(new RegExp(`never holds ${SEVERAL} evolved weapons at once in this ride \\(the most is ${SEVERAL_LEAST}\\)`));
    const three = held(...Array.from({ length: SEVERAL }, () => 'evolved'), 'base');
    const found = findMoment('evolvedInCrowd', traceOf([2, { ...few, inView: 9 }], [2, { ...three, inView: 4 }]), { whole: true });
    expect(found.step).toBe(2);
    expect(Object.hasOwn(found, 'limit')).toBe(false);
  });
});

describe('a fusion firing', () => {
  const fused = `${ONE},a_star:1:fusion`;

  it('is the most enemies in the view while the world moves and the knight holds a fusion', () => {
    const trace = traceOf([2, { inView: 90 }], [2, { held: `${ONE},a_bow:5:evolved`, inView: 80 }], [1, { held: fused, inView: 9, ...hand }], [2, { held: fused, inView: 3 }], [2, { held: fused, inView: 6 }], [1, { held: fused, inView: 6 }]);
    expect(findMoment('fusionFiring', trace)).toEqual({ step: 7, words: '6 enemies in the view, the most while the knight holds a fusion (a_star)' });
  });

  it('says so when no fusion is made, and when none is held with an enemy in the view', () => {
    expect(() => findMoment('fusionFiring', traceOf([3, { held: `${ONE},a_bow:5:evolved`, inView: 4 }]))).toThrow(/no fusion is made in this ride/);
    expect(() => findMoment('fusionFiring', traceOf([3, { held: fused }]))).toThrow(/no enemy comes into the view while the knight holds a fusion/);
  });
});

describe('pickups and statuses in view', () => {
  it('is the most pickups in the view beside a status, and among those the most enemies that show one', () => {
    const trace = traceOf(
      [2, { pickupsInView: 9 }], [2, { statusInView: 9 }], [1, { pickupsInView: 3, statusInView: 9, ...hand }],
      [2, { pickupsInView: 1, statusInView: 8 }], [2, { pickupsInView: 2, statusInView: 1 }], [2, { pickupsInView: 2, statusInView: 4 }], [1, { pickupsInView: 2, statusInView: 4 }],
    );
    expect(findMoment('pickupsAndStatuses', trace)).toEqual({ step: 9, words: '2 pickups in the view, the most beside a status, and 4 enemies that show a status, the most beside them' });
  });

  it('says so when the two never stand in the view at once', () => {
    expect(() => findMoment('pickupsAndStatuses', traceOf([2, { pickupsInView: 2 }], [2, { statusInView: 3 }], [2, {}]))).toThrow(/never has a pickup and an enemy that shows a status/);
  });
});

describe('one weapon from its first level to its evolved form', () => {
  // RULED (row O2252, the lead's pm268 of Dec 11, 2026, 7:54 AM MT): "20 s with the turn in the middle". The
  // clip is the unit's own length, as every other clip of the list, with the step of the turn in its middle.
  it('lays the step at which the first weapon to evolve turns to its evolved form in the middle of a clip of the unit\'s own length', () => {
    const trace = traceOf([3, {}], [4, { held: `${ONE},a_bow:1:base` }], [5, { held: `${ONE},a_bow:4:base,a_horn:1:base` }], [6, { held: `${ONE},a_bow:5:evolved,a_horn:2:base` }], [9, { held: 'a_sword:5:evolved,a_bow:5:evolved' }]);
    const turn = trace.findIndex((t) => String(t.held).includes('a_bow:5:evolved'));
    const held = trace.findIndex((t) => String(t.held).includes('a_bow'));
    const found = findMoment('firstWeaponEvolves', trace, { clipSteps: 4 }) as { step: number, lengthSteps?: number, words: string };
    // No length of its own: the clip is as long as the unit's clip, and the turn lies in its middle.
    expect(found.lengthSteps).toBeUndefined();
    expect(found.step).toBeLessThanOrEqual(trace[turn].step);
    expect(trace[turn].step - found.step).toBe(Math.floor((4 - 1) / 2));
    expect(found.words).toBe(`a_bow turns to its evolved form at step ${trace[turn].step}, in the middle of the clip (the knight first holds it at step ${trace[held].step}, rank 1)`);
    // A clip longer than the ride before the turn begins at the ride's start, with no length of its own either.
    expect(findMoment('firstWeaponEvolves', trace, { clipSteps: 100 })).toEqual({ step: 0, words: found.words });
  });

  it('asks for the clip\'s length, and says so when no weapon evolves', () => {
    expect(() => findMoment('firstWeaponEvolves', traceOf([3, { held: 'a_bow:5:evolved' }]))).toThrow(/asked with no length of the clip/);
    expect(() => findMoment('firstWeaponEvolves', traceOf([3, { held: `${ONE},a_bow:5:fusion` }]), { clipSteps: 4 })).toThrow(/no weapon evolves/);
  });
});

describe('a chest opening into an evolution', () => {
  const chest: Part = { overlay: 'chest', stage: 'summary' };
  const grown = 'a_sword:5:evolved';

  it('lays the first chest over which a weapon evolves in the middle of the clip', () => {
    // Chest 1 gives ranks; chest 2 (steps 9 to 12) is taken with the form made on the step after it.
    const trace = traceOf([2, {}], [3, chest], [4, { held: 'a_sword:5:base' }], [4, { ...chest, held: 'a_sword:5:base' }], [5, { held: grown }], [2, { ...chest, held: grown }], [2, { held: grown }]);
    expect(findMoment('chestIntoEvolution', trace, { clipSteps: 10 })).toEqual({ step: 6, words: 'chest 2 of 3 (steps 9 to 12) opens into the evolved form of a_sword, in the middle of the clip; no hand opened and closed in the clip: the one chest of the ride that opens into an evolution' });
    // A clip shorter than the chest begins with it.
    expect(findMoment('chestIntoEvolution', trace, { clipSteps: 2 }).step).toBe(9);
  });

  it('of the chests that open into an evolution takes the one whose clip holds the most hands opened and closed, the first where equal', () => {
    const bow = `${grown},a_bow:5:evolved`;
    const horn = `${bow},a_horn:5:evolved`;
    // Chest 1 (steps 4 to 5): a_sword, no hand near. Chest 2 (steps 16 to 17): a_bow, a hand whole in its clip
    // (steps 19 to 20). Chest 3 (steps 31 to 32): a_horn, one hand whole too (steps 34 to 35) and one cut by the clip's end.
    const trace = traceOf(
      [4, {}], [2, chest], [10, { held: grown }],
      [2, { ...chest, held: grown }], [1, { held: bow }], [2, { ...hand, held: bow }], [10, { held: bow }],
      [2, { ...chest, held: bow }], [1, { held: horn }], [2, { ...hand, held: horn }], [1, { held: horn }], [4, { ...hand, held: horn }],
    );
    expect(findMoment('chestIntoEvolution', trace, { clipSteps: 10 })).toEqual({ step: 12, words: 'chest 2 of 3 (steps 16 to 17) opens into the evolved form of a_bow, in the middle of the clip; 1 hand opened and closed in the clip (steps 19 to 20), the most of the 3 chests of the ride that open into an evolution' });
    // With a clip too short for a hand, the first chest stands.
    expect(findMoment('chestIntoEvolution', trace, { clipSteps: 4 })).toMatchObject({ step: 3 });
  });

  it('reads a form made on the chest\'s own last step, and says what the ride lacks', () => {
    const trace = traceOf([2, {}], [2, chest], [1, { ...chest, held: grown }]);
    expect(findMoment('chestIntoEvolution', trace, { clipSteps: 3 }).step).toBe(2);
    expect(() => findMoment('chestIntoEvolution', trace)).toThrow(/asked with no length of the clip/);
    expect(() => findMoment('chestIntoEvolution', traceOf([4, {}]), { clipSteps: 3 })).toThrow(/never opens a chest/);
    expect(() => findMoment('chestIntoEvolution', traceOf([2, {}], [3, chest], [2, {}]), { clipSteps: 3 })).toThrow(/no chest of the ride opens into an evolution/);
  });
});

// The land's two rows of T53 (kit/07-QUALITY-BAR.md l.102: "a named elite, a chest dropping"; "a stretch of a
// committed replay of one of the land's middle levels"). The names and the counts are these traces' own.
describe('the lord in a later phase', () => {
  /** A lord's fight of three phases, the level's last: in `phase`, his body whole in the view or not. */
  const lord = (phase: number, whole = true, stage = 'fight', flash = false): Boss => ({ fight: 2, last: true, stage, phase, phases: 3, whole, flash });
  /** A boss or a giant: a fight of one phase, as the trace says it. */
  const plain: Boss = { ...firstBoss, phase: 1, phases: 1, whole: true };

  it('is the first step of the most of his marks on the ground while he stands whole in the view, in a phase after his first', () => {
    const trace = traceOf(
      [2, { boss: plain, bossMarks: 9 }], [1, {}],
      [2, { boss: lord(1), bossMarks: 8 }],
      [2, { boss: lord(2), bossMarks: 2 }], [2, { boss: lord(2), bossMarks: 5 }],
      [1, { boss: lord(3), bossMarks: 5 }], [1, { boss: lord(3), bossMarks: 4 }],
    );
    expect(findMoment('lordLaterPhase', trace)).toEqual({ step: 7, words: 'the lord (fight 3) in phase 2 of 3, whole in the view and not in the white of a hit, with 5 of his marks on the ground, the most of his phases after the first' });
  });

  it('passes over a step of his phase break, of his death, under a hand, and one at which he does not stand whole in the view', () => {
    const trace = traceOf(
      [1, { boss: lord(1), bossMarks: 9 }],
      [1, { boss: lord(2, true, 'break'), bossMarks: 9 }], [1, { boss: lord(2, false), bossMarks: 9 }], [1, { boss: lord(2), bossMarks: 9, ...hand }],
      [1, { boss: lord(2), bossMarks: 1 }], [1, { boss: lord(3), bossMarks: 3 }], [1, { boss: lord(3, true, 'dying'), bossMarks: 9 }],
    );
    expect(findMoment('lordLaterPhase', trace)).toEqual({ step: 5, words: 'the lord (fight 3) in phase 3 of 3, whole in the view and not in the white of a hit, with 3 of his marks on the ground, the most of his phases after the first' });
  });

  // The lead's word of Dec 6, 2026, 5:29 PM MT ("a step where the lord is not in his white flash"): the still of
  // T54 showed him as a white shape, caught in the flash of a hit. `flash` of the trace says where his body may
  // show it (tools/lib/judged-ride.mjs, fightFlash).
  it('RED FIRST: passes over a step at which he is in the white of a hit, though it holds more marks', () => {
    const struck = (phase: number): Boss => lord(phase, true, 'fight', true);
    const trace = traceOf(
      [1, { boss: lord(1), bossMarks: 8 }],
      [2, { boss: struck(2), bossMarks: 9 }], [1, { boss: lord(2), bossMarks: 4 }], [1, { boss: struck(2), bossMarks: 9 }],
      [1, { boss: lord(2), bossMarks: 4 }], [1, { boss: struck(3), bossMarks: 7 }], [1, { boss: lord(3), bossMarks: 2 }],
    );
    expect(findMoment('lordLaterPhase', trace)).toEqual({ step: 3, words: 'the lord (fight 3) in phase 2 of 3, whole in the view and not in the white of a hit, with 4 of his marks on the ground, the most of his phases after the first' });
  });

  it('RED FIRST: says it where he is in the white of a hit at every step he stands whole in the view in a later phase', () => {
    const trace = traceOf([1, { boss: lord(1), bossMarks: 4 }], [3, { boss: lord(2, true, 'fight', true), bossMarks: 2 }], [1, { boss: lord(2, false), bossMarks: 2 }]);
    expect(() => findMoment('lordLaterPhase', trace)).toThrow(/the lord is never out of the white of a hit while he stands whole in the view in a phase after the first/);
  });

  it('says what the ride lacks: no lord, no phase after the first, never whole in the view there, no mark', () => {
    expect(() => findMoment('lordLaterPhase', traceOf([3, { boss: plain, bossMarks: 2 }]))).toThrow(/never meets a lord \(a fight of more phases than one\)/);
    expect(() => findMoment('lordLaterPhase', traceOf([3, { boss: lord(1), bossMarks: 2 }], [1, { boss: lord(2, true, 'break') }]))).toThrow(/never fights its lord in a phase after the first \(the last it fights him in is phase 1 of 3\)/);
    expect(() => findMoment('lordLaterPhase', traceOf([1, { boss: lord(1) }], [3, { boss: lord(2, false), bossMarks: 2 }]))).toThrow(/the lord never stands whole in the view while the ride fights him in a phase after the first/);
    expect(() => findMoment('lordLaterPhase', traceOf([1, { boss: lord(1), bossMarks: 4 }], [3, { boss: lord(2) }]))).toThrow(/the lord never lays a mark on the ground while he stands whole in the view in a phase after the first/);
  });
});

describe('a named elite, a chest dropping', () => {
  const CAPTAIN = 'a_captain';
  /** A drop's show of six steps: the first picture that may be taken is six steps after the drop. */
  const ask = { dropSteps: 6 };
  /** A named elite whose picture stands whole in the view. */
  const stands: Part = { named: CAPTAIN, namedWhole: CAPTAIN };
  /** The chest of that id lies in the view untaken with a named elite in it; `bare`: nothing lies over its picture. */
  const lies = (id: string, bare = false): Part => ({ ...stands, chests: id, ...(bare ? { bare: id } : {}) });

  it('is the first step after the show of the first chest that drops in the view at which the chest lies bare while a named elite stands in the view', () => {
    // The lead's ruling of Dec 6, 2026, 12:16 PM MT: "a still named for a chest dropping must show the chest ...
    // not under the star, not under a body ... the first after the show at which the chest lies bare".
    // The drop at step 2, its show steps 2 to 7. No body is over the chest from step 3, but its star is, to
    // step 7; bodies walk over it at steps 8 and 9; it lies bare again from step 10.
    const trace = traceOf([2, stands], [1, { ...lies('4'), drops: '4' }], [5, lies('4', true)], [2, lies('4')], [3, lies('4', true)]);
    expect(findMoment('namedEliteChestDrop', trace, ask)).toEqual({
      step: 10,
      words: `chest 4 drops in the view at step 2 (drop 1 of 1 of the ride); the picture is 8 steps after it, the first step after the 6 steps of the drop's show at which the chest lies bare in the view (no body's picture and no part of the interface over it) while the named elite ${CAPTAIN} stands whole in the view`,
    });
  });

  it('takes the step right after the show when the chest lies bare there, and no step of the show', () => {
    const trace = traceOf([1, { ...lies('4', true), drops: '4' }], [9, lies('4', true)]);
    expect(findMoment('namedEliteChestDrop', trace, ask).step).toBe(6);
    expect(findMoment('namedEliteChestDrop', trace, { dropSteps: 9 }).step).toBe(9);
  });

  it('passes over a step with no named elite in the view, one a hand closes the world on and one paused; passes over a chest taken before it lies bare; takes the next drop', () => {
    // Drop 1 (step 0): bare after its show at steps 6 and 7 with no elite in the view, at step 8 under a hand, at
    // step 9 paused; then it is taken. Drop 2 (step 12): under a body until it is taken. Drop 3 (step 22): bare
    // with the elite from step 30.
    const trace = traceOf(
      [1, { ...lies('1', true), drops: '1' }], [5, lies('1', true)], [2, { chests: '1', bare: '1' }], [1, { ...lies('1', true), ...hand }], [1, { ...lies('1', true), paused: true }], [2, stands],
      [1, { ...lies('2'), drops: '2' }], [8, lies('2')], [1, stands],
      [1, { ...lies('7'), drops: '7' }], [7, lies('7')], [2, lies('7', true)],
    );
    const found = findMoment('namedEliteChestDrop', trace, ask);
    expect(found.step).toBe(30);
    expect(found.words).toContain('chest 7 drops in the view at step 22 (drop 3 of 3 of the ride); the picture is 8 steps after it');
  });

  it('passes over a step at which the named elite only touches the view: his picture stands whole in it', () => {
    // Step 25085 of the ride of Dec 6, 2026: the elite's body touched the left edge and nothing of him was seen.
    const edge = (bare: boolean): Part => ({ named: CAPTAIN, chests: '4', ...(bare ? { bare: '4' } : {}) });
    const trace = traceOf([1, { ...edge(true), drops: '4' }], [8, edge(true)], [2, lies('4', true)]);
    expect(findMoment('namedEliteChestDrop', trace, ask)).toMatchObject({ step: 9, words: expect.stringContaining(`while the named elite ${CAPTAIN} stands whole in the view`) });
    expect(() => findMoment('namedEliteChestDrop', traceOf([1, { ...edge(true), drops: '4' }], [9, edge(true)]), ask)).toThrow(/no chest of the ride's 1 drop lies bare in the view after its show while a named elite stands whole in the view/);
  });

  it('takes the first drop of the ride that has such a step, though a later drop has one sooner', () => {
    // Chest 1 drops at step 0 and lies bare at step 20; chest 2 drops at step 2 and lies bare at step 8.
    const both = (bare: string): Part => ({ ...stands, chests: '1,2', bare });
    const trace = traceOf([1, { ...stands, chests: '1', drops: '1' }], [1, { ...stands, chests: '1' }], [1, { ...both(''), drops: '2' }], [5, both('')], [12, both('2')], [2, both('1,2')]);
    expect(findMoment('namedEliteChestDrop', trace, ask)).toMatchObject({ step: 20, words: expect.stringContaining('chest 1 drops in the view at step 0 (drop 1 of 2 of the ride); the picture is 20 steps after it') });
  });

  it('names every named elite that stands in the view at the picture, and takes the first chest where two drop at once', () => {
    const two: Part = { named: `${CAPTAIN},a_warden,a_far`, namedWhole: `${CAPTAIN},a_warden` };
    const trace = traceOf([1, { ...two, drops: '2,3', chests: '2,3' }], [5, { ...two, chests: '2,3' }], [2, { ...two, chests: '2,3', bare: '2,3' }]);
    expect(findMoment('namedEliteChestDrop', trace, ask)).toMatchObject({ step: 6, words: expect.stringMatching(new RegExp(`^chest 2 drops in the view at step 0 \\(drop 1 of 2 of the ride\\).* while the named elites ${CAPTAIN}, a_warden stand whole in the view$`)) });
  });

  it('asks for the length of the drop\'s show, and says what the ride lacks', () => {
    const trace = traceOf([1, { ...lies('4'), drops: '4' }], [8, lies('4', true)]);
    for (const bad of [undefined, {}, { dropSteps: 0 }, { dropSteps: 2.5 }]) expect(() => findMoment('namedEliteChestDrop', trace, bad), JSON.stringify(bad)).toThrow(/length of a chest's drop/);
    expect(() => findMoment('namedEliteChestDrop', traceOf([4, { drops: '1', chests: '1' }]), ask)).toThrow(/never has a named elite in its view/);
    expect(() => findMoment('namedEliteChestDrop', traceOf([4, stands]), ask)).toThrow(/no chest drops in the view/);
    // The chest lies bare only inside its show, under its star.
    expect(() => findMoment('namedEliteChestDrop', traceOf([1, { ...lies('1', true), drops: '1' }], [5, lies('1', true)], [4, lies('1')]), ask)).toThrow(/no chest of the ride's 1 drop lies bare in the view after its show while a named elite stands whole in the view/);
    expect(() => findMoment('namedEliteChestDrop', traceOf([1, { ...lies('1'), drops: '1' }], [1, { ...lies('1,2'), drops: '2' }], [9, lies('1,2')]), ask)).toThrow(/no chest of the ride's 2 drops lies bare/);
  });
});

describe('the first boss\'s warning in the middle of a clip', () => {
  const warning: Part = { boss: { ...firstBoss, stage: 'warning' } };

  it('lays the warning of the first fight the ride meets in the middle of the clip', () => {
    const trace = traceOf([10, { inView: 1 }], [4, warning], [6, { boss: firstBoss }], [3, {}], [2, { boss: { ...lastBoss, stage: 'warning' } }], [3, { boss: lastBoss }]);
    expect(findMoment('firstBossWarning', trace, { clipSteps: 12 })).toEqual({ step: 6, words: 'the warning of the first boss (fight 1, steps 10 to 13) in the middle of the clip, the level before it and the fight after it' });
  });

  it('begins at the ride\'s start where the warning comes sooner than half the clip, asks for the clip\'s length and says so when the ride meets no boss', () => {
    const trace = traceOf([2, {}], [4, warning], [20, { boss: firstBoss }]);
    expect(findMoment('firstBossWarning', trace, { clipSteps: 12 }).step).toBe(0);
    expect(() => findMoment('firstBossWarning', trace)).toThrow(/asked with no length of the clip/);
    expect(() => findMoment('firstBossWarning', traceOf([9, { inView: 2 }]), { clipSteps: 12 })).toThrow(/never meets a boss/);
  });
});
