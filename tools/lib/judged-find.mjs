// The moments of a ride that the judged list's views show, found by rule (kit/07-QUALITY-BAR.md l.99 on: "its
// crowd at its densest", "the level's last boss with its marks on the ground", "the Level up hand over the
// field", "a chest opening" ...). A ride is recorded again whenever the rules or the data move, and its
// moments move with it: a view's second is therefore found by a named rule on the ride's states, never read
// off a picture by eye, so that the same words give the same view on every recording.
//
// Nothing of the game is read here but the trace the caller makes (tools/lib/judged-ride.mjs, traceOf): for
// each step of the ride, how many enemies stand in the view, what stops the world, the boss's fight and its
// marks, the knight's pace and the weapons he holds. No number of the game is typed.

/**
 * @typedef {{ step: number, inView: number, overlay: string | null, stage: string | null, paused: boolean,
 *   boss: { fight: number, last: boolean, stage: string } | null, bossMarks: number, ended: boolean,
 *   pace: number, held: string }} TraceStep
 * A ride after `step` steps: the picture the page draws at toTick(step). `pace` is the knight's speed as a
 * share of his mount's (1 is the whole of it); `held` is the weapons he carries, each with its rank and form.
 */

/** The whole of the mount's speed, as a share: the knight at a gallop. */
const GALLOP = 1;

/** The steps on which the world moves: no hand, chest or prompt over it, no pause, no end. */
const moving = (t) => t.overlay === null && !t.paused && !t.ended;

/** The first step of the best value of `score` among the steps that `take` lets through; null when none scores above `least`. */
function best(trace, take, score, least = -Infinity) {
  let found = null;
  for (const t of trace) {
    if (!take(t)) continue;
    const s = score(t);
    if (s > least && (found === null || s > found.score)) found = { step: t.step, score: s, at: t };
  }
  return found;
}

/** The runs of following steps on which `take` holds: [{ first, last, steps: TraceStep[] }]. */
function spans(trace, take) {
  const out = [];
  let open = null;
  for (const t of trace) {
    if (take(t)) {
      if (open === null) { open = { first: t.step, last: t.step, steps: [t] }; out.push(open); }
      else { open.last = t.step; open.steps.push(t); }
    } else open = null;
  }
  return out;
}

/**
 * The rules, by name. Each takes the trace and gives { step, words } (and `atEnd` where the step is the ride's
 * end): the step whose picture the view is, and what stands there in plain words; it throws, by what the ride lacks, when the ride never shows it.
 * PICK (kit/07-QUALITY-BAR.md l.99 to l.108 says what each view shows and not which of the ride's moments it
 * is; l.97 leaves the second to the Builder): each rule below is the plainest reading of its words, and the
 * first such step of the ride where several are equal.
 */
export const FINDERS = {
  /** "with its crowd at its densest": the most enemies in the view while the world moves. */
  densestCrowd(trace) {
    const found = best(trace, moving, (t) => t.inView, 0);
    if (found === null) throw new Error('the ride never has an enemy in its view');
    return { step: found.step, words: `${found.score} enemies in the view, the most of the ride` };
  },
  /** "at a gallop in a crowd": the most enemies in the view while the world moves and the knight rides at the whole of his mount's speed. */
  gallopInCrowd(trace) {
    if (!trace.some((t) => moving(t) && t.pace >= GALLOP)) throw new Error('the knight never rides at the whole of his mount\'s speed in this ride');
    const found = best(trace, (t) => moving(t) && t.pace >= GALLOP, (t) => t.inView, 0);
    if (found === null) throw new Error('the knight never gallops with an enemy in the view');
    return { step: found.step, words: `${found.score} enemies in the view, the most while the knight rides at the whole of his mount's speed` };
  },
  /**
   * "one weapon at its first level against a few enemies": the most enemies in the view while the world moves
   * and the knight still holds what the ride began with, one weapon at the rank it began at.
   */
  oneWeaponFewEnemies(trace) {
    const start = trace[0]?.held;
    if (typeof start !== 'string' || start === '' || start.includes(',')) throw new Error(`the ride does not begin with one weapon (it begins with "${start ?? ''}")`);
    const found = best(trace, (t) => moving(t) && t.held === start, (t) => t.inView, 0);
    if (found === null) throw new Error('no enemy comes into the view while the knight holds the one weapon he began with');
    return { step: found.step, words: `${found.score} enemies in the view, the most while the knight holds the one weapon he began with (${start})` };
  },
  /** "the HUD in a boss fight": the middle of the steps on which the world moves in the level's last fight. */
  lastBossMidFight(trace) {
    const steps = trace.filter((t) => t.boss !== null && t.boss.stage === 'fight' && t.boss.last && moving(t));
    if (steps.length === 0) throw new Error("the ride never fights the level's last boss");
    const mid = steps[Math.floor(steps.length / 2)];
    return { step: mid.step, words: `the level's last boss (fight ${mid.boss.fight + 1}), the middle of the fight's ${steps.length} moving steps (steps ${steps[0].step} to ${steps.at(-1).step})` };
  },
  /** "the level's last boss with its marks on the ground": in the last fight, the most of the boss's marks lying as a warning. */
  lastBossMarks: (trace) => bossMarks(trace, (boss) => boss.last, "the level's last boss"),
  /** "the first boss": the same in the first fight the ride meets. */
  firstBossMarks(trace) {
    const first = trace.find((t) => t.boss !== null && t.boss.stage === 'fight');
    if (!first) throw new Error('the ride never meets a boss');
    return bossMarks(trace, (boss) => boss.fight === first.boss.fight, 'the first boss');
  },
  /** "the first Level up": the last picture on which the ride's first hand stands, when it is laid whole. */
  firstHand(trace) {
    const [hand] = spans(trace, (t) => t.overlay === 'hand' && !t.paused);
    if (!hand) throw new Error('the ride never opens a hand');
    return { step: hand.last, words: `the first hand of the ride (steps ${hand.first} to ${hand.last})` };
  },
  /** "Level up": the last picture on which the ride's last hand stands, the build at its fullest under it. */
  lastHand(trace) {
    const hands = spans(trace, (t) => t.overlay === 'hand' && !t.paused);
    if (hands.length === 0) throw new Error('the ride never opens a hand');
    const hand = hands.at(-1);
    return { step: hand.last, words: `the last hand of the ride, hand ${hands.length} of ${hands.length} (steps ${hand.first} to ${hand.last})` };
  },
  /** "the Level up hand over the field": the hand that stands over the most enemies in the view, at its last picture. */
  crowdedHand(trace) {
    const hands = spans(trace, (t) => t.overlay === 'hand' && !t.paused);
    if (hands.length === 0) throw new Error('the ride never opens a hand');
    let found = hands[0];
    for (const hand of hands) if (hand.steps.at(-1).inView > found.steps.at(-1).inView) found = hand;
    return { step: found.last, words: `hand ${hands.indexOf(found) + 1} of ${hands.length}, over ${found.steps.at(-1).inView} enemies in the view` };
  },
  /** "a chest opening": the middle of the first chest's reveal; the chest's first picture when it opens without one. */
  chestOpening(trace) {
    const [chest] = spans(trace, (t) => t.overlay === 'chest' && !t.paused);
    if (!chest) throw new Error('the ride never opens a chest');
    const reveal = chest.steps.filter((t) => t.stage === 'reveal');
    if (reveal.length === 0) return { step: chest.first, words: `the first chest as it opens, with no reveal (steps ${chest.first} to ${chest.last})` };
    return { step: reveal[Math.floor(reveal.length / 2)].step, words: `the middle of the first chest's reveal (steps ${reveal[0].step} to ${reveal.at(-1).step})` };
  },
  /** "Chest": the first chest's summary, at its last picture. */
  chestSummary(trace) {
    const [chest] = spans(trace, (t) => t.overlay === 'chest' && !t.paused);
    if (!chest) throw new Error('the ride never opens a chest');
    const summary = chest.steps.filter((t) => t.stage === 'summary');
    if (summary.length === 0) throw new Error('the first chest of the ride never shows its summary');
    return { step: summary.at(-1).step, words: `the first chest's summary (steps ${summary[0].step} to ${summary.at(-1).step})` };
  },
  /**
   * "the Results": the ride's last step, where it is over, a clear or a death as the ride went (the lead's
   * ruling of Dec 3, 2026, 2:37 AM MT: "still 4 is the ride's end, and a first run that dies is a true
   * Results"). `atEnd` asks the caller to say which end it is, by the name of the screen that stands there.
   */
  results(trace) {
    const last = trace.at(-1);
    if (!last || !last.ended) throw new Error('the ride reaches no end');
    return { step: last.step, words: 'the end of the ride', atEnd: true };
  },
  /** "the opening", "the first minutes": the ride's first step. */
  opening(trace) {
    if (trace.length === 0) throw new Error('the ride has no step');
    return { step: 0, words: 'the start of the ride' };
  },
};

function bossMarks(trace, which, name) {
  const inFight = (t) => t.boss !== null && t.boss.stage === 'fight' && which(t.boss) && moving(t);
  if (!trace.some(inFight)) throw new Error(`the ride never fights ${name}`);
  const found = best(trace, inFight, (t) => t.bossMarks, 0);
  if (found === null) throw new Error(`${name} never lays a mark on the ground in this ride`);
  return { step: found.step, words: `${name} (fight ${found.at.boss.fight + 1}) with ${found.score} of its marks on the ground, the most of the fight` };
}

/** The moment of a rule's name, or a fault that names the rules there are. */
export function findMoment(rule, trace) {
  if (!Object.hasOwn(FINDERS, rule)) throw new Error(`There is no rule "${rule}" for a view's moment. The rules are: ${Object.keys(FINDERS).join(', ')}.`);
  return FINDERS[rule](trace);
}
