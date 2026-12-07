// O192 on the real loop (the lead's order of Dec 4, 2026, 8:21 AM MT: "O192 on a real boss in the real
// loop"): every module the real one (buildModules), a fight of land 1 begun as the director asks for it, and
// a Siege Sapper put beside the fight's body. The cards, ENEMIES-behaviours.md l.283 ("Heavy to rider and
// enemies") and l.305 ("Heavy to enemies only"); the door, contract 3 (H13: a hit no weapon of the rider
// dealt). ./sapper-boss.test.ts asks the same of the module on its own bed, with a double for the boss; here
// the boss's own `damage` takes the hit, its health falls and its event is sent.
//
// A made case: the Sapper is put by the test (the field is cleared at the warning and the fight's own waves
// bring none on these levels), and for the Dead Fuse it is killed through the enemies' own door. No number of
// the game is typed: the expected damage is the raw damage the blast's own hazard carries, the bounds are
// the card's measures by their names and the level's length.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import type { Enemy, Hazard, LevelId, SimEvent } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { blastRadius, deadRadius } from '../../../src/sim/enemies/sapper';
import { buildModules, createSim, enemyById } from '../../../src/sim/index';
import type { RunStart, Sim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, start } from '../integration/bed';
import { RIDE_LIMIT_MS } from './driver';

const LIT = 'Lit Fuse, Sapper';
const DEEP = 'Deep Fuse, elite Sapper';
const LAND = 'LA1';
const BODY = 'Siege Sapper';
/**
 * The rides of these fights: the seeds of the bed (../integration/bed). A made case holds on a ride where the
 * fight's body comes within the blast of where a fuse lights and the knight's weapons leave the fight alive
 * that long; whether they do is the ride's, and a change of the crowd's walk moves every ride (MEASURED Dec 5,
 * 2026: with the crowd's room kept, ../../../src/sim/enemies/pack.ts, the Warlord's Lit Fuse held on the
 * second seed alone; with the heavier body's way kept as well it holds on neither, see LEVELS).
 * So a case of a blast is sought on the bed's seeds in turn and is the first ride that holds it: what the
 * blast then does is asked on that ride as before. The second seed is tried first, and is the ride of the
 * cases that ask no luck of it (a Sapper killed against the body).
 */
const SEED = BED_SEEDS[1];
const RIDES: readonly number[] = [SEED, ...BED_SEEDS.filter((seed) => seed !== SEED)];
/**
 * Four fights of the land whose body comes to the knight on this ride (a Lit Fuse needs him within its range
 * of the Sapper and the boss within the blast of it): the first level's giant, the boss of the kit's own
 * loop and two bosses of a role. The form is what the fight's body is asked to be. A boss that holds off
 * from the knight (the Marksman of LA1.4) is no case of the Lit Fuse here: its fuse never lights in reach.
 */
const LEVELS: readonly { level: LevelId; form: 'giant' | 'boss'; what: string; lit: boolean; deep: boolean }[] = [
  { level: 'LA1.1', form: 'giant', what: 'a giant', lit: true, deep: true },
  { level: 'LA1.3', form: 'boss', what: 'the Breaker', lit: true, deep: true },
  { level: 'LA1.7', form: 'boss', what: 'the Skylord', lit: true, deep: true },
  // `lit` false: the Warlord holds off from the knight as the Marksman does, farther than the fuse's range
  // and the blast's reach together, so a Lit Fuse reaches its body only where the knight's own turn brings
  // the two together inside one fuse: the ride's luck and no made case (MEASURED Dec 5, 2026, with the
  // heavier body's way kept in the crowd's walk: 119 blasts on the bed's two rides, 99 and 20, the body never
  // nearer the blast than 2.40 L against a reach of 2.30 L; one blast of the second seed's ride held it
  // before). Its Dead Fuse, which asks nothing of the knight's place, is the Warlord's case here.
  // `deep` false: on this ride the Warlord stands off from where an elite's fuse lights (every blast of a
  // whole fight with its body outside both zones); its Deep Fuse is no case here, its Dead Fuse is.
  { level: 'LA1.10', form: 'boss', what: 'the Warlord', lit: false, deep: false },
];

interface Fight { sim: Sim; rider: EveryTickRider; boss: Enemy; cap: number; events: SimEvent[] }

const far = (a: Enemy, b: { x: number; y: number }): number => hypot(a.pos.x - b.x, a.pos.y - b.y);

/** The level's first fight, begun as the director asks for it (the contract's step 14) and ridden to its body. */
function fightOf(level: LevelId, seed: number = SEED): Fight {
  const begin: RunStart = { ...start, level };
  const sim = createSim(begin, seed, 'computer', buildModules());
  const rider = new EveryTickRider(seed);
  const state = sim.state;
  const cap = Math.round(sim.data.level(level).lengthS * sim.data.stepHz);
  const events: SimEvent[] = [];
  state.due.bossWarning = 0;
  for (let i = 0; i < cap && state.boss?.stage !== 'fight'; i++) events.push(...sim.step(rider.inputs(state)).events);
  expect(state.boss?.stage).toBe('fight');
  const boss = enemyById(state, state.boss!.enemyId)!;
  expect(boss.owner).toBe('boss');
  return { sim, rider, boss, cap, events };
}

/** One step of the real loop; its events. The knight is kept whole: the test asks the boss's health, not his. */
function step(f: Fight): SimEvent[] {
  f.sim.state.rider.hp = f.sim.state.rider.maxHp;
  const out = f.sim.step(f.rider.inputs(f.sim.state)).events;
  f.events.push(...out);
  return out;
}

/**
 * A Sapper (a regular, or the elite of its body) set down on the line from the boss's body to the knight, `off` from the body. Its place is
 * the test's (the made case); from there it is the module's: it runs, lights and goes off by its own card.
 */
function sapperAt(f: Fight, off: number, form: 'regular' | 'elite' = 'regular'): Enemy {
  const { state, ctx, data } = f.sim;
  const d = far(f.boss, state.rider.pos);
  const ux = (state.rider.pos.x - f.boss.pos.x) / d;
  const uy = (state.rider.pos.y - f.boss.pos.y) / d;
  const at = { x: f.boss.pos.x + ux * off, y: f.boss.pos.y + uy * off };
  const e = ctx.modules.enemies.spawn(state, ctx, { body: bodyId(data, LAND, BODY), form, pos: at, hpMult: 1, hp: null, slot: -1 });
  e.pos = { ...at };
  e.prev = { ...at };
  return e;
}

/** The hits the boss's body took in a list of events that no weapon dealt, and all it took. */
const bossHits = (f: Fight, events: readonly SimEvent[]): { none: number[]; all: number } => {
  const hits = events.filter((ev) => ev.type === 'enemyHit' && ev.id === f.boss.id) as Extract<SimEvent, { type: 'enemyHit' }>[];
  return { none: hits.filter((h) => h.weapon === null).map((h) => h.amount), all: hits.reduce((s, h) => s + h.amount, 0) };
};

describe('O192 on the real loop: a Sapper\'s blast and the fight\'s own body (ENEMIES-behaviours.md l.283, l.305)', () => {
  for (const { level, form, what, lit } of LEVELS) {
    if (lit) it(`${level}, ${what}: a Lit Fuse that goes off with the boss's body in its disk takes the blast's raw damage off its health once, as a hit of no weapon`, () => {
      let struck = 0;
      let blasts = 0;
      for (const seed of RIDES) {
      const f = fightOf(level, seed);
      const { state, ctx } = f.sim;
      expect(f.boss.form).toBe(form);
      const range = num(LIT, 'range_L');
      // How far from the boss's body a regular's blast still reaches it: the radius of the card and the body's
      // own. The Sapper this test puts is a plain body (the tier is the director's word of a body, no number of
      // the level), so the radius is the card's plain one.
      const reach = num(LIT, 'radius_L') + f.boss.hurtRadius;
      let sapper: Enemy | null = null;
      let ring: Hazard | null = null;
      for (let i = 0; i < f.cap && struck === 0; i++) {
        // A ride or a fight that ends before a blast reached the boss holds no case: the next ride is asked.
        if (state.run.end !== null || state.boss?.stage !== 'fight') break;
        if (sapper === null || sapper.gone || !state.enemies.includes(sapper)) {
          sapper = null;
          ring = null;
          // Where the card can hold with the boss in the disk: the knight within the fuse's range of a place
          // that is within the blast of the boss's body. The Sapper is put at the fuse's range from the knight.
          const d = far(f.boss, state.rider.pos);
          if (f.boss.targetable && d <= range + reach) sapper = sapperAt(f, Math.max(0, d - range));
        }
        if (sapper !== null && ring === null && keysOf(sapper).st === 'tell') {
          ring = state.hazards.find((h) => h.ownerId === sapper!.id && h.own['hand'] === 'sapper.blast' && h.phase === 'tell') ?? null;
          expect(ring, 'a lit fuse lays its ring').not.toBeNull();
        }
        const armed = sapper !== null && ring !== null;
        const at = sapper === null ? null : { ...sapper.pos };
        const r = sapper === null ? 0 : blastRadius(state, ctx, sapper);
        const before = { hp: f.boss.hp, in: at !== null && far(f.boss, at) <= r + f.boss.hurtRadius, open: state.boss!.open, targetable: f.boss.targetable };
        const events = step(f);
        // The blast's tick (sapper.ts, S1): the fuse's tell is over, the body strikes and dies of its own blast.
        // A Sapper the knight killed in its tell never strikes: its Dead Fuse is the other test's.
        const blew = armed && keysOf(sapper!).st === 'strike';
        if (!blew) continue;
        blasts += 1;
        const after = { in: far(f.boss, at!) <= r + f.boss.hurtRadius, open: state.boss?.open ?? false };
        const hits = bossHits(f, events);
        // A body that stood in the disk on both sides of the tick was in it at the blast, whichever of the
        // two modules moved first; one that crossed its rim in the tick is no case of this test.
        if (before.in && after.in && before.targetable && f.boss.targetable) {
          const raw = ring!.raw as number;
          expect(raw).toBeGreaterThan(0);
          expect(hits.none.length, 'once').toBe(1);
          // The opening bonus is the boss's own to lay on a hit (ENEMIES-bosses.md l.142): never less than the raw.
          if (!before.open && !after.open) expect(hits.none[0]).toBeCloseTo(raw);
          else expect(hits.none[0]).toBeGreaterThanOrEqual(raw);
          expect(before.hp - f.boss.hp).toBeCloseTo(hits.all);
          expect(f.boss.hp).toBeLessThan(before.hp);
          struck += 1;
        } else if (!before.in && !after.in) {
          expect(hits.none, 'a body outside the disk takes none').toEqual([]);
        }
      }
      // The boss's health bar goes with it: the fight's body is still the fight's.
      if (struck > 0) { expect(state.boss?.enemyId).toBe(f.boss.id); break; }
      }
      expect(struck, `a blast with the boss in its disk on a ride of the bed's seeds (blasts in all: ${blasts})`).toBe(1);
    }, RIDE_LIMIT_MS);

    it(`${level}, ${what}: a Sapper killed against the boss's body pops at once and takes the Dead Fuse's raw damage off the boss's health, as a hit of no weapon`, () => {
      const f = fightOf(level);
      const { state, ctx } = f.sim;
      // Any tick of the fight on which the body can be hit; the knight's place does not matter to a Dead Fuse.
      for (let i = 0; i < f.cap && !f.boss.targetable; i++) step(f);
      expect(f.boss.targetable).toBe(true);
      const sapper = sapperAt(f, f.boss.radius);
      expect(far(f.boss, sapper.pos)).toBeLessThanOrEqual(deadRadius(state, ctx, sapper) + f.boss.hurtRadius);
      const before = { hp: f.boss.hp, open: state.boss!.open };
      // The knight's lethal hit, through the enemies' own door (the made case: no weapon of his is asked to aim).
      ctx.modules.enemies.damage(state, ctx, { enemyId: sapper.id, amount: sapper.hp, weapon: state.build.weapons[0]!.item, crit: false });
      const pop = state.hazards.find((h) => h.ownerId === sapper.id && h.own['hand'] === 'sapper.dead');
      expect(pop, 'the Dead Fuse is laid on the kill').toBeDefined();
      const raw = pop!.raw as number;
      expect(raw).toBeGreaterThan(0);
      // The boss's health fell at once, before any step of the loop.
      const dealt = before.hp - f.boss.hp;
      if (!before.open) expect(dealt).toBeCloseTo(raw);
      else expect(dealt).toBeGreaterThanOrEqual(raw);
      const hpAfterPop = f.boss.hp;
      const events = step(f);
      const hits = bossHits(f, events);
      expect(hits.none.length, 'once, and said in the next step\'s events').toBe(1);
      expect(hits.none[0]).toBeCloseTo(dealt);
      // No second blast of that Sapper: what the boss lost in the step is what the knight's weapons dealt.
      expect(hpAfterPop - f.boss.hp).toBeCloseTo(hits.all - dealt);
      expect(state.hazards.some((h) => h.ownerId === sapper.id && h.own['hand'] === 'sapper.blast' && h.phase !== 'spent')).toBe(false);
    }, RIDE_LIMIT_MS);
  }
});

// The elite's Deep Fuse (l.287 to l.298): "Heavy in core or Hit in outer area, never both, once per target.
// Applies to rider and enemies" (l.294). Two zones, two hazards; the boss's body takes the raw damage of the
// innermost zone it reaches, once.
describe('O192 on the real loop: an elite Sapper\'s Deep Fuse and the fight\'s own body (ENEMIES-behaviours.md l.294, l.305)', () => {
  /** The two zones of a lit Deep Fuse, the core first: how far each reaches and the raw damage its hazard carries. */
  function zonesOf(f: Fight, e: Enemy): { r: number; raw: number }[] {
    const own = f.sim.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === 'sapper.blast' && h.phase === 'tell');
    const out = own.map((h) => ({ r: h.shape.kind === 'circle' ? h.shape.r : h.shape.kind === 'ring' ? h.shape.rOuter : 0, raw: h.raw as number }));
    return out.sort((a, b) => a.r - b.r);
  }
  /** The zone a body at `d` from the blast's centre is in (sapper.ts, zoneOf): the innermost it reaches; -1 outside both. */
  const zoneAt = (zones: readonly { r: number }[], d: number, hurt: number): number => zones.findIndex((z) => d <= z.r + hurt);

  for (const { level, what, deep } of LEVELS) {
    for (const want of deep ? ([0, 1] as const) : []) {
      it(`${level}, ${what}: a Deep Fuse that goes off with the boss's body in its ${want === 0 ? 'core' : 'outer area'} takes that zone's raw damage off its health once, never both`, () => {
        let struck = 0;
        let blasts = 0;
        for (const seed of RIDES) {
        const f = fightOf(level, seed);
        const { state, ctx } = f.sim;
        const range = num(DEEP, 'range_L');
        const core = num(DEEP, 'coreRadius_L');
        const outer = num(DEEP, 'radius_L');
        const hurt = f.boss.hurtRadius;
        // Where the Sapper is put from the boss's body: for the core as near as the fuse's range lets it, for
        // the outer area the middle of the band the body's own radius and the two zones leave.
        const aim = want === 0 ? 0 : core + hurt + (outer - core) / 2;
        let sapper: Enemy | null = null;
        let zones: { r: number; raw: number }[] | null = null;
        for (let i = 0; i < f.cap && struck === 0; i++) {
          // A ride or a fight that ends before a blast reached the boss in that zone holds no case: the next ride is asked.
          if (state.run.end !== null || state.boss?.stage !== 'fight') break;
          if (sapper === null || sapper.gone || !state.enemies.includes(sapper)) {
            sapper = null;
            zones = null;
            const d = far(f.boss, state.rider.pos);
            const off = Math.max(aim, d - range);
            if (f.boss.targetable && off <= (want === 0 ? core : outer) + hurt) sapper = sapperAt(f, off, 'elite');
          }
          if (sapper !== null && zones === null && keysOf(sapper).st === 'tell') {
            zones = zonesOf(f, sapper);
            expect(zones.map((z) => z.r)).toEqual([core, blastRadius(state, ctx, sapper)]);
            // The two classes of the card are two raw damages, the core's the greater (Heavy over Hit).
            expect(zones[0]!.raw).toBeGreaterThan(zones[1]!.raw);
            expect(zones[1]!.raw).toBeGreaterThan(0);
          }
          const armed = sapper !== null && zones !== null;
          const at = sapper === null ? null : { ...sapper.pos };
          const before = { hp: f.boss.hp, zone: armed ? zoneAt(zones!, far(f.boss, at!), hurt) : -1, open: state.boss!.open, targetable: f.boss.targetable };
          const events = step(f);
          const blew = armed && keysOf(sapper!).st === 'strike';
          if (!blew) continue;
          blasts += 1;
          const after = { zone: zoneAt(zones!, far(f.boss, at!), hurt), open: state.boss?.open ?? false };
          const hits = bossHits(f, events);
          // A body in the same zone on both sides of the tick was in it at the blast; one that crossed a rim is no case.
          if (before.zone !== after.zone || !before.targetable || !f.boss.targetable) continue;
          if (before.zone < 0) {
            expect(hits.none, 'a body outside both zones takes none').toEqual([]);
            continue;
          }
          const raw = zones![before.zone]!.raw;
          expect(hits.none.length, 'once, never both').toBe(1);
          if (!before.open && !after.open) expect(hits.none[0]).toBeCloseTo(raw);
          else expect(hits.none[0]).toBeGreaterThanOrEqual(raw);
          expect(before.hp - f.boss.hp).toBeCloseTo(hits.all);
          if (before.zone === want) struck += 1;
        }
        if (struck > 0) break;
        }
        expect(struck, `a blast with the boss in the zone asked for on a ride of the bed's seeds (blasts in all: ${blasts})`).toBe(1);
      }, RIDE_LIMIT_MS);
    }

    it(`${level}, ${what}: an elite Sapper killed against the boss's body pops at once in the elite's radius and takes the Dead Fuse's raw damage off the boss's health`, () => {
      const f = fightOf(level);
      const { state, ctx } = f.sim;
      for (let i = 0; i < f.cap && !f.boss.targetable; i++) step(f);
      expect(f.boss.targetable).toBe(true);
      const sapper = sapperAt(f, f.boss.radius, 'elite');
      const before = { hp: f.boss.hp, open: state.boss!.open };
      ctx.modules.enemies.damage(state, ctx, { enemyId: sapper.id, amount: sapper.hp, weapon: state.build.weapons[0]!.item, crit: false });
      const pop = state.hazards.find((h) => h.ownerId === sapper.id && h.own['hand'] === 'sapper.dead');
      expect(pop, 'the Dead Fuse is laid on the kill').toBeDefined();
      expect(pop!.shape.kind === 'circle' ? pop!.shape.r : 0).toBe(deadRadius(state, ctx, sapper));
      const raw = pop!.raw as number;
      expect(raw).toBeGreaterThan(0);
      const dealt = before.hp - f.boss.hp;
      if (!before.open) expect(dealt).toBeCloseTo(raw);
      else expect(dealt).toBeGreaterThanOrEqual(raw);
      const hits = bossHits(f, step(f));
      expect(hits.none.length, 'once, and said in the next step\'s events').toBe(1);
      expect(hits.none[0]).toBeCloseTo(dealt);
    }, RIDE_LIMIT_MS);
  }
});
