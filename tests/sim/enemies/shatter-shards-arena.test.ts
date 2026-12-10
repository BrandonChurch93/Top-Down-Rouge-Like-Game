// Shatter Shards at the clearing of the field in a warning (row O958 of the mapper's list: "whether a record of
// theirs outlives a middle boss's clearing"; game-plan/ENEMIES-bosses.md l.72, "Enemy shots and harmful ground
// marks still on screen vanish, and marks not yet released are dropped"; ENEMIES-lords.md l.26, "Clear existing
// hostile shots and damaging ground"). A cast's rays stay when their source goes (shards.ts, `stays`): what
// becomes of them on the tick the field clears is measured here in the game's own boss module (the lords'
// index: a middle fight of the rule's land and the land's lord) with the enemies' module, tick by tick in the
// loop's order. Every number is read from the data: the card's measures, the level's rows, the fight's ticks.
import { describe, expect, it, vi } from 'vitest';
import { makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, Hazard, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { lords } from '../../../src/sim/boss/lords/index';
import { bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { ruleInPlay } from '../../../src/sim/enemies/landrule';
import { RAY, SHARD_CARRIERS, SHARD_RULE, shardMeasures, shards } from '../../../src/sim/enemies/shards';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'Shatter Shards, LA5 Flanker, Skirmisher and Sapper';
/** The rule's land, read from its card's heading. */
const LAND = /LA\d+/.exec(CARD)![0];
const LAND_NUMBER = Number(LAND.slice(2));
const STALKER = SHARD_CARRIERS[0]!;
const CUT = 'Cut-in, Pack Flanker';
const m = shardMeasures();
const RIGHT: Vec = { x: 1, y: 0 };

const raysIn = (state: State): Hazard[] => state.hazards.filter((h) => h.own['hand'] === RAY);
/** A place in the view, clear of the rider: the cast to the right of it. */
const spotOf = (state: State): Vec => ({ x: state.rider.pos.x + m.reach, y: state.rider.pos.y });
/** Where a carrier stands that comes to no card of its own within a test: far outside the view. */
const farOf = (state: State): Vec => ({ x: state.rider.pos.x - state.view.w * 4, y: state.rider.pos.y });

interface Real extends Fixture { events: SimEvent[]; tick(): void }

/** The enemies' module and the game's boss module; every other module a stub. One tick in the loop's order: the enemies' step, the boss's, the clean-up. */
function real(level: LevelId): Real {
  const f = makeFixture({ modules: { ...stubModules(), enemies, boss: lords }, start: { level } });
  const events: SimEvent[] = [];
  return {
    ...f, events,
    tick() {
      f.state.clock.tick += 1;
      enemies.move(f.state, f.ctx);
      f.modules.boss.move(f.state, f.ctx);
      enemies.cleanUp(f.state, f.ctx);
      events.push(...f.ctx.takeEvents());
    },
  };
}

/** The rule's own call, as the module makes it when a carrier's attack ended: the rays it laid. */
function end(f: Pick<Fixture, 'state' | 'ctx'>, e: Enemy, at: Vec): Hazard[] {
  const before = new Set(f.state.hazards.map((h) => h.id));
  shards.ended!(f.state, f.ctx, hostOf(f.state, f.ctx), e, { at, dir: RIGHT, card: CUT, blocked: false });
  return raysIn(f.state).filter((h) => !before.has(h.id));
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

describe(`Shatter Shards in the game's boss module, ${LAND}: the field's clearing in a warning (O958)`, () => {
  for (const [name, at] of [['a middle fight', MIDDLE], ['the lord\'s fight', LORD]] as const) {
    for (const [what, ahead] of [['in their tell', () => 1], ['in flight', (f: Real) => f.ctx.ticks(m.tell) + 1]] as const) {
      it(`${name} (${at.level}): rays ${what} on the tick before the field clears do not outlive the clearing: spent on its tick, the rule holds nothing, and none stands again to the fight's first ticks`, () => {
        const cleared = tickOf(at, 'fieldCleared');
        const f = warned(at);
        const until = f.state.boss!.warningUntil;
        const lay = cleared - ahead(f);
        // The cast is laid inside the warning, on a tick this fixture comes to.
        expect(lay).toBeGreaterThan(f.state.clock.tick);
        const e = enemies.spawn(f.state, f.ctx, { body: bodyId(f.data, LAND, STALKER), form: 'regular', pos: farOf(f.state), hpMult: 1, hp: null, slot: -1 });
        while (f.state.clock.tick < lay) f.tick();
        const rays = end(f, e, spotOf(f.state));
        expect(rays.length).toBeGreaterThan(0);
        while (f.state.clock.tick < cleared - 1) f.tick();
        // The tick before: they stand, and would stand past the clearing (the case the row asks of).
        const phase = what === 'in their tell' ? 'tell' : 'live';
        expect(rays.map((h) => h.phase)).toEqual(rays.map(() => phase));
        for (const h of rays) expect(h.endAt).toBeGreaterThan(cleared);
        expect(ruleInPlay(f.state, SHARD_RULE)).toBeGreaterThan(0);
        f.tick();
        // The clearing's own tick: the carrier left, and every ray is spent and off the list.
        expect(f.state.clock.tick).toBe(cleared);
        expect(f.state.enemies.some((x) => x.id === e.id && !x.gone)).toBe(false);
        expect(rays.map((h) => h.phase)).toEqual(rays.map(() => 'spent'));
        expect([raysIn(f.state).filter((h) => h.phase !== 'spent'), ruleInPlay(f.state, SHARD_RULE)]).toEqual([[], 0]);
        // And none comes back: through the rest of the warning, the lock and the ticks the rays would have flown.
        const last = Math.max(until, ...rays.map((h) => h.endAt)) + 2;
        while (f.state.clock.tick < last) {
          f.tick();
          expect(raysIn(f.state).filter((h) => h.phase !== 'spent'), `tick ${f.state.clock.tick}`).toEqual([]);
        }
        expect(f.state.boss!.stage).toBe('fight');
      });
    }
  }
});
