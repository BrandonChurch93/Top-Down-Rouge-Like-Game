// "Fae Glamour: a false copy threads in ... `GlamourAppear` 0.25 s | the false copy appears in silence (lead,
// 11:18 AM); its pop has a sound" (game-plan/SOUND.md l.2532 and l.2533, 11.1, "What has no sound, on purpose").
// The pop's cue is the plan's row of l.1617, "LA7 Gloaming Glade land rule, Fae Glamour: a false copy pops"; its
// three carriers stand in the plan's row of l.2294.
//
// WHAT STOOD BEFORE THIS FILE, read before it was written: the rule's own test (tests/sim/enemies/glamour.test.ts,
// not the sound's) holds that the rule sends its word of the pop once, by the key of the data's line, and none
// where a copy ends harmlessly or goes with its carrier. tests/sound/glamour.test.ts holds the cue of the copy's
// STEP (L078). No test of the sound heard, through a session of its own on the rule's real module, that a copy's
// appearing fires nothing and that its pop fires the pop's cue: were a line of the pairing to take the rule's
// first thread, or the pop's line to lose its key, no test of the sound would say so.
//
// WHAT IT HOLDS
//   (A) THE PLAN: the rows of 11.1 stand, under their heading, each with the two halves of the sentence and the
//       appearing's length as the rule's own measure reads it from the data; one row of the plan's cues names the
//       pop, and the plan's row of its members names the rule's three carriers.
//   (B) BY THE PAIRING'S LINES: one line of the whole pairing names the rule; it is the pop's cue's only line, an
//       attack's beat keyed for any body; a made event of that key, of a body no line names, fires the cue.
//   (C) BY A SESSION OF THE SOUND, ON THE RULE'S REAL MODULE (the enemies' own bed), for each of the three:
//       from the body's set-down until its copy stands whole, over the appearing's own length, nothing fires;
//       at a pop (the rider's touch; a landed hit on the carrier) the pop's cue fires once, on the tick the copy
//       pops, at the rule's own word of that body, at no elite form's rate, and not again after;
//       at every other end of a copy (the floor ends; the carrier dies; the step is taken and used) it fires never.
//   (D) THE JUDGE CAN SAY NO: the judge of the silence, fed a ride with a pop, names the pop's cue.
//
// THE PICKS, each listed in the report (work/reports/land-7.md); no line of src is turned by this file:
//   THE POP'S MOMENT. The plan's row of the cue (l.1617) is NAMED "a false copy pops" and its column of the moment
//       says "Each time an enemy of the land starts the land rule". 11.1 (l.2532, l.2533) says the appearing is
//       silent and the pop sounds. This file reads the cue by its name and by 11.1, as the rule's module and the
//       data's line do (src/sim/enemies/glamour.ts, `pop`; src/data/sound-triggers.json).
//   WHICH END IS A POP. The card says "a rider or weapon touch pops it" and "A landed rider-weapon hit on the real
//       carrier also pops its copy" (game-plan/ENEMIES-behaviours.md l.594, l.597); it also says of the step's
//       arrival "pop the copy at P3" (l.596). The pop that sounds here is the first kind alone; the copy a step
//       used is asked to be silent, as the rule's module sends it (its comment at `pop` names the lead's ruling).
//   THE REGULAR FORM of the three carriers is ridden. The elite form, the named carrier and the giant are not
//       ridden: the pairing's line is keyed for any body ((B)).
//   "IN SILENCE" is read as: no cue at all fires from the set-down to the whole copy, on a bed that holds the one
//       body, set down past its card's range. What the body's own coming fires at its set-down is not judged.
//
// WHAT IT DOES NOT HOLD: what a weapon's touch of the copy fires (the weapons' shapes are not on this bed); the
// pop on a whole ride of a level; how anything sounds (no file exists; ElevenLabs is 0).
//
// The way to a whole copy is the owner's own (tests/sim/enemies/glamour.test.ts: `bedAt`, `put`, `shown`, `lure`,
// `away`), as tests/sound/glamour.test.ts rides it; that file stands unturned. Every number is read from the data.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ANY, KEY_JOIN, SoundSession, pairing } from '../../src/sound/index';
import type { Enemy, Hazard, SimEvent, Vec } from '../../src/sim/contract/index';
import { bodyDef, bodyId, enemies } from '../../src/sim/enemies/index';
import { GLAMOUR_CARRIERS, GLAMOUR_RULE, copyOf, formed, glamourMeasures, glamourStage } from '../../src/sim/enemies/glamour';
import { ruleCap } from '../../src/sim/enemies/landrule';
import { num } from '../../src/sim/enemies/reads';
import { VIEW_OF_ONE, makeBed } from '../sim/enemies/driver';
import type { Bed } from '../sim/enemies/driver';
import { madeFor } from './events';
import { start } from './ride';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8').split('\n');

/** The heading the rows stand under, and the words of the plan's sentence: its two halves. */
const HEADING = /^### [\d.]+ What has no sound, on purpose$/;
const IN_SILENCE = 'the false copy appears in silence';
const POP_SOUNDS = 'its pop has a sound';
/** What the rows of 11.1 call the thing, and what the plan's row of the cue calls the pop. */
const THREADS_IN = `${GLAMOUR_RULE}: a false copy threads in`;
const POPS = `${GLAMOUR_RULE}: a false copy pops`;
/** The appearing's length as a row writes it, in seconds. */
const APPEAR = /`GlamourAppear` (\d+(?:\.\d+)?) s/;
/** The plan's row of the pop's cue (the table of the cues: the id, then the name), and its row of the cue's members. */
const CUE_ROW = new RegExp(`^\\| ([A-Z]\\d+) \\| [^|]*${POPS} \\|`);
const MEMBERS_ROW = new RegExp(`^\\| ([A-Z]\\d+) [^|]*${POPS} \\| ([^|]+) \\|`);
const MEMBERS_JOIN = '; ';
/** The first line of a file, as an editor counts, and one of a thing. Units of the count, not numbers of the game. */
const FIRST_LINE = 1;
const ONE = 1;

/** The trigger of an attack's beat and the beat the rule sends its pop as (src/sim/enemies/glamour.ts, `pop`). */
const ATTACK_BEAT = 'attackBeat';
const STRIKE = 'strike';

const HEAD_AT = PLAN.findIndex((line) => HEADING.test(line));
const NEXT_HEAD = PLAN.findIndex((line, i) => i > HEAD_AT && line.startsWith('#'));
/** The rows of 11.1 that speak of the copy's appearing. */
const ROWS = PLAN.map((text, i) => ({ text, i })).filter((row) => row.text.startsWith('|') && row.text.includes(THREADS_IN));
/** The pop's cue, by the plan's row of it; empty where the plan has no such row. */
const POP_CUES = PLAN.flatMap((line) => {
  const found = CUE_ROW.exec(line);
  return found === null ? [] : [found[1]!];
});
const [POP_CUE = ''] = POP_CUES;

// The owner's own names (tests/sim/enemies/glamour.test.ts l.32 to l.37): the land, the rule's cap, the two cards
// whose range the Wisp and the Changeling stand by.
const LAND = 'LA7';
const CAP = 'LandRule.FaeGlamourCap';
const BOLT = 'Single Bolt, Skirmisher';
const SNAP = 'Shell Snap, Splitter';
const [, WISP, CHANGELING] = GLAMOUR_CARRIERS as [string, string, string];
/**
 * Two numbers of this script, not of the game. How far past its card's range a carrier is set down, as a share
 * of the view's width (the owner's own, `put`: "bed.state.view.w / 6"); and the share of its health a landed hit
 * takes, so that it lands and does not kill (the owner's own, l.705: "amount: e.hp / 2").
 */
const PAST = 6;
const HALF = 2;

const at = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: Number.NaN, y: Number.NaN });
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const appearTicks = (bed: Bed): number => bed.ctx.ticks(glamourMeasures().appear);
const stepTicks = (bed: Bed): number => bed.ctx.ticks(glamourMeasures().step);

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

/** A carrier whose copy stands whole. */
interface Whole {
  bed: Bed;
  e: Enemy;
  h: Hazard;
  /** How many events the bed held when the body stood set down: what follows is the copy's time. */
  from: number;
  /** The tick the copy was first there, and the tick it stood whole. */
  began: number;
  whole: number;
}

/** A carrier set down and stepped until its copy stands whole. */
function appeared(name: string): Whole {
  const bed = bedAt();
  const e = put(bed, name);
  const from = bed.events.length;
  let began: number | null = null;
  const most = graceTicks(bed) + appearTicks(bed) + 1;
  for (let i = 0; i <= most; i++) {
    const h = copyOf(bed.state, e);
    if (h && began === null) began = bed.state.clock.tick;
    if (h && began !== null && formed(bed.state, h)) return { bed, e, h, from, began, whole: bed.state.clock.tick };
    bed.step(1);
  }
  throw new Error(`${name}: no whole copy`);
}

/** A cue a session fired: at which event of the bed, on which tick, and whether at an elite form's rate. */
interface Fired { index: number; tick: number; cue: string; low: boolean; event: SimEvent }

/** What a session of its own fires at each event of a bed, the run begun first. */
function heard(events: readonly SimEvent[]): Fired[] {
  const session = new SoundSession();
  session.runBegins(start);
  const out: Fired[] = [];
  events.forEach((event, index) => {
    const moves = session.event(event);
    for (const cue of moves.fire) out.push({ index, tick: event.tick, cue, low: moves.low.includes(cue), event });
  });
  return out;
}

/** What fired after the body stood set down. */
const since = (ride: Whole): Fired[] => heard(ride.bed.events).filter((one) => one.index >= ride.from);

/** THE JUDGE OF THE SILENCE: what a copy's time says against "the false copy appears in silence". */
const faultsOfSilence = (name: string, fired: readonly Fired[]): string[] => fired.map((one) => `${name}: ${one.cue} fires on tick ${one.tick} at ${one.event.type}`);

/** True for the rule's own word of a body's pop. */
const isPopOf = (event: SimEvent, e: Enemy): boolean => event.type === ATTACK_BEAT && event.id === e.id && event.body === e.body && event.attack === GLAMOUR_RULE && event.beat === STRIKE;

/** The ways a copy pops (game-plan/ENEMIES-behaviours.md l.594, l.597). */
const POPPED_BY = ['the rider\'s touch', 'a landed hit on the carrier'] as const;

/** A whole copy popped, and the ride gone on past it through an arrival's grace; the tick of the pop. */
function popped(name: string, by: (typeof POPPED_BY)[number]): { ride: Whole; tick: number; out: unknown } {
  const ride = appeared(name);
  const { bed, e, h } = ride;
  away(bed);
  if (by === POPPED_BY[0]) {
    bed.state.rider.pos = { ...at(h) };
    bed.state.rider.prev = { ...at(h) };
  } else enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: e.hp / HALF, weapon: bed.state.meta.start.loadout.starter, crit: false });
  bed.step(1);
  const tick = bed.state.clock.tick;
  const out = h.own['out'];
  away(bed);
  bed.step(graceTicks(bed));
  return { ride, tick, out };
}

/** The other ends of a copy: what ends it, and the word the rule leaves on the copy (undefined where the frame spends it). */
const OTHER_ENDS = ['the floor ends', 'the carrier dies', 'the step is taken and used'] as const;

function ended(name: string, by: (typeof OTHER_ENDS)[number]): { ride: Whole; out: unknown; spent: boolean } {
  const ride = appeared(name);
  const { bed, e, h } = ride;
  if (by === OTHER_ENDS[0]) {
    away(bed);
    // The owner's own (l.675): the field's answer for a place, none free where it was asked.
    bed.ctx.modules.field.freePlace = (_state, _ctx, p) => ({ x: p.x + e.radius, y: p.y });
    bed.step(1);
  } else if (by === OTHER_ENDS[1]) {
    away(bed);
    enemies.kill(bed.state, bed.ctx, e.id, null);
    bed.step(1);
  } else {
    lure(bed, e);
    bed.step(1);
    expect(glamourStage(e), `${name}: the step begun`).toBe('step');
    bed.step(stepTicks(bed));
  }
  return { ride, out: h.own['out'], spent: h.phase === 'spent' };
}

describe('the false copy of the Fae Glamour appears in silence; its pop has a sound (game-plan/SOUND.md 11.1)', () => {
  it('(A) the plan: the rows stand under their heading with both halves of the sentence, the appearing\'s length is the rule\'s own, and one cue is the pop\'s, with the rule\'s carriers', () => {
    expect(HEAD_AT, 'the heading of what has no sound').toBeGreaterThanOrEqual(0);
    expect(ROWS, 'the rows of the copy\'s appearing').not.toEqual([]);
    for (const row of ROWS) {
      expect(row.i, `line ${row.i + FIRST_LINE} stands under the heading`).toBeGreaterThan(HEAD_AT);
      if (NEXT_HEAD >= 0) expect(row.i, `line ${row.i + FIRST_LINE} stands before the next heading`).toBeLessThan(NEXT_HEAD);
      expect(row.text, `line ${row.i + FIRST_LINE}`).toContain(IN_SILENCE);
      expect(row.text, `line ${row.i + FIRST_LINE}`).toContain(POP_SOUNDS);
      const length = APPEAR.exec(row.text);
      expect(length, `line ${row.i + FIRST_LINE}: the appearing's length`).not.toBeNull();
      expect(Number(length![1]), `line ${row.i + FIRST_LINE}: the appearing's length`).toBe(glamourMeasures().appear);
    }
    expect(POP_CUES, 'the plan\'s row of the pop\'s cue').toHaveLength(ONE);
    const members = PLAN.flatMap((line) => {
      const found = MEMBERS_ROW.exec(line);
      return found === null ? [] : [{ cue: found[1]!, names: found[2]!.split(MEMBERS_JOIN) }];
    });
    expect(members.map((row) => row.cue), 'the row of the cue\'s members').toEqual([POP_CUE]);
    expect([...members[0]!.names].sort(), 'the cue\'s members are the rule\'s carriers').toEqual([...GLAMOUR_CARRIERS].sort());
  });

  it('(B) by the pairing\'s lines: one line of the whole pairing names the rule, the pop\'s cue\'s only line, keyed for any body; a body no line names fires it', () => {
    const named = Object.entries(pairing).flatMap(([cue, lines]) => lines.filter((line) => line.key.split(KEY_JOIN).includes(GLAMOUR_RULE)).map((line) => ({ cue, trigger: line.trigger, key: line.key })));
    const key = [ANY, GLAMOUR_RULE, STRIKE].join(KEY_JOIN);
    expect(named).toEqual([{ cue: POP_CUE, trigger: ATTACK_BEAT, key }]);
    expect(pairing[POP_CUE], `${POP_CUE}: its lines`).toHaveLength(named.length);
    const made = madeFor(ATTACK_BEAT, key, start);
    expect(made, 'an event of today carries the trigger').not.toBeNull();
    expect(heard(made!.events).map((one) => [one.cue, one.low])).toEqual([[POP_CUE, false]]);
  });

  for (const name of GLAMOUR_CARRIERS) {
    it(`(C) ${name}: from its set-down until its copy stands whole, over the appearing's own length, nothing fires`, () => {
      const ride = appeared(name);
      const fired = since(ride);
      const before = heard(ride.bed.events).filter((one) => one.index < ride.from).map((one) => one.cue);
      console.log(`SOUND the glamour's appearing, ${name} (${ride.e.body}): the copy first there on tick ${ride.began}, whole on tick ${ride.whole}; `
        + `${ride.bed.events.length - ride.from} events since the set-down; fired since [${fired.map((one) => one.cue).join(', ')}]; fired at the set-down [${before.join(', ')}]`);
      expect(glamourStage(ride.e)).toBe('copy');
      expect(ride.whole - ride.began, 'the appearing\'s length in ticks').toBe(appearTicks(ride.bed));
      expect(faultsOfSilence(name, fired)).toEqual([]);
    });

    for (const by of POPPED_BY) {
      it(`(C) ${name}: popped by ${by}, the pop's cue fires once, on the tick of the pop, at the rule's own word of the body, and not again`, () => {
        const { ride, tick, out } = popped(name, by);
        const pops = since(ride).filter((one) => one.cue === POP_CUE);
        console.log(`SOUND the glamour's pop, ${name} (${ride.e.body}), by ${by}: the copy's end '${String(out)}' on tick ${tick}; ${POP_CUE} fired on ticks [${pops.map((one) => one.tick).join(', ')}]; `
          + `all that fired since the set-down [${since(ride).map((one) => `${one.tick}:${one.cue}`).join(', ')}]`);
        expect(out).toBe('pop');
        expect(pops.map((one) => [one.tick, one.low])).toEqual([[tick, false]]);
        expect(isPopOf(pops[0]!.event, ride.e), 'fired at the rule\'s own word of this body').toBe(true);
      });
    }

    for (const by of OTHER_ENDS) {
      it(`(C) ${name}: where ${by}, the copy is gone and the pop's cue never fires`, () => {
        const { ride, out, spent } = ended(name, by);
        const fired = since(ride);
        console.log(`SOUND the glamour's other ends, ${name} (${ride.e.body}), ${by}: the copy's end '${String(out)}', spent ${spent}; fired since the set-down [${fired.map((one) => `${one.tick}:${one.cue}`).join(', ')}]`);
        expect(spent, 'the copy is gone').toBe(true);
        expect(out).not.toBe('pop');
        expect(fired.filter((one) => one.cue === POP_CUE)).toEqual([]);
        expect(ride.bed.events.filter((event) => isPopOf(event, ride.e))).toEqual([]);
      });
    }
  }

  it('(D) the judge can say no: fed a ride with a pop, the judge of the silence names the pop\'s cue', () => {
    const [name = ''] = GLAMOUR_CARRIERS;
    const { ride } = popped(name, POPPED_BY[0]);
    const faults = faultsOfSilence(name, since(ride));
    expect(faults.filter((fault) => fault.includes(` ${POP_CUE} fires `))).toHaveLength(ONE);
    expect(faultsOfSilence(name, [])).toEqual([]);
  });

  it('the carriers are found: the tests above stand for each', () => {
    expect(GLAMOUR_CARRIERS).not.toEqual([]);
    expect(POP_CUE).not.toBe('');
  });
});
