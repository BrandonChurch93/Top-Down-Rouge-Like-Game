// Ashen Finality, "skipped cleanly on arena clear, withdrawal or blocked exit, leaving ordinary death art
// harmless" (game-plan/ENEMIES-elites.md l.390; the mapper's rows O45 and O50). The blocked exit is held in
// ./module.test.ts and ./way-out.test.ts. Here, in the real enemies module (../driver.ts), the other two:
// a Level 6 Dread Champion who leaves the field without being killed shows no ring, by every way the
// contract names for it (RemoveHow), and the same body killed where he stood shows it.
// "Arena clears use the Steel dust finish with no blood, Sapper blast, children or kill-triggered effects"
// (game-plan/ENEMIES-behaviours.md l.59): an arena clear is a removal and no kill. The rule that skips is
// the frame's, not a line of the hand: `Hand.died` is "a kill, never a removal" (src/sim/enemies/frame.ts),
// and the ring is laid by the hand's `died` alone (src/sim/enemies/elites/play.ts). So this file HOLDS the
// skip; it was not red before it was written, and its control is the kill beside each removal.
// A ring already warned when the field is cleared is the boss's to end (src/sim/boss/index.ts clearField:
// "marks not yet released are dropped", every hazard of the enemies that can hurt): the test before the last
// holds that the ring is such a hazard, by the words of the boss's line; THE LAST RIDES THE CLEARING (the
// keeper's row O3641: until then the line was a typed copy and no clearing was ridden): the real enemies
// module and the game's boss module on one fixture, every other module a stub, the warning of a level's first fight
// brought as tests/sim/boss/giant-death-land-rule-la6-la8.test.ts brings a giant's; a veteran Champion is
// killed on the tick before the field is cleared, his ring stands warned, and on the tick of the clearing
// it is spent. Its control: the same kill on the same tick of a ride with no warning, the ring stands on.
import { describe, expect, it } from 'vitest';
import { makeFixture, stubModules } from '../../../../src/sim/contract/index';
import type { Enemy, Fixture, Hazard, LevelId, SimEvent } from '../../../../src/sim/contract/index';
import { lords } from '../../../../src/sim/boss/lords/index';
import { enemies } from '../../../../src/sim/enemies/index';
import type { RemoveHow } from '../../../../src/sim/contract/modules';
import { eliteCards, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { makeBed } from '../driver';
import type { Bed } from '../driver';
import { atWindowItself, idByName } from './bed';

/** The time limit of each test of this file, its own: a bed of the real enemies module is stepped. */
const LIMIT_MS = 240_000;

const NAME = 'Dread Champion';
const RUSH = 'Twin-Blade Rush, Dread Champion';
/** Every way a body leaves without being killed, as the contract names them (modules.ts, RemoveHow). */
const HOWS: readonly RemoveHow[] = ['clearedOnScreen', 'silent', 'withdrawn', 'faded'];

const veteran = (): Bed => {
  const bed = atWindowItself(makeBed());
  bed.state.meta.level = { ...bed.state.meta.level, level: bed.data.number('elite_veteran_from_level') };
  return bed;
};
const cards = (bed: Bed) => eliteCards((s) => bed.ctx.ticks(s), bed.data.stepHz, true).filter((c) => c.elite === NAME);
const death = (bed: Bed) => cards(bed).find((c) => c.death !== null)!.death!;
const rings = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['stays'] === true && h.phase !== 'spent');
/**
 * The i-th of a column of places far from the rider, the rings of which stand clear of one another and each
 * whole in the window: two of his rush's ranges ahead of the rider, the first level with him and each two
 * after it a range farther up and down the column. (They stood in a row away from him, all but the first
 * past the window's side: a ring the window does not show whole is skipped now, ENEMIES-behaviours.md l.37,
 * the mapper's row O925, ./cards-window.test.ts.)
 */
const far = (bed: Bed, i: number) => {
  const range = eliteNumber(RUSH, 'range_L');
  const steps = Math.ceil(i / 2);
  return { x: bed.state.rider.pos.x + range + range, y: bed.state.rider.pos.y + (i % 2 === 1 ? steps : -steps) * range };
};
const put = (bed: Bed, i: number): Enemy => bed.put(idByName(NAME).id, 'namedElite', far(bed, i));
/** He is in the tell of a card of his, its place held. */
const inTell = (bed: Bed): Enemy => {
  const rider = bed.state.rider.pos;
  const e = bed.put(idByName(NAME).id, 'namedElite', { x: rider.x + eliteNumber(RUSH, 'range_L') + eliteNumber(RUSH, 'range_L'), y: rider.y });
  let guard = cards(bed).reduce((sum, c) => sum + c.cooldown, 0);
  while (!(e.ai['st'] === 'tell' && e.ai['place'] !== undefined) && guard-- > 0) bed.step();
  expect(e.ai['place'], 'he holds his card\'s place').toBeDefined();
  return e;
};

/** The first level of the Champion's land that is a veterans' level and holds a fight, and that fight's place in its list (the data's table). */
function veteransFight(): { level: LevelId; fight: number } {
  const probe = makeFixture({});
  const from = probe.data.number('elite_veteran_from_level');
  const land = idByName(NAME).land;
  for (const row of probe.data.tables.levels) {
    if (`LA${row.number}` !== land) continue;
    for (const l of row.levels) if (l.level >= from && l.fights.length > 0) return { level: `${land}.${l.level}` as LevelId, fight: 0 };
  }
  throw new Error(`the land ${land} holds no veterans' level with a fight`);
}

interface Cleared extends Fixture { events: SimEvent[]; tick(): SimEvent[] }

/**
 * The enemies' module and the game's boss module on one fixture at the window itself, every other module a
 * stub; one tick in the loop's order (the enemies' step, the boss's, the clean-up), giving the tick's events.
 */
function withBoss(level: LevelId): Cleared {
  const f = atWindowItself(makeFixture({ modules: { ...stubModules(), enemies, boss: lords }, start: { level } }));
  const events: SimEvent[] = [];
  return {
    ...f, events,
    tick() {
      f.state.clock.tick += 1;
      enemies.move(f.state, f.ctx);
      f.modules.boss.move(f.state, f.ctx);
      enemies.cleanUp(f.state, f.ctx);
      const now = f.ctx.takeEvents();
      events.push(...now);
      return now;
    },
  };
}

/** The same fixture one tick in, with the level's first fight warned on that tick when `warned`. */
function atWarning(warned: boolean): Cleared {
  const at = veteransFight();
  const f = withBoss(at.level);
  f.tick();
  if (warned) {
    f.state.due.bossWarning = at.fight;
    f.modules.boss.warning(f.state, f.ctx);
    f.events.push(...f.ctx.takeEvents());
  }
  return f;
}

describe('Ashen Finality is skipped when a Level 6 Dread Champion leaves without being killed (l.390)', () => {
  it('the contract names four ways to leave without a kill, and every one is asked here', () => {
    expect(new Set(HOWS).size).toBe(HOWS.length);
    // The union's own check: a way the contract adds and this list lacks fails to compile here.
    const every: Record<RemoveHow, true> = { clearedOnScreen: true, silent: true, withdrawn: true, faded: true };
    expect(Object.keys(every).sort()).toEqual([...HOWS].sort());
  }, LIMIT_MS);

  it.each(HOWS)('removed as "%s" where he stands, holding no place: no ring then, none for the length of its tell and Hit; the same body killed shows it', (how) => {
    const bed = veteran();
    const gone = put(bed, 0);
    bed.modules.enemies.remove(bed.state, bed.ctx, gone.id, how);
    expect(gone.gone).toBe(true);
    expect(rings(bed).length, 'no ring on the tick he left').toBe(0);
    bed.step(death(bed).tell + death(bed).live, () => expect(rings(bed).length, 'and none later').toBe(0));
    expect(bed.state.hazards.filter((h) => h.ownerId === gone.id && h.phase !== 'spent').length).toBe(0);
    // The control: the same body, on the same bed, killed.
    const killed = put(bed, 1);
    bed.modules.enemies.kill(bed.state, bed.ctx, killed.id, null);
    expect(rings(bed).filter((h) => h.ownerId === killed.id).length, 'a kill shows the ring').toBe(1);
  }, LIMIT_MS);

  it.each(HOWS)('removed as "%s" in the tell of his own card: no ring, his marks end with him, and no place of the land is left held', (how) => {
    const bed = veteran();
    const e = inTell(bed);
    bed.modules.enemies.remove(bed.state, bed.ctx, e.id, how);
    expect(rings(bed).length).toBe(0);
    expect(bed.state.hazards.filter((h) => h.ownerId === e.id && h.phase !== 'spent').length).toBe(0);
    expect(bed.state.enemies.filter((o) => !o.gone && o.ai['place'] !== undefined).length).toBe(0);
    expect(bed.state.hazards.filter((h) => h.own['place'] === true && h.phase !== 'spent').length).toBe(0);
    bed.step(death(bed).tell + death(bed).live, () => expect(rings(bed).length).toBe(0));
  }, LIMIT_MS);

  it('a plain Champion (below the veterans\' level) shows none by any way, the kill among them', () => {
    const bed = atWindowItself(makeBed());
    expect(bed.state.meta.level.level).toBeLessThan(bed.data.number('elite_veteran_from_level'));
    HOWS.forEach((how, i) => bed.modules.enemies.remove(bed.state, bed.ctx, put(bed, i).id, how));
    bed.modules.enemies.kill(bed.state, bed.ctx, put(bed, HOWS.length).id, null);
    expect(bed.state.hazards.filter((h) => h.phase !== 'spent').length).toBe(0);
  }, LIMIT_MS);

  it('a ring already warned is a hazard of the enemies that can hurt: the field clearing ends it by the boss\'s own line', () => {
    const bed = veteran();
    const e = put(bed, 0);
    bed.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
    const ring = rings(bed).find((h) => h.ownerId === e.id);
    expect(ring, 'the ring is shown').toBeDefined();
    // src/sim/boss/index.ts clearField: `h.owner === 'enemies' && h.phase !== 'spent' && h.effect === undefined`.
    expect(ring!.owner).toBe('enemies');
    expect(ring!.effect).toBeUndefined();
    expect(ring!.phase).toBe('tell');
  }, LIMIT_MS);

  it('a ring warned on the tick before a boss\'s field clearing is spent on the tick of the clearing and stays so; with no warning the same ring stands on (ENEMIES-bosses.md l.60, l.72)', () => {
    // How many ticks after the warning the field is cleared: read off a ride of its own (a loop with a bound: the level's own length).
    const first = atWarning(true);
    const most = first.ctx.ticks(first.data.number('level_length_s'));
    let after = 0;
    while (after < most && !first.events.some((e) => e.type === 'fieldCleared')) { first.tick(); after += 1; }
    expect(first.events.some((e) => e.type === 'fieldCleared'), 'the field is cleared').toBe(true);
    expect(after, 'the clearing comes ticks after the warning').toBeGreaterThan(1);
    const ringsOf = (f: Cleared, id: number): Hazard[] => f.state.hazards.filter((h) => h.own['stays'] === true && h.phase !== 'spent' && h.ownerId === id);
    // He is killed on the tick before it: with the warning (the case) and with none (the control).
    const killedBefore = (warned: boolean): { f: Cleared; id: number } => {
      const f = atWarning(warned);
      expect(f.state.meta.level.level, 'a veterans\' level').toBeGreaterThanOrEqual(f.data.number('elite_veteran_from_level'));
      for (let i = 0; i < after - 1; i++) f.tick();
      expect(f.events.some((e) => e.type === 'fieldCleared'), 'not yet cleared').toBe(false);
      const range = eliteNumber(RUSH, 'range_L');
      const e = enemies.spawn(f.state, f.ctx, { body: idByName(NAME).id, form: 'namedElite', pos: { x: f.state.rider.pos.x + range + range, y: f.state.rider.pos.y }, hpMult: 1, hp: null, slot: -1 });
      enemies.kill(f.state, f.ctx, e.id, null);
      const shown = ringsOf(f, e.id);
      expect(shown.length, 'a kill shows the ring').toBe(1);
      expect(shown[0]!.phase, 'warned, not yet live').toBe('tell');
      expect(shown[0]!.liveAt, 'still warned a tick later, left to itself').toBeGreaterThan(f.state.clock.tick + 1);
      return { f, id: e.id };
    };
    const cleared = killedBefore(true);
    expect(cleared.f.tick().some((e) => e.type === 'fieldCleared'), 'the tick of the clearing').toBe(true);
    expect(ringsOf(cleared.f, cleared.id), 'the ring at the clearing').toEqual([]);
    for (let i = 0; i < after; i++) { cleared.f.tick(); expect(ringsOf(cleared.f, cleared.id), `the ring ${i + 1} ticks after the clearing`).toEqual([]); }
    const control = killedBefore(false);
    expect(control.f.tick().some((e) => e.type === 'fieldCleared'), 'no clearing with no warning').toBe(false);
    expect(ringsOf(control.f, control.id).length, 'the same ring a tick later, with no clearing').toBe(1);
  }, LIMIT_MS);
});
