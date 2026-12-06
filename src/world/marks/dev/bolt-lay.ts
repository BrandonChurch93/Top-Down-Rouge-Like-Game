// A BENT BOLT OF THREE PIECES, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'bolt'`): the
// sheet of a bolt of several pieces painted as ONE line (bolt-one.ts; the lead's rulings of Dec 6, 2026,
// 12:29 PM MT, point 3, and 1:00 PM MT, point 5; his rule of Dec 5, 2026, 3:56 AM MT, point 3: "a dev lay
// that hands the word by hand").
//
// No rules of this head lay a bolt in pieces (the writer of Hazard.pieceOf is not on it), so the page lays
// one by hand: three round-ended pieces (capsules) end to end, each a hazard of its own in its tell, as wide
// as the Marksman's bolt (card M1, read by name), its mark the kind `boltLine`. As the scene builder says
// the game's pieces stand (his words of Dec 6, 2026, 2:01 PM MT, STATED): every piece's tell began at one
// tick, and each goes live later along the line, so in one picture the pieces carry UNLIKE shares of their
// tells, the far one the least; a piece that is live is no longer listed on the ground (`flown`: so many
// of the first pieces are not laid at all: the bolt's own body, which this page does not draw, is there).
// How long the pieces are, how the line bends and how far apart the pieces go live are the page's own and
// no number of the game. No strength is written: the page runs no rules and hurts nobody.
//
// A dev tool: no file of the game reads it. It types no number of the game.
import { kitCard, kitCardNumber } from '../../../data/kit-cards';
import { settingNumber } from '../../../data/index';
import { addHazard } from '../../../sim/contract/index';
import type { AnyShape, State, Vec } from '../../../sim/contract/index';

/**
 * The page's own: the way of the first piece in a wide and in an upright window, in turns from 3 o'clock
 * clockwise on the screen; how far the way turns at each joint, in turns (a middling bend, then a sharp
 * one); how long each piece's middle line is, in the window's shorter side; and how much later than the
 * piece before it a piece goes live, a share of the tell.
 */
export const BOLT = { wayWide: -0.02, wayTall: 0.19, turns: [0.11, -0.3], long: [0.3, 0.24, 0.27], later: 0.12 } as const;

/** How many places the bolt's list holds: the mouth, each joint, the tip. */
export const BOLT_PLACES = BOLT.long.length + 1;

export interface BoltAsk {
  /** The middle of the bolt's second piece. */
  mid: Vec;
  /** The window's shorter side, in L. */
  short: number;
  /** A wide window; else an upright one. */
  wide: boolean;
  /** The tick of the still. */
  tick: number;
  /** The share of the FIRST piece's tell that is run at the still (0 to 1). */
  share: number;
  /** How many of the first pieces are flown: live, and so not on the ground. */
  flown: number;
  /** False: nothing is laid (the floor alone); the places are said all the same. */
  lay: boolean;
}

/** The list as the scene hands it (WorldItem.boltPath): the mouth, each joint once, the tip; and the half breadth. */
export interface BoltLaid { places: Vec[]; half: number }

/** Lay the bolt into a state and say its list. */
export function layBolt(state: State, ask: BoltAsk): BoltLaid {
  const half = kitCardNumber('M1', 'Tell', 'wide_L') / 2;
  const hz = settingNumber('sim_step_hz');
  const run = Math.max(1, Math.round(settingNumber('marksman.fan.tell_s') * hz));
  const later = Math.max(1, Math.round(run * BOLT.later));
  const share = ask.share > 0 ? (ask.share < 1 ? ask.share : 1) : 0;
  const began = ask.tick - Math.round(run * share);
  // The ends of the pieces' middle lines, from the first: the ways turn at each joint.
  let way = (ask.wide ? BOLT.wayWide : BOLT.wayTall) * Math.PI * 2;
  const ends: Vec[] = [{ x: 0, y: 0 }];
  BOLT.long.forEach((long, k) => {
    if (k > 0) way += BOLT.turns[k - 1]! * Math.PI * 2;
    const last = ends[ends.length - 1]!;
    ends.push({ x: last.x + Math.cos(way) * long * ask.short, y: last.y + Math.sin(way) * long * ask.short });
  });
  // The second piece's middle at the place asked.
  const off = { x: ask.mid.x - (ends[1]!.x + ends[2]!.x) / 2, y: ask.mid.y - (ends[1]!.y + ends[2]!.y) / 2 };
  for (const e of ends) { e.x += off.x; e.y += off.y; }
  if (ask.lay) {
    for (let k = Math.max(0, ask.flown); k < BOLT.long.length; k++) {
      const a = ends[k]!;
      const b = ends[k + 1]!;
      const shape: AnyShape = { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: half };
      const liveAt = began + run + k * later;
      addHazard(state, {
        ownerId: -1, owner: 'boss', attack: kitCard('M1').name, class: 'Hit', phase: 'tell',
        shape, tellAt: began, liveAt, endAt: liveAt + run, once: true, own: {},
        mark: { kind: 'boltLine', shape: { ...shape }, from: began },
      });
    }
  }
  // The list's two outer places lie the half breadth beyond the outer pieces' middle lines: the mouth and the tip.
  const out = (from: Vec, to: Vec): Vec => {
    const d = Math.hypot(to.x - from.x, to.y - from.y);
    return { x: to.x + ((to.x - from.x) / d) * half, y: to.y + ((to.y - from.y) / d) * half };
  };
  const n = ends.length;
  return { places: [out(ends[1]!, ends[0]!), ...ends.slice(1, n - 1).map((e) => ({ ...e })), out(ends[n - 2]!, ends[n - 1]!)], half };
}
