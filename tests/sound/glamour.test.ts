// The step of the Fae Glamour copy on a ride, heard as L078 (the mapper's row O758: "a ride that hears L078").
// The plan's row (game-plan/sound/cues.tsv, L078, "Huntsman of the Glade: Glamour copy steps (thread-snap)"):
// "the Fae Glamour copy takes its step and has not been popped". SOUND.md l.1934 names its three regular carriers
// of land 7; SOUND 18 keyed the cue by `enemyBeat <body>|copyStep` for each of them and the Huntsman.
// The rule's own module plays here (src/sim/enemies/glamour.ts, the land rules' rev 10), on the enemies' own bed
// (tests/sim/enemies/driver.ts). The way to the step is the owner's own, of tests/sim/enemies/glamour.test.ts
// (`bedAt`, `put`, `shown`, `lure`): a carrier set down past its card's range, stepped until its copy stands
// whole, the rider set down where the copy's point is in the card's range. Every number is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { cuesOf, newMemory, signalsOf } from '../../src/sound/index';
import type { Enemy, Hazard, SimEvent, Vec } from '../../src/sim/contract/index';
import { bodyDef, bodyId, enemies } from '../../src/sim/enemies/index';
import { GLAMOUR_CARRIERS, copyOf, formed, glamourMeasures, glamourStage } from '../../src/sim/enemies/glamour';
import { ruleCap } from '../../src/sim/enemies/landrule';
import { num } from '../../src/sim/enemies/reads';
import { VIEW_OF_ONE, makeBed } from '../sim/enemies/driver';
import type { Bed } from '../sim/enemies/driver';
import { start } from './ride';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

/** The cue, by the plan's id. */
const STEP_CUE = 'L078';
/** The step's word (src/sim/contract/events.ts, ENEMY_BEATS). */
const STEP: Extract<SimEvent, { type: 'enemyBeat' }>['beat'] = 'copyStep';

// The owner's own names (tests/sim/enemies/glamour.test.ts l.19 to l.24): the land, the rule's cap, the two cards
// whose range the Wisp and the Changeling stand by.
const LAND = 'LA7';
const CAP = 'LandRule.FaeGlamourCap';
const BOLT = 'Single Bolt, Skirmisher';
const SNAP = 'Shell Snap, Splitter';
const [, WISP, CHANGELING] = GLAMOUR_CARRIERS as [string, string, string];
/**
 * A number of this script, not of the game: how far past its card's range a carrier is set down, as a share of the
 * view's width. The owner's own (tests/sim/enemies/glamour.test.ts, `put`: "bed.state.view.w / 6").
 */
const PAST = 6;

const at = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: Number.NaN, y: Number.NaN });

/** A bed on the rule's land, at the first level where the rule's own cap holds. */
function bedAt(): Bed {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const land = Number(LAND.replace(/\D/g, ''));
  bed.state.meta.level = { ...bed.state.meta.level, land, level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/** The range of a carrier's own card: from how near to how far its feet may stand from the rider. */
function band(bed: Bed, e: Enemy): { lo: number; hi: number } {
  const name = bodyDef(bed.data, e.body, e.form).name;
  if (name === WISP) return { lo: num(BOLT, 'rangeFrom_L'), hi: num(BOLT, 'range_L') };
  if (name === CHANGELING) return { lo: 0, hi: num(SNAP, 'range_L') };
  const card = bodyDef(bed.data, e.body, e.form).cards[0]!;
  return { lo: card.minL, hi: card.rangeL };
}

/** A carrier far enough from the rider that its copy is whole before its card is in range. */
function put(bed: Bed, name: string): Enemy {
  const rider = bed.state.rider.pos;
  const body = bodyId(bed.data, LAND, name);
  const probe = bed.put(body, 'regular', { x: rider.x, y: rider.y });
  const far = band(bed, probe).hi + bed.state.view.w / PAST;
  enemies.remove(bed.state, bed.ctx, probe.id, 'silent');
  return bed.put(body, 'regular', { x: rider.x + far, y: rider.y });
}

/** Step until the body's copy stands whole; its hazard. */
function shown(bed: Bed, e: Enemy): Hazard {
  const most = bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(glamourMeasures().appear) + 1;
  for (let i = 0; i <= most; i++) {
    const h = copyOf(bed.state, e);
    if (h && formed(bed.state, h)) return h;
    bed.step(1);
  }
  throw new Error(`${e.body}: no whole copy`);
}

/** Set the rider down where the copy's point is in the card's range, on the far side of the copy from the body. */
function lure(bed: Bed, e: Enemy): void {
  const c = at(copyOf(bed.state, e)!);
  const { lo, hi } = band(bed, e);
  const near = Math.max(lo, e.radius + bed.data.number('rider_body_radius_L'));
  const d = (near + hi) / 2;
  const len = Math.hypot(c.x - e.pos.x, c.y - e.pos.y);
  const to = { x: c.x + ((c.x - e.pos.x) / len) * d, y: c.y + ((c.y - e.pos.y) / len) * d };
  bed.state.rider.pos = { ...to };
  bed.state.rider.prev = { ...to };
}

/** Set the rider down far from every body: out of every card's range. */
function away(bed: Bed): void {
  const v = bed.state.view;
  const r = bed.data.number('rider_body_radius_L');
  const to = { x: v.x - v.w / 2 + r, y: v.y - v.h / 2 + r };
  bed.state.rider.pos = { ...to };
  bed.state.rider.prev = { ...to };
}

interface Heard {
  body: string;
  /** The stage the rule says the body is in at the ride's end. */
  stage: string;
  /** The ticks the step's word was sent on, and the ticks the cue was asked for on. */
  said: number[];
  asked: number[];
  /** What asked for the cue and was no step of this body. */
  others: string[];
}

/**
 * One carrier's ride: its copy whole, then the rider lured (or set down far away, `idle`), and on through the
 * step's whole length. The events are heard through the sound's own reader and the pairing.
 */
function rideOf(name: string, idle: boolean): Heard {
  const bed = bedAt();
  const e = put(bed, name);
  shown(bed, e);
  // A copy that is whole and near no rider: the step's length, to show that standing says nothing.
  away(bed);
  bed.step(bed.ctx.ticks(glamourMeasures().step));
  if (!idle) lure(bed, e);
  bed.step(1);
  const stage = glamourStage(e);
  bed.step(bed.ctx.ticks(glamourMeasures().step) + 1);
  const memory = newMemory(start);
  const out: Heard = { body: e.body, stage, said: [], asked: [], others: [] };
  for (const event of bed.events) {
    const step = event.type === 'enemyBeat' && event.beat === STEP && event.id === e.id;
    if (step) out.said.push(event.tick);
    for (const signal of signalsOf(event, memory)) {
      if (!cuesOf(signal).includes(STEP_CUE)) continue;
      out.asked.push(event.tick);
      if (!step) out.others.push(`tick ${event.tick}: ${signal.trigger} ${signal.key}`);
    }
  }
  return out;
}

describe('the step of the Fae Glamour copy, heard as L078', () => {
  it('names three carriers, each a body of land 7', () => {
    expect(GLAMOUR_CARRIERS).toHaveLength(new Set(GLAMOUR_CARRIERS).size);
    for (const name of GLAMOUR_CARRIERS) expect(() => bodyId(makeBed(undefined, VIEW_OF_ONE).data, LAND, name), name).not.toThrow();
  });

  for (const name of GLAMOUR_CARRIERS) {
    it(`${name}: the cue is asked for once, on the tick its copy takes the step, and at no other`, () => {
      const heard = rideOf(name, false);
      console.log(`SOUND the glamour's ride, ${name} (${heard.body}): stage ${heard.stage} a tick after the lure; ${STEP} said on ticks [${heard.said.join(', ')}]; `
        + `${STEP_CUE} asked for on ticks [${heard.asked.join(', ')}]; asked for by another ${heard.others.length}`);
      // The owner's own state shows the step taken (glamourStage, src/sim/enemies/glamour.ts).
      expect(heard.stage).toBe('step');
      expect(heard.said).toHaveLength(1);
      expect(heard.asked).toEqual(heard.said);
      expect(heard.others).toEqual([]);
    });

    it(`${name}, red control: the same ride with the rider left far away takes no step and asks for nothing`, () => {
      const heard = rideOf(name, true);
      expect(heard.stage).not.toBe('step');
      expect(heard.said).toEqual([]);
      expect(heard.asked).toEqual([]);
    });
  }
});
