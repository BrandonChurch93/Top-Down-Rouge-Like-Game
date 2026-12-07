// THE REVIVE, MEASURED IN PLAY against the data's settings.
//
// tests/data/first-level-defeat-in-play.test.ts rides a knight who has bought no Revive and falls. This test
// rides the same level with the single purchase Revive bought (RunStart.purchases.revive) and asks of the
// whole game what the plan says of the fall with a charge and of the rise
// (game-plan/GAME-PLAN-exact-rules.md l.93, G1, and l.95, G2; the settings `revive_charges`,
// `revive_health`, `revive_safety_s`, `revive_push_radius_l`, `revive_push_distance_l`):
//   he starts with `revive_charges` charges, and a start that bought none starts with none;
//   the fall with a charge (G1: "If a charge remains, freeze instead and show Rise again or Fall ... Do not
//     open a waiting card before the decision ... A first lethal hit with a remaining charge does not settle
//     a run or remove gold"): the prompt is sent on the step a hit leaves him at nothing; the run is not
//     ended and nothing is banked; while the prompt stands no clock moves, no body moves or loses health, no
//     event is sent, no hand and no chest opens, and the gold he collected and the hands that wait stand;
//   the rise (G2: "Rise again spends a `revive_charges` use and restores `revive_health` of maximum. Rise
//     where the knight fell ... Preserve their health, existing helpers, any chests and queued hands, and
//     the wave clock"): the event `revived` names the Revive as what paid it; he holds one charge fewer; he
//     stands where he fell, at `revive_health` of his maximum (asked to the number by
//     tests/data/knight-asked.ts with the rest of his health's account); the wave clock stands where the
//     fall left it and goes on by the one tick of the step; no body is taken off by the rise and none gains
//     health, and a body no weapon hit in that step holds its health;
//   the push (G2: "Push eligible enemies within `revive_push_radius_l` by `revive_push_distance_l`, reduced
//     by the push rules in `BALANCE-build.md` for each enemy's last live pose and limited to legal space"):
//     every body whose centre stood within the radius is moved by the distance times the share of a push its
//     class and pose take (the enemies' own reader of the plan's table, EnemiesModule.pushShare, asked on
//     the state the rise finds), and ends that much farther from him; no body moves farther than that; no
//     body that stood outside the radius is pushed. A push that came short is allowed only to a body that
//     ends against a solid ("limited to legal space"), and is counted and printed. The step of the rise is a
//     tick of the world, so a body also goes its own step in it: each such ask allows the body's own step
//     (the farthest of its step before the fall, its first step after the rise, and any unpushed body's
//     step in the rise's tick) and what the crowd may press it aside in one tick
//     (game-plan/BALANCE-feel.md l.248, "capped at `enemy_sep_push_L_s`"), and no more;
//   the marks (G2: "Clear every enemy projectile in flight and all active tells or marks"): no hazard that
//     was a tell or a live strike spent by its first hit before the rise is either after it;
//   the safety (G2: "harmless to the rider during `revive_safety_s`"): the tick before which no hit lands
//     (the contract's `safetyUntil`) stands the setting past the rise, or past the close of a reward the rise
//     let open ("Resume safety ... only with live simulation, after any pending cards or touched chest"),
//     and no hit lands on him before it;
//   the end (G2: "Fall or another lethal hit without a charge leads to Defeat"): the prompt is shown and he
//     rises as many times as he had charges and no more; the fall after the last rise ends the run as a
//     death, with no prompt.
//
// THE BED: the game's own first start (`firstRideStart`) with the Revive bought, NOT kept alive, the real
// modules; and the same start on the first level of the land after it and of the last land of the rosters
// (other bodies, other attacks, marks on the field when he rises). He gives no steer; an overlay is answered
// as the test bed's rider does (tests/sim/integration/bed.ts, EveryTickRider: he rises). A few seeds, the
// test's own.
//
// NOT asked here: Fall chosen at the prompt (the bed's rider rises); a rise inside a boss's fight (the
// boss's rest, `revive_boss_rest_s`, the fight's own tests: no ride here is asked to reach a fight); the
// Runner's clock; a pool that keeps its life; the edge marker of a pool; the golden aura a screen shows.
// The gold a defeat banks is tests/data/first-level-defeat-in-play.test.ts's.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { rosters, settingNumber } from '../../src/data/index';
import { buildData, firstRideStart, levelId, solidsOf } from '../../src/sim/contract/index';
import type { EndRoute, RiseSource, RunEnd, RunStart, SimEvent } from '../../src/sim/contract/index';
import { nearestSolid } from '../../src/sim/contract/solids';
import { ticksOf } from '../../src/sim/contract/ticks';
import { buildModules, createSim } from '../../src/sim/index';
import { EveryTickRider } from '../sim/integration/bed';
import { KnightWatch, askKnight, knightTold } from './knight-asked';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This runs the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
/** The seeds ridden: the test's own, no number of the game. */
const SEEDS = [1, 2, 3, 4, 5, 6];
/** The contract's word for a run a fall ended (src/sim/contract/types.ts, EndRoute): tsc holds it to that list. */
const FELL: EndRoute = 'death';
/** The contract's word for a rise the Revive's charge paid (RiseSource): tsc holds it to that list. */
const BY_REVIVE: RiseSource = 'revive';
/** The contract's word for the prompt's overlay (src/sim/contract/types.ts, Overlay). */
const PROMPT = 'revive';
/** How near a number stands to what is asked, in L and in health: for sums of products. */
const NEAR = 1e-9;

/** A body as a step found or left it. */
interface Body { id: number; x: number; y: number; hp: number; hpClass: string; radius: number; d: number; share: number | null }
/** A hazard as a step found or left it. */
interface Mark { id: number; phase: string; once: boolean }
/** One fall with a charge and the rise after it. */
interface Rise {
  /** The step the prompt was sent on. */
  fall: { tick: number; wave: number; hp: number; ended: boolean; banked: number; collected: number; overlay: string | null; byHit: boolean; queue: number; chests: number; pos: { x: number; y: number } };
  /** The steps the prompt stood, and what moved in them that should not have (in words). */
  waited: number; stirred: string[];
  /** The state the rise found. */
  before: { tick: number; wave: number; left: number; rises: number; max: number; bodies: Body[]; marks: Mark[]; collected: number; queue: number; chests: number; outer: number };
  /** The state the rise's step left. */
  after: { tick: number; wave: number; left: number; rises: number; hp: number; max: number; pos: { x: number; y: number }; safetyUntil: number; overlay: string | null; source: RiseSource | undefined; bodies: Map<number, Body>; marks: Map<number, Mark>; hit: Set<number>; killed: Set<number>; gaps: Map<number, number | null> };
  /** Each body's own step, in L: the farther of its move in the step of the fall and in the first live step after the rise. */
  own: Map<number, number>;
  /** After the first step of live play that followed the rise: its tick before the step, and the safety after it. */
  live: { tickBefore: number; safetyUntil: number } | null;
  /** The tick of the first hit that landed on him after the rise; null where none did. */
  firstHit: number | null;
}
interface Ride { seed: number; startLeft: number; rises: Rise[]; events: SimEvent[]; end: RunEnd | null; wave: number; knight: KnightWatch; prompts: number; revived: number }

const data = buildData();
const home = data.level(firstRideStart(data).level);

// The game's first land, the land after it, and the last land of the rosters: other bodies, other attacks.
describe.each([home.land, home.land + 1, Math.max(...rosters.map((l) => l.number))])('the Revive raises the knight as the plan says, in play, on the first level of land %i', (landNo) => {
  const first = { ...firstRideStart(data), level: levelId({ land: landNo, level: home.level }) } as RunStart;
  const start = { ...first, purchases: { ...first.purchases, revive: true } } as RunStart;
  const level = data.level(start.level);
  const radius = settingNumber('revive_push_radius_l');
  const distance = settingNumber('revive_push_distance_l');
  const safety = ticksOf(settingNumber('revive_safety_s'));
  /** What the crowd may press a body aside in one tick, in L (BALANCE-feel.md l.248). */
  const press = settingNumber('enemy_sep_push_L_s') / ticksOf(1);

  let kept: Ride[] | null = null;
  function rides(): Ride[] {
    if (kept) return kept;
    kept = SEEDS.map((seed) => {
      const sim = createSim(start, seed, 'computer', buildModules());
      const state = sim.state;
      const answers = new EveryTickRider(seed);
      const knight = new KnightWatch(state);
      const events: SimEvent[] = [];
      const rises: Rise[] = [];
      const startLeft = state.rider.reviveLeft;
      const bodies = (): Body[] => state.enemies.filter((e) => !e.gone).map((e) => ({
        id: e.id, x: e.pos.x, y: e.pos.y, hp: e.hp, hpClass: e.hpClass, radius: e.radius,
        d: Math.hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y),
        // The share of a push this body takes on this state, from where the knight stands: the enemies' own reader.
        share: sim.modules.enemies.pushShare?.(state, sim.ctx, e, { x: state.rider.pos.x, y: state.rider.pos.y }) ?? null,
      }));
      const marks = (): Mark[] => state.hazards.map((h) => ({ id: h.id, phase: h.phase, once: h.once }));
      const moved = (from: Body[], into: Map<number, number>): void => {
        for (const b of from) {
          const e = state.enemies.find((x) => x.id === b.id);
          if (!e || e.gone) continue;
          into.set(b.id, Math.max(into.get(b.id) ?? 0, Math.hypot(e.pos.x - b.x, e.pos.y - b.y)));
        }
      };
      /** The rise under way: its prompt stands, or its first live step is still to come. */
      let open: Rise | null = null;
      let last: Rise | null = null;
      // The cap: a knight who never falls clears the level, and the steps never outrun its length threefold.
      const cap = ticksOf(level.lengthS) * 3;
      for (let steps = 0; state.run.end === null && steps < cap; steps += 1) {
        const overlayBefore = state.run.overlay?.kind ?? null;
        const before = { tick: state.clock.tick, wave: state.clock.wave, bodies: bodies(), marks: marks(), collected: state.gold.collected, queue: state.xp.handQueue.length, chests: state.field.touchedChests.length, left: state.rider.reviveLeft, rises: state.stats.rises, max: state.rider.maxHp };
        knight.before();
        const report = sim.step(overlayBefore !== null ? answers.inputs(state) : [{ type: 'steer', x: 0, y: 0 }]);
        knight.after(report.events);
        for (const e of report.events) events.push(e);
        const types = report.events.map((e) => e.type);
        const overlayAfter = state.run.overlay?.kind ?? null;
        if (last !== null && last.firstHit === null && types.includes('riderHit')) last.firstHit = state.clock.tick;
        // The first step of live play after a rise: each body's own step, and the safety as live play finds it.
        if (last !== null && last.live === null && overlayBefore === null && !types.includes('revived')) {
          moved(before.bodies, last.own);
          last.live = { tickBefore: before.tick, safetyUntil: state.rider.safetyUntil };
        }
        if (types.includes('revivePrompt')) {
          const own = new Map<number, number>();
          moved(before.bodies, own);
          open = {
            fall: { tick: state.clock.tick, wave: state.clock.wave, hp: state.rider.hp, ended: state.run.end !== null, banked: state.gold.banked, collected: state.gold.collected, overlay: overlayAfter, byHit: types.includes('riderHit'), queue: state.xp.handQueue.length, chests: state.field.touchedChests.length, pos: { x: state.rider.pos.x, y: state.rider.pos.y } },
            waited: 0, stirred: [], own, live: null, firstHit: null,
            before: { tick: 0, wave: 0, left: 0, rises: 0, max: 0, bodies: [], marks: [], collected: 0, queue: 0, chests: 0, outer: 0 },
            after: { tick: 0, wave: 0, left: 0, rises: 0, hp: 0, max: 0, pos: { x: 0, y: 0 }, safetyUntil: 0, overlay: null, source: undefined, bodies: new Map(), marks: new Map(), hit: new Set(), killed: new Set(), gaps: new Map() },
          };
          rises.push(open);
          continue;
        }
        if (open === null) continue;
        const risen = report.events.find((e): e is Extract<SimEvent, { type: 'revived' }> => e.type === 'revived');
        if (risen === undefined) {
          // A step the prompt stood: nothing of the world may stir.
          open.waited += 1;
          const stirred = open.stirred;
          if (state.clock.tick !== before.tick) stirred.push(`the world's clock moved to ${state.clock.tick}`);
          if (state.clock.wave !== before.wave) stirred.push(`the wave clock moved to ${state.clock.wave}`);
          if (overlayAfter !== PROMPT && state.run.end === null) stirred.push(`the overlay became ${overlayAfter}`);
          if (types.length > 0) stirred.push(`events were sent: ${types.join(', ')}`);
          if (state.gold.collected !== before.collected || state.gold.banked !== open.fall.banked) stirred.push('the gold moved');
          if (state.xp.handQueue.length !== before.queue || state.field.touchedChests.length !== before.chests) stirred.push('a waiting hand or chest moved');
          const now = new Map(bodies().map((b) => [b.id, b]));
          for (const b of before.bodies) {
            const n = now.get(b.id);
            if (!n) stirred.push(`body ${b.id} left`);
            else if (n.x !== b.x || n.y !== b.y || n.hp !== b.hp) stirred.push(`body ${b.id} moved or lost health`);
          }
          if (now.size !== before.bodies.length) stirred.push('a body came');
          continue;
        }
        // The step of the rise.
        const outer = Math.max(0, ...before.bodies.filter((b) => b.d > radius).map((b) => {
          const e = state.enemies.find((x) => x.id === b.id);
          return e && !e.gone ? Math.hypot(e.pos.x - b.x, e.pos.y - b.y) : 0;
        }));
        open.before = { tick: before.tick, wave: before.wave, left: before.left, rises: before.rises, max: before.max, bodies: before.bodies, marks: before.marks, collected: before.collected, queue: before.queue, chests: before.chests, outer };
        const solids = solidsOf(state);
        const after = new Map(bodies().map((b) => [b.id, b]));
        open.after = {
          tick: state.clock.tick, wave: state.clock.wave, left: state.rider.reviveLeft, rises: state.stats.rises, hp: state.rider.hp, max: state.rider.maxHp,
          pos: { x: state.rider.pos.x, y: state.rider.pos.y }, safetyUntil: state.rider.safetyUntil, overlay: overlayAfter, source: risen.source,
          bodies: after, marks: new Map(marks().map((m) => [m.id, m])),
          hit: new Set(report.events.filter((e): e is Extract<SimEvent, { type: 'enemyHit' }> => e.type === 'enemyHit').map((e) => e.id)),
          killed: new Set(report.events.filter((e): e is Extract<SimEvent, { type: 'enemyKilled' }> => e.type === 'enemyKilled').map((e) => e.id)),
          gaps: new Map([...after.values()].map((b) => [b.id, nearestSolid(solids, b.x, b.y, b.radius)?.gap ?? null])),
        };
        last = open;
        open = null;
      }
      return { seed, startLeft, rises, events, end: state.run.end, wave: state.clock.wave, knight, prompts: events.filter((e) => e.type === 'revivePrompt').length, revived: events.filter((e) => e.type === 'revived').length };
    });
    return kept;
  }

  it('starts with revive_charges charges, and a start that bought none with none', () => {
    const charges = settingNumber('revive_charges');
    expect(charges).toBeGreaterThan(0);
    expect(start.purchases.revive).toBe(true);
    expect(start.keptAlive ?? false).toBe(false);
    expect(createSim(start, SEEDS[0]!, 'computer', buildModules()).state.rider.reviveLeft).toBe(charges);
    expect(first.purchases.revive).toBe(false);
    expect(createSim(first, SEEDS[0]!, 'computer', buildModules()).state.rider.reviveLeft).toBe(0);
  }, RUNS_THE_LOOP_MS);

  it('shows the prompt on the step a hit leaves him at nothing, ends no run, banks nothing, and lets nothing stir while it stands', () => {
    let asked = 0;
    for (const r of rides()) {
      for (const [i, x] of r.rises.entries()) {
        const where = `seed ${r.seed}, fall ${i + 1}`;
        expect(x.fall.byHit, `${where}: the prompt came with no hit`).toBe(true);
        expect(x.fall.hp, where).toBe(0);
        expect(x.fall.ended, `${where}: the run ended at the prompt`).toBe(false);
        expect(x.fall.banked, `${where}: gold banked at the prompt`).toBe(0);
        expect(x.fall.overlay, where).toBe(PROMPT);
        expect(x.stirred, `${where}: while the prompt stood (${x.waited} steps)`).toEqual([]);
        // He answers no sooner than the prompt lets him: some steps pass, and the world's clock stands through them.
        expect(x.before.tick, where).toBe(x.fall.tick);
        expect(x.before.wave, where).toBe(x.fall.wave);
        expect(x.before.collected, `${where}: the gold he collected`).toBe(x.fall.collected);
        expect(x.before.queue, `${where}: the hands that wait`).toBe(x.fall.queue);
        expect(x.before.chests, `${where}: the chests that wait`).toBe(x.fall.chests);
        asked += 1;
      }
    }
    expect(asked).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  it('raises him where he fell, by the Revive, to revive_health of his maximum, with one charge fewer and the wave clock where it stood', () => {
    const share = settingNumber('revive_health');
    expect(share).toBeGreaterThan(0);
    const told: string[] = [];
    for (const r of rides()) {
      // His health's whole account, the rise in it (tests/data/knight-asked.ts: a rise finds him at nothing and leaves him at the share of his maximum).
      const tally = askKnight(r.knight, false);
      expect(tally.risen, `seed ${r.seed}`).toBe(r.revived);
      for (const [i, x] of r.rises.entries()) {
        const where = `seed ${r.seed}, rise ${i + 1}`;
        expect(x.after.source ?? BY_REVIVE, where).toBe(BY_REVIVE);
        expect(x.after.left, `${where}: his charges`).toBe(x.before.left - 1);
        expect(x.after.rises, `${where}: the run's count of rises`).toBe(x.before.rises + 1);
        expect(x.after.pos, `${where}: where he stands`).toEqual(x.fall.pos);
        // The step of the rise is one tick of the world and of the wave clock, from where the fall left them.
        expect(x.after.tick, where).toBe(x.fall.tick + 1);
        expect(x.after.wave, where).toBe(x.fall.wave + 1);
        // Beside the account: he stands at the share, and over it by no more than one step's mending.
        expect(x.after.hp, where).toBeGreaterThanOrEqual(x.after.max * share - NEAR);
        expect(x.after.hp, where).toBeLessThanOrEqual(x.after.max * share + settingNumber('regen_cap_per_s') / ticksOf(1) + NEAR);
        told.push(`seed ${r.seed}: fell at ${(x.fall.wave / ticksOf(1)).toFixed(1)} s, the prompt stood ${x.waited} steps, rose to ${x.after.hp.toFixed(2)} of ${x.after.max}`);
      }
      if (r.seed === SEEDS[0]) console.log(`first level of land ${level.land}, the Revive bought, a knight who stands, seed ${r.seed}: ${knightTold(tally)}`);
    }
    console.log(`the Revive, the first level of land ${level.land}: ${told.join('; ')}`);
    expect(told.length).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  it('takes no body off by the rise and gives none health, and a body no weapon hit holds its health', () => {
    let held = 0;
    for (const r of rides()) {
      for (const [i, x] of r.rises.entries()) {
        for (const b of x.before.bodies) {
          const where = `seed ${r.seed}, rise ${i + 1}, body ${b.id} (${b.hpClass})`;
          const n = x.after.bodies.get(b.id);
          if (!n) { expect(x.after.killed.has(b.id), `${where}: left the field in the step of the rise and no weapon killed it`).toBe(true); continue; }
          expect(n.hp, `${where}: gained health`).toBeLessThanOrEqual(b.hp);
          if (!x.after.hit.has(b.id)) { expect(n.hp, `${where}: lost health and no hit of it was told`).toBe(b.hp); held += 1; }
        }
      }
    }
    expect(held).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  it('pushes every body within revive_push_radius_l by revive_push_distance_l times its share, straight away, and no body outside it', () => {
    expect(radius).toBeGreaterThan(0);
    expect(distance).toBeGreaterThan(0);
    const tally = { full: 0, lessened: 0, none: 0, short: 0, outside: 0, farthestPushed: 0, nearestOutside: Infinity, gone: 0 };
    for (const r of rides()) {
      for (const [i, x] of r.rises.entries()) {
        for (const b of x.before.bodies) {
          const where = `seed ${r.seed}, rise ${i + 1}, body ${b.id} (${b.hpClass}) that stood ${b.d} L from him`;
          const n = x.after.bodies.get(b.id);
          if (!n) { tally.gone += 1; continue; }
          expect(b.share, `${where}: the enemies' module gives no share of a push`).not.toBeNull();
          const went = Math.hypot(n.x - b.x, n.y - b.y);
          // The body's own step: what it moved by itself beside the push, at the most: its own going (the
          // farther of its step before the fall, of its step after the rise and of any unpushed body's step
          // in the rise's own step) and what the crowd may press it aside in a tick (game-plan/BALANCE-feel.md
          // l.248: the separation is "capped at `enemy_sep_push_L_s`"), which a body pushed in among others meets.
          const own = Math.max(x.own.get(b.id) ?? 0, x.before.outer) + press + NEAR;
          if (b.d > radius) {
            // Outside: it moves by its own step alone.
            expect(went, `${where}: outside the radius ${radius} and moved ${went} L, where a body's own step is ${own} L at the most`).toBeLessThanOrEqual(own);
            tally.outside += 1;
            if (b.d < tally.nearestOutside) tally.nearestOutside = b.d;
            continue;
          }
          const asked = distance * b.share!;
          // Never farther than the push and its own step.
          expect(went, `${where}: moved ${went} L; the push is ${asked} L (share ${b.share}) and its own step ${own} L at the most`).toBeLessThanOrEqual(asked + own);
          if (went < asked - own) {
            // Short: allowed only against a solid ("limited to legal space").
            const gap = x.after.gaps.get(b.id);
            expect(gap, `${where}: moved ${went} L of a push of ${asked} L and no solid stands on the field`).not.toBeNull();
            expect(gap!, `${where}: moved ${went} L of a push of ${asked} L and ends ${gap} L from the nearest solid`).toBeLessThanOrEqual(own);
            tally.short += 1;
            continue;
          }
          if (asked === 0) { tally.none += 1; continue; }
          // Straight away: it ends that much farther from him (he stands where he fell).
          expect(Math.abs(n.d - b.d - asked), `${where}: pushed ${asked} L and ends ${n.d} L from him`).toBeLessThanOrEqual(own + (b.d < own ? b.d : 0));
          if (b.share! < 1) tally.lessened += 1; else tally.full += 1;
          if (b.d > tally.farthestPushed) tally.farthestPushed = b.d;
        }
      }
    }
    console.log(`land ${level.land}: the push of the rise (radius ${radius} L, distance ${distance} L): ${tally.full} bodies pushed whole, ${tally.lessened} by a lesser share, ${tally.none} of no share (their class or pose), ${tally.short} cut short at a solid, ${tally.outside} outside the radius not pushed, ${tally.gone} killed in the step; the farthest pushed stood ${tally.farthestPushed.toFixed(3)} L from him, the nearest not pushed ${tally.nearestOutside.toFixed(3)} L`);
    // The push was met, and the radius from both sides: else the ask is of nothing.
    expect(tally.full).toBeGreaterThan(0);
    expect(tally.outside).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  it('clears every tell and every strike that its first hit spends', () => {
    let cleared = 0;
    for (const r of rides()) {
      for (const [i, x] of r.rises.entries()) {
        for (const m of x.before.marks) {
          if (!(m.phase === 'tell' || (m.phase === 'live' && m.once))) continue;
          const n = x.after.marks.get(m.id);
          expect(n === undefined || n.phase === 'spent', `seed ${r.seed}, rise ${i + 1}: the hazard ${m.id} was ${m.phase} before the rise and is ${n?.phase} after it`).toBe(true);
          cleared += 1;
        }
      }
    }
    // Printed, not asked: a knight who falls to bodies that touch him may rise with no mark on the field.
    console.log(`land ${level.land}: the marks of the rise: ${cleared} tells or strikes stood when he rose, each cleared`);
  }, RUNS_THE_LOOP_MS);

  it('lets no hit land for revive_safety_s after the rise, the safety standing the setting past it', () => {
    expect(safety).toBeGreaterThan(0);
    let asked = 0;
    let hitAfter = 0;
    for (const r of rides()) {
      for (const [i, x] of r.rises.entries()) {
        const where = `seed ${r.seed}, rise ${i + 1}`;
        // Set at the rise, on the tick the fall left: it stands the setting past it whichever way the gate closes.
        expect(x.after.safetyUntil, `${where}: the safety after the step of the rise`).toBeGreaterThanOrEqual(x.before.tick + safety);
        if (x.after.overlay === null) {
          // No reward opened: the safety is the setting past the rise, and no further.
          expect(x.after.safetyUntil, `${where}: the safety after the step of the rise`).toBe(x.before.tick + safety);
        } else if (x.live !== null) {
          // A reward opened behind the rise: the safety starts again with live play.
          expect(x.live.safetyUntil, `${where}: the safety at the first live step`).toBeGreaterThanOrEqual(x.before.tick + safety);
        }
        asked += 1;
        if (x.firstHit !== null) {
          hitAfter += 1;
          expect(x.firstHit, `${where}: a hit landed at tick ${x.firstHit}, ${x.firstHit - x.before.tick} ticks after the rise; the safety is ${safety} ticks`).toBeGreaterThanOrEqual(x.before.tick + safety);
        }
      }
    }
    expect(asked).toBeGreaterThan(0);
    // A hit did land after a safety: else "no hit before it" is asked of nothing.
    expect(hitAfter).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  it('shows the prompt and raises him as many times as he had charges, and the fall after the last ends the run as a death with no prompt', () => {
    const charges = settingNumber('revive_charges');
    let fell = 0;
    for (const r of rides()) {
      expect(r.startLeft, `seed ${r.seed}`).toBe(charges);
      expect(r.prompts, `seed ${r.seed}: prompts`).toBeLessThanOrEqual(charges);
      expect(r.revived, `seed ${r.seed}: rises`).toBe(r.prompts);
      if (r.end?.route !== FELL) continue;
      fell += 1;
      // He fell for good: every charge was used, and the last step told a hit and no prompt.
      expect(r.prompts, `seed ${r.seed}`).toBe(charges);
      const last = r.knight.steps[r.knight.steps.length - 1]!;
      expect(last.tick, `seed ${r.seed}`).toBe(r.end.tick);
      expect(last.hpAfter, `seed ${r.seed}`).toBe(0);
      expect(last.told[last.told.length - 1]?.kind, `seed ${r.seed}`).toBe('hit');
      expect(r.events[r.events.length - 1]?.type === 'revivePrompt', `seed ${r.seed}`).toBe(false);
    }
    console.log(`the Revive, the first level of land ${level.land}: ${rides().map((r) => `seed ${r.seed}: ${r.prompts} prompts, ${r.revived} rises, ${r.end?.route} at ${(r.wave / ticksOf(1)).toFixed(1)} s`).join('; ')}`);
    expect(fell).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);
});
