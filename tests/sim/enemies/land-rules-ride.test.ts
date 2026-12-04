// The land rules of lands 4 and 5 on the real loop: a level of each ridden with every module of the game
// (buildModules: the real rider, field, weapons, enemies, director, cards, chests and boss), watched after
// every tick. Sand Ridges, LA4 (game-plan/ENEMIES-behaviours.md l.559 to l.568); Shatter Shards, LA5 (l.570
// to l.579). The rules' own tests lay a ridge and a fan by hand in a bed; here the game lays them.
//
// THE TEST'S HANDS, no numbers of the game: the level, the seed, the rider (the integration bed's riders,
// tests/sim/integration/bed.ts: the one who rides away in LA4, the round of the compass in LA5), how much of
// the level is ridden, and the knight's health, filled before every tick so that the ride goes on (his hits
// are real and are counted).
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { solidGap } from '../../../src/sim/contract/index';
import type { Hazard } from '../../../src/sim/contract/index';
import type { SettingName } from '../../../src/data/index';
import { ruleCap, ruleInPlay } from '../../../src/sim/enemies/landrule';
import { NEUTRAL_CLASS, classOf } from '../../../src/sim/enemies/reads';
import { RIDGE, RIDGE_RULE, ridgeMeasures } from '../../../src/sim/enemies/ridges';
import { RAY, SHARD_RULE, shardMeasures } from '../../../src/sim/enemies/shards';
import { AwayRider, ScriptedRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { isWallOf, newSolidFacts, newSolidWatch, solidFaults, solidLine } from '../integration/solid-to-be';
import type { SolidFacts } from '../integration/solid-to-be';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const data = buildData();
const SEED = 20261203;
/** A hair for a sum of floats: a body that rests against a crest is at its face to the last bits, not inside it. */
const HAIR = 1e-9;
/** The clock's limit of a ride (the whole of LA4.1 alone on two cores: MEASURED about 32 s). No rule reads it. */
const RIDE_MS = 240_000;

/**
 * The mark of an elite's Sand Ridge (src/sim/enemies/elites/play.ts, seedRidge and packRidges): a named elite
 * lays the land's ridge by the elites' own hand, and its mark carries no `own.hand` (that word is the rule's):
 * it is known by its own bag's `elite` and the form 'ridge'. Agreed with the elites' agent (its mail of Dec 4,
 * 2026, 5:54 AM MT) by the lead's ruling of 5:53 AM MT: the test asks of each ridge what the plan asks of a
 * ridge, whoever laid it, and a crest with no live mark at all is red.
 */
const eliteRidge = (h: Hazard): boolean => h.own['elite'] === true && h.own['form'] === 'ridge';

/** One hazard of a land rule as the ride saw it, tick by tick. */
interface Life { first: number; last: number; tellAt: number | undefined; liveAt: number; endAt: number; stood: boolean; group: number | undefined; cls: string; raw: number | undefined; card: string | undefined }

interface Ride {
  ticks: number;
  seconds: number;
  /** R74's watch (solid-to-be.ts): every fault of every tick, and its counts. */
  faults: string[];
  facts: SolidFacts;
  lives: Map<number, Life>;
  /**
   * Ticks a barrier of the enemies' stood, by the live mark of its footprint and its end under it: a ridge of
   * the rule's hand, an elite's ridge (eliteRidge), or none (an orphan: a crest nobody shows).
   */
  crestTicks: number;
  ruleCrestTicks: number;
  eliteCrestTicks: number;
  orphans: number;
  /**
   * The ridges in play on a tick, whoever laid them, counted by this file's own eyes and not by the rule's
   * count: a mark of the rule's hand or an elite's (eliteRidge), told or live, and a crest with no live mark
   * of its own. `across` is the ticks there were more of them than the cap; `mostAcross` the most on a tick.
   * "caps (`LandRule.<Rule>Cap` counted across regulars and elites together" (ENEMIES-elites.md l.26); the
   * lead's ruling of Dec 4, 2026, 6:01 AM MT (the one count is the rule's, and an elite's ridge is in it).
   */
  across: number;
  mostAcross: number;
  /** Ticks the knight's circle, and a ground body's, lay inside a crest by more than a hair. */
  riderIn: number;
  bodyIn: number;
  /** Ticks with more casts of the rule in play than its cap. */
  overCap: number;
  mostInPlay: number;
  cap: number;
  /** The knight's hits by the attack's name, and the classes of those the rule's name is on. */
  hits: Map<string, number>;
  ruleHits: string[];
}

function ride(level: LevelId, part: number, hand: string, rule: string, cap: SettingName, rider: BedRider): Ride {
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, SEED, 'computer', buildModules());
  const state = sim.state;
  const riderR = data.number('rider_body_radius_L');
  const watch = newSolidWatch();
  const out: Ride = { ticks: 0, seconds: 0, faults: [], facts: newSolidFacts(), lives: new Map(), crestTicks: 0, ruleCrestTicks: 0, eliteCrestTicks: 0, orphans: 0, across: 0, mostAcross: 0, riderIn: 0, bodyIn: 0, overCap: 0, mostInPlay: 0, cap: 0, hits: new Map(), ruleHits: [] };
  const most = Math.floor(sim.ctx.ticks(data.level(level).lengthS) / part);
  while (state.run.end === null && out.ticks < most) {
    state.rider.hp = state.rider.maxHp;
    const report = sim.step(rider.inputs(state));
    out.ticks += 1;
    const tick = state.clock.tick;
    for (const e of report.events) {
      if (e.type !== 'riderHit') continue;
      out.hits.set(e.attack, (out.hits.get(e.attack) ?? 0) + 1);
      if (e.attack === rule) out.ruleHits.push(e.class);
    }
    out.faults.push(...solidFaults(state, watch, out.facts));
    let ridges = state.hazards.filter((h) => (h.own['hand'] === RIDGE || eliteRidge(h)) && h.phase !== 'spent').length;
    for (const b of state.field.barriers ?? []) {
      if (b.owner !== 'enemies') continue;
      out.crestTicks += 1;
      const marks = state.hazards.filter((h) => h.phase === 'live' && isWallOf(b, h));
      if (marks.some((h) => h.own['hand'] === RIDGE)) out.ruleCrestTicks += 1;
      else if (marks.some(eliteRidge)) out.eliteCrestTicks += 1;
      else {
        out.orphans += 1;
        ridges += 1;
      }
      if (solidGap(b.shape, state.rider.pos.x, state.rider.pos.y, riderR) < -HAIR) out.riderIn += 1;
      if (state.enemies.some((o) => !o.gone && (o.pose === undefined || o.pose === 'ground') && solidGap(b.shape, o.pos.x, o.pos.y, o.radius) < -HAIR)) out.bodyIn += 1;
    }
    for (const h of state.hazards) {
      if (h.own['hand'] !== hand) continue;
      const life = out.lives.get(h.id) ?? { first: tick, last: tick, tellAt: h.tellAt, liveAt: h.liveAt, endAt: h.endAt, stood: false, group: h.group, cls: h.class, raw: h.raw, card: h.card };
      life.last = tick;
      if (h.phase === 'live') life.stood = true;
      out.lives.set(h.id, life);
    }
    const inPlay = ruleInPlay(state, rule);
    out.cap = ruleCap(state, sim.ctx, cap);
    out.mostAcross = Math.max(out.mostAcross, ridges);
    if (ridges > out.cap) out.across += 1;
    out.mostInPlay = Math.max(out.mostInPlay, inPlay);
    if (inPlay > out.cap) out.overCap += 1;
  }
  out.seconds = out.ticks / data.stepHz;
  return out;
}

const hitsLine = (r: Ride): string => [...r.hits].map(([attack, n]) => `${attack} ${n}`).join(', ') || 'none';

describe('Sand Ridges on the real loop: the whole of LA4.1 ridden (l.559 to l.568)', () => {
  const m = ridgeMeasures();
  const ticks = (s: number): number => Math.round(s * data.stepHz);
  let kept: Ride | null = null;
  const run = (): Ride => (kept ??= ride('LA4.1' as LevelId, 1, RIDGE, RIDGE_RULE, 'LandRule.SandRidgesCap', new AwayRider(SEED, 'far')));
  const lives = (): Life[] => [...run().lives.values()];

  it('the game lays ridges in the level, and some stand as crests', () => {
    const r = run();
    const all = lives();
    const stood = all.filter((l) => l.stood);
    const short = stood.filter((l) => l.last < l.endAt - 1).length;
    console.log(`SAND RIDGES, LA4.1 on the real loop (seed ${SEED}, ${r.seconds} s of the level): ridges told ${all.length}, stood as a crest ${stood.length} (${short} of them dropped before their time), crumbled at the tell's end ${all.length - stood.length}; most in play ${r.mostInPlay} of the cap ${r.cap}; ticks a crest stood ${r.crestTicks}: under a live ridge of the rule ${r.ruleCrestTicks}, of an elite ${r.eliteCrestTicks}, of nobody ${r.orphans}; most ridges in play, the rule's and the elites' together, ${r.mostAcross}, ticks over the cap ${r.across}; ticks the knight's circle lay inside a crest ${r.riderIn}, a ground body's ${r.bodyIn}; the knight's hits: ${hitsLine(r)}\n${solidLine(r.facts)}`);
    expect(all.length).toBeGreaterThan(0);
    expect(stood.length).toBeGreaterThan(0);
  }, RIDE_MS);

  it('R74, the contract\'s watch: on every tick a live ridge has a barrier of the field under it', () => {
    expect(run().faults).toEqual([]);
    expect(run().facts.live).toBeGreaterThan(0);
  }, RIDE_MS);

  it('O771: on no tick does a crest stand with no live ridge of its footprint and its end under it, the rule\'s ridge or an elite\'s', () => {
    const r = run();
    expect(r.ruleCrestTicks).toBeGreaterThan(0);
    expect(r.orphans).toBe(0);
    expect(r.ruleCrestTicks + r.eliteCrestTicks).toBe(r.crestTicks);
  }, RIDE_MS);

  it('every ridge is told for the card\'s tell and its crest is to stand the card\'s solid time; one that crumbled is gone on the tick its tell ends', () => {
    for (const l of lives()) {
      expect([l.first, l.liveAt - l.first, l.endAt - l.liveAt]).toEqual([l.tellAt, ticks(m.tell), ticks(m.solid)]);
      // The list is read after the tick's clean-up: a ridge spent on a tick is last seen on the tick before.
      expect(l.last).toBeLessThan(l.stood ? l.endAt : l.liveAt);
    }
  }, RIDE_MS);

  it('never more ridges, told or standing, than the land rule\'s cap', () => {
    expect([run().overCap, run().mostInPlay <= run().cap]).toEqual([0, true]);
  }, RIDE_MS);

  it('the cap is one count across regulars and elites (ENEMIES-elites.md l.26): never more ridges than it, whoever laid them', () => {
    expect([run().across, run().mostAcross <= run().cap]).toEqual([0, true]);
    expect(run().mostAcross).toBeGreaterThan(0);
  }, RIDE_MS);

  it('the crest is solid: on no tick does the knight\'s circle or a ground body\'s lie inside one', () => {
    expect([run().riderIn, run().bodyIn]).toEqual([0, 0]);
  }, RIDE_MS);

  it('the ridge itself hurts nobody (l.564, "No damage or speed status"): it carries no class and nothing raw, and no hit of the knight\'s names it', () => {
    expect(run().ruleHits).toEqual([]);
    for (const l of lives()) expect([l.cls, l.raw]).toEqual([NEUTRAL_CLASS, 0]);
  }, RIDE_MS);
});

describe('Shatter Shards on the real loop: the first fifth of LA5.1 ridden (l.570 to l.579)', () => {
  const m = shardMeasures();
  /** l.573, "three rays": the parent bearing and the card's angle to either side. A count of the plan's words, no measure. */
  const RAYS = 3;
  const ticks = (s: number): number => Math.round(s * data.stepHz);
  let kept: Ride | null = null;
  const run = (): Ride => (kept ??= ride('LA5.1' as LevelId, 5, RAY, SHARD_RULE, 'LandRule.ShatterShardsCap', new ScriptedRider(SEED)));
  const lives = (): Life[] => [...run().lives.values()];
  const casts = (): Map<number | undefined, Life[]> => {
    const by = new Map<number | undefined, Life[]>();
    for (const l of lives()) by.set(l.group, [...(by.get(l.group) ?? []), l]);
    return by;
  };

  it('the game lays the shards in the level, a cast of no more than the plan\'s three rays', () => {
    const r = run();
    const flown = lives().filter((l) => l.stood).length;
    const short = lives().filter((l) => l.endAt - l.liveAt < ticks(m.flight)).length;
    const early = lives().filter((l) => l.last < l.endAt - 1).length;
    const whole = [...casts().values()].filter((rays) => rays.length === RAYS).length;
    console.log(`SHATTER SHARDS, LA5.1 on the real loop (seed ${SEED}, the first ${r.seconds} s of the level): casts ${casts().size} (${whole} of all ${RAYS} rays), rays ${lives().length}, flown ${flown}, laid short by solid ground ${short}, gone before their flight's last tick ${early}; most casts in play ${r.mostInPlay} of the cap ${r.cap}; the knight's hits by the shards ${r.ruleHits.length}; all his hits: ${hitsLine(r)}`);
    expect(casts().size).toBeGreaterThan(0);
    expect(casts().has(undefined)).toBe(false);
    expect(whole).toBeGreaterThan(0);
    // A ray that solid ground leaves no length is not laid (l.575, "clipped individually by solid terrain").
    for (const rays of casts().values()) expect(rays.length > 0 && rays.length <= RAYS).toBe(true);
  }, RIDE_MS);

  it('every ray is told for the card\'s tell and flies no longer than the card\'s flight', () => {
    for (const l of lives()) {
      expect([l.first, l.liveAt - l.first]).toEqual([l.tellAt, ticks(m.tell)]);
      expect(l.endAt - l.liveAt).toBeGreaterThan(0);
      expect(l.endAt - l.liveAt).toBeLessThanOrEqual(ticks(m.flight));
      expect(l.last).toBeLessThan(l.endAt);
    }
  }, RIDE_MS);

  it('never more casts, told or flying, than the land rule\'s cap', () => {
    expect([run().overCap, run().mostInPlay <= run().cap]).toEqual([0, true]);
  }, RIDE_MS);

  it('every ray carries its card\'s class, a hit of the shards is of that class, and no solid is raised for them', () => {
    for (const l of lives()) expect(l.cls).toBe(classOf(l.card!));
    expect(lives().every((l) => l.card === lives()[0]!.card)).toBe(true);
    // No hit of the shards fell in this ride (the line above prints the count): the hit itself is the rule's own tests'.
    expect(run().ruleHits.every((c) => c === lives()[0]!.cls)).toBe(true);
    expect([run().facts.seen, run().crestTicks]).toEqual([0, 0]);
  }, RIDE_MS);
});
