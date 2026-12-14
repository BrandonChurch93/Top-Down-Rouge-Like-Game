// THE HITS HE TAKES, ON THE REAL LOOP (rule 24, the rider and field's builder's own piece; tests alone).
//
// Why: the order and the clocks of a hit are held on a stage of stubs (./hits.test.ts, ./grace.test.ts,
// ./block-spends.test.ts). The fault of row O2720 (a touch one tick after a block) lay between the rider and
// the real bodies and was met by a ride alone. This file rides the first level on the real modules and holds
// the plan's lines of a hit taken against everything the ride tells and keeps.
//
// The plan:
//  - game-plan/ENEMIES-behaviours.md l.27: "Enemy touch checks its body circle against `rider_hurt_radius_L`
//    ..., not against the rider's larger terrain circle. ... `safety_after_hit_s` gates after any landed hit;
//    `contact_damage_interval_s` gates between landed body hits. A lingering overlap can hit again only after
//    both are clear. ... never stack".
//  - game-plan/BALANCE.md l.933, l.934: the two settings, rider-wide; game-plan/ENEMIES-lords.md l.34: a
//    lord's hit holds him safe for `lord_hit_grace_s` in the safety's place.
//  - game-plan/BALANCE-build.md l.41: "`after_armour = max(raw x armour_floor_share, raw - (p_armour +
//    Barding))`; for a Crushing attack return `min(after_armour, max_HP x crushing_cap_share)`. Use the
//    enemy-scaled hit value, not unscaled class damage".
//  - game-plan/BALANCE-feel.md l.252: his flinch is "away from the attacker" (the place a hit names, O199).
//
// THE RIDES, each on both seeds of the bed, on the first level, till the run ends:
//  - `at`: the rider of tests/sound/arms.ts who rides at the nearest body, and falls by it;
//  - `kept`: the same rider under the contract's switch `keptAlive` (Contract 3, R11: "a hit lands, is counted
//    and is sent as it is ... but the knight's health never falls under" a floor), so he is hit through the
//    whole level, by its giant and its boss too;
//  - `kiter`: the bed's rider, who turns from every body.
// The watch reads the state before and after each step and the events of the step, and writes nothing. The
// weapons' `block` is asked as the rules ask it and each blow it turns is written down beside the hits (the
// bed's rider takes the cards his hands deal him, a shield among them on a long ride): a hit the shield turns
// is "a landed hit of 0 and starts safety_after_hit_s and contact_damage_interval_s, rider-wide, as the hit it
// stopped would have" (the lead's ruling of Dec 10, 2026, 11:02 AM MT, row O2720), so it gates as a hit does.
//
// No number of the game is typed here: the clocks, the radius, the classes' damage, the armour's floor and
// the Crushing cap are read from the data; the floor of a kept knight is the lowest health his ride shows.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules, createSim, riderHitPosStrays, ticksOf } from '../../../src/sim/index';
import type { DamageClass, Modules, RunStart, SimEvent, State, WeaponsModule } from '../../../src/sim/index';
import { weapons } from '../../../src/sim/weapons/index';
import { AtRider } from '../../sound/arms';
import { BED_SEEDS, EveryTickRider, level, realModules, start } from '../integration/bed';
import { LEVEL_LIMIT_MS } from './ride-limit';

vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

const NONE = 0;
/** The attack's name of a body's touch (src/sim/rider/index.ts, takeHits). */
const TOUCH = 'contact';
const HURT_L = settingNumber('rider_hurt_radius_L');
const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
const LORD_GRACE = ticksOf(settingNumber('lord_hit_grace_s'));
const INTERVAL = ticksOf(settingNumber('contact_damage_interval_s'));
/** The most faults one clause prints. */
const SHOWN = 5;

type Who = 'at' | 'kept' | 'kiter';
const WHO: readonly Who[] = ['at', 'kept', 'kiter'];
const RIDES = WHO.flatMap((who) => BED_SEEDS.map((seed) => ({ who, seed })));

/** The body of a touch as it stands in the list at the end of the step of the hit. */
interface Toucher {
  x: number;
  y: number;
  radius: number;
  contact: boolean;
  gone: boolean;
}

/** One hit told, with what the watch read around it. */
interface Blow {
  event: Extract<SimEvent, { type: 'riderHit' }>;
  /** His health and his most before the step and after it. */
  hp0: number;
  hp1: number;
  max0: number;
  max1: number;
  /** What the step healed by its events, his armour and his mending by time at the step's end. */
  healed: number;
  armour: number;
  regen: number;
  /** The minute of the level's clock at the step's end, and his place there. */
  minute: number;
  at: { x: number; y: number };
  /** The body the hit names, where it stands in the list; whether it is a lord. */
  body: Toucher | null;
  lord: boolean;
  /** The land and the level of the ride. */
  land: number;
  levelNo: number;
}

/** A blow the shield turned: a landed hit of nothing, which starts the clocks as the hit would have. */
interface Turned {
  tick: number;
  attack: string;
  touch: boolean;
  lord: boolean;
}

/** A thing that starts his safety: a hit told or a blow the shield turned, in the order they came. */
interface Start {
  tick: number;
  attack: string;
  touch: boolean;
  lord: boolean;
  turned: boolean;
}

interface Counts { met: number; turned: number; waived: number; landed: number }

interface HitsRide {
  blows: Blow[];
  /** The blows the shield turned. */
  blocked: Turned[];
  /** Hits and turned blows, as they came. */
  starts: Start[];
  /** Steps on which more than one hit landed, a blow the shield turned counted as one: their ticks. */
  stacked: number[];
  /** Steps with no hit told on which his health fell. */
  fell: string[];
  /** The lowest health of the ride. */
  low: number;
  ticks: number;
  route: string | null;
  endTick: number | null;
  /** What the rules kept of it at the end. */
  hitsTaken: number;
  lostByMinute: number[];
  kinds: Record<string, Counts>;
}

const bodyOf = (state: State, id: number): State['enemies'][number] | undefined => state.enemies.find((e) => e.id === id);

/** The real weapons, their `block` asked as it is and each blow it turns written down. */
function watching(blocked: Turned[]): WeaponsModule {
  return {
    ...weapons,
    block(state, ctx, hit) {
      const turned = weapons.block?.(state, ctx, hit) ?? false;
      const by = bodyOf(state, hit.from);
      if (turned) blocked.push({ tick: state.clock.tick, attack: hit.attack, touch: hit.contact, lord: by !== undefined && by.form === 'boss' && by.hpClass === 'Lord' });
      return turned;
    },
  };
}

function ride(who: Who, seed: number): HitsRide {
  const begun: RunStart = who === 'kept' ? { ...start, keptAlive: true } : start;
  const blocked: Turned[] = [];
  const modules: Modules = { ...buildModules(), weapons: watching(blocked) };
  const sim = createSim(begun, seed, 'computer', modules);
  const rider = who === 'kiter' ? new EveryTickRider(seed) : new AtRider(seed);
  const out: HitsRide = { blows: [], blocked, starts: [], stacked: [], fell: [], low: sim.state.rider.hp, ticks: NONE, route: null, endTick: null, hitsTaken: NONE, lostByMinute: [], kinds: {} };
  // A ride ends with its run; the cap is the bed's own, twice the level's length, and is never met by a run that ends.
  const cap = ticksOf(level.lengthS) + ticksOf(level.lengthS);
  for (; out.ticks < cap && sim.state.run.end === null; out.ticks++) {
    const hp0 = sim.state.rider.hp;
    const max0 = sim.state.rider.maxHp;
    const turnedBefore = blocked.length;
    const events = sim.step(rider.inputs(sim.state)).events;
    const state = sim.state;
    const r = state.rider;
    if (r.hp < out.low) out.low = r.hp;
    let told = NONE;
    let healed = NONE;
    for (const event of events) if (event.type === 'riderHealed') healed += event.amount;
    for (const event of events) {
      if (event.type !== 'riderHit') continue;
      told += 1;
      const by = bodyOf(state, event.from);
      out.blows.push({
        event, hp0, hp1: r.hp, max0, max1: r.maxHp, healed, armour: state.build.derived.armour, regen: state.build.derived.regenPerS,
        minute: state.clock.minute, at: { x: r.pos.x, y: r.pos.y },
        body: by === undefined ? null : { x: by.pos.x, y: by.pos.y, radius: by.radius, contact: by.contact, gone: by.gone },
        lord: by !== undefined && by.form === 'boss' && by.hpClass === 'Lord',
        land: state.meta.level.land, levelNo: state.meta.level.level,
      });
    }
    // The order within a step is not read: a step with more than one of them is a fault of clause (2).
    for (const t of blocked.slice(turnedBefore)) out.starts.push({ ...t, turned: true });
    for (const b of out.blows.slice(out.blows.length - told)) out.starts.push({ tick: b.event.tick, attack: b.event.attack, touch: b.event.attack === TOUCH, lord: b.lord, turned: false });
    if (told + (blocked.length - turnedBefore) > 1) out.stacked.push(state.clock.tick);
    if (told === NONE && r.hp < hp0 && out.fell.length < SHOWN) out.fell.push(`tick ${state.clock.tick}: ${hp0} to ${r.hp} with no hit told`);
  }
  const end = sim.state.run.end;
  out.route = end === null ? null : end.route;
  out.endTick = end === null ? null : end.tick;
  out.hitsTaken = sim.state.stats.hitsTaken;
  out.lostByMinute = [...sim.state.stats.lostByMinute];
  out.kinds = structuredClone((sim.state.rider.own as unknown as { kinds: Record<string, Counts> }).kinds);
  return out;
}

/** Each ride is ridden once, by the first clause that asks for it. */
const ridden = new Map<string, HitsRide>();
function rideOf(who: Who, seed: number): HitsRide {
  const key = `${who} ${seed}`;
  let got = ridden.get(key);
  if (got === undefined) {
    got = ride(who, seed);
    ridden.set(key, got);
  }
  return got;
}

const touches = (blows: readonly Blow[]): Blow[] => blows.filter((b) => b.event.attack === TOUCH);
const shown = (faults: readonly string[]): string => `${faults.length} such; the first: ${faults.slice(NONE, SHOWN).join('; ')}`;

/** The plan's damage of a class on the ride's level, before armour (BALANCE.md l.83 to l.93, section 5). */
function classOnLevel(cls: DamageClass, land: number, levelNo: number): number {
  const base = settingNumber(cls.toLowerCase() as Parameters<typeof settingNumber>[0]);
  return base * (1 + settingNumber('level_dmg_step') * (levelNo - 1)) * (1 + settingNumber('land_dmg_step') * (land - 1));
}

/** The plan's sum of a hit taken (BALANCE-build.md l.41). */
function afterArmour(b: Blow): number {
  const after = Math.max(b.event.raw * settingNumber('armour_floor_share'), b.event.raw - b.armour);
  const capped = b.event.class === 'Crushing' ? Math.min(after, b.max1 * settingNumber('crushing_cap_share')) : after;
  return Math.max(capped, NONE);
}

describe('the hits he takes on the real loop (ENEMIES-behaviours.md l.27; BALANCE-build.md l.41)', () => {
  it('the rider, the field, the bodies and the weapons of the rides are the real ones, and the data gives the three clocks, a lord\'s no shorter than the safety', () => {
    expect(realModules()).toEqual(expect.arrayContaining(['rider', 'field', 'enemies', 'weapons']));
    expect(SAFETY).toBeGreaterThan(NONE);
    expect(INTERVAL).toBeGreaterThan(NONE);
    expect(LORD_GRACE).toBeGreaterThanOrEqual(SAFETY);
  });

  describe.each(RIDES)('$who, seed $seed', ({ who, seed }) => {
    it('(1) the ride meets hits: touches on every ride, and under the switch an attack\'s hit too, through the whole level', () => {
      const { blows, route } = rideOf(who, seed);
      expect(touches(blows).length, 'no touch landed: nothing is held').toBeGreaterThan(NONE);
      if (who !== 'kept') return;
      expect(blows.length - touches(blows).length, 'no attack landed on the kept knight').toBeGreaterThan(NONE);
      expect(route).toBe('clear');
    });

    it('(2) never stack: no step lands two hits, a blow the shield turned counted as the landed hit it is', () => {
      expect(rideOf(who, seed).stacked).toEqual([]);
    });

    it('(3) the safety gates after any landed hit: none lands, and none is turned by the shield, sooner than safety_after_hit_s after the one before it (a lord\'s: lord_hit_grace_s)', () => {
      const { starts } = rideOf(who, seed);
      const faults: string[] = [];
      for (let i = 1; i < starts.length; i++) {
        const before = starts[i - 1]!;
        const now = starts[i]!;
        const gap = now.tick - before.tick;
        const wait = before.lord ? LORD_GRACE : SAFETY;
        if (gap < wait) faults.push(`${now.attack}${now.turned ? ' (turned by the shield)' : ''} at tick ${now.tick}, ${gap} tick(s) after ${before.attack}${before.turned ? ' (turned by the shield)' : ''} (the wait is ${wait})`);
      }
      expect(faults, shown(faults)).toEqual([]);
    });

    it('(4) the interval gates between landed body hits: no touch lands, and none is turned by the shield, sooner than contact_damage_interval_s after the touch before it', () => {
      const body = rideOf(who, seed).starts.filter((s) => s.touch);
      const faults: string[] = [];
      for (let i = 1; i < body.length; i++) {
        const gap = body[i]!.tick - body[i - 1]!.tick;
        if (gap < INTERVAL) faults.push(`a touch at tick ${body[i]!.tick}, ${gap} tick(s) after the touch before (the interval is ${INTERVAL})`);
      }
      expect(faults, shown(faults)).toEqual([]);
    });

    it('(5) a touch is a touch: its body stands on the field with its touch on, and its circle reaches his hurt circle, not only his larger body', () => {
      const faults: string[] = [];
      for (const b of touches(rideOf(who, seed).blows)) {
        const name = `the touch of body ${b.event.from} at tick ${b.event.tick}`;
        if (b.body === null) faults.push(`${name}: no such body in the list`);
        else if (b.body.gone || !b.body.contact) faults.push(`${name}: the body is ${b.body.gone ? 'gone' : 'one whose touch is off'}`);
        else {
          const dx = b.body.x - b.at.x;
          const dy = b.body.y - b.at.y;
          const reach = b.body.radius + HURT_L;
          if (dx * dx + dy * dy > reach * reach) faults.push(`${name}: its circle (radius ${b.body.radius}) does not reach his hurt circle (${HURT_L})`);
        }
      }
      expect(faults, shown(faults)).toEqual([]);
    });

    it('(6) every hit names the place it came from, a pair of finite numbers; a touch names its body\'s place', () => {
      const faults: string[] = [];
      for (const b of rideOf(who, seed).blows) {
        const name = `${b.event.attack} at tick ${b.event.tick}`;
        if (b.event.pos === undefined || riderHitPosStrays(b.event)) faults.push(`${name}: no place, or one that strays`);
        else if (b.event.attack === TOUCH && b.body !== null && (b.event.pos.x !== b.body.x || b.event.pos.y !== b.body.y)) faults.push(`${name}: the place told is not its body's`);
      }
      expect(faults, shown(faults)).toEqual([]);
    });

    it('(7) what a hit takes is the plan\'s sum of its raw and his armour, and a touch\'s raw is its class\'s damage on this level', () => {
      const faults: string[] = [];
      for (const b of rideOf(who, seed).blows) {
        const name = `${b.event.attack} (${b.event.class}) at tick ${b.event.tick}`;
        if (b.event.taken !== afterArmour(b)) faults.push(`${name}: took ${b.event.taken} of a raw ${b.event.raw} under an armour of ${b.armour}`);
        if (b.event.attack === TOUCH && b.event.raw !== classOnLevel(b.event.class, b.land, b.levelNo)) faults.push(`${name}: its raw is ${b.event.raw}`);
      }
      expect(faults, shown(faults)).toEqual([]);
    });

    it('(8) his health falls by a hit told and by nothing else: on its step by what it took, down to the ride\'s lowest and no further', () => {
      const { blows, fell, low, stacked } = rideOf(who, seed);
      expect(fell).toEqual([]);
      expect(stacked).toEqual([]);
      const faults: string[] = [];
      let judged = NONE;
      for (const b of blows) {
        // A step that also heals him, mends him by time or moves his most is not judged by this sum.
        if (b.healed !== NONE || b.regen !== NONE || b.max0 !== b.max1) continue;
        judged += 1;
        if (b.hp1 !== Math.max(low, b.hp0 - b.event.taken)) faults.push(`${b.event.attack} at tick ${b.event.tick}: ${b.hp0} to ${b.hp1} by a hit of ${b.event.taken}`);
      }
      expect(judged, 'no hit could be judged').toBeGreaterThan(NONE);
      expect(faults, shown(faults)).toEqual([]);
    });

    it('(9) the rules keep what the ride told: the hits taken, his four counts (each hit met is turned, waived, landed or stopped by the shield), and the health lost minute by minute', () => {
      const { blocked, blows, hitsTaken, kinds, lostByMinute } = rideOf(who, seed);
      expect(hitsTaken).toBe(blows.length);
      const sum = (of: keyof Counts): number => Object.values(kinds).reduce((n, k) => n + k[of], NONE);
      expect(sum('landed')).toBe(blows.length);
      expect(kinds[TOUCH]!.landed).toBe(touches(blows).length);
      expect(sum('met')).toBe(sum('turned') + sum('waived') + sum('landed') + blocked.length);
      const touch = kinds[TOUCH]!;
      expect(touch.met).toBe(touch.turned + touch.waived + touch.landed + blocked.filter((t) => t.touch).length);
      const lost: number[] = [];
      for (const b of blows) {
        while (lost.length <= b.minute) lost.push(NONE);
        lost[b.minute]! += b.event.taken;
      }
      expect(lostByMinute).toEqual(lost);
    });

    it('(10) he falls by a hit told and on its tick, and none is told after it; the kept knight never falls', () => {
      const { blows, low, route, endTick } = rideOf(who, seed);
      const last = blows[blows.length - 1]!;
      if (who === 'kept') {
        expect(low).toBeGreaterThan(NONE);
        expect(route).not.toBe('death');
        return;
      }
      expect(route === 'death').toBe(low === NONE);
      if (route !== 'death') return;
      expect(last.hp1).toBe(NONE);
      expect(blows.filter((b) => b.hp1 === NONE)).toEqual([last]);
      expect(endTick).toBeGreaterThanOrEqual(last.event.tick);
    });
  });
});
