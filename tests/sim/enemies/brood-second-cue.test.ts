// THE SECOND CUE OF BACKLOG BROOD SAYS ITS MOMENT (row O1380; the lead's order of Dec 5, 2026, 1:31 AM MT as
// the data's builder gave it: "a signal of the rules for the SECOND cue of Backlog Brood ... (1) enemies: the
// signal at that tick; (2) data: a line on it in views.eliteMoveSounds.onDeath; (3) sound: plays it").
// game-plan/ENEMIES-behaviours.md l.351: "Start the second cue 0.55 s after the first strike ends; choose one
// unused legal point around the same corpse ... If capped or blocked, skip the second group"; l.352: "Two
// separate split or chitter cues, the second quieter from beneath the crust."
// The first cue rides enemyBeat 'split' (contract 3, V2). The second is one attackBeat of the attack's own
// name on the tick its birth circles are laid, as the Dead Fuse says its pop (sapper.ts): the beat 'tell',
// the class 'none' (the circles hurt nothing, l.341), the dead elite's number and data id, the corpse's place,
// the tick the child rises as `liveAt`, and as its hazard the group's own wait at the corpse: the one mark
// that holds the attack's name (the contract's attackBeat: "`attack` the name Hazard.attack holds"; the
// circles are laid under Split's).
// Not a test of the view: the bed is laid at a view of 1 by name. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import type { Enemy, Hazard, SimEvent } from '../../../src/sim/contract/index';
import { num } from '../../../src/sim/enemies/reads';
import { broodsCleared, splitter } from '../../../src/sim/enemies/splitter';
import { VIEW_OF_ONE } from './driver';
import { RIDE_LIMIT_MS, makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const ELITE_SNAP = 'Elite Shell Snap, elite Splitter';
const SNAP = 'Shell Snap, Splitter';
const SPLIT = 'Split, Splitter on death';
const BROOD = 'Backlog Brood, elite Splitter on death';
/** The attack's name, as a hazard and a beat hold it: the card's heading up to its comma. */
const NAME = BROOD.split(',')[0]!.trim();
// A body whose roster names no count of children.
const PLAIN = { land: 'LA4', name: 'Sand Wraith' };

type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
interface Told { tick: number; beat: Beat }

/** A Splitter at the origin, the rider clear of its brood's circle to its right; every beat of the cue, with its tick. */
function bedWith(form: 'regular' | 'elite'): { bed: HandBed; e: Enemy; told: Told[]; run(n: number): void } {
  const bed = makeHandBed([splitter], undefined, VIEW_OF_ONE);
  bed.rider({ x: num(form === 'elite' ? ELITE_SNAP : SNAP, 'range_L') + num(SPLIT, 'childOffset_L') + num(SPLIT, 'childOffset_L'), y: 0 });
  const e = bed.put(PLAIN.land, PLAIN.name, form, { x: 0, y: 0 });
  const told: Told[] = [];
  const take = (): void => {
    for (const ev of bed.ctx.takeEvents()) if (ev.type === 'attackBeat' && ev.attack === NAME) told.push({ tick: bed.state.clock.tick, beat: ev });
  };
  take();
  return { bed, e, told, run: (n) => bed.step(n, take) };
}

/** The ticks from the death to the second cue (l.351): the first group's tell, its rise, the gap. */
const cueAfter = (bed: HandBed): number => bed.ctx.ticks(num(SPLIT, 'tell_s')) + bed.ctx.ticks(num(SPLIT, 'rise_s')) + bed.ctx.ticks(num(BROOD, 'secondGap_s'));
const births = (bed: HandBed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === 'splitter.birth');

/** A live disk round the origin, as a hazard of another body: no place under it is clear. */
function liveDisk(bed: HandBed, r: number): Hazard {
  const probe = makeHandBed([splitter], undefined, VIEW_OF_ONE);
  const e = probe.put(PLAIN.land, PLAIN.name, 'elite', { x: 0, y: 0 });
  probe.rider({ x: num(ELITE_SNAP, 'range_L') / 2, y: 0 });
  probe.step();
  const h = structuredClone(probe.hazardsOf(e)[0]!);
  // Live from this tick for longer than the cue is away: the bed's step ends no mark of the test's before it.
  const now = bed.state.clock.tick;
  return { ...h, id: bed.state.nextId.hazard + 1, phase: 'live', liveAt: now, endAt: now + cueAfter(bed), shape: { kind: 'circle', x: 0, y: 0, r } };
}

describe('Backlog Brood\'s second cue says its moment (ENEMIES-behaviours.md l.351, l.352; row O1380)', () => {
  it('one attackBeat on the tick the second group\'s circles are laid, and on no other: the tell, class none, the dead elite, the corpse\'s place, the group\'s wait as its hazard, the rise as liveAt', () => {
    const { bed, e, told, run } = bedWith('elite');
    const corpse = { ...e.pos };
    bed.kill(e);
    const at = bed.state.clock.tick;
    const cue = at + cueAfter(bed);
    const waits = bed.state.hazards.filter((h) => h.own['hand'] === 'splitter.seed');
    expect(waits.map((h) => [h.attack, h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : null])).toEqual([[NAME, corpse]]);
    run(cue - at - 1);
    expect(told, 'before the cue').toEqual([]);
    run(1);
    const second = births(bed);
    expect(second.length).toBe(num(BROOD, 'secondChildren'));
    expect(told).toEqual([{
      tick: cue,
      beat: {
        // `tick` is the bed's own stamp on an event as it is sent: the tick of the cue.
        tick: cue, type: 'attackBeat', id: e.id, hazard: waits[0]!.id, body: e.body, attack: NAME, class: 'none', beat: 'tell',
        pos: corpse, liveAt: cue + bed.ctx.ticks(num(BROOD, 'secondTell_s')),
      },
    }]);
    // The child rises on the tick the beat named, and the cue is said once: nothing more through the rise and after.
    run(bed.ctx.ticks(num(BROOD, 'secondTell_s')) + cueAfter(bed));
    expect(bed.state.clock.tick).toBeGreaterThan(told[0]!.beat.liveAt!);
    expect(told.length).toBe(1);
  }, RIDE_LIMIT_MS);

  it('"if capped or blocked, skip the second group": with no place clear at the cue no circle is laid and the cue says nothing', () => {
    const { bed, e, told, run } = bedWith('elite');
    bed.kill(e);
    const at = bed.state.clock.tick;
    run(cueAfter(bed) - 1);
    // A live mark of another body over the whole circle of the brood, from the tick before the cue.
    bed.state.hazards.push(liveDisk(bed, num(SPLIT, 'childOffset_L') + bed.data.number('enemy_fodder_body_radius_L') + bed.data.number('enemy_fodder_body_radius_L')));
    run(1);
    expect(bed.state.clock.tick).toBe(at + cueAfter(bed));
    expect(births(bed)).toEqual([]);
    expect(told).toEqual([]);
  }, RIDE_LIMIT_MS);

  it('a regular Splitter bears no second group and says no such beat', () => {
    const { bed, e, told, run } = bedWith('regular');
    bed.kill(e);
    run(cueAfter(bed) + bed.ctx.ticks(num(BROOD, 'secondTell_s')));
    expect(told).toEqual([]);
  }, RIDE_LIMIT_MS);

  it('the warning\'s clearing spends the wait (l.697): a second group cleared before its cue says nothing', () => {
    const { bed, e, told, run } = bedWith('elite');
    bed.kill(e);
    run(1);
    broodsCleared(bed.state);
    run(cueAfter(bed) + bed.ctx.ticks(num(BROOD, 'secondTell_s')));
    expect(told).toEqual([]);
  }, RIDE_LIMIT_MS);
});
