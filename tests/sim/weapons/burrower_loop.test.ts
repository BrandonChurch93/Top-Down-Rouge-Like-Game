// The manager's BUILD-55 point 5 (the lead's mail of Dec 4, 2026, 9:56 AM MT): "A BLEED OR A BURN PAYS EACH
// TICK AS IT COMES DUE, UNDER GROUND AS ABOVE IT"; "A body that dies under ground dies a true death: it is
// seen to die at the ripple's head, its drop lies there, and it does not come up" (BALANCE-build.md l.92: a
// tick stops on death and on expiry; ENEMIES-behaviours.md l.462: what misses under ground is ordinary hits).
// The weapons' side of it is kept by under_ground.test.ts on the test's own enemies, which turn nothing
// away; whether the tick LANDS is asked here, of the game as it is played.
//
// THE REAL LOOP (src/sim/loop/) with every real module of the registry: the real director, the real
// enemies and their Burrower, the real field, the weapons' real statuses. What the test's hand does, and
// nothing else:
//   - the level is the first of the data on which a land's Burrower is met (the roster's Behaviour and its
//     "First met"); it is ridden from its first tick, and the body followed is the first plain Burrower the
//     director brings. WHERE THAT BODY LEAVES THE FIELD ALIVE (the lead's order of Dec 6, 2026, 6:19 PM MT, on
//     the red of the round T54: the Briar Snag now laid at a wall moved the knight's ride of this level, and
//     the director's first plain Burrower came in behind him, never dug and was retired unseen, state.departed
//     with no credit) the next plain Burrower the director brings is followed in its place, from its own first
//     tick: what the test asks is asked of a Burrower that goes under the soil, whichever the ride brings to
//     it. The ride has its bound as before (the level's ticks, twice); no expect is moved;
//   - the knight carries no weapon, so that nothing but a status lowers a body's health and no body but the
//     one asked for dies; he is steered as the integration bed steers its rider, and his health is made
//     whole on every tick (the test asks a tick's landing, not the rider's life);
//   - a Bleed (or a Burn) is laid on the body by the weapons' own word (frame.ts, addBleed, addBurn) while
//     it is a target, and laid again when its time is out: it goes under the soil with the status on it.
//   - THE ELITE (the manager's BUILD-55 point 5, "Scope: the Burrower, regular and elite"): the plan's table
//     of the elite slots (ENEMIES-behaviours.md l.676 to l.695) gives no slot of any level to a Burrower, so
//     no ride brings one; it is a made case. On the tick the director's first plain Burrower is met, the
//     test puts an elite of the same body at that body's place by the enemies' own word (EnemiesModule.spawn,
//     form 'elite', the body's own health, no slot), and follows the elite from there.
// No number of the game is typed here: every one is read from the data, computed from the settings, or read
// from the twin ride that is left alone.
import { describe, expect, it, vi } from 'vitest';
import { rosters, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { DataId, Enemy, LevelId, ShownStatus, SimEvent, Slot, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { Modules, WeaponsModule } from '../../../src/sim/index';
import { addBleed, addBurn } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { BED_VIEW, checkRows, rowSetting } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 240,000 for a test that rides the real loop; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });

const SEED = BED_SEEDS[0];
/** The plan's word of the role (ENEMIES-behaviours.md l.460; the roster's Behaviour; Enemy.role). */
const ROLE = 'Burrower';
/** The contract's word of a body under the soil (Enemy.pose). */
const UNDER = 'under';
const tickS = settingNumber('status_dot_tick_s');
const every = ticksOf(tickS);

/** The form of the body followed: the director's plain one, or the elite the test puts (the header). */
type Form = 'regular' | 'elite';
const FORMS: Form[] = ['regular', 'elite'];
/** A form in a test's name. */
const A: Record<Form, string> = { regular: 'a regular', elite: 'an elite' };
/** The body's own health, as a request to the enemies says it (SpawnRequest.hpMult): the whole, no number of the game. */
const OWN_HEALTH = 1;
/** No slot of the minute plan or of the elite list (SpawnRequest.slot): the contract's word for none. */
const NO_SLOT = -1;

/** A status that pays by ticks, as the test lays it: whose it is, how strong, how long, what a body shows of it, whether its death is the Fire death, and the weapons' word that lays it. */
interface Dot { name: string; weapon: DataId; basis: number; seconds: number; share: number; shown: ShownStatus; burning: boolean; lay: (f: Fire, e: Enemy, basis: number) => void }
/** The Bleed that stands on the body: the Greatsword's, at its first row of the check. */
const BLEED: Dot = {
  name: 'Bleed', weapon: 'greatsword', basis: rowSetting('w_greatsword_damage', checkRows('greatsword')[0]!), seconds: settingNumber('status_bleed_s'),
  share: settingNumber('status_bleed_dps_share'), shown: 'bleed', burning: false, lay: (f, e, basis) => addBleed(f, e, basis, settingNumber('status_bleed_s')),
};
/** The Burn that stands on the body: the Fireball's, at its first row of the check. */
const BURN: Dot = {
  name: 'Burn', weapon: 'fireball', basis: rowSetting('w_fireball_damage', checkRows('fireball')[0]!), seconds: settingNumber('status_burn_s'),
  share: settingNumber('status_burn_dps_share'), shown: 'burn', burning: true, lay: (f, e, basis) => addBurn(f, e, basis),
};

/** The first level of the data on which a Burrower is met: the first land whose roster holds one, at the level its row names. */
function burrowersLevel(): LevelId {
  for (const land of rosters) {
    const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === ROLE);
    const met = body?.fields['First met']?.level;
    if (met !== undefined) return `LA${land.number}.${met}` as LevelId;
  }
  throw new Error(`no roster of the data holds a ${ROLE}`);
}

/** The real weapons with nothing carried: the statuses tick, no weapon fires. */
function bare(): WeaponsModule {
  return {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      state.build.weapons = [];
      weapons.rebuild(state, ctx);
    },
  };
}

/** One world tick of the body followed, as the step left it. */
interface Step {
  tick: number;
  /** Whether the body was a target as the step began, and as it ended; whether it was under the soil as it ended. */
  seenBefore: boolean; seenAfter: boolean; under: boolean;
  /** Where the body stood as the step ended. */
  pos: Vec;
  hpBefore: number; hpAfter: number;
  /** What the events tell landed on the body in the step. */
  hits: { amount: number; weapon: DataId | null }[];
  /** What the body shows as the step ended (Enemy.shown); empty for none and for a body that died in the step. */
  shown: ShownStatus[];
}

interface Ridden {
  level: LevelId;
  dot: Dot;
  form: Form;
  /** The ticks between the tick the body is met and the tick the standing status is first laid on it. */
  wait: number;
  body: number;
  steps: Step[];
  /** The ticks at which a tick of the standing status came due, by the ticks it was laid at. */
  due: number[];
  /** The ticks the standing status was laid at; it stands for the status's own length from each. */
  laid: number[];
  /** The stretches the body was no target for: from the first tick it read so, to the first it was one again. */
  unseen: { from: number; to: number }[];
  /** The tick the killing status was laid at (-1: none). */
  killLaid: number;
  events: SimEvent[];
  /** The gems that came to lie on the field in the ride, each with the tick its step ended at. */
  gems: { tick: number; pos: Vec; xp: number }[];
  /** Whether the body was among the field's bodies, and how many marks on the ground were its own, as the ride ended. */
  thereAtEnd: boolean; marksAtEnd: number;
  /** The plain Burrowers followed before this one, each of which left the field alive (the header), in their order. */
  left: number[];
  threw: string | null;
}

/**
 * Ride the level with the status standing on the first plain Burrower. `until` says when the ride is over
 * (asked after every step); `killAt`, where given, is the world tick at which the status is laid a second
 * time, so strong that one tick of it is the body's whole health. `form` is the body followed (the header);
 * `wait` is the ticks between the tick the body is met and the tick the standing status is first laid.
 */
function ride(dot: Dot, until: (r: Ridden, tick: number) => boolean, killAt = -1, form: Form = 'regular', wait = 0): Ridden {
  const level = burrowersLevel();
  const modules: Modules = { ...buildModules(), weapons: bare() };
  const row = data.level(level);
  const sim = createSim({ ...start, level, firstRun: false, fieldZoomStart: BED_VIEW }, SEED, 'computer', modules);
  const state = sim.state;
  const bed = new EveryTickRider(SEED);
  const slot: Slot = { item: dot.weapon, rank: checkRows(dot.weapon)[0]!.rank, form: 'base', since: state.clock.tick, own: {} };
  const life = ticksOf(dot.seconds);
  const out: Ridden = { level, dot, form, wait, body: -1, steps: [], due: [], laid: [], unseen: [], killLaid: -1, events: [], gems: [], thereAtEnd: false, marksAtEnd: 0, left: [], threw: null };
  const bodyNow = (): Enemy | undefined => {
    if (out.body < 0) {
      const first = state.enemies.find((e) => e.role === ROLE && e.form === 'regular' && !e.gone);
      // The elite is the made case of the header: put where the director's first plain one is met, by the enemies' own word.
      if (first !== undefined) out.body = form === 'regular' ? first.id : modules.enemies.spawn(state, sim.ctx, { body: first.body, form, pos: { x: first.pos.x, y: first.pos.y }, hpMult: OWN_HEALTH, hp: null, slot: NO_SLOT }).id;
    }
    return out.body < 0 ? undefined : state.enemies.find((e) => e.id === out.body && !e.gone);
  };
  const fire = (): Fire => ({ state, ctx: sim.ctx, slot, own: {}, id: dot.weapon, key: dot.weapon, prefix: 'w', now: state.clock.tick, d: state.build.derived, evolved: false });
  // The steps of the gate (a reward's pause is a step and no tick): twice the level's ticks at the most, as the bed.
  const cap = 2 * ticksOf(row.lengthS);
  let standsUntil = -1;
  let met = false;
  try {
    for (let steps = 0; steps < cap && state.run.end === null; steps++) {
      state.rider.hp = state.rider.maxHp;
      const b = bodyNow();
      if (b !== undefined && state.run.overlay === null) {
        const now = state.clock.tick;
        if (!met) {
          met = true;
          standsUntil = now + wait;
        }
        if (b.targetable && now >= standsUntil) {
          dot.lay(fire(), b, dot.basis);
          standsUntil = now + life;
          out.laid.push(now);
          for (let at = now + every; at <= now + life; at += every) out.due.push(at);
        }
        if (now === killAt) {
          expect(b.targetable, 'the killing status is laid on a body that is a target').toBe(true);
          dot.lay(fire(), b, b.maxHp / (dot.share * tickS));
          out.killLaid = now;
        }
      }
      const tick = state.clock.tick;
      const hpBefore = b?.hp ?? 0;
      const seenBefore = b?.targetable ?? false;
      const gemsBefore = new Set(state.field.gems.map((g) => g.id));
      const events = sim.step(bed.inputs(state)).events;
      for (const e of events) out.events.push(e);
      for (const g of state.field.gems) if (!gemsBefore.has(g.id)) out.gems.push({ tick: state.clock.tick, pos: { x: g.pos.x, y: g.pos.y }, xp: g.xp });
      if (b === undefined || state.clock.tick === tick) {
        if (until(out, state.clock.tick)) break;
        continue;
      }
      // THE DIRECTOR'S OWN BODY THAT LEFT THE FIELD ALIVE in this step (the header; state.departed, read as the
      // step left it: no credit, so no death) is followed no more, and nothing read of it is kept: the next
      // plain Burrower the director brings is met as the first was.
      if (form === 'regular' && !state.enemies.some((e) => e.id === b.id && !e.gone) && (state.departed ?? []).some((d) => d.enemyId === b.id && !d.credit)) {
        out.left.push(b.id);
        out.body = -1;
        out.steps = [];
        out.due = [];
        out.laid = [];
        out.unseen = [];
        met = false;
        if (until(out, state.clock.tick)) break;
        continue;
      }
      const a = bodyNow();
      // A body that died in the step is in the list no more: what is read of it is what the step left on it.
      const seenAfter = a !== undefined && a.targetable;
      out.steps.push({
        tick: state.clock.tick, seenBefore, seenAfter, under: a !== undefined && a.pose === UNDER, pos: { x: b.pos.x, y: b.pos.y }, hpBefore, hpAfter: b.hp,
        hits: events.filter((e) => e.type === 'enemyHit' && e.id === b.id).map((e) => (e.type === 'enemyHit' ? { amount: e.amount, weapon: e.weapon } : { amount: 0, weapon: null })),
        shown: a?.shown === undefined ? [] : [...a.shown],
      });
      if (a !== undefined) {
        const last = out.unseen[out.unseen.length - 1];
        if (!seenAfter && (last === undefined || last.to >= 0)) out.unseen.push({ from: state.clock.tick, to: -1 });
        else if (seenAfter && last !== undefined && last.to < 0) last.to = state.clock.tick;
      }
      if (until(out, state.clock.tick)) break;
    }
  } catch (error) {
    out.threw = (error as Error).stack ?? (error as Error).message;
  }
  out.thereAtEnd = state.enemies.some((e) => e.id === out.body && !e.gone);
  out.marksAtEnd = state.hazards.filter((h) => h.ownerId === out.body && h.phase !== 'spent').length;
  return out;
}

/** The steps of a ride on which a tick of the standing status came due with the body under the soil as the step ended, no target as it began and as it ended. */
const dueUnder = (r: Ridden): Step[] => r.steps.filter((s) => r.due.includes(s.tick) && s.under && !s.seenBefore && !s.seenAfter);

/** The first stretch as no target that is over and in which a tick of the standing status came due under the soil. */
function stretchWithATick(r: Ridden): { from: number; to: number } | undefined {
  return r.unseen.find((u) => u.to >= 0 && dueUnder(r).some((s) => s.tick > u.from && s.tick < u.to));
}

/** What the body's death paid in a ride: the kills told of it, and the experience of the gems that came to lie in the ride. */
function paid(r: Ridden): { deaths: number; gems: number[] } {
  return { deaths: r.events.filter((e) => e.type === 'enemyKilled' && e.id === r.body).length, gems: r.gems.map((g) => g.xp) };
}

/**
 * The tick on which a status laid at `laid` on the body of the twin `left` pays first. A Bleed counts its own
 * ticks from the tick it is laid at; a Burn joins the one cadence that stands on the body (BALANCE-build.md
 * l.86: a new Burn "does not reset the tick cadence"), and the stronger pays on its next tick.
 */
function firstTickOf(dot: Dot, left: Ridden, laid: number): number {
  return dot.burning ? left.due.find((due) => due > laid) ?? -1 : laid + every;
}

/**
 * The first stretch as no target that is over and in which a kill can be made to land under the soil: a status
 * laid on the last tick before it (the body a target still) pays first on a tick inside it, with the body
 * under the soil and no target as that step began and as it ended.
 */
function stretchForAKill(r: Ridden): { from: number; to: number } | undefined {
  return r.unseen.find((u) => {
    if (u.to < 0) return false;
    const at = firstTickOf(r.dot, r, u.from - 1);
    const there = r.steps.find((s) => s.tick === at);
    return at > u.from && at < u.to && there !== undefined && there.under && !there.seenBefore && !there.seenAfter;
  });
}

/** The chests a ride told dropped, each with its source and the tick it was told at. */
function chests(r: Ridden): { tick: number; source: string; pos: Vec }[] {
  return r.events.flatMap((e) => (e.type === 'chestDropped' ? [{ tick: e.tick, source: e.source, pos: e.pos }] : []));
}

/** The steps of a ride on which the body was under the soil with the standing status well inside its length (past the tick it was laid at, before the tick it ends at). */
function standingUnder(r: Ridden): Step[] {
  const life = ticksOf(r.dot.seconds);
  return r.steps.filter((s) => s.under && r.laid.some((at) => s.tick > at && s.tick < at + life));
}

describe('a Bleed or a Burn on a Burrower under the soil (BUILD-55 point 5), on the real loop', () => {
  // One ride left alone a status: to the end of the body's first stretch as no target with a tick due under the soil.
  const twins = new Map<string, Ridden>();
  const alone = (dot: Dot): Ridden => {
    const had = twins.get(dot.name);
    if (had !== undefined) return had;
    const r = ride(dot, (x) => stretchWithATick(x) !== undefined);
    twins.set(dot.name, r);
    return r;
  };

  for (const dot of [BLEED, BURN]) it(`every tick of a ${dot.name} that comes due while the Burrower is under the soil lands, as large as the settings make it, and lowers its health by that much`, () => {
    const r = alone(dot);
    expect(r.threw).toBeNull();
    expect(r.body, 'the director brought a plain Burrower').toBeGreaterThanOrEqual(0);
    const stretch = stretchWithATick(r);
    expect(stretch, 'the body went under the soil with a tick due, and came up').toBeDefined();
    const inside = dueUnder(r);
    expect(inside.length).toBeGreaterThan(0);
    for (const step of inside) {
      expect(step.hits, `the tick due at ${step.tick}`).toEqual([{ amount: expect.closeTo(dot.basis * dot.share * tickS, 9), weapon: dot.weapon }]);
      expect(step.hpBefore - step.hpAfter, `the health at ${step.tick}`).toBeCloseTo(dot.basis * dot.share * tickS, 9);
    }
    // Under the soil or above it, no tick that came due was lost: each is told landed on the tick it was due.
    const landed = r.steps.filter((x) => x.hits.length > 0).map((x) => x.tick);
    expect(landed).toEqual(r.due.filter((at) => at <= r.steps[r.steps.length - 1]!.tick));
    // Nothing but the status hurt it, and nothing died: the knight carries no weapon.
    expect(r.events.filter((e) => e.type === 'enemyKilled')).toEqual([]);
  });

  it('a tick of a Bleed that kills it under the soil is a true death: told once, at the place the body is under the soil, its drop there, it does not come up, and it pays what a death above ground pays', () => {
    const left = alone(BLEED);
    expect(left.threw).toBeNull();
    const stretch = stretchWithATick(left)!;
    expect(stretch).toBeDefined();
    // The killing Bleed is laid on the last tick the body is a target, so that its first tick comes due
    // inside the stretch, with the body under the soil.
    const laid = stretch.from - 1;
    const at = laid + every;
    expect(at).toBeGreaterThan(stretch.from);
    expect(at).toBeLessThan(stretch.to);
    const there = left.steps.find((s) => s.tick === at)!;
    expect(there.under && !there.seenBefore && !there.seenAfter, 'the twin is under the soil on the tick the kill lands').toBe(true);
    const end = left.steps[left.steps.length - 1]!.tick;
    const r = ride(BLEED, (_x, tick) => tick >= end, laid);
    expect(r.threw).toBeNull();
    expect(r.killLaid).toBe(laid);
    expect(r.body).toBe(left.body);
    // The two rides are one ride up to the kill.
    expect(r.steps.filter((x) => x.tick < at)).toEqual(left.steps.filter((x) => x.tick < at));
    const place = left.steps.find((s) => s.tick === at)!.pos;
    const here = { x: expect.closeTo(place.x, 9), y: expect.closeTo(place.y, 9) };
    const deaths = r.events.filter((e) => e.type === 'enemyKilled');
    expect(deaths).toEqual([expect.objectContaining({ type: 'enemyKilled', id: r.body, form: 'regular', weapon: BLEED.weapon, credit: true, tick: at, pos: here })]);
    // Its drop lies there, and it is the one thing that fell in the ride.
    expect(r.gems).toEqual([{ tick: at, pos: here, xp: expect.any(Number) }]);
    // It does not come up: it is on the field no more, nothing lands on it after, and no mark on the ground is its own.
    expect(r.thereAtEnd).toBe(false);
    expect(r.marksAtEnd).toBe(0);
    expect(r.events.filter((e) => e.type === 'enemyHit' && e.id === r.body && e.tick > at)).toEqual([]);
    // IT PAYS ONCE, and what a death above ground pays: the same Bleed laid on the first tick the body is
    // followed kills it in the open, and the two deaths pay alike.
    const first = left.due[0]! - every;
    const open = left.steps.find((x) => x.tick === first + every)!;
    expect(open.seenBefore && open.seenAfter, 'the twin is a target on the tick the open kill lands').toBe(true);
    const seen = ride(BLEED, (_x, tick) => tick >= end, first);
    expect(seen.threw).toBeNull();
    expect(seen.body).toBe(left.body);
    expect(seen.events.filter((e) => e.type === 'enemyKilled')).toEqual([expect.objectContaining({ id: seen.body, tick: first + every })]);
    expect(paid(seen)).toEqual({ deaths: 1, gems: [expect.any(Number)] });
    expect(paid(r)).toEqual(paid(seen));
  });

  // THE CLAUSES ADDED for the mapper's row O1196 (the lead's order of Dec 4, 2026, 9:30 PM MT): the elite of
  // the scope, the Burn's own death, and what the body shows of the status under the soil.
  const twinOf = (form: Form, dot: Dot): Ridden => {
    if (form === 'regular') return alone(dot);
    const key = `${form}|${dot.name}`;
    const had = twins.get(key);
    if (had !== undefined) return had;
    const r = ride(dot, (x) => stretchWithATick(x) !== undefined, -1, form);
    twins.set(key, r);
    return r;
  };

  for (const dot of [BLEED, BURN]) it(`an elite Burrower: every tick of a ${dot.name} that comes due while it is under the soil lands, as large as the settings make it, and lowers its health by that much`, () => {
    const r = twinOf('elite', dot);
    expect(r.threw).toBeNull();
    expect(r.body, 'the elite was put where the director brought a plain Burrower').toBeGreaterThanOrEqual(0);
    expect(stretchWithATick(r), 'the elite went under the soil with a tick due, and came up').toBeDefined();
    const inside = dueUnder(r);
    expect(inside.length).toBeGreaterThan(0);
    for (const step of inside) {
      expect(step.hits, `the tick due at ${step.tick}`).toEqual([{ amount: expect.closeTo(dot.basis * dot.share * tickS, 9), weapon: dot.weapon }]);
      expect(step.hpBefore - step.hpAfter, `the health at ${step.tick}`).toBeCloseTo(dot.basis * dot.share * tickS, 9);
    }
    const landed = r.steps.filter((x) => x.hits.length > 0).map((x) => x.tick);
    expect(landed).toEqual(r.due.filter((at) => at <= r.steps[r.steps.length - 1]!.tick));
    expect(r.events.filter((e) => e.type === 'enemyKilled')).toEqual([]);
  });

  for (const form of FORMS) for (const dot of [BLEED, BURN]) it(`${A[form]} Burrower shows its ${dot.name} on every tick it is under the soil with the ${dot.name} standing on it`, () => {
    const r = twinOf(form, dot);
    expect(r.threw).toBeNull();
    const under = standingUnder(r);
    expect(under.length).toBeGreaterThan(0);
    expect(under.filter((s) => !s.shown.includes(dot.shown)).map((s) => s.tick)).toEqual([]);
  });

  // The kills the first kill test above does not play: the Burn's on the plain body, and both on the elite.
  for (const { form, dot } of FORMS.flatMap((form) => [BLEED, BURN].map((dot) => ({ form, dot }))).filter((c) => c.form !== 'regular' || c.dot !== BLEED)) it(`a tick of a ${dot.name} that kills ${A[form]} Burrower under the soil is a true death: told once, killed by the ${dot.name}'s weapon${dot.burning ? ', died burning' : ''}, at the place the body is under the soil, what it drops there, it does not come up, and it pays what a death above ground pays`, () => {
    // The twin of a kill: left alone to the end of the body's first stretch as no target. A Burn's one
    // cadence may fall on the very tick the body goes under, where no kill can be made to land under the
    // soil; so the standing status is first laid `wait` ticks after the body is met, the least wait (under
    // one tick of a status) for which a kill can land in that stretch: found by riding, not typed.
    let found: Ridden | undefined;
    for (let wait = 0; wait < every && found === undefined; wait++) {
      const tried = ride(dot, (x) => x.unseen.some((u) => u.to >= 0), -1, form, wait);
      expect(tried.threw).toBeNull();
      if (stretchForAKill(tried) !== undefined) found = tried;
    }
    expect(found, 'a wait for which the first tick of a status laid just before the stretch comes due under the soil').toBeDefined();
    const left = found!;
    const wait = left.wait;
    const stretch = stretchForAKill(left)!;
    // Laid on the last tick the body is a target, so that its first tick comes due inside the stretch.
    const laid = stretch.from - 1;
    const at = firstTickOf(dot, left, laid);
    expect(at).toBeGreaterThan(stretch.from);
    expect(at).toBeLessThan(stretch.to);
    const there = left.steps.find((s) => s.tick === at)!;
    expect(there.under && !there.seenBefore && !there.seenAfter, 'the twin is under the soil on the tick the kill lands').toBe(true);
    const end = left.steps[left.steps.length - 1]!.tick;
    const r = ride(dot, (_x, tick) => tick >= end, laid, form, wait);
    expect(r.threw).toBeNull();
    expect(r.killLaid).toBe(laid);
    expect(r.body).toBe(left.body);
    expect(r.steps.filter((x) => x.tick < at)).toEqual(left.steps.filter((x) => x.tick < at));
    const here = { x: expect.closeTo(there.pos.x, 9), y: expect.closeTo(there.pos.y, 9) };
    const death = r.events.filter((e) => e.type === 'enemyKilled');
    expect(death).toEqual([expect.objectContaining({ type: 'enemyKilled', id: r.body, form, weapon: dot.weapon, credit: true, tick: at, pos: here })]);
    // The Fire death is told of a body that died burning, and of no other (the contract's enemyKilled.burning).
    expect(death.map((e) => (e.type === 'enemyKilled' ? e.burning === true : false))).toEqual([dot.burning]);
    // What it drops falls on the tick of its death and at no other, and a chest it drops lies where it died.
    expect(r.gems.length).toBeGreaterThan(0);
    expect(r.gems.filter((g) => g.tick !== at)).toEqual([]);
    for (const c of chests(r)) expect(c).toEqual({ tick: at, source: expect.any(String), pos: here });
    // It does not come up.
    expect(r.thereAtEnd).toBe(false);
    expect(r.marksAtEnd).toBe(0);
    expect(r.events.filter((e) => e.type === 'enemyHit' && e.id === r.body && e.tick > at)).toEqual([]);
    // IT PAYS ONCE, and what a death above ground pays: the same status laid on the first tick the body is
    // followed kills it in the open, and the two deaths pay alike.
    const first = left.due[0]! - every;
    const open = left.steps.find((x) => x.tick === first + every)!;
    expect(open.seenBefore && open.seenAfter, 'the twin is a target on the tick the open kill lands').toBe(true);
    const seen = ride(dot, (_x, tick) => tick >= end, first, form, wait);
    expect(seen.threw).toBeNull();
    expect(seen.body).toBe(left.body);
    expect(seen.events.filter((e) => e.type === 'enemyKilled')).toEqual([expect.objectContaining({ id: seen.body, tick: first + every, weapon: dot.weapon })]);
    expect(paid(seen).deaths).toBe(1);
    expect(paid(r)).toEqual(paid(seen));
    expect(chests(r).map((c) => c.source)).toEqual(chests(seen).map((c) => c.source));
  });
});
