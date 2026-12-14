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
 *   pace: number, held: string, mutation?: string, mutationFinal?: string, pickupsInView?: number,
 *   statusInView?: number, named?: string, chests?: string, drops?: string,
 *   show?: { moment: string, place: number | null, step: number, of: number } }} TraceStep
 * A ride after `step` steps: the picture the page draws at toTick(step). `pace` is the knight's speed as a
 * share of his mount's (1 is the whole of it); `held` is the weapons he carries, each with its rank and form;
 * `mutation` is the mount's mutation, each element with its stage, and `mutationFinal` the elements at the
 * last stage the data names; `pickupsInView` and `statusInView` count the pickups lying in the view and the
 * enemies in it whose body shows a status; `named` is the named elites that stand in the view, by their data
 * id; `chests` the ids of the chests that lie in it untouched, `drops` of those that dropped in it on this step;
 * `show`, on a step the ride's first chest stands on its reveal under the app's show, the show's moment by the
 * app's name, the show's step the picture stands on and the show's whole length (traceOf, firstChestShowAt).
 */

/** The whole of the mount's speed, as a share: the knight at a gallop. */
const GALLOP = 1;

/** The form of a weapon that has evolved, as the rules write it (src/sim/weapons/recipes.ts, applyRecipe). */
const EVOLVED = 'evolved';
/**
 * How many evolved weapons "several" asks for, and the fewest it is still said of (the lead's ruling of Dec 3,
 * 2026, 10:42 PM MT: "three where a ride holds three at once; if none of the rides holds three, two, with the
 * count said in the views line as a limit"). Counts of this tool's reading and no number of the game.
 */
export const SEVERAL = 3;
export const SEVERAL_LEAST = 2;
/** Where the kit says "several evolved weapons": the row of `arsenal` in the table of the judged views. */
export const SEVERAL_SAID = 'kit/02-SUBJECT.md l.151';

/**
 * The app's word for the moment of a chest's show at its fullest (src/app/chest-show/index.ts, MomentName; the
 * screen's parts, src/ui/flow.ts, SHOW_ORDER). A word of the app and no number of the game; held against the
 * app's own schedule by tests/capture/chest-wait.test.ts.
 */
export const SHOW_PEAK = 'peak';

/** The weapons of a step, from its `held`: [{ item, rank, form }]. */
const weaponsOf = (t) => (typeof t.held === 'string' && t.held !== '' ? t.held.split(',').map((w) => { const [item, rank, form] = w.split(':'); return { item, rank: Number(rank), form }; }) : []);
/** The evolved weapons of a step, by name. */
const evolvedOf = (t) => weaponsOf(t).filter((w) => w.form === EVOLVED).map((w) => w.item);
/** The form of a weapon made of two, as the rules write it (src/sim/contract/types.ts, Slot.form). */
const FUSION = 'fusion';
/** The fusions of a step, by name. */
const fusedOf = (t) => weaponsOf(t).filter((w) => w.form === FUSION).map((w) => w.item);
/** The stages of a step's mutation, from its `mutation`: Map(element -> stage). */
const stagesOf = (t) => new Map(typeof t.mutation === 'string' && t.mutation !== '' ? t.mutation.split(',').map((m) => { const [element, stage] = m.split(':'); return [element, Number(stage)]; }) : []);
/** The elements of a step that stand at the last stage. */
const finalOf = (t) => (typeof t.mutationFinal === 'string' && t.mutationFinal !== '' ? t.mutationFinal.split(',') : []);

/**
 * Where a clip begins so that the steps `first` to `last` lie in its middle: half of what the clip has left
 * over before them, and the ride's start when that is before it.
 */
const clipAround = (first, last, clipSteps) => Math.max(0, first - Math.max(0, Math.floor((clipSteps - (last - first + 1)) / 2)));

/** The clip's length in steps that a rule of a clip is asked with, or a fault that says the rule needs it. */
function clipStepsOf(ask, rule) {
  if (!ask || !Number.isInteger(ask.clipSteps) || ask.clipSteps <= 0) throw new Error(`the rule ${rule} is of a clip and was asked with no length of the clip in steps`);
  return ask.clipSteps;
}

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
 * The moment of the Defeat screen that stands when the knight falls inside a boss's ring: its id in the plan's
 * list of the run's screens (src/data/ui/screens_run.json, the screen `defeat`), the one src/ui/flow.ts
 * (runScreen) gives where a boss stands with his ring. A name of the plan, held by a test against the list.
 */
export const RING_DEFEAT = 'defeat_boss_ring';

/**
 * The call of the loop, counted from the ride's last step, at which the knight is thrown from the saddle: the
 * middle of his flight. `momentCalls` is the death moment's length in calls of the loop (the data's
 * `death_moment_s` in steps: kit/addenda/012-sizes-and-lengths.md, rule 4), `fly` the share of the moment the
 * knight is in the air (src/world/rider/rig.json, `fallPlay.fly`; src/world/rider/index.ts, fallAt).
 * PICK (the lead's word of Dec 6, 2026, 9:45 AM MT: "one judged still a window at the moment the knight is
 * thrown (your pick of the call, named in the report)"; game-plan/GAME-PLAN-systems.md l.115 names the knight's
 * fall and no call of it): half the flight, to the nearest call. Both measures are read, neither is typed.
 * @param {number} momentCalls @param {number} fly
 */
export function thrownCall(momentCalls, fly) {
  if (!Number.isInteger(momentCalls) || momentCalls <= 0) throw new Error(`the death moment has no length in calls of the loop (${momentCalls}): the knight's fall is not played`);
  if (!(fly > 0 && fly <= 1)) throw new Error(`the knight's flight is no share of the death moment (${fly}): a share lies over none and up to the whole`);
  return Math.round((momentCalls * fly) / 2);
}

/**
 * How long the scene shows a chest's drop, in steps, as the rule of the still is told it
 * (tools/lib/judged-ride.mjs, dropMeasures: the scene's own two lengths). The length is read, never typed.
 * @param {number} dropSteps
 */
function dropShow(dropSteps) {
  if (!Number.isInteger(dropSteps) || dropSteps <= 0) throw new Error(`the rule is not told the length of a chest's drop in steps (${dropSteps}): the scene shows no drop`);
  return dropSteps;
}

/** The words of a comma list of a step, in order: '' gives none. */
const listOf = (words) => (typeof words === 'string' && words !== '' ? words.split(',') : []);

/**
 * The rules, by name. Each takes the trace and gives { step, words } (and `atEnd` where the step is the ride's
 * end): the step whose picture the view is, and what stands there in plain words; it throws, by what the ride lacks, when the ride never shows it.
 * A rule of a clip that lays the clip round a moment also takes `ask.clipSteps`, the clip's length in steps,
 * and its step is the clip's first; one whose clip runs from one moment to another gives `lengthSteps` too
 * (none does since row O2252 was ruled; the set still takes a length of a rule's own).
 * A rule whose ride shows less than the table's words gives `limit`, the sentence that says so in the view's row.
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
  /**
   * "a chest opening": THE PEAK OF THE FIRST CHEST'S SHOW (the lead's ruling of Dec 7, 2026, 12:28 AM MT: "THE
   * PEAK, the step where the show stands at its fullest (the chest open, its light at the most, the reward
   * card whole). Say in the record which step of the 360 that is and by which rule it is found, so that it
   * does not drift when the show is rebuilt"; "The lid is the clips, not the stills"). It is found by the NAME
   * the app's show gives its moment (SHOW_PEAK), on the steps the trace holds of that show (`show`, from
   * tools/lib/judged-ride.mjs, traceOf with chestShowOf): no step of the show is typed, so a show rebuilt with
   * other lengths gives the same picture of it, and the words name the show's step and its whole length.
   * PICK (the ruling names the peak and no step of it; kit/addenda/030 gives the peak a length and no fullest
   * step): its FIRST picture with no pause on it. By the app's schedule the peak's own cue and the first beat
   * of its strobe fall on the peak's first step and the gold's figure stands whole from it
   * (src/app/chest-show/index.ts, `lay('peak', ...)`, `lights`, `gold.whole`), and the app tells the screen
   * every place locked from it (src/app/core.ts, showAsk: `locked` of the peak is the chest's places). To
   * undo: another picture of `peak` here, one line.
   * Where the trace holds no peak of the first chest (a ride whose rider did not wait through the show, a
   * first chest with a change ready, whose show ends at the choice, a trace made without the show): the
   * middle of the first chest's reveal, as before the ruling, and the words say that no peak stood; the
   * chest's first picture when it opens without a reveal.
   */
  chestOpening(trace) {
    const [chest] = spans(trace, (t) => t.overlay === 'chest' && !t.paused);
    if (!chest) throw new Error('the ride never opens a chest');
    const peak = trace.filter((t) => t.show !== undefined && t.show !== null && t.show.moment === SHOW_PEAK && !t.paused);
    if (peak.length > 0) {
      const at = peak[0];
      return { step: at.step, words: `the peak of the first chest's show at its first picture: step ${at.show.step} of the show's ${at.show.of}, found by the name of the app's moment "${SHOW_PEAK}" (the ride's steps ${at.step} to ${peak.at(-1).step} hold it)` };
    }
    const reveal = chest.steps.filter((t) => t.stage === 'reveal');
    if (reveal.length === 0) return { step: chest.first, words: `the first chest as it opens, with no reveal (steps ${chest.first} to ${chest.last})` };
    const shown = trace.filter((t) => t.show !== undefined && t.show !== null);
    const none = shown.length === 0 ? '' : `: its show reaches no peak in this ride (it stood ${new Set(shown.map((t) => t.show.step)).size} of its ${shown[0].show.of} steps)`;
    return { step: reveal[Math.floor(reveal.length / 2)].step, words: `the middle of the first chest's reveal (steps ${reveal[0].step} to ${reveal.at(-1).step})${none}` };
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
  /**
   * "Defeat inside a boss's ring" (the lead's row of Dec 6, 2026, 6:26 AM MT: "A STORED RIDE THAT ENDS IN A
   * DEFEAT INSIDE A BOSS'S RING ... named in the judged list as a view of a screen in the four windows"): the
   * ride's last step, as "the Results" is, and `endMoment` asks the caller to hold the moment of the screen
   * that stands there, as the game's page picks it (src/ui/flow.ts, runScreen: the ring keeps its moment on
   * Defeat). A ride that ends elsewhere, a clear or a death outside a ring, lacks the view.
   */
  defeatInRing(trace) {
    const last = trace.at(-1);
    if (!last || !last.ended) throw new Error('the ride reaches no end');
    return { step: last.step, words: 'the end of the ride', atEnd: true, endMoment: RING_DEFEAT };
  },
  /**
   * "the moment the knight is thrown" (the lead's word of Dec 6, 2026, 9:45 AM MT: "a view rule for a call of the
   * fall, one judged still a window at the moment the knight is thrown ... so the fall is in the judged list"):
   * the ride's last step and `afterEnd` calls of the loop after it, inside the death moment, where the scene
   * plays the knight's fall and the end's screen does not stand yet. No view of the end's screen, so no `atEnd`;
   * `endRoute` asks the caller to hold that the ride ends by a death, since no other end has the moment.
   * `ask.thrownCall` is the call (thrownCall above, of the data and the rig), `ask.momentCalls` the moment's length.
   */
  knightThrown(trace, ask = {}) {
    if (!Number.isInteger(ask.thrownCall) || !Number.isInteger(ask.momentCalls)) throw new Error('the rule is not told the call of the death moment at which the knight is thrown (ask.thrownCall, ask.momentCalls)');
    const last = trace.at(-1);
    if (!last || !last.ended) throw new Error('the ride reaches no end');
    return { step: last.step, afterEnd: ask.thrownCall, endRoute: 'death', words: `the knight thrown from the saddle: call ${ask.thrownCall} of ${ask.momentCalls} of the death moment after the ride's last step` };
  },
  /**
   * "a mutation at its third stage in play": the most enemies in the view while the world moves and a mutation
   * of the mount stands at the last stage the data names.
   */
  mutationFinalStage(trace) {
    if (!trace.some((t) => finalOf(t).length > 0)) throw new Error('no mutation reaches its last stage in this ride');
    const found = best(trace, (t) => moving(t) && finalOf(t).length > 0, (t) => t.inView, 0);
    if (found === null) throw new Error('no enemy comes into the view while a mutation stands at its last stage');
    return { step: found.step, words: `${found.score} enemies in the view, the most while a mutation stands at its last stage (${finalOf(found.at).join(', ')})` };
  },
  /**
   * "a ride in which a mutation rises through its stages": the first mutation of the ride to reach its last
   * stage, the step of that rise in the middle of the clip.
   * PICK (kit/07-QUALITY-BAR.md l.104 names the rise and no part of the ride; a mutation's stages lie minutes
   * apart): the clip shows the last rise, where the mutation is whole, and the words say the steps of the
   * rises before it.
   */
  mutationRising(trace, ask) {
    const clipSteps = clipStepsOf(ask, 'mutationRising');
    const top = trace.find((t) => finalOf(t).length > 0);
    if (!top) throw new Error('no mutation reaches its last stage in this ride');
    const [element] = finalOf(top);
    const rises = [];
    let was;
    for (const t of trace) {
      const stage = stagesOf(t).get(element);
      if (stage !== undefined && stage !== was) rises.push(`stage ${stage} at step ${t.step}`);
      if (stage !== undefined) was = stage;
      if (t.step === top.step) break;
    }
    return { step: clipAround(top.step, top.step, clipSteps), words: `the mutation ${element} rises to its last stage at step ${top.step}, in the middle of the clip (${rises.join(', ')})` };
  },
  /**
   * "several evolved weapons firing in a crowd": the most enemies in the view while the world moves and the
   * knight holds the most evolved weapons the ride ever holds at once, SEVERAL or more; with fewer the words
   * say the count as a limit and `limit` gives the sentence for the view's row, and under SEVERAL_LEAST the
   * ride does not show the view. Asked with `ask.whole`, a ride with fewer than SEVERAL does not show it at
   * all (the manager's ruling BUILD-40, point 6, Dec 4, 2026: "TWO IS NOT SEVERAL").
   */
  evolvedInCrowd(trace, ask) {
    let most = 0;
    for (const t of trace) most = Math.max(most, evolvedOf(t).length);
    const least = ask?.whole === true ? SEVERAL : SEVERAL_LEAST;
    if (most < least) throw new Error(`the knight never holds ${least} evolved weapons at once in this ride (the most is ${most})`);
    const found = best(trace, (t) => moving(t) && evolvedOf(t).length === most, (t) => t.inView, 0);
    if (found === null) throw new Error(`no enemy comes into the view while the knight holds his ${most} evolved weapons`);
    const words = `${found.score} enemies in the view, the most while the knight holds ${most} evolved weapons (${evolvedOf(found.at).join(', ')}), the most of the ride at once`;
    if (most >= SEVERAL) return { step: found.step, words };
    // The lead's word of Dec 3, 2026, 11:13 PM MT: "Say in the row that the kit's word is several
    // (kit/02-SUBJECT.md l.151) and that the ride shows two."
    const limit = `A LIMIT: the kit's word is several (${SEVERAL_SAID}) and this ride shows ${most} evolved weapons at once, never ${SEVERAL}.`;
    return { step: found.step, words: `${words}; ${limit}`, limit };
  },
  /**
   * "a fusion firing": the most enemies in the view while the world moves and the knight holds a fusion, a
   * weapon made of two.
   */
  fusionFiring(trace) {
    if (!trace.some((t) => fusedOf(t).length > 0)) throw new Error('no fusion is made in this ride');
    const found = best(trace, (t) => moving(t) && fusedOf(t).length > 0, (t) => t.inView, 0);
    if (found === null) throw new Error('no enemy comes into the view while the knight holds a fusion');
    return { step: found.step, words: `${found.score} enemies in the view, the most while the knight holds a fusion (${fusedOf(found.at).join(', ')})` };
  },
  /**
   * "pickups and statuses in view": while the world moves, with a pickup lying in the view and a status shown
   * on an enemy in it, the most pickups, and among those steps the most enemies that show a status.
   */
  pickupsAndStatuses(trace) {
    const both = (t) => moving(t) && (t.pickupsInView ?? 0) > 0 && (t.statusInView ?? 0) > 0;
    const pickups = best(trace, both, (t) => t.pickupsInView);
    if (pickups === null) throw new Error('the ride never has a pickup and an enemy that shows a status in its view at once');
    const found = best(trace, (t) => both(t) && t.pickupsInView === pickups.score, (t) => t.statusInView);
    return { step: found.step, words: `${found.at.pickupsInView} pickups in the view, the most beside a status, and ${found.score} enemies that show a status, the most beside them` };
  },
  /**
   * "one weapon from its first level to its evolved form across a replay": the first weapon of the ride to
   * evolve, the step of its turn to the evolved form in the middle of the clip.
   * RULED (row O2252 of the keeper's list, the lead's pm268 of Dec 11, 2026, 7:54 AM MT: "20 s with the turn in
   * the middle"; kit/07-QUALITY-BAR.md l.97 leaves a clip's length to the Builder): the clip is as long as the
   * unit's own clip, as the rider's clip holds its mutation's last rise in its middle. Before the ruling the
   * clip ran from the step the knight first held the weapon to the clip's length after the turn, ten minutes
   * and more of a ride, stopped by its maker for the disk when it was drawn; the weapon at its first level is
   * still4 of the unit.
   * The words say where the knight first holds the weapon and at which rank.
   */
  firstWeaponEvolves(trace, ask) {
    const clipSteps = clipStepsOf(ask, 'firstWeaponEvolves');
    const done = trace.find((t) => evolvedOf(t).length > 0);
    if (!done) throw new Error('no weapon evolves in this ride');
    const [item] = evolvedOf(done);
    const from = trace.find((t) => weaponsOf(t).some((w) => w.item === item));
    const rank = weaponsOf(from).find((w) => w.item === item).rank;
    return { step: clipAround(done.step, done.step, clipSteps), words: `${item} turns to its evolved form at step ${done.step}, in the middle of the clip (the knight first holds it at step ${from.step}, rank ${rank})` };
  },
  /**
   * "a chest opening into an evolution": a chest of the ride over which a weapon evolves, its steps in the
   * middle of the clip.
   * PICK (kit/02-SUBJECT.md l.152 names the chest and no other part of the run's screens; the lead's word of
   * Dec 4, 2026, 12:23 AM MT: the clip serves a judge of the screens where it "shows more of the run's
   * screens (a level-up hand opened and closed, a chest's reveal)"): among the chests that open into an
   * evolution it is the one whose clip holds the most hands opened and closed, and the first where equal.
   */
  chestIntoEvolution(trace, ask) {
    const clipSteps = clipStepsOf(ask, 'chestIntoEvolution');
    const chests = spans(trace, (t) => t.overlay === 'chest' && !t.paused);
    if (chests.length === 0) throw new Error('the ride never opens a chest');
    // The form is made as the chest is taken: read on the first step after the chest, against the last before it.
    const beside = (step) => trace.find((t) => t.step === step);
    const made = (chest) => {
      const before = evolvedOf(beside(chest.first - 1) ?? {});
      return evolvedOf(beside(chest.last + 1) ?? chest.steps.at(-1)).filter((item) => !before.includes(item));
    };
    const into = chests.filter((c) => made(c).length > 0);
    if (into.length === 0) throw new Error('no chest of the ride opens into an evolution');
    const hands = spans(trace, (t) => t.overlay === 'hand' && !t.paused);
    const clipOf = (chest) => {
      const first = clipAround(chest.first, chest.last, clipSteps);
      // A hand opened and closed in the clip: its first picture after the clip's first, its last before the clip's last.
      return { first, hands: hands.filter((h) => h.first > first && h.last < first + clipSteps - 1) };
    };
    let chest = into[0];
    for (const c of into) if (clipOf(c).hands.length > clipOf(chest).hands.length) chest = c;
    const clip = clipOf(chest);
    const handWords = clip.hands.length === 0 ? 'no hand opened and closed in the clip'
      : `${clip.hands.length} hand${clip.hands.length === 1 ? '' : 's'} opened and closed in the clip (${clip.hands.map((h) => `steps ${h.first} to ${h.last}`).join(', ')})`;
    const amongWords = into.length === 1 ? 'the one chest of the ride that opens into an evolution' : `the most of the ${into.length} chests of the ride that open into an evolution`;
    return { step: clip.first, words: `chest ${chests.indexOf(chest) + 1} of ${chests.length} (steps ${chest.first} to ${chest.last}) opens into the evolved form of ${made(chest).join(', ')}, in the middle of the clip; ${handWords}${into.length === 1 ? `: ${amongWords}` : `, ${amongWords}`}` };
  },
  /**
   * "a named elite, a chest dropping" (kit/07-QUALITY-BAR.md l.102, the fourth still of a land): the chest
   * that dropped lies bare in the picture and a named elite stands in the view.
   * THE LEAD'S RULING (Dec 6, 2026, 12:16 PM MT, on the still of the middle of the drop's show, where the
   * chest lay under its own star and then under the crowd): "a still named for a chest dropping must show the
   * chest ... the body of the chest is seen in the picture (not under the star, not under a body) with the
   * named elite in the view; take the step that holds both, the first after the show at which the chest lies
   * bare if need be". So: of the chests that drop in the view, in the ride's order, the first that has such a
   * step, and of its steps the first: past the drop's show (the star is gone), the chest still untaken and bare
   * (`bare` of the trace: tools/lib/judged-ride.mjs, bareChests: under no body, living or dying, and no part
   * of the interface), a named elite's picture whole in the view (`namedWhole`), the world moving.
   * PICK (the table names the two and not how they stand to each other): both in one picture. A named elite's
   * own chest drops on the step he is gone from the field, so a picture of it holds no named elite: the chest
   * is therefore any chest of the ride, an elite's, a boss's or a Runner's. To undo: ask of the drop that a
   * named elite fell on its step, and the still shows the chest with the burst of his death.
   * `ask.dropSteps` is how long the scene shows a drop, in steps (tools/lib/judged-ride.mjs, dropMeasures).
   */
  namedEliteChestDrop(trace, ask = {}) {
    const show = dropShow(ask?.dropSteps);
    if (!trace.some((t) => listOf(t.named).length > 0)) throw new Error('the ride never has a named elite in its view');
    const drops = trace.flatMap((t) => listOf(t.drops).map((id) => ({ id, at: t.step })));
    if (drops.length === 0) throw new Error('no chest drops in the view in this ride');
    for (const [n, drop] of drops.entries()) {
      const picture = trace.find((t) => t.step >= drop.at + show && moving(t) && listOf(t.namedWhole).length > 0 && listOf(t.bare).includes(drop.id));
      if (!picture) continue;
      const named = listOf(picture.namedWhole);
      return { step: picture.step, words: `chest ${drop.id} drops in the view at step ${drop.at} (drop ${n + 1} of ${drops.length} of the ride); the picture is ${picture.step - drop.at} steps after it, the first step after the ${show} steps of the drop's show at which the chest lies bare in the view (no body's picture and no part of the interface over it) while the named elite${named.length === 1 ? '' : 's'} ${named.join(', ')} stand${named.length === 1 ? 's' : ''} whole in the view` };
    }
    throw new Error(`no chest of the ride's ${drops.length} drop${drops.length === 1 ? '' : 's'} lies bare in the view after its show while a named elite stands whole in the view`);
  },
  /**
   * "a stretch of a committed replay of one of the land's middle levels" (kit/07-QUALITY-BAR.md l.102, the
   * clip of a land): the warning of the first fight the ride meets, in the middle of the clip.
   * PICK (the table names a stretch and not which; l.97 leaves it to the Builder): the stretch that holds the
   * most kinds of what a land is in one clip, its regular enemies and elites on its floor before the warning,
   * the warning, and the boss with his marks after it. To undo: name another rule of a clip for the view in
   * the plan (tools/judged.mjs, PLAN), `opening` for the ride's first seconds.
   */
  firstBossWarning(trace, ask) {
    const clipSteps = clipStepsOf(ask, 'firstBossWarning');
    const [warning] = spans(trace, (t) => t.boss !== null && t.boss.stage === 'warning');
    if (!warning) throw new Error('the ride never meets a boss');
    return { step: clipAround(warning.first, warning.last, clipSteps), words: `the warning of the first boss (fight ${warning.steps[0].boss.fight + 1}, steps ${warning.first} to ${warning.last}) in the middle of the clip, the level before it and the fight after it` };
  },
  /**
   * "the land's lord in a later phase" (kit/07-QUALITY-BAR.md l.102, the third still of a land): the lord is
   * the fight of more phases than one (src/sim/contract/types.ts, BossFight.phases: "Absent = 1 and 1, a boss
   * or a giant"); a later phase is one after his first. The picture is a step of the fight itself (not his
   * phase break, in which he is unhittable and harmless, and not his death), with the world moving and his
   * picture whole in the view (`boss.whole` of the trace: tools/lib/judged-ride.mjs, fightWhole).
   * PICK (the table names the phase and not the moment in it; l.97 leaves it to the Builder): the first step
   * of the most of his marks lying on the ground as a warning, as the boss's stills take theirs (bossMarks):
   * the phase's own attack is what tells it from the first. To undo: the score below.
   * Not a step at which his body may show the white of a hit (`boss.flash` of the trace:
   * tools/lib/judged-ride.mjs, fightFlash): the still of T54 caught him as a white shape (the lead's word of
   * Dec 6, 2026, 5:29 PM MT: "a step where the lord is not in his white flash").
   */
  lordLaterPhase(trace) {
    const lord = (t) => t.boss !== null && t.boss.phases > 1;
    if (!trace.some(lord)) throw new Error('the ride never meets a lord (a fight of more phases than one)');
    const fought = (t) => lord(t) && t.boss.stage === 'fight' && moving(t);
    const later = (t) => fought(t) && t.boss.phase > 1;
    if (!trace.some(later)) {
      const last = trace.filter(fought).at(-1);
      throw new Error(`the ride never fights its lord in a phase after the first (${last ? `the last it fights him in is phase ${last.boss.phase} of ${last.boss.phases}` : 'it never fights him at all'})`);
    }
    const seen = (t) => later(t) && t.boss.whole === true;
    if (!trace.some(seen)) throw new Error('the lord never stands whole in the view while the ride fights him in a phase after the first');
    const plain = (t) => seen(t) && t.boss.flash !== true;
    if (!trace.some(plain)) throw new Error('the lord is never out of the white of a hit while he stands whole in the view in a phase after the first');
    const found = best(trace, plain, (t) => t.bossMarks, 0);
    if (found === null) throw new Error('the lord never lays a mark on the ground while he stands whole in the view in a phase after the first');
    return { step: found.step, words: `the lord (fight ${found.at.boss.fight + 1}) in phase ${found.at.boss.phase} of ${found.at.boss.phases}, whole in the view and not in the white of a hit, with ${found.score} of his marks on the ground, the most of his phases after the first` };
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
export function findMoment(rule, trace, ask = {}) {
  if (!Object.hasOwn(FINDERS, rule)) throw new Error(`There is no rule "${rule}" for a view's moment. The rules are: ${Object.keys(FINDERS).join(', ')}.`);
  return FINDERS[rule](trace, ask);
}
