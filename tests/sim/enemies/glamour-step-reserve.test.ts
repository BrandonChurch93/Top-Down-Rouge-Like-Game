// O559's rest, built: the reservation of a Fae Glamour step (game-plan/ENEMIES-behaviours.md l.595, "Otherwise
// reserve the ordinary attack place and lock the copy's current ground point for a separate `GlamourStep` ...
// The reservation prevents a new same-kind tell until this attempt cancels or the true tell starts and its
// normal `StartGap` runs"; l.597, "Freeze pauses a regular or elite's step at its current pose and progress";
// the lead's yes of Dec 12, 2026, 4:09 PM MT, en93 (2)).
//
// THE CLAUSE BY ITS PARTS, a test each (src/sim/enemies/index.ts, stepHolds, stepOver, startAnew):
//  1. "prevents a new same-kind tell": through a step, however long a Freeze holds it, no other body of the
//     behaviour takes a place of the land, though the behaviour's own cap has room for it.
//  2. "or the true tell starts and its normal `StartGap` runs": the other body takes its place no sooner
//     than StartGap after the true tell began, and takes it then.
//  3. "until this attempt cancels": a step that a Root cuts short, of a carrier that cannot act then (l.597,
//     "Try the plain attack from there with its full warning if legal and the carrier can act; otherwise
//     release the reserved place"), ends the reservation on that tick, with no StartGap of its own; the
//     other body takes its place on the very tick.
// The lesson's case (the cap of one) is floor reader 9's file beside this one (glamour-reservation.test.ts),
// its expected fail turned into a plain test in the same head.
//
// THE TEST'S HANDS, no number of the game: two Gloam Hounds outside a lesson's beat, set down as the file
// beside this one sets them (the first out of its card's range, the knight looking away; the second in the
// card's reach, held from the start as the weapons write a Freeze, Enemy.stunUntil, and let go when the hold
// is laid on the first); the hold, of the weapons' own Freeze length; the Root, as the weapons write one
// (sharedStatus, rootUntil); and for the carrier that cannot act the contract's own word, as a boss writes it
// (Enemy.holdAttackUntil; src/sim/enemies/index.ts, heldBack: "holds the body back from a new tell"). What
// is read of the second is its place of the land (`ai.place`, the module's own key), since a place is what a
// tell and a step of its own both begin with.
import { describe, expect, it, vi } from 'vitest';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { GLAMOUR_CARRIERS, copyOf, formed, glamourMeasures, glamourStage } from '../../../src/sim/enemies/glamour';
import { inLesson, keysOf } from '../../../src/sim/enemies/hand';
import { planNumber, startGapS, warningBudget } from '../../../src/sim/enemies/plan';
import { VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT: "at least 240,000 for a test that rides the real loop"). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 'LA7';
const HOUND = GLAMOUR_CARRIERS[0]!;

/**
 * What the scene does to the first Hound: held at its whole copy (no step: the control); held in its step;
 * or held in its step, rooted so that the step is cut short at the thaw, and held back from a new tell so
 * that it cannot act where the step ends.
 */
type Kind = 'copy' | 'lands' | 'cut';

interface Seen {
  /** The behaviour's cap and the land's places while the scene ran, by the plan's own names. */
  cap: number;
  places: number;
  lesson: boolean;
  /** StartGap, in ticks of the bed. */
  gapTicks: number;
  /** The tick the first Hound's step began and the tick it was over; null when the scene saw none. */
  stepFrom: number | null;
  stepTo: number | null;
  /** The first Hound on the tick its step was over: where its card stood. */
  after: string | null;
  /** The tick the second Hound was let go. */
  freed: number | null;
  /** The ticks the second Hound took a place of the land, and what it began with it: a tell or a step of its own. */
  took: number[];
  with: string[];
}

const placed = (e: Enemy): boolean => e.ai['place'] !== undefined;

/**
 * Two Gloam Hounds of one card outside a lesson's beat. The scene is over when the second has taken a place
 * after the first's step was over (the control: when it has taken one), and by the level's own length at
 * the latest.
 */
function scene(kind: Kind): Seen {
  const bed: Bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land: Number(LAND.replace(/\D/g, '')) };
  bed.state.rider.facing = -1;
  bed.state.rider.dir = { x: -1, y: 0 };
  const rider = bed.state.rider.pos;
  const body = bodyId(bed.data, LAND, HOUND);
  const card = bodyDef(bed.data, body, 'regular').cards[0]!;
  const far = card.rangeL + bed.state.view.w / 6;
  const a = bed.put(body, 'regular', { x: rider.x + far, y: rider.y });
  // The second, halfway between the card's nearest and farthest reach, on the knight's other side.
  const b = bed.put(body, 'regular', { x: rider.x - (card.minL + card.rangeL) / 2, y: rider.y });
  b.stunUntil = Number.MAX_SAFE_INTEGER;
  const gapTicks = bed.ctx.ticks(startGapS());
  const stepTicks = bed.ctx.ticks(glamourMeasures().step);
  const freezeTicks = bed.ctx.ticks(bed.data.number('status_freeze_s'));
  const limit = bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS);
  const out: Seen = {
    cap: planNumber('cut_in_active_cap'), places: warningBudget(bed.state.meta.level.land), lesson: inLesson(bed.state), gapTicks,
    stepFrom: null, stepTo: null, after: null, freed: null, took: [], with: [],
  };
  const whole = (e: Enemy): boolean => {
    const h = copyOf(bed.state, e);
    return h !== undefined && formed(bed.state, h);
  };
  let had = false;
  for (let i = 0; i < limit; i++) {
    const before = glamourStage(a);
    bed.step(1);
    const tick = bed.state.clock.tick;
    const stage = glamourStage(a);
    if (stage === 'step' && before !== 'step') out.stepFrom = tick;
    if (out.freed === null && (kind === 'copy' ? stage === 'copy' && whole(a) : stage === 'step')) {
      out.freed = tick;
      a.stunUntil = tick + freezeTicks;
      // The Root outlasts the hold, so that the thaw finds the body rooted in its step (l.597); the word that
      // holds it back from a new tell stands as long, so that it begins no plain card where the step ends.
      if (kind === 'cut') {
        sharedStatus(a).rootUntil = tick + freezeTicks + stepTicks;
        a.holdAttackUntil = tick + freezeTicks + stepTicks;
      }
      b.stunUntil = 0;
    }
    if (before === 'step' && stage !== 'step') {
      out.stepTo = tick;
      out.after = String(keysOf(a).st);
    }
    const has = placed(b);
    if (has && !had) {
      out.took.push(tick);
      out.with.push(glamourStage(b) === 'step' ? 'a step of its own' : `a card at '${String(keysOf(b).st)}'`);
      if (kind === 'copy' || out.stepTo !== null) break;
    }
    had = has;
  }
  enemies.remove(bed.state, bed.ctx, a.id, 'silent');
  enemies.remove(bed.state, bed.ctx, b.id, 'silent');
  return out;
}

const kept = new Map<Kind, Seen>();
function seen(kind: Kind): Seen {
  const had = kept.get(kind);
  if (had) return had;
  const s = scene(kind);
  kept.set(kind, s);
  return s;
}

const lineOf = (s: Seen): string =>
  `cap ${s.cap}, places ${s.places}, StartGap ${s.gapTicks} ticks; the first's step ran from tick ${s.stepFrom} to ${s.stepTo} and it stood at '${s.after}' then; the second was let go at tick ${s.freed} and took a place at tick ${s.took.join(', ') || 'none'} (${s.with.join(', ') || 'nothing'})`;

describe("Fae Glamour, the reservation of a step outside a lesson's beat (ENEMIES-behaviours.md l.595, l.597; O559)", () => {
  it('the bed: no lesson runs, and the cap of the behaviour and the places of the land each have room for a second', () => {
    const s = seen('copy');
    expect(s.lesson).toBe(false);
    expect(s.cap).toBeGreaterThan([HOUND].length);
    expect(s.places).toBeGreaterThan([HOUND].length);
  });

  it('the second Hound is ready: with the first held at its whole copy, before any step, it takes a place', () => {
    const s = seen('copy');
    console.log(`O559 reserve, the control: ${lineOf(s)}`);
    expect(s.stepFrom).toBeNull();
    expect(s.freed).not.toBeNull();
    expect(s.took).toHaveLength([HOUND].length);
  });

  it('through a step that a Freeze holds past StartGap no other body of the behaviour takes a place, though the cap has room (l.595, "prevents a new same-kind tell")', () => {
    const s = seen('lands');
    console.log(`O559 reserve, the step held by a Freeze: ${lineOf(s)}`);
    expect(s.stepFrom).not.toBeNull();
    expect(s.stepTo).not.toBeNull();
    expect(s.stepTo! - s.stepFrom!).toBeGreaterThan(s.gapTicks);
    expect(s.freed).toBe(s.stepFrom);
    expect(s.took.filter((tick) => tick < s.stepTo!)).toEqual([]);
  });

  it('the true tell begins as the step lands, and the other body takes its place StartGap after it and no sooner (l.595, "the true tell starts and its normal `StartGap` runs")', () => {
    const s = seen('lands');
    expect(s.after).toBe('tell');
    expect(s.took).toHaveLength([HOUND].length);
    expect(s.took[0]).toBe(s.stepTo! + s.gapTicks);
  });

  it('a step that a Root cuts short, of a carrier that cannot act, ends the reservation on that tick: the other body takes its place then, with no StartGap after it (l.595, "until this attempt cancels"; l.597)', () => {
    const s = seen('cut');
    console.log(`O559 reserve, the step cut short by a Root at the thaw, the carrier held back from a new tell: ${lineOf(s)}`);
    expect(s.stepFrom).not.toBeNull();
    expect(s.stepTo! - s.stepFrom!).toBeGreaterThan(s.gapTicks);
    expect(s.after).toBe('move');
    expect(s.took).toEqual([s.stepTo]);
  });
});
