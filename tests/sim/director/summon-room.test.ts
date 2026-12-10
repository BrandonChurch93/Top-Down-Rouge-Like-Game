// The director holds the room a cast has promised its births (the manager's BUILD-53, point 10, as the lead
// told it on Dec 4, 2026, 8:47 AM MT: "THE PROMISE IS OF THE BIRTH: the count told is the count born (told
// places count as taken from the tell on)"; kit/addenda/023, rule 1, "No warning is shown for a body that is
// not born", and rule 4, "Nothing here lets a body be born past it"). The real loop with the two real modules
// (./driver); the promise is made by the enemies' own word (Host.promise), as a caster's hand makes it.
// Every number is a setting, the state's own row or a count of the bed's own bodies.
import { describe, expect, it } from 'vitest';
import type { Enemy, State, Vec } from '../../../src/sim/contract/index';
import { EVENT_KINDS } from '../../../src/sim/director/index';
import { enemies, hostOf } from '../../../src/sim/enemies/index';
import { RIDE_LIMIT_MS, makeBed, mine } from './driver';
import type { Bed } from './driver';

interface Own { next: Record<string, number>; pending: { kind: string; size: number }[] }
const ownOf = (state: State): Own => state.director.own as unknown as Own;
const second = (bed: Bed): number => bed.sim.data.stepHz;
const sizeOf = (kind: string): { from: number; to: number } => makeBed().sim.data.tables.settings[`ev_${kind}_size` as 'ev_ring_size'].value as { from: number; to: number };

/** No event before the level's end. */
function noEvents(bed: Bed): void {
  const own = ownOf(bed.state);
  const never = bed.sim.data.level(bed.state.meta.start.level).lengthS;
  for (const k of Object.keys(own.next)) own.next[k] = never + never;
}

/** Two places beside a body, for the children it promises. */
const beside = (e: Enemy): Vec[] => [{ x: e.pos.x + 1, y: e.pos.y }, { x: e.pos.x - 1, y: e.pos.y }];

describe('the room a cast has promised its births (BUILD-53, 10 b)', () => {
  it('the waves\' arrivals stop short of the cap by the births promised, and fill it when the promise ends', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    bed.steps(second(bed));
    noEvents(bed);
    const caster = mine(bed.state)[0]!;
    const sites = beside(caster);
    const there = mine(bed.state).length;
    // The cap leaves the promised places and two more.
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: there + sites.length + 1 + 1 };
    const cap = bed.state.meta.capRow.ordinary;
    const host = hostOf(bed.state, bed.sim.ctx);
    expect(host.promise!(caster, caster.body, sites)).toEqual(sites);
    // The wave fills what is left and no more, however long it sends.
    let most = 0;
    const level = bed.sim.data.level(bed.state.meta.start.level);
    bed.steps(second(bed) * Math.ceil(level.lengthS / (1 + 1 + 1 + 1)), (state) => { most = Math.max(most, mine(state).length); });
    expect(most).toBe(cap - sites.length);
    expect(mine(bed.state).length).toBe(cap - sites.length);
    // The promised are born into their room: the cap is met and not passed.
    for (const p of sites) expect(hostOf(bed.state, bed.sim.ctx).spawnChild(caster.body, p, caster)).not.toBeNull();
    expect(mine(bed.state).length).toBe(cap);
    bed.steps(second(bed), (state) => { most = Math.max(most, mine(state).length); });
    expect(most).toBe(cap);
  });

  it('a promise that ends unspent gives its room back to the waves', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    bed.steps(second(bed));
    noEvents(bed);
    const caster = mine(bed.state)[0]!;
    const sites = beside(caster);
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: mine(bed.state).length + sites.length };
    const cap = bed.state.meta.capRow.ordinary;
    expect(hostOf(bed.state, bed.sim.ctx).promise!(caster, caster.body, sites)).toEqual(sites);
    const level = bed.sim.data.level(bed.state.meta.start.level);
    const while_ = second(bed) * Math.ceil(level.lengthS / (1 + 1 + 1 + 1));
    bed.steps(while_);
    expect(mine(bed.state).length).toBe(cap - sites.length);
    expect(hostOf(bed.state, bed.sim.ctx).promise!(caster, caster.body, [])).toEqual([]);
    bed.steps(while_);
    expect(mine(bed.state).length).toBe(cap);
  });

  for (const kind of EVENT_KINDS) {
    it(`${kind}: an event that falls due is told by the room the event's cap has left beside the births promised, and every body told is born`, { timeout: RIDE_LIMIT_MS }, () => {
      const bed = makeBed();
      bed.steps(second(bed));
      noEvents(bed);
      const caster = mine(bed.state)[0]!;
      const sites = beside(caster);
      const there = mine(bed.state).length;
      // One body under the least the kind is drawn with: a part of every draw (./room.test.ts).
      const part = sizeOf(kind).from - 1;
      // The waves' cap holds the promised births and no arrival; the event's cap holds those and the part.
      bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: there + sites.length, event: there + sites.length + part };
      expect(hostOf(bed.state, bed.sim.ctx).promise!(caster, caster.body, sites)).toEqual(sites);
      ownOf(bed.state).next[kind] = bed.state.clock.wave / bed.sim.data.stepHz;
      let told = -1;
      let born = 0;
      bed.steps(second(bed) * (1 + 1 + 1), (state, events) => {
        if (told < 0 && ownOf(state).pending.length > 0) told = ownOf(state).pending[0]!.size;
        born += events.filter((e) => e.type === 'enemySpawned' && e.form === 'event').length;
      });
      expect(told).toBe(part);
      expect(born).toBe(part);
      // The promised are born beside them: the event's cap is met and not passed.
      for (const p of sites) expect(hostOf(bed.state, bed.sim.ctx).spawnChild(caster.body, p, caster)).not.toBeNull();
      expect(mine(bed.state).length).toBe(bed.state.meta.capRow.event);
    });
  }
});

// R97 (src/sim/contract/modules.ts, EnemiesModule.promisedBirths: "The director reads this word and no bag of
// a body's `ai`"; "absent is 0"). The enemies' module of these two beds is the real one but for that one
// word, which the test speaks: so what the director holds is seen to follow the word alone.
describe('R97: the director holds the room the contract\'s word counts, and reads no bag of a body', () => {
  it('the waves\' arrivals stop short of the cap by the count the word says, with no promise in any bag, and fill it when the word says none', { timeout: RIDE_LIMIT_MS }, () => {
    let word = 0;
    const bed = makeBed({ modules: { enemies: { ...enemies, promisedBirths: () => word } } });
    bed.steps(second(bed));
    noEvents(bed);
    const held = 1 + 1;
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: mine(bed.state).length + held + 1 + 1 };
    const cap = bed.state.meta.capRow.ordinary;
    word = held;
    const level = bed.sim.data.level(bed.state.meta.start.level);
    const while_ = second(bed) * Math.ceil(level.lengthS / (1 + 1 + 1 + 1));
    bed.steps(while_);
    expect(mine(bed.state).length).toBe(cap - held);
    word = 0;
    bed.steps(while_);
    expect(mine(bed.state).length).toBe(cap);
  });

  it('a promise that lies in a caster\'s bag holds no room of the director\'s where the word counts none', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed({ modules: { enemies: { ...enemies, promisedBirths: () => 0 } } });
    bed.steps(second(bed));
    noEvents(bed);
    const caster = mine(bed.state)[0]!;
    const sites = beside(caster);
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: mine(bed.state).length + sites.length };
    const cap = bed.state.meta.capRow.ordinary;
    // The enemies' own promise, written where that module keeps it: no word of the contract's says it here.
    expect(hostOf(bed.state, bed.sim.ctx).promise!(caster, caster.body, sites)).toEqual(sites);
    const level = bed.sim.data.level(bed.state.meta.start.level);
    bed.steps(second(bed) * Math.ceil(level.lengthS / (1 + 1 + 1 + 1)));
    expect(mine(bed.state).length).toBe(cap);
  });
});
