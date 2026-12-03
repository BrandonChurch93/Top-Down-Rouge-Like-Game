// The sound on the events CONTRACT 3 added (src/sim/contract/events.ts): what src/sound/signals.ts tells from
// them that is more than the event's own name: a gem's size, a shot that missed, a hit no weapon dealt, a line
// of the mount's mutations by its stage, the ring's wall by its land, a lord's phase by its number. The cue ids
// are rows of the plan's sound list (game-plan/SOUND.md section 6); no number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { dataTable, settingNumbers } from '../../src/data/index';
import { firstRideStart } from '../../src/sim/index';
import type { SimEvent } from '../../src/sim/index';
import { mutationId } from '../../src/sim/weapons/frame';
import { cueCounts, cuesOf, landOf, newMemory, signalsOf } from '../../src/sound/index';
import type { Signal } from '../../src/sound/index';
import { madeFor } from './events';

const start = firstRideStart();
const TICK = 0;
const AT = { x: 0, y: 0 };
const ONE = 1;

/** The cues a run of these events fires, by the count the riders call. */
const fired = (...events: SimEvent[]): string[] => Object.keys(cueCounts(events, start)).sort();
/** The cues of the run's beginning alone: every count holds them. */
const BEGINS = fired();
const besides = (...events: SimEvent[]): string[] => fired(...events).filter((cue) => !BEGINS.includes(cue));
const triggersOf = (signals: Signal[]): string[] => signals.map((signal) => signal.trigger);

describe('the sound on the events CONTRACT 3 added', () => {
  it('a gem sounds by its size: the large one as P002 alone, a smaller one as P001 alone', () => {
    const gem = (size?: number): SimEvent => ({ type: 'pickupCollected', kind: 'gem', amount: ONE, pos: AT, tick: TICK, ...(size === undefined ? {} : { size }) });
    const breaks = settingNumbers('gem_tier_breaks').length;
    expect(besides(gem(breaks))).toEqual(['P002']);
    for (let tier = 0; tier < breaks; tier++) expect(besides(gem(tier))).toEqual(['P001']);
    expect(besides(gem())).toEqual(['P001']);
  });

  it('a shot that missed sounds its end (E066); a shot that hit does not, and its owner\'s lasting thing still ends', () => {
    const ended = (hit: boolean, body?: string): SimEvent => ({ type: 'hazardEnded', attack: 'any', hit, tick: TICK, ...(body === undefined ? {} : { id: ONE, body }) });
    expect(besides(ended(false))).toEqual(['E066']);
    expect(besides(ended(true))).toEqual([]);
    const memory = newMemory(start);
    expect(triggersOf(signalsOf(ended(true, 'any'), memory))).toEqual(['hazardEnded.owner']);
    expect(triggersOf(signalsOf(ended(false, 'any'), memory))).toEqual(['hazardEnded', 'hazardEnded.owner']);
  });

  it('a hit an enemy dealt credits no weapon of the rider, and carries none', () => {
    const weapon = start.loadout.starter;
    const hit = (more: object): SimEvent => ({ type: 'enemyHit', id: ONE, weapon, amount: ONE, crit: false, pos: AT, tick: TICK, ...more });
    const spawn: SimEvent = { type: 'enemySpawned', id: ONE, body: 'any', form: 'regular', pos: AT, tick: TICK };
    const memory = newMemory(start);
    signalsOf(spawn, memory);
    expect(triggersOf(signalsOf(hit({}), memory))).toContain('enemyHit.weapon');
    expect(triggersOf(signalsOf(hit({ source: 'enemy' }), memory))).not.toContain('enemyHit.weapon');
    const other = newMemory(start);
    signalsOf(spawn, other);
    const stranger = hit({ weapon: 'a weapon the rider does not carry', source: 'enemy' });
    expect(triggersOf(signalsOf(stranger, other))).not.toContain('weaponCarried');
    expect(other.carried).toEqual(newMemory(start).carried);
  });

  it('a line of the mount\'s mutations sounds by the stage it has reached, each stage its own cue', () => {
    const table = dataTable('mutations');
    const seen = new Set<string>();
    for (const line of table.order) {
      const fire: SimEvent = { type: 'weaponFired', slot: -ONE, weapon: mutationId(line), form: 'base', beat: 'fire', pos: AT, tick: TICK };
      // Before any stage the line has no sound of a stage.
      expect(besides(fire), line).toEqual([]);
      for (const stage of table.rows[line]!.stages ?? []) {
        const cues = cuesOf({ trigger: 'weaponFired', key: `${stage.id}|fire` });
        // The Holy line's first stage heals on a kill and fires nothing of its own.
        if (cues.length === 0) continue;
        expect(cues.length, stage.id).toBe(ONE);
        const gained: SimEvent = { type: 'mutationStage', element: line, stage: stage.stage, tick: TICK };
        const heard = besides(gained, fire).filter((cue) => !besides(gained).includes(cue));
        expect(heard, stage.id).toEqual(cues);
        seen.add(cues[0]!);
      }
    }
    // X007 to X024 but X022 (game-plan/SOUND.md l.365 to l.382): one cue for each stage that fires.
    expect(seen.size).toBe(table.order.flatMap((line) => table.rows[line]!.stages ?? []).length - ONE);
  });

  it('the ring\'s wall sounds by the land of the run, and a body the rider rides into by what it is', () => {
    const bump = (into: 'small' | 'heavy' | 'ringWall' | 'boss'): SimEvent => ({ type: 'riderBumped', into, tick: TICK });
    const wall = cuesOf({ trigger: 'riderBumped.land', key: landOf(start.level) });
    expect(wall.length).toBeGreaterThan(0);
    expect(besides(bump('ringWall'))).toEqual([...wall].sort());
    expect(besides(bump('small'))).toEqual(['M008']);
    expect(besides(bump('heavy'))).toEqual(['M009']);
    expect(besides(bump('boss'))).toEqual(['B004']);
    for (const cue of wall) expect(besides(bump('boss'), bump('small'), bump('heavy'))).not.toContain(cue);
  });

  it('a lord\'s gate sounds by the phase it opens: the first gate\'s cue at phase II, the second\'s at phase III', () => {
    const made = (phase: string): string[] => {
      const lines = madeFor('lordPhase', `Castellan Vane|${phase}`, start)!;
      return Object.keys(cueCounts(lines.events, lines.start)).filter((cue) => !BEGINS.includes(cue)).sort();
    };
    const [first, second] = [cuesOf({ trigger: 'lordPhase', key: 'Castellan Vane|2' }), cuesOf({ trigger: 'lordPhase', key: 'Castellan Vane|3' })];
    expect(first).toContain('D011');
    expect(second).toContain('D012');
    expect(first).not.toContain('D012');
    expect(second).not.toContain('D011');
    expect(made('2')).toEqual([...first].sort());
    expect(made('3')).toEqual([...second].sort());
  });

  it('a veteran elite, a dread warning and a lord\'s entrance each add their own cue to the plain one', () => {
    const arrived = (veteran?: boolean): SimEvent => ({ type: 'eliteArrived', id: ONE, body: 'any', slot: ONE, tick: TICK, ...(veteran ? { veteran } : {}) });
    expect(besides(arrived(true)).filter((cue) => !besides(arrived()).includes(cue))).toEqual(['L081']);
    const warning = (more: object): SimEvent => ({ type: 'bossWarning', fight: ONE, card: 'Castellan Vane', tick: TICK, ...more });
    expect(besides(warning({ dread: true })).filter((cue) => !besides(warning({})).includes(cue))).toEqual(['B006']);
    const entrance = cuesOf({ trigger: 'bossWarning.lord', key: 'Castellan Vane' });
    expect(entrance.length).toBe(ONE);
    expect(besides(warning({ role: 'lord' })).filter((cue) => !besides(warning({})).includes(cue))).toEqual(entrance);
    expect(besides(warning({ role: 'giant' }))).toEqual(besides(warning({})));
  });
});
