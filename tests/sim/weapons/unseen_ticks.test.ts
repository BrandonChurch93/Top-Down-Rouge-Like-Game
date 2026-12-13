// The manager's BUILD-57 point 3 (work/manager/BUILD-57.md; the lead's ruling of Dec 4, 2026, 12:34 PM MT:
// the two reds, on a scratch union, with the mend's sha under them): "A TICK OF A BLEED OR A BURN PAYS ON A
// BODY WHEREVER THE PLAN DOES NOT CALL THAT BODY INVULNERABLE, UNHITTABLE OR GONE. A body the player cannot
// aim at is not by that a body that cannot be hurt" (BALANCE-build.md l.92: "Stop on death and expiry, not on
// an out-of-view target").
//   (a) STATE 5, the Marksman's unseen leap: "she vanishes into the near arch" and "unseen"
//       (boss-cards/LA7-gloaming-glade.md l.77), and no line makes her unhittable.
//       STATE 6, the Skylord out of the view: "It can be hit whenever it is on screen" (ENEMIES-bosses.md
//       l.421) is said of what is aimed; l.92 is said of a tick.
//   (d) "A BOSS'S DEATH IS SEEN WHOLE AND PAYS ONCE. Where a tick would kill a boss that is out of sight
//       (states 5 and 6), the kill is not lost and its death is not played where nobody sees it." How is
//       its builder's, in one line (the roles' builder's report, Dec 4, 2026): "the role's died() sets the
//       body where it is next seen (her leap's landing; the air over its shadow), a target again, and the
//       frame pays once there".
//   (e) "A test red first for each of the two states."
//
// THE REAL LOOP (src/sim/loop/) with every real module of the registry: the real boss and its role, the
// real enemies' damage, the weapons' real statuses. What the test's hand does, and nothing else:
//   - the level is the first of the data that holds the fight asked for and is not ended by it; the wave's
//     clock is put one tick before that fight and the fights before it are marked done (as the bosses' own
//     ridden fights are begun, tests/sim/boss/warlord-ride.ts);
//   - the knight carries no weapon, so that nothing but a status lowers the boss's health; he rides at the
//     boss (the Marksman falls back from a knight who closes on her), and his health is made whole on every
//     tick (the test asks a tick's landing, not the rider's life);
//   - a Bleed (or a Burn) is laid on the boss's body by the weapons' own word (frame.ts, addBleed, addBurn)
//     while it is a target, and laid again when its time is out: it stands on the body through the fight.
// No number of the game is typed here: every one is read from the data, computed from the settings, or read
// from the twin ride that is left alone.
import { describe, expect, it, vi } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { followHerThrough } from '../../../src/sim/boss/marksman-la7';
import { ticksOf } from '../../../src/sim/contract/index';
import type { DataId, Enemy, LevelId, SimEvent, Slot, Vec } from '../../../src/sim/contract/index';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import type { InputBody, Modules, WeaponsModule } from '../../../src/sim/index';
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
/** The word a boss's death pays by: the source of its experience and of its chest (events.ts, xpGained and chestDropped). */
const BOSS = 'boss';
const tickS = settingNumber('status_dot_tick_s');
const every = ticksOf(tickS);

/** A status that pays by ticks, as the test lays it: whose it is, how strong, how long, and the weapons' word that lays it. */
interface Dot { name: string; weapon: DataId; basis: number; seconds: number; share: number; lay: (f: Fire, e: Enemy, basis: number) => void }
/** The Bleed that stands on the body: the Greatsword's, at its first row of the check. */
const BLEED: Dot = {
  name: 'Bleed', weapon: 'greatsword', basis: rowSetting('w_greatsword_damage', checkRows('greatsword')[0]!), seconds: settingNumber('status_bleed_s'),
  share: settingNumber('status_bleed_dps_share'), lay: (f, e, basis) => addBleed(f, e, basis, settingNumber('status_bleed_s')),
};
/** The Burn that stands on the body: the Fireball's, at its first row of the check. */
const BURN: Dot = {
  name: 'Burn', weapon: 'fireball', basis: rowSetting('w_fireball_damage', checkRows('fireball')[0]!), seconds: settingNumber('status_burn_s'),
  share: settingNumber('status_burn_dps_share'), lay: (f, e, basis) => addBurn(f, e, basis),
};

interface Where { level: LevelId; fight: number }

/**
 * The first level of the data that holds a plain fight of the role (in the land asked for, where one is)
 * which is not the level's last: a last boss's death ends the level, and what a fight pays is then not seen.
 */
function fightOf(role: string, inLand?: number): Where {
  for (const land of levels) {
    if (inLand !== undefined && land.number !== inLand) continue;
    for (const lv of land.levels) {
      const at = lv.fights.findIndex((x, i) => x.role === role && x.strongerForm === false && i < lv.fights.length - 1);
      if (at >= 0) return { level: `LA${land.number}.${lv.level}` as LevelId, fight: at };
    }
  }
  throw new Error(`the data holds no plain fight of the ${role} before a level's last`);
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

/** One world tick of the fight, as the step left it. */
interface Step {
  tick: number;
  /** Whether the body was a target as the step began, and as it ended. */
  seenBefore: boolean; seenAfter: boolean;
  /** Where the body stood as the step ended. */
  pos: Vec;
  hpBefore: number; hpAfter: number;
  /** What the events tell landed on the body in the step. */
  hits: { amount: number; weapon: DataId | null }[];
}

interface Ridden {
  where: Where;
  dot: Dot;
  body: number;
  steps: Step[];
  /** The ticks at which a tick of the standing status came due, by the ticks it was laid at. */
  due: number[];
  /** The stretches the body was no target for: from the first tick it read so, to the first it was one again. */
  unseen: { from: number; to: number }[];
  /** The tick the killing status was laid at (-1: none). */
  killLaid: number;
  /**
   * What each step that told a boss killed laid on the ground: the gems that lay after the step and not
   * before it, and the experience that lay after it less before it, with the gems the step told collected
   * (row O2979, changed here by the bosses' builder with the cure and the weapons' builder's yes of Dec 11,
   * 2026: a middle boss's payment is a shower of gems that fly, BALANCE.md l.369, and the fight credits
   * nothing of its own on the kill's step).
   */
  showers: { gems: number; sum: number }[];
  /** The most experience any step after the first kill of a boss, and that told no body killed, laid on the ground (nothing: no gem of the payment is laid late). */
  laidLate: number;
  events: SimEvent[];
  threw: string | null;
}

/**
 * Ride the fight with the status standing on its body. `until` says when the ride is over (asked after every
 * step); `killAt`, where given, is the world tick at which the status is laid a second time, so strong that
 * one tick of it is the body's whole health.
 */
function ride(where: Where, dot: Dot, until: (r: Ridden, tick: number) => boolean, killAt = -1): Ridden {
  const modules: Modules = { ...buildModules(), weapons: bare() };
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false, fieldZoomStart: BED_VIEW }, SEED, 'computer', modules);
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const bed = new EveryTickRider(SEED);
  const slot: Slot = { item: dot.weapon, rank: checkRows(dot.weapon)[0]!.rank, form: 'base', since: state.clock.tick, own: {} };
  const life = ticksOf(dot.seconds);
  const out: Ridden = { where, dot, body: -1, steps: [], due: [], unseen: [], killLaid: -1, showers: [], laidLate: 0, events: [], threw: null };
  const onGround = (): number => state.field.gems.reduce((sum, g) => sum + g.xp, 0);
  const bodyNow = (): Enemy | undefined => {
    const fight = state.boss;
    return fight !== null && fight.fight === where.fight && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
  };
  const fire = (): Fire => ({ state, ctx: sim.ctx, slot, own: {}, id: dot.weapon, key: dot.weapon, prefix: 'w', now: state.clock.tick, d: state.build.derived, evolved: false });
  // The steps of the gate (a reward's pause is a step and no tick): twice the level's ticks at the most, as the bed.
  const cap = 2 * ticksOf(row.lengthS);
  let standsUntil = -1;
  try {
    for (let steps = 0; steps < cap && state.run.end === null; steps++) {
      state.rider.hp = state.rider.maxHp;
      const b = bodyNow();
      let inputs: InputBody[] = bed.inputs(state);
      if (b !== undefined && state.run.overlay === null) {
        out.body = b.id;
        const dx = b.pos.x - state.rider.pos.x;
        const dy = b.pos.y - state.rider.pos.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
        inputs = d > 0 ? [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }] : [];
        const now = state.clock.tick;
        if (b.targetable && now >= standsUntil) {
          dot.lay(fire(), b, dot.basis);
          standsUntil = now + life;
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
      const lay = onGround();
      const lain = new Set(state.field.gems.map((g) => g.id));
      const events = sim.step(inputs).events;
      for (const e of events) out.events.push(e);
      // The contract (events.ts, pickupCollected): `size` is a gem's tier and is absent on a thing that is no gem.
      const laidNow = events.reduce((sum, e) => sum + (e.type === 'pickupCollected' && e.size !== undefined ? e.amount : 0), onGround() - lay);
      if (events.some((e) => e.type === 'bossKilled')) out.showers.push({ gems: state.field.gems.filter((g) => !lain.has(g.id)).length, sum: laidNow });
      // A body the standing status kills later lays its own gem: such a step is no step of the payment.
      else if (out.showers.length > 0 && !events.some((e) => e.type === 'enemyKilled')) out.laidLate = Math.max(out.laidLate, laidNow);
      if (b === undefined || state.clock.tick === tick) {
        if (until(out, state.clock.tick)) break;
        continue;
      }
      const a = bodyNow();
      // A body that died in the step is in the list no more: what is read of it is what the step left on it.
      const seenAfter = a !== undefined && a.targetable;
      out.steps.push({
        tick: state.clock.tick, seenBefore, seenAfter, pos: { x: b.pos.x, y: b.pos.y }, hpBefore, hpAfter: b.hp,
        hits: events.filter((e) => e.type === 'enemyHit' && e.id === b.id).map((e) => (e.type === 'enemyHit' ? { amount: e.amount, weapon: e.weapon } : { amount: 0, weapon: null })),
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
  return out;
}

/** The ticks of the standing status that came due with the body no target as the step began and as it ended. */
const dueUnseen = (r: Ridden): Step[] => r.steps.filter((s) => r.due.includes(s.tick) && !s.seenBefore && !s.seenAfter);

/** The first stretch out of sight that is over and in which a tick of the standing status came due. */
function stretchWithATick(r: Ridden): { from: number; to: number } | undefined {
  return r.unseen.find((u) => u.to >= 0 && r.steps.some((s) => s.tick > u.from && s.tick < u.to && r.due.includes(s.tick) && !s.seenBefore && !s.seenAfter));
}

const eventsOf = (r: Ridden, type: SimEvent['type']) => r.events.filter((e) => e.type === type);

/**
 * What a boss's death paid in a ride: the kill, the fight's end and the chest by the events, each as often as
 * it was told; the experience credited by the fight itself (`xp`: none for a middle boss since row O2979) and
 * the shower of gems its death laid on the ground (`showers`).
 */
function paid(r: Ridden): { deaths: number; ends: number; xp: number[]; showers: number; chests: number } {
  // "Once": no credit of source 'boss' on any step of the ride (`xp` holds every one told), and no gem laid late.
  return {
    deaths: eventsOf(r, 'enemyKilled').filter((e) => e.type === 'enemyKilled' && e.id === r.body).length,
    ends: eventsOf(r, 'bossKilled').length,
    xp: r.events.flatMap((e) => (e.type === 'xpGained' && e.source === BOSS ? [e.amount] : [])),
    showers: r.showers.length,
    chests: r.events.filter((e) => e.type === 'chestDropped' && e.source === BOSS).length,
  };
}

const states: { name: string; state: string; where: () => Where; diesAt: string; place: (twin: Ridden, stretch: { from: number; to: number }, at: number) => Vec }[] = [
  {
    name: 'the Marksman in her unseen leap', state: 'state 5', where: () => fightOf('Marksman', followHerThrough().land),
    // The roles' builder's line: "her leap's landing", where the twin left alone is next seen.
    diesAt: 'at her leap\'s landing, where the twin left alone is next seen',
    place: (twin, stretch) => twin.steps.find((s) => s.tick === stretch.to)!.pos,
  },
  {
    name: 'the Skylord out of the view', state: 'state 6', where: () => fightOf('Skylord'),
    // The roles' builder's line: "the air over its shadow": its shadow's place is the body's own place, no step.
    diesAt: 'over its shadow\'s place, where the twin left alone is on that tick',
    place: (twin, _stretch, at) => twin.steps.find((s) => s.tick === at)!.pos,
  },
];

describe('a tick of a Bleed or a Burn on a boss that is out of sight (BUILD-57 point 3, states 5 and 6), on the real loop', () => {
  for (const s of states) {
    // One ride left alone a state and a status: to the end of its first stretch out of sight with a tick due in it.
    const twins = new Map<string, Ridden>();
    const alone = (dot: Dot): Ridden => {
      const had = twins.get(dot.name);
      if (had !== undefined) return had;
      const r = ride(s.where(), dot, (x) => stretchWithATick(x) !== undefined);
      twins.set(dot.name, r);
      return r;
    };

    for (const dot of [BLEED, BURN]) it(`${s.state}, ${s.name}: every tick of a ${dot.name} that comes due while the body is no target lands, as large as the settings make it, and lowers its health by that much`, () => {
      const r = alone(dot);
      expect(r.threw).toBeNull();
      const stretch = stretchWithATick(r);
      expect(stretch, 'the body went out of sight with a tick due, and came back').toBeDefined();
      const inside = dueUnseen(r);
      expect(inside.length).toBeGreaterThan(0);
      for (const step of inside) {
        expect(step.hits, `the tick due at ${step.tick}`).toEqual([{ amount: expect.closeTo(dot.basis * dot.share * tickS, 9), weapon: dot.weapon }]);
        expect(step.hpBefore - step.hpAfter, `the health at ${step.tick}`).toBeCloseTo(dot.basis * dot.share * tickS, 9);
      }
      // Seen or not, no tick that came due was lost: each is told landed on the tick it was due.
      const paid = r.steps.filter((x) => x.hits.length > 0).map((x) => x.tick);
      expect(paid).toEqual(r.due.filter((at) => at <= r.steps[r.steps.length - 1]!.tick));
    });

    it(`${s.state}, ${s.name}: a tick of a Bleed that kills it there is not lost, its death is played ${s.diesAt}, and it pays once`, () => {
      const left = alone(BLEED);
      expect(left.threw).toBeNull();
      const stretch = stretchWithATick(left)!;
      expect(stretch).toBeDefined();
      // The killing Bleed is laid on the last tick the body is a target, so that its first tick comes due inside the stretch.
      const laid = stretch.from - 1;
      const at = laid + every;
      expect(at).toBeGreaterThan(stretch.from);
      expect(at).toBeLessThan(stretch.to);
      const end = left.steps[left.steps.length - 1]!.tick;
      const r = ride(s.where(), BLEED, (_x, tick) => tick >= end, laid);
      expect(r.threw).toBeNull();
      expect(r.killLaid).toBe(laid);
      // The two rides are one ride up to the kill.
      expect(r.steps.filter((x) => x.tick < at)).toEqual(left.steps.filter((x) => x.tick < at));
      const killed = eventsOf(r, 'bossKilled');
      expect(killed).toEqual([expect.objectContaining({ type: 'bossKilled', fight: s.where().fight, tick: at })]);
      const deaths = eventsOf(r, 'enemyKilled').filter((e) => e.type === 'enemyKilled' && e.id === r.body);
      const place = s.place(left, stretch, at);
      expect(deaths).toEqual([expect.objectContaining({ type: 'enemyKilled', id: r.body, weapon: BLEED.weapon, credit: true, tick: at, pos: { x: expect.closeTo(place.x, 9), y: expect.closeTo(place.y, 9) } })]);
      // What the frame lays, it lays where the death is played: the chest lies at the death's place.
      const chests = r.events.filter((e) => e.type === 'chestDropped' && e.source === BOSS);
      expect(chests).toEqual([expect.objectContaining({ tick: at, pos: { x: expect.closeTo(place.x, 9), y: expect.closeTo(place.y, 9) } })]);
      // IT PAYS ONCE, and what a death that is seen pays: the same Bleed laid on the fight's first tick kills
      // the body in the open, and the two deaths pay alike.
      const first = left.due[0]! - every;
      const open = left.steps.find((x) => x.tick === first + every)!;
      expect(open.seenBefore && open.seenAfter, 'the twin is a target on the tick the open kill lands').toBe(true);
      const seen = ride(s.where(), BLEED, (_x, tick) => tick >= end, first);
      expect(seen.threw).toBeNull();
      expect(eventsOf(seen, 'bossKilled')).toEqual([expect.objectContaining({ tick: first + every })]);
      // Row O2979: a middle boss pays as one shower of gems laid on the kill's step. ONCE: the fight credits
      // nothing of source 'boss' on any step (a return of the old payment beside the gems reads here), and
      // no step after the kill lays experience. ALIKE: the two deaths lay as many gems, of one sum.
      expect(paid(seen)).toEqual({ deaths: 1, ends: 1, xp: [], showers: 1, chests: 1 });
      expect(paid(r)).toEqual(paid(seen));
      expect(seen.showers[0]!.gems).toBeGreaterThan(0);
      expect(seen.showers[0]!.sum).toBeGreaterThan(0);
      expect(r.showers[0]!.gems).toBe(seen.showers[0]!.gems);
      expect(r.showers[0]!.sum).toBeCloseTo(seen.showers[0]!.sum);
      expect(seen.laidLate).toBeCloseTo(0);
      expect(r.laidLate).toBeCloseTo(0);
    });
  }
});
