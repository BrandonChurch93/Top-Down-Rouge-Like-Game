// The walls and the elites' marks (game-plan/ENEMIES-elites.md l.20): "danger marks and projectiles clip
// strictly at solid boundary walls (plus LA4 Sand Ridges for floor-level shots), never at field pillars".
// Asked of every card of the sixteen that lays a shot or a strip: a wall on the line of its first such mark
// ends that mark there and no other; a pillar there ends nothing; a solid laid for a time that stops shots
// (the Sand Ridge, CONTRACT 3 S1) ends a shot and no strip. Every place is made of what the card itself laid
// on a ride with no wall; no size is typed.
// A GATE IS AS THE WALL (row O1084; the lead's order of Dec 4, 2026, 5:52 AM MT). The plan: l.20 above ends a
// shot and a mark at "solid boundary walls"; BALANCE-feel.md l.307 lays "permanent NPC-only barred perimeter
// gates ... solid to the knight and ordinary enemies" in the line of those walls ("centred on its four
// walls") and lets a Plunderer alone pass; it names no shot and no mark that goes through one. The contract's
// table (src/sim/contract/solids.ts SOLID_STOPS, the lead's PICK of Dec 3, 2026, 10:49 PM MT) reads the gate
// by the wall's row, and its words stopsShot and clipsMark are what the hand asks: no class named by hand.
import { describe, expect, it, vi } from 'vitest';
import { GATE_PASSER } from '../../../../src/sim/contract/index';
import type { Barrier, Solid, Vec } from '../../../../src/sim/contract/index';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import type { Card } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, NEVER, runOut } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The clock's limit of each test that rides a gate (a bed, not the real loop). No rule reads it. */
const LIMIT_MS = 60_000;

const probe = makeEliteBed('Ironclad Captain');
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const formOf = (c: Card): 'shot' | 'strip' | null => {
  const forms = c.acts.flatMap((a) => a.marks.map((m) => m.form));
  return forms.includes('shot') ? 'shot' : forms.includes('strip') ? 'strip' : null;
};
const cards = all.filter((c) => formOf(c) !== null);

/**
 * One mark of the form on one ride: its line (a shot's own, a strip's lane), the length it was drawn with in
 * its tell, how far along the line it ever reached while it was live, and the last tick it was seen on.
 */
interface Line {
  o: Vec; u: Vec; len: number; r: number; laidLen: number; flew: number; last: number; shot: boolean;
  /** How long the line of the printed footprint (Hazard.mark) was when the mark was last seen; null: it holds none. */
  mark: number | null;
}
interface Ride { lines: Line[]; bed: EliteBed }

/** The places a rider may stand for a card to begin, of the card's own numbers. */
function riderSpots(heading: string): Vec[] {
  const n = (k: string): number => (eliteHas(heading, k) ? eliteNumber(heading, k) : 0);
  const mid = half(n('rangeFrom_L') + n('range_L'));
  return [{ x: mid, y: 0 }, { x: n('range_L'), y: 0 }, { x: half(n('range_L')), y: 0 }, { x: half(n('range_L')), y: half(n('range_L')) }];
}

/**
 * Play the card once from the first of its places that begins it; `lay` sets the field before it begins, or,
 * with `late`, on the tick it began: after its lock, its marks laid whole.
 */
function ride(card: Card, form: 'shot' | 'strip', lay?: (bed: EliteBed) => void, late = false): Ride {
  for (const at of riderSpots(card.heading)) {
    const bed = makeEliteBed(card.elite);
    bed.state.field.solids = [];
    delete bed.state.field.barriers;
    if (!late) lay?.(bed);
    bed.rider(at.x, at.y);
    const index = bed.cards.findIndex((c) => c.heading === card.heading);
    const bag = bed.bag();
    bag.cds = bag.cds.map((_, i) => (i === index ? 0 : NEVER));
    bed.step();
    if (bag.card !== index) continue;
    if (late) lay?.(bed);
    bag.cds = bag.cds.map(() => NEVER);
    const seen = new Map<number, Line>();
    const out: Ride = { lines: [], bed };
    const note = (): void => {
      for (const h of bed.hazards()) {
        // A shot is the ground its disk sweeps, a capsule; a strip is the contract's box (BUILD-36; row O785).
        if (h.own['form'] !== form) continue;
        const s = h.shape;
        if (s.kind !== (form === 'shot' ? 'capsule' : 'box')) continue;
        // The two ends of its middle line and its half width: a capsule's two points, a box's middle less and
        // plus its half vector.
        const c = s.kind === 'capsule' ? s : s.kind === 'box' ? { x0: s.x - s.hx, y0: s.y - s.hy, x1: s.x + s.hx, y1: s.y + s.hy, r: s.w } : null;
        if (c === null) continue;
        let line = seen.get(h.id);
        if (!line) {
          const mid = Math.hypot(c.x1 - c.x0, c.y1 - c.y0);
          const m = h.own['m'] as { k: string; x?: number; y?: number; ux?: number; uy?: number; len?: number; r?: number };
          // A shot says its own line; a strip's is its lane as laid (on the control ride: the whole lane), from
          // its box's first end to its second, square at both. A shot's shape is the ground its disk sweeps (the
          // manager's BUILD-28, 2d): its two points are where the disk's middle is, and its length is how far
          // that middle goes.
          const shot = m.k === 'sweep';
          const u = shot ? { x: m.ux!, y: m.uy! } : { x: (c.x1 - c.x0) / mid, y: (c.y1 - c.y0) / mid };
          const o = shot ? { x: m.x!, y: m.y! } : { x: c.x0, y: c.y0 };
          const laidLen = (c.x1 - o.x) * u.x + (c.y1 - o.y) * u.y;
          line = { o, u, len: shot ? m.len! : laidLen, r: shot ? m.r! : c.r, laidLen, flew: 0, last: 0, shot, mark: null };
          seen.set(h.id, line);
          out.lines.push(line);
        }
        if (h.phase === 'live') for (const p of [{ x: c.x0, y: c.y0 }, { x: c.x1, y: c.y1 }]) line.flew = Math.max(line.flew, (p.x - line.o.x) * line.u.x + (p.y - line.o.y) * line.u.y);
        line.last = bed.state.clock.tick;
        const printed = h.mark?.shape;
        // A shot's printed line is a capsule, its length between its two points; a strip's is the card's
        // rectangle as the contract's box, whose length is twice its half vector.
        line.mark = !printed ? null : printed.kind === 'capsule' ? Math.hypot(printed.x1 - printed.x0, printed.y1 - printed.y0) : printed.kind === 'box' ? Math.hypot(printed.hx, printed.hy) + Math.hypot(printed.hx, printed.hy) : null;
      }
    };
    note();
    runOut(bed, index, note);
    return out;
  }
  throw new Error(`no place of the card's own numbers begins ${card.heading}`);
}

const along = (l: Line, d: number): Vec => ({ x: l.o.x + l.u.x * d, y: l.o.y + l.u.y * d });
/** A solid of a class on a line's middle, as wide as the mark. A gate names who passes it, as the contract lays one. */
const solidOn = (l: Line, cls: Solid['class']): Solid => ({ id: 0, class: cls, shape: { kind: 'circle', ...along(l, half(l.len)), r: l.r }, ...(cls === 'gate' ? { passableBy: GATE_PASSER } : {}) });
/** True when a line meets the solid set on another line's middle: a strip by its centre line, a shot by its disk. */
const meets = (l: Line, on: Line): boolean => {
  const c = along(on, half(on.len));
  const t = Math.min(l.len, Math.max(0, (c.x - l.o.x) * l.u.x + (c.y - l.o.y) * l.u.y));
  const p = along(l, t);
  return Math.hypot(c.x - p.x, c.y - p.y) < on.r + (l.shot ? l.r : 0);
};
/**
 * True when the solid set on a line's middle stands on the sight of the card that laid it: on the line from the
 * body's middle to the rider's. Such a card does not begin behind a wall or, a shot, behind a thing that stops
 * shots (./sight.test.ts; the manager's BUILD-31, item 7c), so what cuts its mark can only rise after its lock.
 */
const onSight = (card: Card, r: Ride, on: Line): boolean => {
  if (!card.sight) return false;
  const from = r.bed.e.pos;
  const to = r.bed.state.rider.pos;
  const d = Math.hypot(to.x - from.x, to.y - from.y);
  const u = { x: (to.x - from.x) / d, y: (to.y - from.y) / d };
  const c = along(on, half(on.len));
  const t = Math.min(d, Math.max(0, (c.x - from.x) * u.x + (c.y - from.y) * u.y));
  return Math.hypot(c.x - (from.x + u.x * t), c.y - (from.y + u.y * t)) < on.r;
};
/**
 * How far a mark goes before a solid as wide as itself set on its line's middle: a strip as far as its centre
 * line is open (the pick of play.ts `openTo`); a shot as far as its disk's middle goes before the disk first
 * meets it (the manager's BUILD-28, 2e).
 */
const cutAt = (l: Line): number => half(l.len) - l.r - (l.shot ? l.r : 0);
const barrierOn = (l: Line, stopsShots: boolean): Barrier => ({ id: 0, class: 'barrier', shape: { kind: 'circle', ...along(l, half(l.len)), r: l.r }, until: NEVER, owner: 'field', ...(stopsShots ? { stopsShots } : {}) });

describe('the elites\' shots and strips at a wall (ENEMIES-elites.md l.20)', () => {
  it('the cards that lay a shot or a strip are found, of both kinds', () => {
    expect(cards.filter((c) => formOf(c) === 'shot').length).toBeGreaterThan(0);
    expect(cards.filter((c) => formOf(c) === 'strip').length).toBeGreaterThan(0);
  });

  for (const card of cards) {
    const form = formOf(card)!;
    const name = card.heading.slice(0, card.heading.indexOf(','));

    it.each(['wall', 'gate'] as const)(`${name} (${form}): a %s on its first ${form}'s line ends that one there and no other`, (cls) => {
      const open = ride(card, form);
      expect(open.lines.length, `a ${form} is laid as ${form === 'shot' ? 'a capsule' : 'the contract\'s box'}`).toBeGreaterThan(0);
      const first = open.lines[0]!;
      expect(first.laidLen).toBeCloseTo(first.len);
      expect(first.flew).toBeCloseTo(first.len);
      // A shot's printed line is the ground its disk sweeps, and ends where the shot will; a strip's printed
      // footprint is its card's rectangle, square at both ends, as long as the lane (the lead's order of Dec 3,
      // 2026, 5:27 PM MT, point 1).
      expect(first.mark).toBeCloseTo(first.len);
      // A wall on the card's own sight keeps it from beginning: there the wall rises once the card has locked.
      const late = onSight(card, open, first);
      const walled = ride(card, form, (bed) => { bed.state.field.solids = [solidOn(first, cls)]; }, late);
      const cut = walled.lines[0]!;
      // It reaches as far as it is open and no farther, in its tell as in its flight; a shot is over there. A
      // mark laid before the wall rose was laid whole.
      expect(cut.laidLen).toBeCloseTo(late ? first.len : cutAt(first));
      expect(cut.flew).toBeCloseTo(cutAt(first));
      if (form === 'shot') expect(cut.last).toBeLessThan(first.last);
      // The printed footprint ends where the mark does.
      expect(cut.mark).toBeCloseTo(cutAt(first));
      // The others of the cast go as they went ("clipped individually", l.143, l.341). What waits on the
      // first's clean travel is not laid (the Split-Orb's pair, l.286); where the count is kept, none meets that wall.
      expect(walled.lines.length).toBeLessThanOrEqual(open.lines.length);
      if (walled.lines.length === open.lines.length) {
        walled.lines.forEach((l, i) => {
          if (i === 0) return;
          expect(meets(open.lines[i]!, first), `mark ${i} stands clear of the wall on the first's line`).toBe(false);
          expect(l.flew, `mark ${i}`).toBeCloseTo(open.lines[i]!.flew);
          expect(l.last, `mark ${i}`).toBe(open.lines[i]!.last);
        });
      }
    }, LIMIT_MS);

    it(`${name} (${form}): a pillar there ends nothing; a solid laid for a time ends a shot when it says so, and never a strip`, () => {
      const open = ride(card, form);
      expect(open.lines.length, `a ${form} is laid as ${form === 'shot' ? 'a capsule' : 'the contract\'s box'}`).toBeGreaterThan(0);
      const first = open.lines[0]!;
      const same = (r: Ride): void => {
        expect(r.lines.length).toBe(open.lines.length);
        r.lines.forEach((l, i) => {
          expect(l.laidLen, `mark ${i}`).toBeCloseTo(open.lines[i]!.laidLen);
          expect(l.flew, `mark ${i}`).toBeCloseTo(open.lines[i]!.flew);
          expect(l.last, `mark ${i}`).toBe(open.lines[i]!.last);
        });
      };
      for (const cls of ['small', 'medium', 'long', 'pillar'] as const) same(ride(card, form, (bed) => { bed.state.field.solids = [solidOn(first, cls)]; }));
      same(ride(card, form, (bed) => { bed.state.field.barriers = [barrierOn(first, false)]; }));
      // A thing that stops shots on a shot card's own sight keeps it from beginning, as a wall does.
      const ridge = ride(card, form, (bed) => { bed.state.field.barriers = [barrierOn(first, true)]; }, form === 'shot' && onSight(card, open, first));
      if (form === 'strip') same(ridge);
      else expect(ridge.lines[0]!.flew).toBeCloseTo(cutAt(first));
    });
  }

  it('Sunburst Split-Orb: an orb that a wall or a Sand Ridge stopped splits into nothing (l.286)', () => {
    const card = cards.find((c) => c.heading.startsWith('Sunburst Split-Orb'))!;
    const open = ride(card, 'shot');
    expect(open.lines.length).toBeGreaterThan(1);
    const orb = open.lines[0]!;
    // The orb flies down the card's own sight, so what stops it rises after the lock (./sight.test.ts).
    expect(onSight(card, open, orb)).toBe(true);
    expect(ride(card, 'shot', (bed) => { bed.state.field.solids = [solidOn(orb, 'wall')]; }, true).lines.length).toBe(1);
    expect(ride(card, 'shot', (bed) => { bed.state.field.solids = [solidOn(orb, 'gate')]; }, true).lines.length).toBe(1);
    expect(ride(card, 'shot', (bed) => { bed.state.field.barriers = [barrierOn(orb, true)]; }, true).lines.length).toBe(1);
    expect(ride(card, 'shot', (bed) => { bed.state.field.solids = [solidOn(orb, 'pillar')]; }).lines.length).toBe(open.lines.length);
  });

  it('a ridge that rises while a shot flies shortens it (ENEMIES-behaviours.md l.564)', () => {
    const card = cards.find((c) => c.heading.startsWith('Crystal Hail Fan'))!;
    const open = ride(card, 'shot');
    const first = open.lines[0]!;
    // Raised on the first tick the shot is live: the line was warned whole and the flight ends at the ridge.
    let raised = false;
    const risen = ride(card, 'shot', (bed) => {
      const step = bed.step;
      bed.step = (n, each) => step(n, () => {
        if (!raised && bed.hazards().some((h) => h.own['form'] === 'shot' && h.phase === 'live')) {
          bed.state.field.barriers = [barrierOn(first, true)];
          raised = true;
        }
        each?.();
      });
    });
    expect(raised).toBe(true);
    expect(risen.lines[0]!.laidLen).toBeCloseTo(first.len);
    expect(risen.lines[0]!.flew).toBeCloseTo(cutAt(first));
    expect(risen.lines[0]!.last).toBeLessThan(first.last);
    // "Can only become shorter": the printed line ends at the ridge from the tick it rose.
    expect(risen.lines[0]!.mark).toBeCloseTo(cutAt(first));
  });

  // A wall on a LATER mark's line (row O4220): that one ends there and no other ("clipped individually", l.143,
  // l.341). Asked of every card of the form on every later mark of its open ride, where the cast keeps its
  // count with the wall there. A cast that lays fewer is not asked: what waits on a clean travel (l.286), and
  // a card that a wall on its own sight keeps from going on.
  it.each(['shot', 'strip'] as const)('a wall or a gate on a later %s\'s line ends that one there and no other, on every card that keeps its count', (form) => {
    let asked = 0;
    for (const card of cards.filter((c) => formOf(c) === form)) {
      const name = card.heading.slice(0, card.heading.indexOf(','));
      const open = ride(card, form);
      for (const cls of ['wall', 'gate'] as const) {
        open.lines.forEach((on, i) => {
          if (i === 0) return;
          // A wall on the card's own sight rises once the card has locked, as in the first case.
          const late = onSight(card, open, on);
          const walled = ride(card, form, (bed) => { bed.state.field.solids = [solidOn(on, cls)]; }, late);
          expect(walled.lines.length, `${name}, a ${cls} on mark ${i}`).toBeLessThanOrEqual(open.lines.length);
          if (walled.lines.length !== open.lines.length) return;
          asked += 1;
          walled.lines.forEach((l, j) => {
            const o = open.lines[j]!;
            const say = `${name}, a ${cls} on mark ${i}: mark ${j}`;
            if (j !== i) {
              // The others stand clear of it and go as they went.
              expect(meets(o, on), say).toBe(false);
              expect(l.laidLen, say).toBeCloseTo(o.laidLen);
              expect(l.flew, say).toBeCloseTo(o.flew);
              expect(l.last, say).toBe(o.last);
              return;
            }
            // The one it stands on reaches as far as it is open, in its tell, in its flight and in its printed
            // footprint; a shot is over there. A mark laid before the wall rose was laid whole.
            expect(l.laidLen, say).toBeCloseTo(late ? o.laidLen : cutAt(on));
            expect(l.flew, say).toBeCloseTo(cutAt(on));
            if (form === 'shot') expect(l.last, say).toBeLessThan(o.last);
            expect(l.mark, say).toBeCloseTo(cutAt(on));
          });
        });
      }
    }
    // Some cast of the form was asked: the case passes on nothing otherwise.
    expect(asked, `casts of a ${form} card asked with a wall on a later mark`).toBeGreaterThan(0);
  }, LIMIT_MS);
});
