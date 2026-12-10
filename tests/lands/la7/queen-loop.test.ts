// The Gloaming Queen's loop, ridden on the real loop to her death: the order of her cards phase by phase and
// the time of each tell, strike, recovery, rest and break, to the tick.
//
// THE PLAN (game-plan/ENEMIES-lords.md):
//   l.556, her Fight order: "I: G1, G2, G3. II: G4 once per fight on phase entry, then G6, G1, G5. III: G7, G1,
//     G2, G8. Plain fallback: G3. Signature: G8."
//   l.40, Loops: "Repeat each phase's ordered list; any phase-entry card is used once and does not stand in
//     for the loop's last card. Each recovery lists a plain duration and, when eligible, an open duration. Use
//     open only on the loop's final slot, the named signature, or a card's explicit rider condition. ...
//     Approach at Walk up to 1.2 s if needed; when that fails use the named plain fallback and consume that
//     slot. ... Add the land's listed base rest or the post-call rest after recovery".
//   l.33, Tell floors: "Add 0.20 s to every tell in the first pass through the Phase I loop, including
//     fallbacks. ... Do not repeat the bonus after a gate or revive."
//   l.38, Phases: "During `lord_phase_break_s` = 2.0 s the lord is unhittable and harmless."
//   l.40, a Freeze on a lord: "Freeze can hold locomotion, rest or recovery for half time. Once a tell or
//     strike is committed ... it cannot pause, retarget or move the announced attack off its clock". The
//     knight of these rides bears his weapons: a recovery, a rest or a walk up in which she stood under a
//     freeze (Enemy.stunUntil, the weapons' clock) is held to be no shorter than its time and longer by no
//     more than the ticks so stood; a tell, a strike and a break are held to the tick. MEASURED Dec 9, 2026:
//     on none of the four rides did she stand so for a tick, so every time below is held to the tick today
//     and the allowance is written, not met.
//
// WHAT THE LORDS' OWN RIDE HOLDS ALREADY (tests/sim/boss/lords/ride-suite.ts, ride-la7-10.test.ts; not held
// twice here): the phases in order, each begun with its first card; every card that struck is one of its
// phase or the fallback; every card reaches its strike. What her hounds do is ./queen-helpers.test.ts's.
// HELD HERE and by no other file on the real loop: the PLACE of each card in its phase's list, and each time.
//
// THE HAND OF THE MEASURE is that of ./queen-helpers.test.ts's armed ride (as tests/sim/boss/lords/
// ride-suite.ts has it): the real loop with every real module of the registry; the wave's clock is put one
// tick before her fight and the fights before it are marked done; LEVELS levels are given the knight through
// the real cards.gainXp, each hand answered by an input; his health is filled before every tick. He is moved
// by his inputs alone. TWO WAYS, each on both seeds of the bed. PICK (no line of the plan: the test's own
// knights):
//   - NEAR: round the Queen at ORBIT_L from her body; he does not turn to her hounds, so that he stays inside
//     the When of her near cards and each card of a list is told in its own place.
//   - FAR: round her as NEAR, but from her middle at the When of the first card of her first list (G1's
//     "Within 2.6 L", l.564) and the length she walks in the kit's whole approach, and ORBIT_L more. That
//     card finds him out of its range: she walks up, and where the walk fails the plain fallback takes the
//     place. The fallback is read here.
//
// No number of the game is typed here: each time is asked of the data by its name (the card's Tell, Strike
// and Recovery; the lords' kit; her helpers' rest).
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { attackCard } from '../../../src/data/index';
import { isLordFight, lordOwn } from '../../../src/sim/boss/lords/index';
import { PLACE, lordHelpers, lordKit, lordSection, measure, measureCount, named, words } from '../../../src/sim/boss/lords/numbers';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { AwayRider, BED_SEEDS, data, start } from '../../sim/integration/bed';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no numbers of the game (those of queen-helpers.test.ts): the levels given, how he circles her. */
const LEVELS = 30;
const ORBIT_L = 1;
const ORBIT_STEP = 0.5;
const CAP_ROW = 'computer';
const SAY = process.env['LA7_SAY'] !== undefined;

/** The land's last level, the lord's; her fight in it; her section, her kit and her helpers by the data. */
const LEVEL = levelId({ land: land.number, level: land.levels.length });
const ROW = data.level(LEVEL);
const LORD_AT = ROW.fights.findIndex((f) => f.row.lord === true);
const SECTION = lordSection(data, land.number);
const KIT = lordKit(data, land.number);
const HELPERS = lordHelpers(data, land.number);
/** The When of the first card of her first list, in L from her middle: where FAR keeps beyond. */
const WITHIN_L = measure(SECTION.cardHeading[SECTION.order[0]![0]!]!, 'When', 'L', PLACE.FIRST);

/**
 * A card's times by the data: its tell (the data's attack card of the lords, DV15), its plain recovery, and
 * its open recovery where the card's Recovery lists one ("0.92 s plain, 1.36 s open": the second time of the
 * field, as the lords' own reader takes it, src/sim/boss/lords/cards.ts, timesOf).
 */
const times = (code: string): { tellS: number; recoveryS: number; openS: number | null } => {
  const heading = SECTION.cardHeading[code]!;
  const tellS = attackCard('lords', heading).tell_s;
  if (tellS === undefined) throw new Error(`"${heading}": the data's attack card names no tell`);
  const open = /\bopen\b/.test(words(heading, 'Recovery')) && measureCount(heading, 'Recovery', 's') > PLACE.SECOND;
  return { tellS, recoveryS: named(heading, 'Recovery', 'duration_s'), openS: open ? measure(heading, 'Recovery', 's', PLACE.SECOND) : null };
};
/** The time of a card's strike where the data names one for it; null where the card's strike is of another make. */
const strikeOf = (code: string): number | null => {
  try {
    return ticksOf(named(SECTION.cardHeading[code]!, 'Strike', 'duration_s'));
  } catch {
    return null;
  }
};

type Way = 'near' | 'far';

/** A stretch of the fight in which her step stood the same. */
interface Run {
  step: string;
  /** The card under way (its code), '' where none; whether it stands in for the slot's own card. */
  card: string;
  fallback: boolean;
  phase: number;
  /** The slot of the phase counted by this ride, from 0: each rest of the phase closes one. -1: the entry card's. */
  place: number;
  from: number;
  ticks: number;
  /** The ticks of it at whose end she stood under a freeze of the weapons'. */
  held: number;
  /** Whether the fight stood open on a tick of it. */
  open: boolean;
  /** The step that came after; '' where the ride ended in it. */
  next: string;
}
interface Ride {
  way: Way;
  seed: number;
  steps: number;
  runs: Run[];
  lordKilled: boolean;
}

const steer = (x: number, y: number): InputBody[] => {
  const d = Math.hypot(x, y);
  // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
  return d > 0 ? [{ type: 'steer', x: Math.round((x / d) * STEER_GRID) + 0, y: Math.round((y / d) * STEER_GRID) + 0 }] : [{ type: 'steer', x: 0, y: 0 }];
};

/** The knight's inputs of a tick of her fight; null where the bed's rider answers (a hand; no fight). */
function inputs(state: State, way: Way): InputBody[] | null {
  const fight = state.boss;
  const lord = fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
  if (state.run.overlay !== null || fight === null || lord === undefined || fight.stage !== 'fight') return null;
  const at = state.rider.pos;
  const a = Math.atan2(at.y - lord.pos.y, at.x - lord.pos.x) + ORBIT_STEP;
  const off = way === 'near' ? ORBIT_L + lord.radius : ORBIT_L + WITHIN_L + KIT.walkLs * KIT.approachS;
  return steer(lord.pos.x + Math.cos(a) * off - at.x, lord.pos.y + Math.sin(a) * off - at.y);
}

/** Her fight from her warning to her death, the knight armed. */
function ride(way: Way, seed: number): Ride {
  const sim = createSim({ ...start, level: LEVEL, firstRun: false }, seed, CAP_ROW, buildModules());
  for (let i = 0; i < LEVELS; i += 1) sim.modules.cards.gainXp(sim.state, sim.ctx, sim.modules.cards.xpForNextLevel(sim.state, sim.ctx), 'test');
  const state = sim.state;
  state.fightsDone = ROW.fights.map((_, i) => i).filter((i) => i < LORD_AT);
  state.clock.wave = ticksOf(ROW.fights[LORD_AT]!.atS) - 1;
  const bed = new AwayRider(seed, 'far');
  const out: Ride = { way, seed, steps: 0, runs: [], lordKilled: false };
  let run: Run | null = null;
  let place = 0;
  // The guard of the ride: twice the level's length, as ride-suite.ts has it.
  const cap = 2 * ticksOf(ROW.lengthS);
  while (state.run.end === null && out.steps < cap) {
    state.rider.hp = state.rider.maxHp;
    const events = sim.step(inputs(state, way) ?? bed.inputs(state)).events;
    out.steps += 1;
    const tick = state.clock.tick;
    if (events.some((e) => e.type === 'lordKilled')) out.lordKilled = true;
    const fight = state.boss;
    if (fight === null || !isLordFight(fight)) continue;
    const own = lordOwn(fight);
    const body = state.enemies.find((e) => e.id === fight.enemyId);
    if (run === null || run.step !== own.step || run.phase !== own.phase) {
      if (run !== null) {
        run.next = own.step;
        // A rest closes a slot of its phase; a new phase begins its count, at its entry card where it has one.
        if (run.step === 'rest') place += 1;
        if (run.phase !== own.phase) place = SECTION.entry[own.phase - 1] ? -1 : 0;
      }
      run = { step: own.step, card: own.card, fallback: own.fallback, phase: own.phase, place, from: tick, ticks: 0, held: 0, open: false, next: '' };
      out.runs.push(run);
    }
    run.ticks += 1;
    // A card named in the stretch (a walk up names the slot's own; the fallback's tell names the fallback).
    if (own.card !== '') {
      run.card = own.card;
      run.fallback = own.fallback;
    }
    if (body !== undefined && body.stunUntil > tick) run.held += 1;
    if (fight.open) run.open = true;
  }
  if (SAY) console.log(JSON.stringify(out));
  return out;
}

const WAYS: { way: Way; knight: string }[] = [
  { way: 'near', knight: 'the knight who rides round her, near' },
  { way: 'far', knight: 'the knight who rides round her, out of her first card\'s range' },
];
const SEEDS = BED_SEEDS.map((seed) => ({ seed, name: `seed ${seed}` }));
const RIDES = new Map<string, Ride>();

/** The runs of a step that ran their whole time: not cut by a gate, by her death or by the ride's end. */
const whole = (r: Ride, step: string): Run[] => r.runs.filter((x) => x.step === step && x.next !== '' && x.next !== 'break' && x.next !== 'dying');
/** The loop of a phase, and the place of a run in it. */
const loopOf = (phase: number): string[] => SECTION.order[phase - 1]!;
const slotOf = (x: Run): number => x.place % loopOf(x.phase).length;
/** A time and the ticks stood under a freeze: no shorter than its time, longer by no more than those ticks. */
const within = (x: Run, ticks: number, what: string): void => {
  expect(x.ticks, `${what}, from tick ${x.from}: no shorter than its time`).toBeGreaterThanOrEqual(ticks);
  expect(x.ticks, `${what}, from tick ${x.from}: longer by no more than the ${x.held} ticks she stood held`).toBeLessThanOrEqual(ticks + x.held);
};

describe(`${SECTION.name}'s loops by the data (ENEMIES-lords.md l.556)`, () => {
  it('the data names her loops: a list for each phase of the kit, a fallback and a signature that are cards of hers', () => {
    expect(SECTION.order.length).toBe(KIT.phases);
    for (const loop of SECTION.order) expect(loop.length).toBeGreaterThan(0);
    expect(Object.keys(SECTION.cardHeading)).toContain(SECTION.fallback);
    expect(loopOf(KIT.phases)).toContain(SECTION.signature);
  });
});

describe.each(WAYS)(`${SECTION.name}'s loop on the real loop, her fight ridden to her death by $knight (ENEMIES-lords.md l.556, l.40, l.33, l.38)`, ({ way }) => {
  const of = (seed: number): Ride => RIDES.get(`${way}|${seed}`)!;
  beforeAll(() => {
    for (const { seed } of SEEDS) RIDES.set(`${way}|${seed}`, ride(way, seed));
  });

  for (const { seed, name } of SEEDS) {
    it(`${name}: she is killed, and every phase of hers was met`, () => {
      const r = of(seed);
      expect(r.lordKilled).toBe(true);
      expect([...new Set(r.runs.filter((x) => x.step === 'tell').map((x) => x.phase))]).toEqual(SECTION.order.map((_, i) => i + 1));
    });

    it(`${name}, l.556 and l.40: each tell is the card of its place in the phase's list, or the plain fallback in that place`, () => {
      const tells = of(seed).runs.filter((x) => x.step === 'tell');
      expect(tells.length).toBeGreaterThan(0);
      for (const x of tells) {
        const what = `phase ${x.phase}, place ${x.place}, the tell from tick ${x.from}`;
        if (x.place < 0) expect(x.card, what).toBe(SECTION.entry[x.phase - 1]);
        else if (x.fallback) expect(x.card, what).toBe(SECTION.fallback);
        else expect(x.card, what).toBe(loopOf(x.phase)[slotOf(x)]);
      }
    });

    it(`${name}, l.40: a phase's entry card is told once, first in its phase, and stands in no place of the loop`, () => {
      const r = of(seed);
      for (const [i, entry] of SECTION.entry.entries()) {
        const tells = r.runs.filter((x) => x.step === 'tell' && x.phase === i + 1);
        if (!entry) continue;
        expect(tells[0]?.card, `phase ${i + 1}`).toBe(entry);
        expect(tells.filter((x) => x.card === entry && !loopOf(i + 1).includes(entry)).length, `phase ${i + 1}`).toBe(1);
      }
    });

    it(`${name}: each phase's loop comes round whole at least once${way === 'near' ? ', and each card of the list is told in its own place' : '; the plain fallback took a place of a card not its own, and a walk up that ran its whole time is followed by the fallback\'s tell'}`, () => {
      const r = of(seed);
      for (const [i, loop] of SECTION.order.entries()) {
        const own = r.runs.filter((x) => x.step === 'tell' && x.phase === i + 1 && x.place >= 0 && !x.fallback);
        expect(Math.max(...r.runs.filter((x) => x.phase === i + 1).map((x) => x.place)), `phase ${i + 1}`).toBeGreaterThanOrEqual(loop.length);
        if (way === 'near') expect([...new Set(own.map((x) => slotOf(x)))].sort(), `phase ${i + 1}`).toEqual(loop.map((_, s) => s));
      }
      if (way === 'near') return;
      const stood = r.runs.filter((x) => x.step === 'tell' && x.fallback && x.place >= 0 && loopOf(x.phase)[slotOf(x)] !== SECTION.fallback);
      expect(stood.length, 'tells of the fallback in the place of another card').toBeGreaterThan(0);
      expect(stood.some((x) => x.phase === 1 && x.place < loopOf(1).length), 'one of them in the first pass through the first loop').toBe(true);
      const failed = whole(r, 'approach').filter((x) => x.ticks >= ticksOf(KIT.approachS));
      expect(failed.length, 'walks up that ran their whole time').toBeGreaterThan(0);
      for (const x of failed) {
        const after = r.runs[r.runs.indexOf(x) + 1];
        expect(after?.step === 'tell' && after.fallback, `after the walk up from tick ${x.from}`).toBe(true);
      }
    });

    it(`${name}, l.33: each tell lasts its card's time to the tick; the first pass through the first phase's loop adds the kit's hold to each, the fallback's too, and no later tell has it`, () => {
      const r = of(seed);
      const tells = whole(r, 'tell');
      const first = tells.filter((x) => x.phase === 1 && x.place < loopOf(1).length);
      expect(first.length, 'tells of the first pass').toBeGreaterThan(0);
      expect(tells.length, 'later tells').toBeGreaterThan(first.length);
      for (const x of tells) {
        const extra = first.includes(x) ? KIT.firstLoopExtraS : 0;
        expect(x.ticks, `phase ${x.phase}, place ${x.place}, ${x.card} told at tick ${x.from}`).toBe(ticksOf(times(x.card).tellS + extra));
        expect(x.next, `${x.card} told at tick ${x.from}: the strike follows`).toBe('strike');
      }
    });

    it(`${name}: each strike whose time the data names lasts it to the tick`, () => {
      const strikes = whole(of(seed), 'strike').filter((x) => strikeOf(x.card) !== null);
      expect(strikes.length).toBeGreaterThan(0);
      for (const x of strikes) expect(x.ticks, `${x.card} struck at tick ${x.from}`).toBe(strikeOf(x.card));
    });

    // PICK (ENEMIES-lords.md l.40 "Use open only on the loop's final slot, the named signature, or a card's
    // explicit rider condition" says where open may be used, not that it is used there): the test reads the
    // loop's last place as open wherever the card that stands in it lists an open time, as the frame does.
    it(`${name}, l.40: each recovery is the card's plain one, or its open one where the fight stood open; she stands open only in the loop's last place or on her signature, and in the last place always where the card lists an open time`, () => {
      const recoveries = whole(of(seed), 'recovery').filter((x) => x.card !== '');
      expect(recoveries.length).toBeGreaterThan(0);
      expect(recoveries.some((x) => x.open), 'an open recovery was met').toBe(true);
      for (const x of recoveries) {
        const t = times(x.card);
        const what = `phase ${x.phase}, place ${x.place}, the recovery of ${x.card}`;
        if (x.place >= 0 && slotOf(x) === loopOf(x.phase).length - 1 && t.openS !== null) expect(x.open, `${what}: open in the last place`).toBe(true);
        if (x.open) {
          expect(t.openS, `${what}: the card lists an open time`).not.toBeNull();
          expect(x.place >= 0 && (slotOf(x) === loopOf(x.phase).length - 1 || (!x.fallback && x.card === SECTION.signature)), `${what}: open in the last place or on the signature`).toBe(true);
          within(x, ticksOf(t.openS!), what);
        } else {
          within(x, ticksOf(t.recoveryS), what);
        }
      }
    });

    it(`${name}, l.40: each rest is the kit's, and the one after her call the helpers' rest; a walk up is no longer than the kit's approach`, () => {
      const r = of(seed);
      const rests = whole(r, 'rest');
      expect(rests.length).toBeGreaterThan(0);
      for (const x of rests) {
        const called = HELPERS !== null && x.card !== '' && x.place < 0;
        within(x, ticksOf(called ? HELPERS!.postCallRestS : KIT.restS), `phase ${x.phase}, place ${x.place}, the rest after ${x.card}`);
      }
      for (const x of r.runs.filter((y) => y.step === 'approach')) {
        expect(x.ticks, `the walk up from tick ${x.from}`).toBeLessThanOrEqual(ticksOf(KIT.approachS) + x.held);
      }
    });

    it(`${name}, l.38: a break at each gate, of the kit's time to the tick, and the next phase begins with a tell`, () => {
      const r = of(seed);
      const breaks = r.runs.filter((x) => x.step === 'break');
      expect(breaks.length).toBe(KIT.phases - 1);
      for (const x of breaks) {
        expect(x.ticks, `the break from tick ${x.from}`).toBe(ticksOf(KIT.breakS));
        const after = r.runs.slice(r.runs.indexOf(x) + 1).find((y) => y.step === 'tell' || y.step === 'strike' || y.step === 'recovery');
        expect(after?.step, `after the break from tick ${x.from}`).toBe('tell');
      }
    });
  }
});
