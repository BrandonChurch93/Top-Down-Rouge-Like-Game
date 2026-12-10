// Clear ground and a mark that hurts nobody (ENEMIES-behaviours.md l.340, "clear ground not inside the rider
// or a live hazard"; the lead's ruling of Dec 5, 2026, 8:00 AM MT, on the elites' builder's finding of 7:59
// AM MT: an aura's ring is live for its card's Strike and hurts nobody, and ground under it was refused):
// clearAt skips a hazard of effect 'none'; a hazard that hurts, a slow patch and a solid stay as they are.
// No number of the game is typed: the sizes and the times are the cards', the settings' and the bed's.
import { describe, expect, it } from 'vitest';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, HazardEffect, State, Vec } from '../../../src/sim/contract/index';
import { clearAt } from '../../../src/sim/enemies/hand';
import { classOf, num } from '../../../src/sim/enemies/reads';
import { splitter } from '../../../src/sim/enemies/splitter';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

/** A test that reads a pack or plays a made scene. */
const PACK_LIMIT_MS = 60_000;

const SNAP = 'Shell Snap, Splitter';
const SPLIT = 'Split, Splitter on death';
const BODY = { land: 'LA2', name: 'Bramble Pod' };
const ORIGIN: Vec = { x: 0, y: 0 };

/** A live hazard over a disk about a place, with the effect given or (undefined) one that hurts. */
function liveOver(state: State, at: Vec, r: number, effect: HazardEffect | undefined): Hazard {
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a made ring', class: classOf(SNAP), phase: 'live', shape: { kind: 'circle', x: at.x, y: at.y, r },
    liveAt: state.clock.tick, endAt: Number.MAX_SAFE_INTEGER, once: false, raw: 0, own: {},
    ...(effect === undefined ? {} : { effect }),
  });
}

/** A Splitter at the origin, the rider clear of its children's places, killed; where its birth circles lie. */
function birthsUnder(lay: (bed: HandBed, r: number) => void): Vec[] {
  const bed = makeHandBed([splitter]);
  const offset = num(SPLIT, 'childOffset_L');
  bed.rider({ x: num(SNAP, 'range_L') + offset + offset, y: 0 });
  const e = bed.put(BODY.land, BODY.name, 'regular', ORIGIN);
  // The ring covers every place a child can take: the children's circle and a body's width past it.
  lay(bed, offset + offset + e.radius);
  bed.kill(e);
  return bed.state.hazards.filter((h) => h.own['hand'] === 'splitter.birth').map((h) => {
    if (h.shape.kind !== 'circle') throw new Error('A birth circle is a disk');
    return { x: h.shape.x, y: h.shape.y };
  });
}

describe('clearAt: ground under a live hazard that does nothing is clear', () => {
  it('a live hazard of effect \'none\' closes no ground; one that hurts, a slow patch and a solid close it as before', { timeout: PACK_LIMIT_MS }, () => {
    const answers = ([undefined, 'none', 'slow', 'solid'] as const).map((effect) => {
      const bed = makeHandBed([splitter]);
      const r = bed.data.number('enemy_fodder_body_radius_L');
      // Far from the rider: his own body closes no ground here.
      const at: Vec = { x: bed.state.rider.pos.x + bed.state.view.w, y: bed.state.rider.pos.y };
      expect(clearAt(bed.state, bed.ctx, at, r), 'bare ground').toBe(true);
      liveOver(bed.state, at, r + r, effect);
      return clearAt(bed.state, bed.ctx, at, r);
    });
    expect(answers).toEqual([false, true, false, false]);
  });

  it('a hazard of effect \'none\' in its tell or spent closes none either, as before', { timeout: PACK_LIMIT_MS }, () => {
    for (const phase of ['tell', 'spent'] as const) {
      const bed = makeHandBed([splitter]);
      const r = bed.data.number('enemy_fodder_body_radius_L');
      const at: Vec = { x: bed.state.rider.pos.x + bed.state.view.w, y: bed.state.rider.pos.y };
      liveOver(bed.state, at, r + r, 'none').phase = phase;
      expect(clearAt(bed.state, bed.ctx, at, r), phase).toBe(true);
    }
  });

  it('a Splitter\'s children under a live ring of effect \'none\' are born where they are without the ring; under one that hurts they are not', { timeout: PACK_LIMIT_MS }, () => {
    const bare = birthsUnder(() => undefined);
    expect(bare.length).toBeGreaterThan(0);
    expect(birthsUnder((bed, r) => void liveOver(bed.state, ORIGIN, r, 'none'))).toEqual(bare);
    // The scene is one: the same ring, hurting, moves or skips them.
    expect(birthsUnder((bed, r) => void liveOver(bed.state, ORIGIN, r, undefined))).not.toEqual(bare);
  });
});
