// The lane he was shown, in the real loop (the lead's ruling of Dec 4, 2026, 5:24 AM MT, "red first on the
// probe's 18"). The finding (the lead's mail of Dec 4, 2026, 5:16 AM MT, measured by the weapons' agent): on
// the level named there the rider with his own start dies in the first boss's fight on the seeds 0 to 3. The
// riders' measure of it: nearly every hit was taken in a lane he had left in its tell and ridden back into
// while the boss flew down it. Here the same four rides go to the end of that first fight, by the rider's own
// `decide` in the order `playRun` keeps (bots/play.ts), and every hit of the fight is laid beside the lane its
// strike was told by. The level's name and the seeds are the finding's own, but for the fourth seed (the PICK at
// SEEDS); no number of the game is typed.
//
// The same four rides, read a second way (the lead's order of Dec 4, 2026, 8:04 AM MT, "why he stood 360
// ticks", and his ruling of 8:56 AM MT): on every tick of that fight his goal (goalOf, with the strike steerOf
// hands it) is laid beside the line the locked ring's wall holds him at. Each seed is ridden once and both
// readings are taken from that one ride.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { thingOf, wholeOf } from '../../src/sim/contract/index';
import type { AnyShape, LevelId } from '../../src/sim/contract/index';
import * as hudTop from '../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../src/ui/window-rule';
import { barViewOf } from '../../bots/bar-view';
import { CAP_ROW, levelFactsOf, startWindow, weaponIdsByName } from '../../bots/command';
import type { HudStrip } from '../../bots/command';
import { readCardScore, readRecipes } from '../../bots/plan';
import { NO_END_WORDS, STEP_GUARD } from '../../bots/play';
import { decide, goalOf, makeMind, shapeDistance } from '../../bots/policy';
import { riderStart } from '../../bots/riders';
import { buildText, data, modelText, read, systemsText } from './files';
import { FIGHT_RIDE_MS, PACK_MS } from './limits';

/** The level of the finding. */
const LEVEL: LevelId = 'LA7.7';
/**
 * The seeds of the finding, but for its fourth.
 * PICK (no line of the plan; the lead's rulings of Dec 6, 2026, 3:48 and 3:59 AM MT: "a seed whose premise
 * holds, named with its measure; never a weakened expect", and taking out a red seed is never silent): the
 * finding's seeds are 0 to 3. SEED 3 IS RED UNDER RULE 6 of addendum 036 (the enemies' hand-in 9a23aed0: the
 * Pack Flanker's line and the director's heading ask the contract's one wayForward). MEASURED on that tree,
 * Dec 6, 2026, 3:49:52 to 3:52:29 AM MT, with the expects of this file as they stand: seed 3 fails the two
 * expects of the PREMISE, `expect(fight.flown).toBeGreaterThan(0)` and `expect(fight.locked).toBeGreaterThan(0)`,
 * each "expected 0 to be greater than 0": no strike of the first fight flew and its ring never locked, since
 * the fight never began (the enemies' probe, STATED: the rider of seed 3 dies at tick 9,160, run level 12,
 * before the first boss's warning). The two expects of the RULE (`rodeBack` empty, `past` 0) had nothing to
 * read on that seed. Seeds 4 to 10 pass all four expects on that tree (the same run), and seeds 3 to 10 pass
 * them on main 06f459f6 (3:52:38 to 3:55:21 AM MT). Seed 4, the next, stands in the place of 3. Whether seed
 * 3's fall is the rule's fault or the ride's luck is the enemies builder's to say; if the rule's, the seed
 * goes back. To undo: 3 for 4.
 */
const SEEDS = [0, 1, 2, 4] as const;
/** The fight of the finding: the level's first. */
const FIGHT = 0;

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
/** A share as a percent: a unit, no number of the game. */
const PERCENT = 100;
const textPct = textScales()[0]! * PERCENT;
/** The strip as bots/run.mjs hands it in: the app's own functions. */
const strip: HudStrip = {
  shareOf: (name, size) => hudTop.hudTopShareOf(referenceWindow(name, size), textPct),
  viewOf: (name, size, _data, kind) => {
    const win = referenceWindow(name, size);
    return hudTop.windowView(win, layoutWindow(win), data, textPct, kind);
  },
  bar: hudTop,
  from: 'the test',
};

/** A strike of the boss as the rider was shown it. */
interface Shown {
  attack: string;
  ownerId: number;
  /** The shape it held when last seen in its tell; null for one never seen told. */
  lane: AnyShape | null;
  /** How far he stood from that lane when it was last seen told, in L. */
  clear: number;
  /** Whether he reacted to it (the rider's own draw); undefined while he has not met it. */
  reacted: boolean | undefined;
  /** Whether it has gone live. */
  live: boolean;
  /** Whether it has been seen live elsewhere than it was told. */
  flew: boolean;
}

const same = (a: AnyShape, b: AnyShape): boolean => JSON.stringify(a) === JSON.stringify(b);

interface Fight {
  rodeBack: { tick: number; attack: string; clear: number }[];
  flown: number;
  hits: number;
  ended: string | null;
  /** The ticks of the fight with its ring locked, and those of them on which his goal lay at or past the wall's line. */
  locked: number;
  past: number;
}

/** Each seed's ride, ridden once: both readings below are taken from it. */
const rides = new Map<number, Fight>();
const firstFight = (seed: number): Fight => {
  let fight = rides.get(seed);
  if (!fight) {
    fight = rideFirstFight(seed);
    rides.set(seed, fight);
  }
  return fight;
};

/**
 * The rider `all` with his own start on the level, in the commands' window, to the end of the level's first
 * fight (or his own end). Gives the hits of that fight by a strike he had reacted to and stood clear of when
 * its tell ended, how many strikes of the fight flew elsewhere than they were told, and on how many ticks of
 * the locked ring his goal lay at or past the line its wall holds him at.
 */
function rideFirstFight(seed: number): Fight {
  const { viewOfKind } = startWindow(simIndex, { read }, data, strip);
  const barView = barViewOf(hudTop, data, LEVEL, viewOfKind);
  const start = riderStart('all', { level: LEVEL, view: barView.start, modelWay: false, data });
  const run = simIndex.createSim(structuredClone(start), seed, CAP_ROW, simIndex.buildModules(), { data, buildCommit: '' });
  const mind = makeMind({ data, seed, score, recipes, modelWay: false, lord: levelFactsOf(LEVEL, data).lord });
  const tell = barView.teller();
  const state = run.state;
  const guard = data.level(LEVEL).lengthS * data.stepHz * STEP_GUARD;
  const shown = new Map<number, Shown>();
  const rodeBack: { tick: number; attack: string; clear: number }[] = [];
  let flown = 0;
  let hits = 0;
  let locked = 0;
  let past = 0;
  let warned = false;
  let ended: string | null = null;
  for (let steps = 0; state.run.end === null && ended === null; steps++) {
    if (steps >= guard) throw new Error(`Seed ${seed}: ${NO_END_WORDS} ${guard} calls of step()`);
    const told = tell?.(state) ?? null;
    const inputs = decide(state, mind);
    // His goal on this tick beside the wall's line. goalOf turns the way he rides round a boss (mind.round)
    // where it must; the reading puts it back, so the ride is the one he rides unread.
    const ring = state.boss?.ring;
    if (ring && ring.locked && state.boss!.fight === FIGHT) {
      locked++;
      const first = state.build.weapons[0];
      const strike = first ? (mind.strikeOf(first.item)[first.rank - 1] ?? 0) * state.build.derived.areaMult : 0;
      const round = mind.round;
      const goal = goalOf(state, mind, strike);
      mind.round = round;
      const dx = goal ? goal.x - ring.x : 0;
      const dy = goal ? goal.y - ring.y : 0;
      if (goal && Math.sqrt(dx * dx + dy * dy) >= ring.r - mind.senses.bodyR) past++;
    }
    // What he is shown before the step: each strike of a boss, its lane while it is told, and his own draw.
    const here = new Set(state.hazards.map((h) => h.id));
    for (const id of shown.keys()) if (!here.has(id)) shown.delete(id);
    for (const h of state.hazards) {
      if (h.owner !== 'boss' || h.effect !== undefined || h.phase === 'spent') continue;
      const lies = wholeOf(h.shape);
      let s = shown.get(h.id);
      if (!s) {
        s = { attack: h.attack, ownerId: h.ownerId, lane: null, clear: 0, reacted: undefined, live: false, flew: false };
        shown.set(h.id, s);
      }
      if (h.phase === 'tell') {
        s.lane = lies;
        s.clear = shapeDistance(lies, state.rider.pos.x, state.rider.pos.y);
      } else if (!s.flew && s.lane !== null && !same(s.lane, lies)) {
        s.flew = true;
        flown++;
      }
      if (h.phase === 'live') s.live = true;
      // His draw is kept under the drawn thing (bots/policy.ts, see): a hazard that says no thing is its own.
      s.reacted = mind.marks.get(thingOf(h)) ?? s.reacted;
    }
    const report = run.step(told === null ? inputs : [...inputs, told]);
    for (const h of state.hazards) {
      const s = shown.get(h.id);
      if (s && h.phase !== 'tell') s.live = true;
    }
    for (const event of report.events) {
      if (event.type === 'bossWarning' && event.fight === FIGHT) warned = true;
      if ((event.type === 'bossKilled' || event.type === 'bossEscaped') && event.fight === FIGHT) ended = event.type;
      if (event.type !== 'riderHit' || !warned) continue;
      hits++;
      for (const s of shown.values()) {
        if (!s.live || s.attack !== event.attack || s.ownerId !== event.from) continue;
        if (s.reacted === true && s.lane !== null && s.clear >= mind.senses.hurtR) rodeBack.push({ tick: state.clock.tick, attack: s.attack, clear: s.clear });
      }
    }
  }
  return { rodeBack, flown, hits, ended, locked, past };
}

describe('the lane he was shown, in the real loop (the lead, Dec 4, 2026, 5:24 AM MT)', () => {
  it('the level of the finding has a boss in its first fight, and the rider draws for a boss\'s strikes', () => {
    expect(data.level(LEVEL).fights.length).toBeGreaterThan(FIGHT);
    expect(makeMind({ data, seed: SEEDS[0], score, recipes, modelWay: false, lord: false }).ownDraws).toBe(true);
  }, PACK_MS);

  it.each(SEEDS.map((seed) => [seed] as const))('seed %i: he takes no hit in a lane he reacted to and had left when its tell ended, while its strike flies it', (seed) => {
    const fight = firstFight(seed);
    // The fight is the finding's: strikes of it fly elsewhere than they were told (the body that swoops down its lane).
    expect(fight.flown).toBeGreaterThan(0);
    expect(fight.rodeBack).toEqual([]);
  }, FIGHT_RIDE_MS);

  it.each(SEEDS.map((seed) => [seed] as const))('seed %i: while the ring is locked his goal never lies at or past the line its wall holds him at', (seed) => {
    const fight = firstFight(seed);
    expect(fight.locked).toBeGreaterThan(0);
    expect(fight.past).toBe(0);
  }, FIGHT_RIDE_MS);
});
