// Sand Ridges at an arena's boundary and at a stage's end (game-plan/ENEMIES-behaviours.md l.517: "Drop
// pending or live land effects on an arena boundary or stage end, not merely because their source gets hit").
// The rule's own reading of the two (src/sim/enemies/ridges.ts, atBoundary) on a bed with a fight written by
// hand, then in the game's own boss module (the lords' index: a middle fight of the rule's land and the land's lord) with
// the enemies' module and the field's own barriers, tick by tick in the loop's order.
// Every number is read from the data: the card's measures, the level's rows, the fight's own ticks.
import { describe, expect, it, vi } from 'vitest';
import { makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { Barrier, BossFight, BossStage, Enemy, Fixture, Hazard, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { lords } from '../../../src/sim/boss/lords/index';
import { barriersStep, lowerBarrier, raiseBarrier } from '../../../src/sim/field/barriers';
import { bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { ruleInPlay, siteFree } from '../../../src/sim/enemies/landrule';
import { RIDGE, RIDGE_CARRIERS, RIDGE_RULE, atBoundary, ridgeMeasures, ridges } from '../../../src/sim/enemies/ridges';
import { makeBed } from './ridges-bed';
import type { Bed } from './driver';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger';
/** The rule's land, read from its card's heading. */
const LAND = /LA\d+/.exec(CARD)![0];
const LAND_NUMBER = Number(LAND.slice(2));
const RAIDER = RIDGE_CARRIERS[0]!;
const CUT = 'Cut-in, Pack Flanker';
const m = ridgeMeasures();
const RIGHT: Vec = { x: 1, y: 0 };

const ridgesIn = (state: State): Hazard[] => state.hazards.filter((h) => h.own['hand'] === RIDGE);
const barriersOf = (state: State): Barrier[] => state.field.barriers ?? [];
/** A place in the view, clear of the rider: the ridge across x. */
const spotOf = (state: State): Vec => ({ x: state.rider.pos.x + m.across * 2, y: state.rider.pos.y });
/** Where a carrier stands that comes to no card of its own within a test: far outside the view. */
const farOf = (state: State): Vec => ({ x: state.rider.pos.x - state.view.w * 4, y: state.rider.pos.y });

/** The rule's own call, as the module makes it when a carrier's attack ended: the ridge it laid, or none. */
function end(f: Pick<Fixture, 'state' | 'ctx'>, e: Enemy, at: Vec): Hazard | undefined {
  const before = new Set(f.state.hazards.map((h) => h.id));
  ridges.ended!(f.state, f.ctx, hostOf(f.state, f.ctx), e, { at, dir: RIGHT, card: CUT, blocked: false });
  return ridgesIn(f.state).find((h) => !before.has(h.id));
}

/** A fight written by hand: what the rule reads of it is its stage and the tick its warning ends. */
const fightOf = (stage: BossStage, warningUntil: number): BossFight => ({ fight: 0, last: false, card: 'A fight of the test', enemyId: -1, stage, warningUntil, ring: null, open: false, openUntil: 0, own: {} });

/** A bed with one ridge laid on its second tick by a carrier far away. */
function laid(): { bed: Bed; h: Hazard; e: Enemy } {
  const bed = makeBed();
  bed.step();
  const e = bed.put(bodyId(bed.data, LAND, RAIDER), 'regular', farOf(bed.state));
  const h = end(bed, e, spotOf(bed.state))!;
  expect(h).toBeDefined();
  return { bed, h, e };
}

/** Step the bed to a tick. */
function to(bed: Bed, tick: number): void {
  if (bed.state.clock.tick > tick) throw new Error(`the bed is past tick ${tick}`);
  bed.step(tick - bed.state.clock.tick);
}

describe('Sand Ridges: which ticks are an arena\'s boundary or a stage\'s end (l.517; ridges.ts, atBoundary)', () => {
  it('no fight: none. A warning: its last tick and none before it. A fight and a break: none. A fight that is over, and the clock held cleared: every tick', () => {
    const bed = makeBed();
    bed.step();
    const tick = bed.state.clock.tick;
    expect(bed.state.boss).toBeNull();
    expect(atBoundary(bed.state)).toBe(false);
    bed.state.boss = fightOf('warning', tick + 1);
    expect(atBoundary(bed.state)).toBe(false);
    bed.state.boss = fightOf('warning', tick);
    expect(atBoundary(bed.state)).toBe(true);
    for (const stage of ['fight', 'break'] as const) {
      bed.state.boss = fightOf(stage, tick);
      expect(atBoundary(bed.state), stage).toBe(false);
    }
    for (const stage of ['dying', 'dead'] as const) {
      bed.state.boss = fightOf(stage, tick);
      expect(atBoundary(bed.state), stage).toBe(true);
    }
    for (const fight of [null, fightOf('fight', tick)]) {
      bed.state.boss = fight;
      bed.state.clock.held = 'cleared';
      expect(atBoundary(bed.state)).toBe(true);
      bed.state.clock.held = 'none';
    }
  });
});

describe('Sand Ridges: dropped on an arena\'s boundary and at a stage\'s end (l.517)', () => {
  it('a pending ridge on the warning\'s last tick: it stands in its tell to the tick before, crumbles on that tick, and no crest is ever raised; its site is free and the rule holds nothing', () => {
    const { bed, h } = laid();
    const shape = { ...h.shape } as Hazard['shape'];
    const last = h.liveAt - 2;
    expect(last).toBeGreaterThan(bed.state.clock.tick);
    bed.state.boss = fightOf('warning', last);
    to(bed, last - 1);
    expect([ridgesIn(bed.state).length, h.phase, ruleInPlay(bed.state, RIDGE_RULE)]).toEqual([1, 'tell', 1]);
    expect(siteFree(bed.state, shape)).toBe(false);
    bed.step();
    expect(bed.state.clock.tick).toBe(last);
    expect([ridgesIn(bed.state), barriersOf(bed.state), h.phase, ruleInPlay(bed.state, RIDGE_RULE)]).toEqual([[], [], 'spent', 0]);
    expect(siteFree(bed.state, shape)).toBe(true);
    // Through the time it would have stood: nothing.
    while (bed.state.clock.tick <= h.endAt) {
      bed.step();
      expect(barriersOf(bed.state), `tick ${bed.state.clock.tick}`).toEqual([]);
    }
  });

  it('a live ridge on the warning\'s last tick: its crest stands to the tick before and is lowered on that tick, before its time; the site is free', () => {
    const { bed, h } = laid();
    const shape = { ...h.shape } as Hazard['shape'];
    const last = h.liveAt + 2;
    expect(last).toBeLessThan(h.endAt - 1);
    bed.state.boss = fightOf('warning', last);
    to(bed, last - 1);
    expect([ridgesIn(bed.state).length, h.phase, barriersOf(bed.state).length]).toEqual([1, 'live', 1]);
    bed.step();
    expect(bed.state.clock.tick).toBe(last);
    expect([ridgesIn(bed.state), barriersOf(bed.state), h.phase, h.own['solid'], ruleInPlay(bed.state, RIDGE_RULE)]).toEqual([[], [], 'spent', undefined, 0]);
    expect(siteFree(bed.state, shape)).toBe(true);
  });

  it('a warning that has not come to its last tick drops nothing: the tell, the crest and its end as ever', () => {
    const { bed, h } = laid();
    bed.state.boss = fightOf('warning', h.endAt + 2);
    to(bed, h.liveAt);
    expect([h.phase, barriersOf(bed.state).length]).toEqual(['live', 1]);
    to(bed, h.endAt - 1);
    expect([h.phase, barriersOf(bed.state).length]).toEqual(['live', 1]);
    bed.step();
    expect(ridgesIn(bed.state)).toEqual([]);
  });

  for (const stage of ['fight', 'break'] as const) {
    it(`a ridge inside a fight (${stage}) is left, the PICK of atBoundary: the crest is raised and stands its time`, () => {
      const { bed, h } = laid();
      bed.state.boss = fightOf(stage, bed.state.clock.tick - 1);
      to(bed, h.endAt - 1);
      expect([h.phase, barriersOf(bed.state).length]).toEqual(['live', 1]);
    });
  }

  for (const over of ['dying', 'dead', 'cleared'] as const) {
    it(`the fight over (${over}): a live ridge crumbles on the first tick of the enemies after it and its crest is lowered on it; a pending one is never raised`, () => {
      const set = (bed: Bed): void => {
        if (over === 'cleared') bed.state.clock.held = 'cleared';
        else bed.state.boss = fightOf(over, 0);
      };
      const live = laid();
      to(live.bed, live.h.liveAt + 1);
      expect(barriersOf(live.bed.state).length).toBe(1);
      set(live.bed);
      live.bed.step();
      expect(live.bed.state.clock.tick).toBeLessThan(live.h.endAt);
      expect([ridgesIn(live.bed.state), barriersOf(live.bed.state), live.h.phase]).toEqual([[], [], 'spent']);
      const pending = laid();
      set(pending.bed);
      pending.bed.step();
      expect([ridgesIn(pending.bed.state), pending.h.phase]).toEqual([[], 'spent']);
      while (pending.bed.state.clock.tick <= pending.h.endAt) {
        pending.bed.step();
        expect(barriersOf(pending.bed.state)).toEqual([]);
      }
    });
  }

  it('nothing is pended on a tick that drops: a carrier\'s attack that ended on the warning\'s last tick lays none; on the tick before, one', () => {
    for (const [ahead, want] of [[1, 1], [0, 0]] as const) {
      const bed = makeBed();
      bed.step();
      const e = bed.put(bodyId(bed.data, LAND, RAIDER), 'regular', farOf(bed.state));
      bed.state.boss = fightOf('warning', bed.state.clock.tick + ahead);
      end(bed, e, spotOf(bed.state));
      expect(ridgesIn(bed.state).length, `${ahead} ticks before the warning's end`).toBe(want);
    }
  });

  it('the rest of a site goes with a ridge dropped: the same footprint takes a ridge again once the boundary is past', () => {
    const { bed, h, e } = laid();
    const last = h.liveAt + 2;
    bed.state.boss = fightOf('warning', last);
    to(bed, last);
    expect(ridgesIn(bed.state)).toEqual([]);
    // The fight stands now (a ridge in it is the fight's own, none today): the site is asked as the rule asks it.
    bed.state.boss = fightOf('fight', last);
    bed.step();
    expect(end(bed, e, spotOf(bed.state))).toBeDefined();
  });
});

// ---------------------------------------------------------------------------------------------------
// In the game's own boss module

interface Real extends Fixture { events: SimEvent[]; tick(): void }

/** The enemies' module, the game's boss module and the field's own barriers; every other module a stub. One tick in the loop's order: the enemies' step, the boss's, the clean-up, the field's. */
function real(level: LevelId): Real {
  const stubs = stubModules();
  const f = makeFixture({
    modules: { enemies, boss: lords, field: { ...stubs.field, raise: raiseBarrier, lower: (s, _c, id) => lowerBarrier(s, id), cleanUp: (s, c) => barriersStep(s, c) } },
    start: { level },
  });
  const events: SimEvent[] = [];
  return {
    ...f, events,
    tick() {
      f.state.clock.tick += 1;
      enemies.move(f.state, f.ctx);
      f.modules.boss.move(f.state, f.ctx);
      enemies.cleanUp(f.state, f.ctx);
      f.modules.field.cleanUp(f.state, f.ctx);
      events.push(...f.ctx.takeEvents());
    },
  };
}

/** The levels of the rule's land, as the data's table holds them. */
const levelsOf = (f: Pick<Fixture, 'data'>) => f.data.tables.levels.find((l) => l.number === LAND_NUMBER)!.levels;
const probe = makeFixture({});
/** A level of the land with a fight that is no lord's, and that fight's place in its list. */
const MIDDLE = (() => {
  for (const l of levelsOf(probe)) {
    const fight = l.fights.findIndex((x) => x.lord !== true);
    if (fight >= 0) return { level: `${LAND}.${l.level}` as LevelId, fight };
  }
  throw new Error(`${LAND} has no fight that is no lord's`);
})();
/** The land's lord: his level and his fight's place in its list. */
const LORD = (() => {
  for (const l of levelsOf(probe)) {
    const fight = l.fights.findIndex((x) => x.lord === true);
    if (fight >= 0) return { level: `${LAND}.${l.level}` as LevelId, fight };
  }
  throw new Error(`${LAND} has no lord's fight`);
})();

/** A warning begun on the fixture's second tick. */
function warned(at: { level: LevelId; fight: number }): Real {
  const f = real(at.level);
  f.tick();
  f.state.due.bossWarning = at.fight;
  f.modules.boss.warning(f.state, f.ctx);
  expect(f.state.boss?.stage).toBe('warning');
  return f;
}

/** The tick a kind of event was first sent on in a warning ridden with nothing laid: the same fixture, the same ticks. */
function tickOf(at: { level: LevelId; fight: number }, type: SimEvent['type']): number {
  const f = warned(at);
  while (f.state.boss?.stage === 'warning') {
    const seen = f.events.length;
    f.tick();
    if (f.events.slice(seen).some((e) => e.type === type)) return f.state.clock.tick;
  }
  throw new Error(`no ${type} in the warning of ${at.level}`);
}

describe(`Sand Ridges in the game's boss module, ${LAND}: the ring's lock and the field's clearing (l.517)`, () => {
  for (const [name, at] of [['a middle fight', MIDDLE], ['the lord\'s fight', LORD]] as const) {
    it(`${name} (${at.level}): a ridge laid just before the field clears outlives its carrier and the clearing, stands its crest through the rest of the warning, and is dropped on the tick the ring locks`, () => {
      const cleared = tickOf(at, 'fieldCleared');
      const f = warned(at);
      const until = f.state.boss!.warningUntil;
      const e = enemies.spawn(f.state, f.ctx, { body: bodyId(f.data, LAND, RAIDER), form: 'regular', pos: farOf(f.state), hpMult: 1, hp: null, slot: -1 });
      while (f.state.clock.tick < cleared - 1) f.tick();
      const h = end(f, e, spotOf(f.state))!;
      expect(h).toBeDefined();
      // It would stand past the lock: the case the plan's line is for.
      expect(h.liveAt).toBeLessThan(until);
      expect(h.endAt).toBeGreaterThan(until);
      f.tick();
      // "not merely because their source gets hit": the field cleared, the carrier left, the ridge stays
      // (a lord's clearing spends the shots and the marks and leaves a wall to its maker: frame.ts).
      expect(f.state.clock.tick).toBe(cleared);
      expect(f.state.enemies.some((x) => x.id === e.id && !x.gone)).toBe(false);
      expect([ridgesIn(f.state).length, h.phase]).toEqual([1, 'tell']);
      while (f.state.clock.tick < until - 1) f.tick();
      expect([f.state.boss!.stage, ridgesIn(f.state).length, h.phase, barriersOf(f.state).length]).toEqual(['warning', 1, 'live', 1]);
      const seen = f.events.length;
      f.tick();
      // The lock's own tick: the ring is locked and nothing of the rule is on the ground.
      expect(f.state.clock.tick).toBe(until);
      expect(f.events.slice(seen).some((x) => x.type === 'ringLocked')).toBe(true);
      expect(f.state.boss!.stage).toBe('fight');
      expect([ridgesIn(f.state), barriersOf(f.state).filter((b) => b.owner === 'enemies'), h.phase, ruleInPlay(f.state, RIDGE_RULE)]).toEqual([[], [], 'spent', 0]);
      // And none comes back in the fight.
      for (let i = 0; i < h.endAt - until + 2; i++) {
        f.tick();
        expect([ridgesIn(f.state), barriersOf(f.state).filter((b) => b.owner === 'enemies')], `tick ${f.state.clock.tick}`).toEqual([[], []]);
      }
    });
  }
});
