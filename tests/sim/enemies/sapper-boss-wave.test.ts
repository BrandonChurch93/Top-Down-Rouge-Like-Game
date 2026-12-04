// O192 with no made case (the lead's order of Dec 4, 2026, 9:25 AM MT: "a Sapper that the wave itself brings
// into a fight (no made case)"). The one fight of the game that brings Sappers of itself is the Spore
// Duchess's, the Bombardier of land 7 (game-plan/boss-cards/LA7-gloaming-glade.md l.110: "A bud left alone
// grows into a Cap-Blight Toadstool (the land's Sapper, its own card and moves), counted in the Bombardier's
// helper cap"); her first fight is LA7.3's first. So: a whole ride of LA7.3 from its first tick, every module
// the real one, the plan's all-upgrades rider steered by the riders' own mind (bots/policy), nothing put,
// nothing killed and nothing set by the test. The test only watches: on a tick of the fight on which a
// Sapper goes off (its live blast, or the Dead Fuse of one the knight's weapons killed) with the Duchess's
// body in the disk, the boss takes the blast's raw damage as a hit of no weapon (ENEMIES-behaviours.md
// l.283 "Heavy to rider and enemies", l.305 "Heavy to enemies only"; contract 3, H13).
//
// A ride is what the whole game makes of a seed: a rev of any module may move it (the gates' landing moved
// every ride of the first list). The seeds are a list, the first that brings a case ends the test, and a
// list that brings none is a red that says so (the rule itself is asked on made cases in
// ./sapper-boss-ride.test.ts and ./sapper-boss.test.ts). No number of the game is typed: the expected
// damage is the raw damage the blast's own hazard carries.
import { describe, expect, it } from 'vitest';
import { levelFactsOf, weaponIdsByName } from '../../../bots/command';
import { readCardScore, readRecipes } from '../../../bots/plan';
import type { RiderName } from '../../../bots/plan';
import { decide, makeMind } from '../../../bots/policy';
import { riderStart } from '../../../bots/riders';
import { hypot } from '../../../src/core/math';
import { firstRideStart } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, LevelId, SimEvent, Vec } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { buildModules, createSim, enemyById } from '../../../src/sim/index';
import { buildText, data, modelText, systemsText } from '../../bots/files';
import { RIDE_LIMIT_MS } from './driver';

const LEVEL: LevelId = 'LA7.3';
const RIDER: RiderName = 'all';
/**
 * The seeds of the rides, in the order they are ridden: names of rides, no numbers of the game. The first four
 * are the ones that bring a case on the main the gates landed on (c4e49921, MEASURED Dec 4, 2026: 4 of the
 * 16); the others stand behind them for the day a rev moves the rides, as the gates moved the first list.
 */
const SEEDS = [8, 3, 10, 12, 0, 1, 2, 4, 5, 6, 7, 9, 11, 13, 14, 15] as const;
/** The test's own limit: a ride's, for each ride of the list. */
const WAVE_LIMIT_MS = RIDE_LIMIT_MS * SEEDS.length;
const ROLE = 'Sapper';
const BLAST = 'sapper.blast';
const DEAD_FUSE = 'sapper.dead';

interface Zone { r: number; raw: number }
/** A blast of one tick: where, its zones from the innermost, and the Sapper it is of. */
interface Pop { at: Vec; zones: Zone[]; sapper: number; form: string; dead: boolean }
interface Case { seed: number; tick: number; pops: Pop[]; hits: number[] }

const far = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);
const reachOf = (h: Hazard): number => (h.shape.kind === 'circle' ? h.shape.r : h.shape.kind === 'ring' ? h.shape.rOuter : 0);
const zoneOf = (h: Hazard): Zone => ({ r: reachOf(h), raw: h.raw as number });
/** The innermost zone a body at `d` reaches (sapper.ts, zoneOf); -1 outside. */
const zoneAt = (zones: readonly Zone[], d: number, hurt: number): number => zones.findIndex((z) => d <= z.r + hurt);

/** One ride to the end of the level's first fight; the first tick a Sapper's blast held the boss's body, or null. */
function ride(seed: number): Case | null {
  const score = readCardScore(modelText).value;
  const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
  const facts = levelFactsOf(LEVEL, data);
  const start = riderStart(RIDER, { level: LEVEL, view: firstRideStart(data).view, modelWay: false, data });
  const sim = createSim(structuredClone(start), seed, 'computer', buildModules());
  const state = sim.state;
  const mind = makeMind({ data, seed, score, recipes, modelWay: false, lord: facts.lord });
  const cap = 2 * Math.round(sim.data.level(LEVEL).lengthS * sim.data.stepHz);
  /** The rings of each lit Sapper, kept from its tell: they are spent on the tick it strikes. */
  const rings = new Map<number, Zone[]>();
  const popsSeen = new Set<number>();
  let fought = false;
  for (let i = 0; i < cap && state.run.end === null; i++) {
    const inFight = state.boss?.stage === 'fight';
    if (!inFight) {
      if (fought) return null;
      sim.step(decide(state, mind));
      continue;
    }
    fought = true;
    const boss = enemyById(state, state.boss!.enemyId)!;
    const sappers: { e: Enemy; at: Vec }[] = state.enemies.filter((e) => e.role === ROLE && e.owner === 'enemies' && !e.gone).map((e) => ({ e, at: { ...e.pos } }));
    for (const { e } of sappers) {
      if (keysOf(e).st !== 'tell' || rings.has(e.id)) continue;
      rings.set(e.id, state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === BLAST && h.phase === 'tell').map(zoneOf).sort((a, b) => a.r - b.r));
    }
    // A Dead Fuse that waits its link's delay (a chain) goes off on a later tick with no body: such a tick is not judged.
    const waits = state.hazards.some((h) => h.own['hand'] === DEAD_FUSE && h.own['waits'] === true && h.phase !== 'spent');
    const before = { hp: boss.hp, pos: { ...boss.pos }, open: state.boss!.open, targetable: boss.targetable };
    const events: SimEvent[] = sim.step(decide(state, mind)).events;
    const pops: Pop[] = [];
    let chain = waits;
    for (const { e, at } of sappers) {
      if (!e.gone && state.enemies.includes(e)) continue;
      const dead = state.hazards.find((h) => h.ownerId === e.id && h.own['hand'] === DEAD_FUSE && !popsSeen.has(h.id));
      if (dead) {
        popsSeen.add(dead.id);
        if (dead.own['waits'] === true) chain = true;
        else pops.push({ at: { x: (dead.shape as { x: number }).x, y: (dead.shape as { y: number }).y }, zones: [zoneOf(dead)], sapper: e.id, form: e.form, dead: true });
      } else if (keysOf(e).st === 'strike' && rings.has(e.id)) {
        pops.push({ at, zones: rings.get(e.id)!, sapper: e.id, form: e.form, dead: false });
      }
    }
    if (pops.length === 0 || chain || !before.targetable || !boss.targetable) continue;
    // The zone the boss's body is in for each blast, on both sides of the tick: a body that crossed a rim in
    // the tick is no case, and the tick is not judged.
    const zones = pops.map((p) => ({ p, a: zoneAt(p.zones, far(before.pos, p.at), boss.hurtRadius), b: zoneAt(p.zones, far(boss.pos, p.at), boss.hurtRadius) }));
    if (zones.some((z) => z.a !== z.b)) continue;
    const want = zones.filter((z) => z.a >= 0).map((z) => z.p.zones[z.a]!.raw).sort((x, y) => x - y);
    const hits = (events.filter((ev) => ev.type === 'enemyHit' && ev.id === boss.id) as Extract<SimEvent, { type: 'enemyHit' }>[]);
    const none = hits.filter((h) => h.weapon === null).map((h) => h.amount).sort((x, y) => x - y);
    const label = `seed ${seed}, tick ${state.clock.tick}`;
    if (want.length === 0) {
      expect(none, `${label}: a blast with the boss outside it hands the boss nothing`).toEqual([]);
      continue;
    }
    // Each blast that holds the body: one hit of no weapon, of the zone's raw damage (more only on an open boss).
    expect(none.length, `${label}: one hit of no weapon for each blast that holds the boss's body`).toBe(want.length);
    const open = before.open || (state.boss?.open ?? false);
    want.forEach((raw, k) => {
      expect(raw).toBeGreaterThan(0);
      if (open) expect(none[k], label).toBeGreaterThanOrEqual(raw);
      else expect(none[k], label).toBeCloseTo(raw);
    });
    expect(before.hp - boss.hp, `${label}: the boss's health falls by the tick's hits`).toBeCloseTo(hits.reduce((s, h) => s + h.amount, 0));
    return { seed, tick: state.clock.tick, pops: zones.filter((z) => z.a >= 0).map((z) => z.p), hits: none };
  }
  return null;
}

describe('O192 with no made case: a Sapper the Spore Duchess\'s own fight brings (LA7-gloaming-glade.md l.110)', () => {
  it(`${LEVEL}, the all-upgrades rider, whole rides from the first tick: a bud grown into the land's Sapper goes off with the Duchess in its disk, and she takes the blast's raw damage as a hit of no weapon`, () => {
    let found: Case | null = null;
    for (const seed of SEEDS) {
      found = ride(seed);
      if (found !== null) break;
    }
    expect(found, `no ride of the seeds ${SEEDS.join(', ')} brought a Sapper's blast onto the boss's body: the rides moved; pick seeds anew`).not.toBeNull();
    // The Sapper was the fight's own: a helper the boss brought in (form 'helper'), not a body of the waves.
    expect(found!.pops.every((p) => p.form === 'helper')).toBe(true);
    expect(found!.hits.length).toBeGreaterThan(0);
  }, WAVE_LIMIT_MS);
});
