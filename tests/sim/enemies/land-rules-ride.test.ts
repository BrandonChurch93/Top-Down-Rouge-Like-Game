// The land rules of lands 4 and 5 on the real loop: a level of each ridden with every module of the game
// (buildModules: the real rider, field, weapons, enemies, director, cards, chests and boss), watched after
// every tick. Sand Ridges, LA4 (game-plan/ENEMIES-behaviours.md l.559 to l.568); Shatter Shards, LA5 (l.570
// to l.579). The rules' own tests lay a ridge and a fan by hand in a bed; here the game lays them.
//
// THE TEST'S HANDS, no numbers of the game: the level, the seed, the rider (the integration bed's riders,
// tests/sim/integration/bed.ts: the one who rides away in LA4, the round of the compass in LA5; and two of
// this file's own, who go where the rule is: Behind, who stands behind a ridge, and Seeker, who stands in a
// shard's line), the weapon he starts with where a ride asks one, how much of the level is ridden, and the
// knight's health, filled before every tick so that the ride goes on (his hits are real and are counted).
//
// O547's rest (the mapper's row; the lead's mail of Dec 4, 2026, 5:48 AM MT): a hit of the shards on the
// real loop, a ridge that stops a shot, other levels and seeds: the last three blocks of this file.
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { STEER_GRID, firstHit, solidGap } from '../../../src/sim/contract/index';
import type { Hazard, InputBody, RunStart, State } from '../../../src/sim/contract/index';
import { hypot } from '../../../src/core/math';
import type { SettingName } from '../../../src/data/index';
import { ruleCap, ruleInPlay } from '../../../src/sim/enemies/landrule';
import { NEUTRAL_CLASS, classOf } from '../../../src/sim/enemies/reads';
import { RIDGE, RIDGE_RULE, ridgeMeasures } from '../../../src/sim/enemies/ridges';
import { RAY, SHARD_RULE, shardMeasures } from '../../../src/sim/enemies/shards';
import { longbow } from '../../../src/sim/weapons/longbow';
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

/** One hazard of a land rule as the ride saw it, tick by tick. `kept`: on every tick it was seen it bore the class of its first sight (O4368). */
interface Life { first: number; last: number; tellAt: number | undefined; liveAt: number; endAt: number; stood: boolean; group: number | undefined; cls: string; raw: number | undefined; card: string | undefined; kept: boolean }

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
   * O4368, of the crests that stand under a live ridge, the rule's or an elite's:
   *  - bare: ticks one stood without the word that stops shots (Barrier.stopsShots): the arrows' counts below
   *    ask only of the barriers that bear it;
   *  - rose: those that stood new on a tick; roseOver: those of them whose solid held, by more than a hair, a
   *    ground body as it lay at the end of the tick before, the body living still at this tick's end (l.564,
   *    "At tell end recheck no rider or ground body overlaps": the land rules' tick comes before any body
   *    moves on the tick, so it reads the bodies where the tick before left them).
   */
  bare: number;
  rose: number;
  roseOver: number;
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
  /** The knight's hits by the attack's name, and the classes of those the rule's name is on, with their ticks. */
  hits: Map<string, number>;
  ruleHits: string[];
  ruleHitTicks: number[];
  /**
   * The knight's arrows and the crests (l.564, "Straight floor-level projectiles from either side, including
   * the rider's arrows, terminate at the near edge ... no bounce or penetration"), by the Longbow's shapes in
   * flight (state.shapes, a capsule from where the arrow was to where it is on the tick):
   *  - flights: arrows' stretches seen; stopped: arrows whose stretch ended with the arrow's circle on a
   *    crest's face (to a hair), and the tick of the first;
   *  - caught: an arrow that stood inside a crest and did not move (the crest rose round it: the weapons'
   *    shotMeets, "the shot stood at it or in it when the stretch began");
   *  - inside: an arrow that moved and ended inside a crest; through: one whose stretch met a crest that
   *    stood before this tick and that ended clear of it; wentOn: one that was stopped and flew on the tick
   *    after. The three are faults.
   */
  shots: { flights: number; stopped: number; caught: number; inside: number; through: number; wentOn: number; firstStop: number | null };
}

/** What a ride may ask besides its level: another seed, and the weapon the knight starts with. */
interface Asks { seed?: number; starter?: RunStart['loadout']['starter'] }

function ride(level: LevelId, part: number, hand: string, rule: string, cap: SettingName, rider: BedRider, asks: Asks = {}): Ride {
  const first = firstRideStart(data);
  const start: RunStart = { ...first, level, firstRun: false, loadout: { ...first.loadout, ...(asks.starter === undefined ? {} : { starter: asks.starter }) } };
  const sim = createSim(start, asks.seed ?? SEED, 'computer', buildModules());
  const state = sim.state;
  const riderR = data.number('rider_body_radius_L');
  const watch = newSolidWatch();
  const out: Ride = { ticks: 0, seconds: 0, faults: [], facts: newSolidFacts(), lives: new Map(), crestTicks: 0, ruleCrestTicks: 0, eliteCrestTicks: 0, orphans: 0, bare: 0, rose: 0, roseOver: 0, across: 0, mostAcross: 0, riderIn: 0, bodyIn: 0, overCap: 0, mostInPlay: 0, cap: 0, hits: new Map(), ruleHits: [], ruleHitTicks: [], shots: { flights: 0, stopped: 0, caught: 0, inside: 0, through: 0, wentOn: 0, firstStop: null } };
  /** The crests seen at the end of the tick before, and the arrows stopped on it. */
  let stoodBefore = new Set<number>();
  let stoppedBefore = new Set<number>();
  /** O4368: the enemies' barriers and the ground bodies as the end of the tick before left them. */
  let crestsBefore = new Set<number>();
  let groundBefore: { id: number; x: number; y: number; radius: number }[] = [];
  const most = Math.floor(sim.ctx.ticks(data.level(level).lengthS) / part);
  while (state.run.end === null && out.ticks < most) {
    state.rider.hp = state.rider.maxHp;
    const report = sim.step(rider.inputs(state));
    out.ticks += 1;
    const tick = state.clock.tick;
    for (const e of report.events) {
      if (e.type !== 'riderHit') continue;
      out.hits.set(e.attack, (out.hits.get(e.attack) ?? 0) + 1);
      if (e.attack !== rule) continue;
      out.ruleHits.push(e.class);
      out.ruleHitTicks.push(tick);
    }
    const stops = (state.field.barriers ?? []).filter((b) => b.stopsShots === true);
    const stoppedNow = new Set<number>();
    for (const s of state.shapes ?? []) {
      if (s.flight !== true || s.weapon !== longbow.id || s.shape.kind !== 'capsule') continue;
      const { x0, y0, x1, y1, r } = s.shape;
      out.shots.flights += 1;
      if (stoppedBefore.has(s.id)) out.shots.wentOn += 1;
      const moved = x0 !== x1 || y0 !== y1;
      const ends = stops.map((b) => solidGap(b.shape, x1, y1, r));
      if (ends.some((g) => Math.abs(g) <= HAIR)) {
        out.shots.stopped += 1;
        out.shots.firstStop ??= tick;
        stoppedNow.add(s.id);
      } else if (ends.some((g) => g < -HAIR)) {
        if (moved) out.shots.inside += 1;
        else out.shots.caught += 1;
      } else if (firstHit(stops.filter((b) => stoodBefore.has(b.id)), x0, y0, x1, y1, r) !== null) out.shots.through += 1;
    }
    stoodBefore = new Set(stops.map((b) => b.id));
    stoppedBefore = stoppedNow;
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
      if (marks.some((h) => h.own['hand'] === RIDGE || eliteRidge(h))) {
        if (b.stopsShots !== true) out.bare += 1;
        if (!crestsBefore.has(b.id)) {
          out.rose += 1;
          if (groundBefore.some((o) => solidGap(b.shape, o.x, o.y, o.radius) < -HAIR && state.enemies.some((e) => e.id === o.id && !e.gone))) out.roseOver += 1;
        }
      }
      if (solidGap(b.shape, state.rider.pos.x, state.rider.pos.y, riderR) < -HAIR) out.riderIn += 1;
      if (state.enemies.some((o) => !o.gone && (o.pose === undefined || o.pose === 'ground') && solidGap(b.shape, o.pos.x, o.pos.y, o.radius) < -HAIR)) out.bodyIn += 1;
    }
    crestsBefore = new Set((state.field.barriers ?? []).filter((b) => b.owner === 'enemies').map((b) => b.id));
    groundBefore = state.enemies.filter((o) => !o.gone && (o.pose === undefined || o.pose === 'ground')).map((o) => ({ id: o.id, x: o.pos.x, y: o.pos.y, radius: o.radius }));
    for (const h of state.hazards) {
      if (h.own['hand'] !== hand) continue;
      const life = out.lives.get(h.id) ?? { first: tick, last: tick, tellAt: h.tellAt, liveAt: h.liveAt, endAt: h.endAt, stood: false, group: h.group, cls: h.class, raw: h.raw, card: h.card, kept: true };
      life.last = tick;
      if (h.class !== life.cls) life.kept = false;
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

/** How far from a ridge's face Behind stands, in the knight's own body radii: a hand of the test, no rule's. */
const BEHIND_BODIES = 3;

/**
 * A rider of this file's own: he rides as the one who rides away until a ridge, the rule's or an elite's, is
 * told or stands whose carrier lives; then he goes behind it, the ridge between him and its carrier, a few of his
 * own body radii off its face, and stands. The Longbow aims at the nearest body in reach by itself (its
 * own rule): an arrow at the carrier then has the crest in its way.
 */
class Behind implements BedRider {
  private readonly away: AwayRider;

  constructor(seed: number) {
    this.away = new AwayRider(seed, 'far');
  }

  inputs(state: State): InputBody[] {
    const body = data.number('rider_body_radius_L');
    for (const h of state.hazards) {
      if (state.run.overlay !== null) break;
      if ((h.own['hand'] !== RIDGE && !eliteRidge(h)) || h.phase === 'spent' || h.shape.kind !== 'capsule') continue;
      const carrier = state.enemies.find((e) => e.id === h.ownerId && !e.gone);
      if (!carrier) continue;
      const mid = { x: (h.shape.x0 + h.shape.x1) / 2, y: (h.shape.y0 + h.shape.y1) / 2 };
      const far = hypot(mid.x - carrier.pos.x, mid.y - carrier.pos.y);
      if (!(far > 0)) continue;
      const off = h.shape.r + BEHIND_BODIES * body;
      const to = { x: mid.x + ((mid.x - carrier.pos.x) / far) * off - state.rider.pos.x, y: mid.y + ((mid.y - carrier.pos.y) / far) * off - state.rider.pos.y };
      const left = hypot(to.x, to.y);
      if (left < body / 2) return [{ type: 'steer', x: 0, y: 0 }];
      return [{ type: 'steer', x: Math.round((to.x / left) * STEER_GRID) + 0, y: Math.round((to.y / left) * STEER_GRID) + 0 }];
    }
    return this.away.inputs(state);
  }
}

/**
 * A rider of this file's own: the round of the compass until a ray of the shards is told or flies; then he
 * goes to the middle of its line and stands in it.
 */
class Seeker implements BedRider {
  private readonly round: ScriptedRider;

  constructor(seed: number) {
    this.round = new ScriptedRider(seed);
  }

  inputs(state: State): InputBody[] {
    const body = data.number('rider_body_radius_L');
    const ray = state.run.overlay !== null ? undefined : state.hazards.find((h) => h.own['hand'] === RAY && h.phase !== 'spent' && h.shape.kind === 'capsule');
    if (!ray || ray.shape.kind !== 'capsule') return this.round.inputs(state);
    const to = { x: (ray.shape.x0 + ray.shape.x1) / 2 - state.rider.pos.x, y: (ray.shape.y0 + ray.shape.y1) / 2 - state.rider.pos.y };
    const left = hypot(to.x, to.y);
    if (left < body / 2) return [{ type: 'steer', x: 0, y: 0 }];
    return [{ type: 'steer', x: Math.round((to.x / left) * STEER_GRID) + 0, y: Math.round((to.y / left) * STEER_GRID) + 0 }];
  }
}

/** What holds on every tick of every ride of a rule, whoever rides: the faults of a ride, each by its name; none when it held. */
function broken(r: Ride): string[] {
  const out: string[] = [...r.faults];
  if (r.orphans > 0) out.push(`a crest stood ${r.orphans} ticks with no live ridge under it (O771)`);
  if (r.ruleCrestTicks + r.eliteCrestTicks + r.orphans !== r.crestTicks) out.push('the crests are not the rule\'s, an elite\'s and nobody\'s together');
  if (r.across > 0) out.push(`more ridges than the cap ${r.cap}, the rule's and the elites' together, on ${r.across} ticks (most ${r.mostAcross})`);
  if (r.overCap > 0 || r.mostInPlay > r.cap) out.push(`more of the rule in play than the cap ${r.cap} on ${r.overCap} ticks (most ${r.mostInPlay})`);
  if (r.riderIn > 0 || r.bodyIn > 0) out.push(`inside a crest: the knight ${r.riderIn} ticks, a ground body ${r.bodyIn}`);
  if (r.shots.inside > 0 || r.shots.through > 0 || r.shots.wentOn > 0) out.push(`arrows and crests: ended inside ${r.shots.inside}, passed through ${r.shots.through}, flew on after a stop ${r.shots.wentOn}`);
  return out;
}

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
    // O4368 (l.564, the recheck at the tell's end): the knight who rides away is under no rising crest, and a ground
    // body under one is put out of it in the same step, so the line above sees neither. Crests rose, none over a body.
    expect([run().rose > 0, run().roseOver]).toEqual([true, 0]);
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
    // No hit of the shards falls in this ride (this block's first test prints the count), so a hit's class is not asked
    // here: it is asked where the knight stands in the shards' lines (the block of the Seeker below, and LA5.8 in the
    // last). A hit reads its class off the ray as it lands; here: rays flew, and the class told is the class flown (O4368).
    expect([lives().some((l) => l.stood), lives().every((l) => l.kept)]).toEqual([true, true]);
    expect([run().facts.seen, run().crestTicks]).toEqual([0, 0]);
  }, RIDE_MS);
});

describe('Sand Ridges on the real loop: a crest stops the knight\'s arrow (l.564; O547)', () => {
  /** The first third of the level: the ride's length is the test's, no rule's. */
  const PART = 3;
  /**
   * The seeds this block rides, in this order, until an arrow has ended on a crest: the file's own and the two
   * after it (a seed is no number of the game). Whether an arrow meets a crest in a third of a level is the
   * ride's luck: where the ridges rise, the camera's edge and the bodies' places with them, are the draw's
   * and the view's. The lead's ruling of Dec 5, 2026, 8:06 PM MT: "the test must not hang on one seeds luck:
   * it counts over the seeds you named or lays its rider so that a crest is met". PICK (the ruling leaves
   * the two open; no line of the plan): the count over seeds, the rider as he was, so that the ride at the
   * view of 1 is the one it was (its first seed stops arrows there, and no second is ridden). STATED, a
   * probe of Dec 5, 2026, with `field_zoom_start` laid at 0.75 over the data: the first seed 0 arrows on a
   * crest of 5,097 stretches, the second 4, the third 0. What must hold on every tick is asked of every ride
   * ridden. To undo: one seed in this list.
   */
  const SEEDS: readonly number[] = [SEED, SEED + 1, SEED + 2];
  let kept: Ride[] | null = null;
  const runs = (): Ride[] => {
    if (kept) return kept;
    kept = [];
    for (const seed of SEEDS) {
      const r = ride('LA4.1' as LevelId, PART, RIDGE, RIDGE_RULE, 'LandRule.SandRidgesCap', new Behind(seed), { seed, starter: longbow.id });
      kept.push(r);
      const stood = [...r.lives.values()].filter((l) => l.stood).length;
      console.log(line(seed, r, stood));
      if (r.shots.stopped > 0) break;
    }
    return kept;
  };
  const line = (seed: number, r: Ride, stood: number): string => (
    `SAND RIDGES AND THE ARROWS, LA4.1 on the real loop (seed ${seed}, the first ${r.seconds} s, the Longbow, the rider behind the ridges): ridges that stood ${stood}; ticks a crest stood ${r.crestTicks} (the rule's ${r.ruleCrestTicks}, an elite's ${r.eliteCrestTicks}, nobody's ${r.orphans}); arrows' stretches ${r.shots.flights}, ended on a crest's face ${r.shots.stopped} (the first on tick ${r.shots.firstStop}), stood in a crest as it rose ${r.shots.caught}, ended inside one ${r.shots.inside}, passed through one ${r.shots.through}, flew on after a stop ${r.shots.wentOn}`
  );

  it('with the Longbow from the start and a rider who stands behind the ridges, arrows end on a crest\'s near face', () => {
    const all = runs();
    for (const r of all) expect([...r.lives.values()].filter((l) => l.stood).length).toBeGreaterThan(0);
    expect(all.reduce((sum, r) => sum + r.shots.stopped, 0)).toBeGreaterThan(0);
    // O4368: that count stands on an elite's crest as on the rule's, and the test below asks only of the barriers
    // that bear the word that stops shots: a crest stood under a ridge, and every one bore the word on every tick.
    expect([all.reduce((sum, r) => sum + r.ruleCrestTicks + r.eliteCrestTicks, 0) > 0, all.reduce((sum, r) => sum + r.bare, 0)]).toEqual([true, 0]);
  }, RIDE_MS * SEEDS.length);

  it('"no bounce or penetration": no arrow ends inside a crest it flew into, none passes through one, none flies on after its stop', () => {
    for (const r of runs()) expect([r.shots.inside, r.shots.through, r.shots.wentOn]).toEqual([0, 0, 0]);
  }, RIDE_MS * SEEDS.length);

  it('the rule holds under this rider as under the other: the watch, the crests\' marks, the caps, nobody inside a crest', () => {
    for (const r of runs()) expect(broken(r)).toEqual([]);
  }, RIDE_MS * SEEDS.length);
});

describe('Shatter Shards on the real loop: a shard hits a knight who stands in its line (l.575; O547)', () => {
  const PART = 5;
  let kept: Ride | null = null;
  const run = (): Ride => (kept ??= ride('LA5.1' as LevelId, PART, RAY, SHARD_RULE, 'LandRule.ShatterShardsCap', new Seeker(SEED)));
  const lives = (): Life[] => [...run().lives.values()];

  it('the knight is hit by the shards, every hit of the rays\' own class', () => {
    const r = run();
    console.log(`SHATTER SHARDS AND THE KNIGHT, LA5.1 on the real loop (seed ${SEED}, the first ${r.seconds} s, the rider in the shards' lines): rays ${lives().length}; the knight's hits: ${hitsLine(r)}`);
    expect(r.ruleHits.length).toBeGreaterThan(0);
    const classes = new Set(lives().map((l) => l.cls));
    expect(classes.size).toBe(1);
    expect(r.ruleHits.every((c) => classes.has(c))).toBe(true);
  }, RIDE_MS);

  it('"A shard can only hurt while travelling": every hit falls while a ray of the rule flies; "once for the group": no cast hits twice', () => {
    const r = run();
    const byCast = new Map<number | undefined, number>();
    for (const tick of r.ruleHitTicks) {
      // The list is read after the tick's clean-up: a ray spent on a tick is last seen on the tick before.
      const flying = lives().filter((l) => l.stood && l.liveAt <= tick && tick <= l.last + 1);
      expect(flying.length, `tick ${tick}`).toBeGreaterThan(0);
      const casts = new Set(flying.map((l) => l.group));
      expect(casts.size, `tick ${tick}`).toBe(1);
      const cast = flying[0]!.group;
      byCast.set(cast, (byCast.get(cast) ?? 0) + 1);
    }
    expect([...byCast.values()].every((n) => n === 1)).toBe(true);
  }, RIDE_MS);

  it('the rule holds under this rider as under the other: the cap, and no solid raised', () => {
    expect(broken(run())).toEqual([]);
    expect([run().facts.seen, run().crestTicks]).toEqual([0, 0]);
  }, RIDE_MS);
});

describe('the land rules on the real loop: other levels and other seeds (O547)', () => {
  /** Another seed of the bed's own two (tests/sim/integration/bed.ts, BED_SEEDS). */
  const OTHER = 20261202;
  /** The first fifth of a level: the ride's length is the test's, no rule's. */
  const PART = 5;
  const RIDES: readonly { level: string; seed: number; hand: string; rule: string; cap: SettingName; rider: (seed: number) => BedRider }[] = [
    { level: 'LA4.1', seed: OTHER, hand: RIDGE, rule: RIDGE_RULE, cap: 'LandRule.SandRidgesCap', rider: (seed) => new AwayRider(seed, 'far') },
    { level: 'LA4.7', seed: SEED, hand: RIDGE, rule: RIDGE_RULE, cap: 'LandRule.SandRidgesCap', rider: (seed) => new AwayRider(seed, 'far') },
    { level: 'LA4.9', seed: OTHER, hand: RIDGE, rule: RIDGE_RULE, cap: 'LandRule.SandRidgesCap', rider: (seed) => new Behind(seed) },
    { level: 'LA5.1', seed: OTHER, hand: RAY, rule: SHARD_RULE, cap: 'LandRule.ShatterShardsCap', rider: (seed) => new ScriptedRider(seed) },
    { level: 'LA5.8', seed: SEED, hand: RAY, rule: SHARD_RULE, cap: 'LandRule.ShatterShardsCap', rider: (seed) => new Seeker(seed) },
    { level: 'LA5.9', seed: OTHER, hand: RAY, rule: SHARD_RULE, cap: 'LandRule.ShatterShardsCap', rider: (seed) => new ScriptedRider(seed) },
  ];

  for (const one of RIDES) {
    it(`${one.level}, seed ${one.seed}: the game lays the rule, and what holds on every tick holds`, () => {
      const r = ride(one.level as LevelId, PART, one.hand, one.rule, one.cap, one.rider(one.seed), { seed: one.seed });
      const all = [...r.lives.values()];
      console.log(`LAND RULE ${one.rule}, ${one.level} on the real loop (seed ${one.seed}, the first ${r.seconds} s): told ${all.length}, live ${all.filter((l) => l.stood).length}; most in play ${r.mostInPlay} of the cap ${r.cap}; ticks a crest stood ${r.crestTicks} (the rule's ${r.ruleCrestTicks}, an elite's ${r.eliteCrestTicks}, nobody's ${r.orphans}); most ridges together ${r.mostAcross}; the rule's hits of the knight ${r.ruleHits.length}; the knight's hits: ${hitsLine(r)}`);
      expect(all.length).toBeGreaterThan(0);
      expect(broken(r)).toEqual([]);
      const cls = new Set(all.map((l) => l.cls));
      expect(cls.size).toBe(1);
      expect(r.ruleHits.every((c) => cls.has(c))).toBe(true);
    }, RIDE_MS);
  }
});
