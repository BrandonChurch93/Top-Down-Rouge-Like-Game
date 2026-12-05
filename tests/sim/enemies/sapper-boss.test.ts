// O192 (work/OWED.md, D's row): a Sapper's blast on the bodies the boss owns, on the module's own bed
// (./driver.ts: the real enemies module; the boss is a double that notes every hit it is handed). The cards,
// ENEMIES-behaviours.md l.283 ("Heavy to rider and enemies"), l.294 ("Heavy in core or Hit in outer area,
// never both, once per target. Applies to rider and enemies") and l.305 ("Heavy to enemies only"); the door,
// contract 3 (H13; src/sim/contract/modules.ts, EnemyHit: "a hit no weapon of the rider dealt (the Sapper's
// blast, the Dead Fuse) says `source: 'enemy'` and is credited to no weapon"). No number of the game is
// typed: every expected number is the card's own measure by its name, a setting of the data, or the raw
// damage the blast's own hazard carries.
import { describe, expect, it } from 'vitest';
import type { Enemy, EnemyHit, Hazard } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { classesOf, num } from '../../../src/sim/enemies/reads';
import { blastRadius, deadRadius } from '../../../src/sim/enemies/sapper';
import { RIDE_LIMIT_MS, bodiesOf, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

const LIT = 'Lit Fuse, Sapper';
const DEEP = 'Deep Fuse, elite Sapper';
const DEAD = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast';
const LAND = 'LA1';
const BODY = 'Siege Sapper';

type Form = 'regular' | 'elite';
const headingOf = (form: Form): string => (form === 'elite' ? DEEP : LIT);
/** Long enough for a body that stands where its card's "When" holds to begin: its arrival grace and the far delay. */
const waitOf = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(bed.data.number('despawn_far_delay_s'));

/** A Sapper whose fuse is lit: set down at its card's range from the rider and stepped to the first tick of its tell. */
function armed(form: Form): { bed: Bed; e: Enemy } {
  const bed = makeBed();
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, LAND, BODY), form, { x: rider.x - num(headingOf(form), 'range_L'), y: rider.y });
  for (let i = 0; i < waitOf(bed) && keysOf(e).st !== 'tell'; i++) bed.step();
  expect(keysOf(e).st).toBe('tell');
  return { bed, e };
}

/**
 * A body the boss owns, set down `d` from a point on the side away from the rider: a body of the level's
 * first taught role handed to the boss (Enemy.owner 'boss'), which the enemies' module then neither moves
 * nor hurts of itself.
 */
function bossBody(bed: Bed, from: Enemy, d: number): Enemy {
  const o = bed.put(bodiesOf(bed)[0]!.body, 'regular', { x: from.pos.x - d, y: from.pos.y });
  o.owner = 'boss';
  return o;
}

/**
 * The hit a blast hands the boss for a body: the zone's raw damage, of no weapon, said to be an enemy's, from
 * the blast's middle (R113; EnemyHit.from, for the boss to copy to its event): the place of the Sapper `by`.
 */
const hitOf = (o: Enemy, raw: number, by: Enemy): EnemyHit => ({ enemyId: o.id, amount: raw, weapon: null, source: 'enemy', crit: false, from: { x: by.pos.x, y: by.pos.y } });
const hitsOn = (bed: Bed, o: Enemy): EnemyHit[] => bed.calls.bossHits.filter((h) => h.id === o.id).map((h) => h.hit);
/** The raw damage a hazard carries (Hazard.raw): the blast's own. */
function rawOf(h: Hazard): number {
  expect(h.raw).toBeGreaterThan(0);
  return h.raw as number;
}
/** The blast's rings of a Sapper, the innermost first. */
const ringsOf = (bed: Bed, e: Enemy): Hazard[] => hazardsOf(bed, e).filter((h) => h.phase !== 'spent').sort((a, b) => (a.shape as { r: number }).r - (b.shape as { r: number }).r);

describe('O192, a Sapper\'s live blast on the boss\'s bodies (ENEMIES-behaviours.md l.283, l.294)', () => {
  it('Lit Fuse: a body of the boss in the disk takes the blast\'s raw damage once, through the boss\'s own door, as a hit of no weapon; one outside, one untargetable and one gone take none', () => {
    const { bed, e } = armed('regular');
    const k = keysOf(e);
    const r = blastRadius(bed.state, bed.ctx, e);
    const ring = ringsOf(bed, e)[0]!;
    const raw = rawOf(ring);
    const inside = bossBody(bed, e, r / 2);
    // On the rim by its hurt circle (the enemies' own bodies are tested "each by its own hurt circle").
    const rim = bossBody(bed, e, r + inside.hurtRadius / 2);
    const outside = bossBody(bed, e, r + inside.hurtRadius + inside.hurtRadius);
    const hidden = bossBody(bed, e, r / 2);
    hidden.targetable = false;
    const gone = bossBody(bed, e, r / 2);
    gone.gone = true;
    // The tell hurts no body.
    while (bed.state.clock.tick < k.until - 1) bed.step();
    expect(bed.calls.bossHits).toEqual([]);
    // S1: the impact tick.
    bed.step();
    expect(hitsOn(bed, inside)).toEqual([hitOf(inside, raw, e)]);
    expect(hitsOn(bed, rim)).toEqual([hitOf(rim, raw, e)]);
    expect(hitsOn(bed, outside)).toEqual([]);
    expect(hitsOn(bed, hidden)).toEqual([]);
    expect(hitsOn(bed, gone)).toEqual([]);
    // "0.12 s": the rider is hurt through the strike's whole time, a body once, on the impact tick.
    bed.step(bed.ctx.ticks(num(LIT, 'strike_s')) + bed.ctx.ticks(num(LIT, 'tell_s')));
    expect(bed.calls.bossHits.length).toBe(2);
    // The health of a boss's body is the boss's to lower: the enemies' module wrote none of it.
    for (const o of [inside, rim, outside, hidden]) expect(o.hp).toBe(o.maxHp);
  }, RIDE_LIMIT_MS);

  it('Deep Fuse: "Heavy in core or Hit in outer area, never both, once per target": the core\'s raw in the core, the outer zone\'s outside it', () => {
    const { bed, e } = armed('elite');
    const k = keysOf(e);
    const core = num(DEEP, 'coreRadius_L');
    const outer = blastRadius(bed.state, bed.ctx, e);
    const rings = ringsOf(bed, e);
    expect(rings.map((h) => h.class)).toEqual(classesOf(DEEP));
    const raws = rings.map(rawOf);
    expect(raws[0]!).toBeGreaterThan(raws[1]!);
    const inCore = bossBody(bed, e, core / 2);
    const inOuter = bossBody(bed, e, (core + inCore.hurtRadius + outer) / 2);
    expect((core + inCore.hurtRadius + outer) / 2).toBeGreaterThan(core + inCore.hurtRadius);
    while (bed.state.clock.tick < k.until) bed.step();
    bed.step(bed.ctx.ticks(num(DEEP, 'strike_s')));
    expect(hitsOn(bed, inCore)).toEqual([hitOf(inCore, raws[0]!, e)]);
    expect(hitsOn(bed, inOuter)).toEqual([hitOf(inOuter, raws[1]!, e)]);
  }, RIDE_LIMIT_MS);
});

describe('O192, a Dead Fuse on the boss\'s bodies (ENEMIES-behaviours.md l.302, l.305: "Heavy to enemies only")', () => {
  it('a Sapper the rider kills before its blast pops at once: a body of the boss in the Dead Fuse\'s radius takes its raw damage once, as a hit of no weapon; the armed ring\'s blast never comes', () => {
    const { bed, e } = armed('regular');
    const until = keysOf(e).until;
    const r = deadRadius(bed.state, bed.ctx, e);
    const inside = bossBody(bed, e, r / 2);
    const outside = bossBody(bed, e, r + inside.hurtRadius + inside.hurtRadius);
    enemies.kill(bed.state, bed.ctx, e.id, null);
    const pop = bed.state.hazards.find((h) => h.ownerId === e.id && h.attack === DEAD.split(',')[0]!.trim())!;
    expect(pop.class).toBe(classesOf(DEAD)[0]);
    expect(hitsOn(bed, inside)).toEqual([hitOf(inside, rawOf(pop), e)]);
    expect(hitsOn(bed, outside)).toEqual([]);
    // Past the time the live blast would have come: no second hit.
    while (bed.state.clock.tick <= until) bed.step();
    bed.step(bed.ctx.ticks(num(LIT, 'strike_s')));
    expect(bed.calls.bossHits.length).toBe(1);
  }, RIDE_LIMIT_MS);
});
