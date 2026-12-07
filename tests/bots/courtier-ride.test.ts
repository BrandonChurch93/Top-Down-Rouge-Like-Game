// The stored ride of the Lantern Courtier's fight (replays/README.md; the lead's order of Dec 6, 2026,
// 5:11 PM MT: "ONE ride of her fight stored after the mend"). Her Lure Bolts are each ONE drawn thing laid as
// several hazards (src/sim/contract/types.ts, Hazard.pieceOf; game-plan/boss-cards/LA7-gloaming-glade.md
// l.76, "Three curved Bolt lines"), and the rider draws once for a thing (bots/policy.ts, see; ruling O10).
// Here the rider of this tree (made as bots/record.ts makes him, with the switches of RIDES_WITH) rides the
// stored ride's own start and seed anew, by his own `decide` in the
// order `playRun` keeps (bots/play.ts), to the end of the level's first fight, and what the file and the
// report say of it is read from that ride: nothing is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { pieceStrays, thingOf } from '../../src/sim/contract/index';
import type { LevelId, ReplayFile } from '../../src/sim/contract/index';
import * as hudTop from '../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../src/ui/window-rule';
import { barViewOf } from '../../bots/bar-view';
import { levelFactsOf, startWindow, weaponIdsByName } from '../../bots/command';
import type { HudStrip } from '../../bots/command';
import { readCardScore, readRecipes } from '../../bots/plan';
import { NO_END_WORDS, STEP_GUARD } from '../../bots/play';
import { RIDES_WITH, decide, makeMind } from '../../bots/policy';
import { readReplayLines } from '../../bots/record';
import { STEERING_ROLE } from '../../bots/table';
import { buildText, data, modelText, read, systemsText } from './files';
import { FIGHT_RIDE_MS, PACK_MS } from './limits';

const FOLDER = path.resolve(__dirname, '../../replays');
/** The fight of the order: the level's first. */
const FIGHT = 0;
/** The words of the stored ride's line that name what it is stored for. */
const WORDS = 'Hazard.pieceOf';

const lines = readReplayLines(fs.readFileSync(path.join(FOLDER, 'README.md'), 'utf8')).filter((l) => l.proves.includes(WORDS));
const file = (): ReplayFile => JSON.parse(fs.readFileSync(path.join(FOLDER, lines[0]!.file), 'utf8')) as ReplayFile;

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

interface Fight {
  /** The drawn things of the fight laid as more than one hazard, each with the most pieces seen of it at once. */
  bent: Map<number, number>;
  /** The ticks on which the pieces in the list were not the contract's (pieceStrays). */
  strays: number;
  /** The keys of his marks, tick by tick, that were the id of a piece which names another hazard as its thing. */
  underPiece: number;
  /** The bent things he drew for, and those of them he reacted to. */
  drawn: Set<number>;
  reacted: Set<number>;
  /** The boss's drawn things of the fight he could have met, and the hazards that laid them. */
  things: Set<number>;
  hazards: Set<number>;
  /** His tally of a boss's attacks met in the fight. */
  met: number;
  ended: string | null;
  /** The inputs of the ride so far, as the run's own file holds them. */
  inputs: ReplayFile['inputs'];
}

let ridden: Fight | null = null;

/** The stored ride's start and seed ridden anew by this tree's rider to the end of the level's first fight (or his own end). */
function rideHerFight(): Fight {
  if (ridden) return ridden;
  const stored = file();
  const level = stored.start.level as LevelId;
  const { viewOfKind } = startWindow(simIndex, { read }, data, strip);
  const tell = barViewOf(hudTop, data, level, viewOfKind).teller();
  const run = simIndex.createSim(structuredClone(stored.start), stored.seed, stored.capRow, simIndex.buildModules(), { data, buildCommit: stored.buildCommit });
  const mind = makeMind({ ...RIDES_WITH, data, seed: stored.seed, score, recipes, modelWay: false, lord: levelFactsOf(level, data).lord });
  const state = run.state;
  const guard = data.level(level).lengthS * data.stepHz * STEP_GUARD;
  const fight: Fight = { bent: new Map(), strays: 0, underPiece: 0, drawn: new Set(), reacted: new Set(), things: new Set(), hazards: new Set(), met: 0, ended: null, inputs: [] };
  let warned = false;
  let metBefore = 0;
  for (let steps = 0; state.run.end === null && fight.ended === null; steps++) {
    if (steps >= guard) throw new Error(`${NO_END_WORDS} ${guard} calls of step()`);
    const told = tell?.(state) ?? null;
    const inputs = decide(state, mind);
    if (!warned) metBefore = mind.tally.boss.met;
    // What he met on this tick, after his own look at it: the pieces of the list, and his marks beside them.
    if (pieceStrays(state.hazards).length > 0) fight.strays++;
    const seen = state.hazards.filter((h) => h.phase !== 'spent' && h.effect === undefined);
    const laterPieces = new Set(state.hazards.filter((h) => thingOf(h) !== h.id).map((h) => h.id));
    for (const key of mind.marks.keys()) if (laterPieces.has(key)) fight.underPiece++;
    const pieces = new Map<number, number>();
    for (const h of seen) {
      if (h.owner !== 'boss') continue;
      fight.things.add(thingOf(h));
      fight.hazards.add(h.id);
      pieces.set(thingOf(h), (pieces.get(thingOf(h)) ?? 0) + 1);
    }
    for (const [thing, n] of pieces) {
      if (n < 2) continue;
      fight.bent.set(thing, Math.max(fight.bent.get(thing) ?? 0, n));
      const mark = mind.marks.get(thing);
      if (mark !== undefined) fight.drawn.add(thing);
      if (mark === true) fight.reacted.add(thing);
    }
    const report = run.step(told === null ? inputs : [...inputs, told]);
    for (const event of report.events) {
      if (event.type === 'bossWarning' && event.fight === FIGHT) warned = true;
      if ((event.type === 'bossKilled' || event.type === 'bossEscaped') && event.fight === FIGHT) fight.ended = event.type;
    }
  }
  fight.met = mind.tally.boss.met - metBefore;
  fight.inputs = run.replay().inputs;
  ridden = fight;
  return fight;
}

describe('the stored ride of the Lantern Courtier\'s fight', () => {
  it('is one line of the README, of a level whose first fight is a Marksman\'s', () => {
    expect(lines.length).toBe(1);
    const stored = file();
    expect(stored.start.level).toBe(lines[0]!.level);
    expect(stored.seed).toBe(lines[0]!.seed);
    expect(data.level(lines[0]!.level as LevelId).fights[FIGHT]!.row.role).toBe(STEERING_ROLE);
    expect(stored.checkpoints.some((c) => c.why === 'bossWarning')).toBe(true);
  }, PACK_MS);

  it('is the ride this tree\'s rider rides: his inputs to the end of her fight are the file\'s', () => {
    const fight = rideHerFight();
    expect(fight.ended).not.toBeNull();
    expect(fight.inputs.length).toBeGreaterThan(0);
    expect(fight.inputs).toEqual(file().inputs.slice(0, fight.inputs.length));
  }, FIGHT_RIDE_MS);

  it('holds bolts laid as several pieces, every piece the contract\'s on every tick', () => {
    const fight = rideHerFight();
    expect(fight.bent.size).toBeGreaterThan(0);
    expect(fight.hazards.size).toBeGreaterThan(fight.things.size);
    expect(fight.strays).toBe(0);
  }, FIGHT_RIDE_MS);

  it('he draws for a bolt once, as one thing: no mark of his is kept under a piece, and he meets no more attacks than drawn things', () => {
    const fight = rideHerFight();
    expect(fight.underPiece).toBe(0);
    expect(fight.drawn.size).toBeGreaterThan(0);
    expect(fight.reacted.size).toBeGreaterThan(0);
    expect(fight.met).toBeGreaterThanOrEqual(fight.drawn.size);
    expect(fight.met).toBeLessThanOrEqual(fight.things.size);
  }, FIGHT_RIDE_MS);
});
