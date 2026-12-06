/**
 * A MEASURE, NO CURE (the lead's row of Dec 6, 2026, 12:59 AM MT): "for each boss and giant of land 1, on the
 * upright phone and the sideways phone, the share of the steps of its tells on which the whole of its warning
 * mark lies inside the window under the top strip, and the worst step named; a number a boss".
 *
 * IT RUNS ONLY WHEN ASKED: `BOSS_MARKS_MEASURE=all npx vitest run tests/sim/boss/marks-in-window.measure.test.ts`
 * (or a level's id in the place of `all`, such as LA1.2, for that level's rides alone). Without the word it
 * is skipped whole: it rides sixteen levels on the real loop, minutes of a machine, and holds no rule. What
 * it prints is the measure; what it holds is only that the rides came to each fight they were sent to.
 *
 * WHAT IS RIDDEN. The bosses of the first land are the kinds its fights name (a role, or the giant of an
 * enemy); each is met in the first fight of the land that has it, the earliest in its level first, so that
 * the fewest fights lie before it. A fight that names neither (a lord's) is not this module's and is said in
 * the print. Each level is ridden from its first step on every real module by the bed's every-tick rider
 * (tests/sim/integration/bed.ts), on the window of the judged ride of that name (judged/*.json: its view
 * with the HUD's strip, its cap row, its seed), with the field's start value the data's own
 * (`field_zoom_start`; none is given by the start). THE ONE SWITCH OF A TEST: RunStart.keptAlive (the
 * contract's: "the knight's health never falls under 1"), so that a ride reaches a fight that lies behind
 * another and rides it to the boss's end; a hit still lands and pushes as it does. The ride ends when the
 * last fight it was sent to is over (the boss killed or gone), or at the bed's cap of steps for that level
 * (twice its length). THE SEEDS: the judged ride's own first; where that ride leaves a boss it was sent to
 * unmet, or met with no step of a tell (a boss ahead of it not killed in the cap; a Runner gone before it
 * told), the bed's other seeds are ridden in their order until each has a number, and every ride is printed.
 *
 * WHAT IS COUNTED, on every step a fight of the level's stands: the hazards the boss's module owns that are
 * in their tell and show a warning mark (marks-window.ts, warningMark). A step with one or more is a step of
 * its tells; it is WHOLE INSIDE when the least upright rectangle about each of those marks lies in the
 * window under the top strip (windowUnderStrip: the view shown, less base.hudTop times the zoom under its
 * top). The worst step is the one where a mark lies furthest out at its worst side, in L. Beside them: the
 * steps of its tells on which the view shown was closer than the window itself (the field's closer view not
 * yet eased out), and how many of those were not whole inside.
 * NOT COUNTED: the entry marks of a giant's call (BossFight.entryMarks: no hazard); the HUD's parts that lie
 * over the field under the strip (hudOver); a mark's rounded ends (a capsule is taken by its rectangle, so a
 * mark is never said inside when it is not; it may be said out by less than the hair of a corner).
 * PICK (the lead's words name "the top strip" and no foot): the strip is base.hudTop, the block as it stands
 * in a ring fight, on every step a fight stands, the warning's steps too. To undo: one line of
 * windowUnderStrip.
 *
 * No number of the game is typed.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { CapRowName, LevelId, ReplayFile, RunStart } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider } from '../integration/bed';
import { extentOf, outBy, warningMark, windowUnderStrip } from './marks-window';

/** The word that turns the measure on: `all`, or a level's id. Absent or empty: the file is skipped. */
const ASKED = process.env['BOSS_MARKS_MEASURE'] ?? '';

/** A ride's own limit, a test's clock: a level kept alive to the bed's cap of steps on the real loop. */
const MEASURE_RIDE_MS = 900_000;
vi.setConfig({ testTimeout: MEASURE_RIDE_MS });

/** The windows asked for, by the names of the judged rides. */
const WINDOWS = ['phone-upright', 'phone-sideways'] as const;
const DIR = 'judged';
const NAMED = /-seed-(\d+)-(.+)\.json$/;

interface Judged { name: string; start: RunStart; capRow: CapRowName; seed: number }

/** The judged ride of a window: of the least seed that has one. */
function judged(name: string): Judged {
  const rides = readdirSync(DIR).filter((f) => NAMED.exec(f)?.[2] === name).map((f) => JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')) as ReplayFile);
  if (rides.length === 0) throw new Error(`no judged ride of the window ${name} under ${DIR}/`);
  const ride = rides.reduce((a, b) => (a.seed <= b.seed ? a : b));
  return { name, start: ride.start, capRow: ride.capRow, seed: ride.seed };
}

interface Want { kind: string; level: LevelId; fight: number }

/** The bosses of the first land, each at the first fight that has it (the least place in a level, then the least level), and the fights that name none. */
function wanted(): { wants: Want[]; unnamed: string[] } {
  const land = levels.reduce((a, b) => (a.number <= b.number ? a : b));
  const wants = new Map<string, Want>();
  const unnamed: string[] = [];
  for (const lv of land.levels) {
    const level = `LA${land.number}.${lv.level}` as LevelId;
    lv.fights.forEach((x, fight) => {
      const kind = x.giantOf?.[0] !== undefined ? `Giant ${x.giantOf[0]}` : x.role;
      if (kind === undefined) {
        unnamed.push(`${level} fight ${fight}`);
        return;
      }
      const have = wants.get(kind);
      if (have === undefined || fight < have.fight) wants.set(kind, { kind, level, fight });
    });
  }
  return { wants: [...wants.values()], unnamed };
}

interface Count {
  /** The steps on which a tell of the boss's showed a warning mark. */
  steps: number;
  /** Those on which the whole of every such mark lay in the window under the strip. */
  inside: number;
  /** The marks counted, a hazard a step. */
  marks: number;
  /** The steps of its tells on which the view shown was closer than the window itself, and those of them not whole inside. */
  closer: number;
  closerOut: number;
  worst: { out: number; tick: number; attack: string; zoom: number } | null;
  zoomLeast: number;
  zoomMost: number;
  card: string;
  body: string;
  from: number;
  killed: number;
  /** The first tick on which the fight no longer stood; -1 while it stands. */
  over: number;
}

const { wants, unnamed } = wanted();
const byLevel = new Map<LevelId, Want[]>();
for (const w of wants) byLevel.set(w.level, [...(byLevel.get(w.level) ?? []), w]);
const rides = [...byLevel.entries()].filter(([level]) => ASKED === 'all' || ASKED === level).flatMap(([level, list]) => WINDOWS.map((window) => ({ level, list, window })));

/** One ride of a level on a window by a seed: the count of each fight of the list it came to, and how it ended. */
function ride(level: LevelId, list: readonly Want[], j: Judged, seed: number): { counts: Map<number, Count>; steps: number; cap: number; ended: string; zoomStart: string } {
  const sim = createSim({ ...j.start, level, firstRun: false, keptAlive: true }, seed, j.capRow, buildModules());
  const state = sim.state;
  const rider = new EveryTickRider(seed);
  const last = Math.max(...list.map((w) => w.fight));
  const counts = new Map<number, Count>();
  const cap = (1 + 1) * ticksOf(sim.data.level(level).lengthS);
  let steps = 0;
  let done = false;
  for (; steps < cap && state.run.end === null && !done; steps++) {
    const events = sim.step(rider.inputs(state)).events;
    const tick = state.clock.tick;
    for (const e of events) {
      if (e.type !== 'bossKilled') continue;
      const c = counts.get(e.fight);
      if (c !== undefined) c.killed = tick;
    }
    const fight = state.boss;
    for (const [n, c] of counts) {
      if (c.over < 0 && (fight === null || fight.fight !== n)) c.over = tick;
    }
    if (counts.has(last) && (fight === null || fight.fight !== last)) done = true;
    if (fight === null || !list.some((w) => w.fight === fight.fight)) continue;
    let c = counts.get(fight.fight);
    if (c === undefined) {
      c = { steps: 0, inside: 0, marks: 0, closer: 0, closerOut: 0, worst: null, zoomLeast: state.view.zoom, zoomMost: state.view.zoom, card: fight.card, body: '', from: tick, killed: -1, over: -1 };
      counts.set(fight.fight, c);
    }
    if (c.body === '') c.body = state.enemies.find((e) => e.id === fight.enemyId)?.body ?? '';
    const win = windowUnderStrip(state);
    let told = 0;
    let out = 0;
    let which = '';
    for (const h of state.hazards) {
      if (h.owner !== 'boss') continue;
      const mark = warningMark(h, tick);
      if (mark === null) continue;
      told += 1;
      const by = outBy(extentOf(mark), win);
      if (by > out || which === '') {
        out = by;
        which = h.attack;
      }
    }
    if (told === 0) continue;
    c.steps += 1;
    c.marks += told;
    if (out <= 0) c.inside += 1;
    // Closer than the window itself: the rectangle shown is narrower than the base's.
    if (state.view.w < state.view.base.w) {
      c.closer += 1;
      if (out > 0) c.closerOut += 1;
    }
    if (c.worst === null || out > c.worst.out) c.worst = { out, tick, attack: which, zoom: state.view.zoom };
    // The least and the most zoom of the steps of its tells alone: the first of them sets both.
    c.zoomLeast = c.steps === 1 ? state.view.zoom : Math.min(c.zoomLeast, state.view.zoom);
    c.zoomMost = c.steps === 1 ? state.view.zoom : Math.max(c.zoomMost, state.view.zoom);
  }
  const ended = state.run.end !== null ? `the run ended (${state.run.end.route}) at tick ${state.clock.tick}` : done ? `its last fight over at tick ${state.clock.tick}` : `the cap of ${cap} steps`;
  return { counts, steps, cap, ended, zoomStart: String(sim.data.number('field_zoom_start')) };
}

describe.runIf(ASKED !== '')('a measure: the warning marks of the bosses of the first land in the window under the top strip', () => {
  it('names what it rides', () => {
    console.log(`MEASURE the bosses of the first land: ${wants.map((w) => `${w.kind} at ${w.level} fight ${w.fight}`).join('; ')}. Named by no role and no giant, not measured: ${unnamed.join(', ') || 'none'}.`);
    expect(rides.length).toBeGreaterThan(0);
  });

  it.each(rides)('$level on the $window', ({ level, list, window }) => {
    const j = judged(window);
    const seeds = [j.seed, ...BED_SEEDS.filter((s) => s !== j.seed)];
    const places = 1 + 1;
    /** The fights of the list that a ride came to, and those that have a step of a tell. */
    const met = new Set<number>();
    const numbered = new Set<number>();
    for (const seed of seeds) {
      if (list.every((w) => numbered.has(w.fight))) break;
      const r = ride(level, list, j, seed);
      for (const w of list) {
        const c = r.counts.get(w.fight);
        const what = `MEASURE ${w.kind} | ${level} fight ${w.fight} | ${window} | seed ${seed} | field_zoom_start ${r.zoomStart}`;
        if (c === undefined) {
          console.log(`${what} | NOT MET: the ride ended at ${r.ended} after ${r.steps} steps`);
          continue;
        }
        met.add(w.fight);
        if (c.steps > 0) numbered.add(w.fight);
        const share = c.steps > 0 ? `${((100 * c.inside) / c.steps).toFixed(1 + 0)} %` : 'no step of a tell';
        const worst = c.worst === null ? 'none' : c.worst.out > 0
          ? `tick ${c.worst.tick}, ${c.worst.attack}, out by ${c.worst.out.toFixed(places + 1)} L at zoom ${c.worst.zoom.toFixed(places + 1)}`
          : 'none lies out';
        const zooms = c.steps > 0 ? `${c.zoomLeast.toFixed(places + 1)} to ${c.zoomMost.toFixed(places + 1)}` : 'none';
        const end = c.killed >= 0 ? `killed at tick ${c.killed}` : c.over >= 0 ? `not killed, the fight over at tick ${c.over}` : `not killed in ${r.steps} steps (the cap ${r.cap})`;
        console.log(`${what} | ${c.card} | ${c.body || 'no body seen'} | steps of its tells ${c.steps} | whole inside ${c.inside} | share ${share} | marks ${c.marks} | worst: ${worst} | zoom on those steps ${zooms} | of them under a closer view ${c.closer}, not whole inside ${c.closerOut} | fight from tick ${c.from} | ${end}`);
      }
    }
    for (const w of list) {
      expect(met.has(w.fight), `no ride of ${level} on the ${window} (seeds ${seeds.join(', ')}) came to the fight ${w.fight} (${w.kind})`).toBe(true);
    }
  });
});
