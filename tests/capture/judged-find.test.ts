// The rules that find a judged view's moment in a ride (tools/lib/judged-find.mjs): each on a made-up trace,
// where the step it must find is known by how the trace was made. No rules of the game are run here, and no
// number of the game stands here: the counts below are of this file's own traces.
import { describe, expect, it } from 'vitest';
import { FINDERS, findMoment } from '../../tools/lib/judged-find.mjs';

type Boss = { fight: number; last: boolean; stage: string };
type Step = { step: number; inView: number; overlay: string | null; stage: string | null; paused: boolean; boss: Boss | null; bossMarks: number; ended: boolean; pace: number; held: string };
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
