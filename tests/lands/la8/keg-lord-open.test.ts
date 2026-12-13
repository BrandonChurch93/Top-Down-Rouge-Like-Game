// THE POWDER KEG ON A LORD WHOSE FIGHT STANDS OPEN, in the real loop (src/sim/loop/) with every real module
// of the registry (the keeper's row O2860, the lords' half of the fault the lead ruled in pm211 (4); the
// bosses' half is O2855, held by the contract's builder in tests/sim/integration/keg-ride.test.ts).
//
// What is asked (game-plan/BALANCE-build.md l.124, the Powder Keg): "Against elite, giant, boss and lord
// respectively, `keg_large_hit_by_class` = ..., pairs of max-HP share and HP cap. Send one pickup hit of
// `min(current_max_HP x share, HP cap)` ... No crit, opening, Shock or Smite."
// What stood against it (src/sim/boss/lords/frame.ts, damageLord): "Apply the bonus to every weapon's
// damage resolving inside the window" was read for every hit that landed on the lord, the Keg's too, so the
// Keg's hit on an open lord was the plain one and `open_bonus_lord` of it more: this file was red by that
// on main caf5e0f3 (7 of its 17 clauses), and stands over the lords' builder's cure, which gives the Keg's
// hit no opening's bonus.
//
// What the measure's hand does, and nothing else: the level is the lord's own of each land that has one
// (asked of the registry, hasLord); the wave's clock is put one tick before his fight and the fights
// before it are marked done (as tests/sim/field/keg-standard.test.ts does); the knight is the bed's own
// kiter (EveryTickRider); a Keg is laid under the knight on a tick the lord may be aimed at, first while
// his fight stands closed and then while it stands open, each asked again on the next such tick until the
// Keg's hit on him is told. Everything after is the loop's. No number of the game is typed here.
// NOT MEASURED: a land whose ride meets no opening has no clause of the open lord (on the bed's first seed
// that is land 2: its lord's last slot falls back every time and opens nothing, and the knight dies); the
// rides' clause prints which. The cure is the lords' builder's; no file of src is touched by this one.
import { describe, expect, it } from 'vitest';
import { hasLord, isLordFight } from '../../../src/sim/boss/lords/index';
import { takeId, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent } from '../../../src/sim/contract/index';
import { PICKUP } from '../../../src/sim/field/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { RIDE_LIMIT_MS } from '../../sim/rider/ride-limit';

type Hit = Extract<SimEvent, { type: 'enemyHit' }>;

const NONE = [].length;
const TWO = [NONE, NONE].length;
/** The four classes in the order BALANCE-build.md l.124 gives their pairs ("elite, giant, boss and lord respectively"). */
const LARGE = ['elite', 'giant', 'boss', 'lord'];
const PAIRS = data.numbers('keg_large_hit_by_class');
const LORD_SHARE = PAIRS[LARGE.indexOf('lord') * TWO]!;
const LORD_CAP = PAIRS[LARGE.indexOf('lord') * TWO + [NONE].length]!;
const BONUS = data.number('open_bonus_lord');
/** A hair of health: the sums of a hit are of floats. */
const HAIR = LORD_SHARE / LORD_CAP;

/** The lands that have a lord, as the registry answers: asked, not typed. */
const LANDS: number[] = [];
for (let land = [NONE].length; hasLord(land); land++) LANDS.push(land);

/** The lord's level of a land and the place of his fight in its list: the row that says `lord`. */
function lordOf(land: number): { level: LevelId; fight: number } {
  const row = data.tables.levels.find((l) => l.number === land)!.levels.find((l) => l.fights.some((x) => x.lord === true));
  if (!row) throw new Error(`land ${land} has no level with the lord's fight`);
  const level = `LA${land}.${row.level}` as LevelId;
  return { level, fight: data.level(level).fights.findIndex((x) => x.row.lord === true) };
}

/** One Keg's hit on the lord: what the event told, the lord's greatest health before the step, and the health the Keg took of him. */
interface Told { amount: number; maxHp: number; took: number; crit: boolean; step: number }

interface Ride {
  /** The Keg's hit on the lord while his fight stood closed before and after the step; the one while it stood open before and after. */
  closed: Told | null;
  open: Told | null;
  /** The Kegs the hand laid, the steps ridden, and how the ride ended (null: the hand stopped it). */
  laid: number;
  steps: number;
  end: string | null;
}

function ride(land: number, seed: number): Ride {
  const where = lordOf(land);
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - [NONE].length;
  const rider = new EveryTickRider(seed);
  const told: Ride = { closed: null, open: null, laid: NONE, steps: NONE, end: null };
  const cap = TWO * ticksOf(row.lengthS);
  for (let steps = NONE; steps < cap && state.run.end === null && told.open === null; steps++) {
    const fight = state.boss;
    const body = isLordFight(fight) && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    const wasOpen = fight !== null && fight.open;
    // The closed hit is sought first, then the open one; a Keg is laid only where the lord may be aimed at.
    const sought = body !== undefined && body.targetable && state.run.overlay === null && state.field.pickups.every((p) => p.kind !== PICKUP.keg)
      && (told.closed === null ? !wasOpen : wasOpen);
    const before = body === undefined ? null : { id: body.id, hp: body.hp, maxHp: body.maxHp };
    if (sought) {
      state.field.pickups.push({ id: takeId(state, 'pickup'), pos: { x: state.rider.pos.x, y: state.rider.pos.y }, kind: PICKUP.keg, amount: NONE });
      told.laid += [NONE].length;
    }
    const events = sim.step(rider.inputs(state)).events;
    told.steps = steps + [NONE].length;
    if (before === null) continue;
    const hits = events.filter((e): e is Hit => e.type === 'enemyHit' && e.id === before.id && e.weapon === PICKUP.keg);
    if (hits.length === NONE) continue;
    const isOpen = state.boss !== null && state.boss.open;
    // A step on which the window opened or shut says nothing of either: the next Keg is the measure.
    if (wasOpen !== isOpen) continue;
    const after = state.enemies.find((e) => e.id === before.id);
    // What the Keg took: the health the lord lost in the step, less what the knight's weapons told of him in it.
    const others = events.filter((e): e is Hit => e.type === 'enemyHit' && e.id === before.id && e.weapon !== PICKUP.keg).reduce((sum, e) => sum + e.amount, NONE);
    const one: Told = { amount: hits[NONE]!.amount, maxHp: before.maxHp, took: before.hp - (after?.hp ?? NONE) - others, crit: hits[NONE]!.crit, step: steps };
    expect(hits, `land ${land}: one hit of the Keg on the lord in a step`).toHaveLength([NONE].length);
    if (!wasOpen && told.closed === null) told.closed = one;
    else if (wasOpen) told.open = one;
  }
  told.end = state.run.end === null ? null : String(state.run.end.route);
  return told;
}

/** The plain hit of the Keg on a lord: `min(current_max_HP x share, HP cap)` (l.124). */
const plain = (maxHp: number): number => Math.min(maxHp * LORD_SHARE, LORD_CAP);

/** The rides, one a land, on the bed's first seed: ridden once, when the file is read. */
const RIDES = LANDS.map((land) => ({ land, ride: ride(land, BED_SEEDS[NONE]) }));
const lineOf = (land: number, r: Ride): string =>
  `land ${land}, seed ${BED_SEEDS[NONE]}: ${r.steps} steps, ${r.laid} Kegs laid, ended ${r.end ?? 'by the hand'}; closed ${r.closed === null ? 'none' : `${r.closed.amount} of max ${r.closed.maxHp} at step ${r.closed.step}`}; open ${r.open === null ? 'none' : `${r.open.amount} of max ${r.open.maxHp} at step ${r.open.step}, the plain hit ${plain(r.open.maxHp)}`}`;

describe('the Powder Keg on a lord in the real loop: its hit takes no opening (BALANCE-build.md l.124; the keeper\'s row O2860)', () => {
  it('the data has the lord\'s pair, a share and a cap above nothing, and an opening\'s bonus above nothing; the registry names a lord', () => {
    expect(LORD_SHARE).toBeGreaterThan(NONE);
    expect(LORD_CAP).toBeGreaterThan(NONE);
    expect(BONUS).toBeGreaterThan(NONE);
    expect(LANDS.length).toBeGreaterThan(NONE);
  }, RIDE_LIMIT_MS);

  it('the rides are whole: in every land a Keg\'s hit on the lord was told while his fight stood closed, and in one land or more while it stood open; a land whose ride met no opening is said and is not measured', () => {
    for (const { land, ride: r } of RIDES) console.log(lineOf(land, r));
    const none = RIDES.filter((x) => x.ride.open === null).map((x) => x.land);
    console.log(`the lands whose ride met no hit of the Keg on an open lord, NOT MEASURED here: ${none.join(', ') || 'none'}`);
    for (const { land, ride: r } of RIDES) expect(r.closed, `land ${land}: no hit of the Keg on the closed lord`).not.toBeNull();
    expect(RIDES.length - none.length).toBeGreaterThan(NONE);
  }, RIDE_LIMIT_MS);

  for (const { land, ride: r } of RIDES) {
    it(`land ${land}, closed: the Keg's hit is the plain one, \`min(current_max_HP x share, HP cap)\`, no crit, and the lord loses that much`, () => {
      const hit = r.closed;
      expect(hit).not.toBeNull();
      expect(hit!.crit).toBe(false);
      expect(Math.abs(hit!.amount - plain(hit!.maxHp))).toBeLessThan(HAIR);
      expect(Math.abs(hit!.took - hit!.amount)).toBeLessThan(HAIR);
    }, RIDE_LIMIT_MS);

    // Asked only where the ride met it: a clause of a land with no opening would pass and say nothing.
    if (r.open === null) continue;
    it(`land ${land}, open: "No crit, opening, Shock or Smite": the Keg's hit is the same plain one, not the opening's bonus more, and the lord loses no more than it`, () => {
      const hit = r.open!;
      expect(hit.crit).toBe(false);
      expect(hit.amount, `land ${land}: the Keg's hit on the open lord against the plain ${plain(hit.maxHp)} (with the opening's bonus ${plain(hit.maxHp) * ([NONE].length + BONUS)})`).toBeLessThan(plain(hit.maxHp) + HAIR);
      expect(hit.took).toBeLessThan(plain(hit.maxHp) + HAIR);
    }, RIDE_LIMIT_MS);
  }
});
