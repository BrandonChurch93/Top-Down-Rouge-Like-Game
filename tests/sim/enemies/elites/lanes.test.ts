// The reach of the elites' lanes (the lead's pick of Dec 3, 2026, 6:22 AM MT, until the manager rules; the
// manager's BUILD-26, point 2a): a lane, a strip, a lash and a shot's line reach no farther than the card's
// length and nothing behind its origin. The cards' own words: game-plan/ENEMIES-elites.md l.111, l.442
// "hurtbox clipped inside lane"; l.521 "strictly inside the four bars"; l.86, l.440 "anchored at his boots".
// A shot is a round disk whose EDGE travels the length (l.143 "two 0.24 L Hit disks travel ... up to 5.20 L").
// Asked of every card of the sixteen that lays such a mark, in its tell and on every tick it is live: the
// rider standing on the far point at the card's length is touched; one standing clear of that point by less
// than the mark's own half width is not, nor one standing as far behind the origin. Every place is made of
// what the card itself says; no size is typed.
import { describe, expect, it } from 'vitest';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { shapeTouchesRider } from '../../../../src/sim/rider/geometry';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import type { Card } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, NEVER, runOut } from './bed';
import type { EliteBed } from './bed';

const FORMS = ['rush', 'lash', 'strip', 'shot'] as const;
type LaneForm = (typeof FORMS)[number];
const probe = makeEliteBed('Ironclad Captain');
const hurt = probe.data.number('rider_hurt_radius_L');
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const formsOf = (c: Card): LaneForm[] => FORMS.filter((f) => c.acts.some((a) => a.marks.some((m) => m.form === f)));
const cards = all.filter((c) => formsOf(c).length > 0);

/** One mark as its card words it, and what a ride showed of it. */
interface Line {
  form: LaneForm;
  o: Vec; u: Vec; len: number; r: number;
  tell: { far: boolean; past: boolean; behind: boolean } | null;
  live: { far: boolean; past: boolean; behind: boolean; ticks: number };
}

/** The places a rider may stand for a card to begin, of the card's own numbers. */
function riderSpots(heading: string): Vec[] {
  const n = (k: string): number => (eliteHas(heading, k) ? eliteNumber(heading, k) : 0);
  const mid = half(n('rangeFrom_L') + n('range_L'));
  return [{ x: mid, y: 0 }, { x: n('range_L'), y: 0 }, { x: half(n('range_L')), y: 0 }, { x: half(n('range_L')), y: half(n('range_L')) }];
}

const at = (l: Line, d: number): Vec => ({ x: l.o.x + l.u.x * d, y: l.o.y + l.u.y * d });
const touches = (h: Hazard, p: Vec): boolean => shapeTouchesRider(h.shape, p, p, hurt);

/**
 * The line of a mark, apart from its shape: a head that moves says its own (the origin, the bearing and the
 * length its card handed it); a strip that stands is its card's lane from where its caster stood.
 */
function lineOf(bed: EliteBed, heading: string, h: Hazard): Line | null {
  const form = FORMS.find((f) => f === h.own['form']);
  if (!form || h.shape.kind !== 'capsule') return null;
  const m = h.own['m'] as { k: string; x?: number; y?: number; ox?: number; oy?: number; ux?: number; uy?: number; len?: number; r?: number };
  const blank = { tell: null, live: { far: false, past: false, behind: false, ticks: 0 } };
  // A lash and a rush go their card's reach, by name; a shot's length is its card's travel or, for the shots a
  // card lays after its first (the Split-Orb's pair, the Cleave's splinters), the length its motion says.
  if (form === 'lash' || form === 'rush') expect(m.len, `${heading}: the ${form}'s length`).toBe(eliteNumber(heading, 'reach_L'));
  if (m.k === 'sweep') return { form, o: { x: m.x!, y: m.y! }, u: { x: m.ux!, y: m.uy! }, len: m.len!, r: m.r!, ...blank };
  if (m.k === 'body') return { form, o: { x: m.ox!, y: m.oy! }, u: { x: m.ux!, y: m.uy! }, len: m.len!, r: m.r!, ...blank };
  const c = h.shape;
  const d = Math.hypot(c.x1 - c.x0, c.y1 - c.y0);
  return { form, o: { ...bed.e.pos }, u: { x: (c.x1 - c.x0) / d, y: (c.y1 - c.y0) / d }, len: eliteNumber(heading, 'reach_L'), r: half(eliteNumber(heading, 'laneWidth_L')), ...blank };
}

/** Play the card once on an open floor from the first of its places that begins it. */
function ride(card: Card): Line[] {
  for (const spot of riderSpots(card.heading)) {
    const bed = makeEliteBed(card.elite);
    bed.state.field.solids = [];
    delete bed.state.field.barriers;
    bed.rider(spot.x, spot.y);
    const index = bed.cards.findIndex((c) => c.heading === card.heading);
    const bag = bed.bag();
    bag.cds = bag.cds.map((_, i) => (i === index ? 0 : NEVER));
    bed.step();
    if (bag.card !== index) continue;
    bag.cds = bag.cds.map(() => NEVER);
    const seen = new Map<number, Line>();
    const note = (): void => {
      for (const h of bed.hazards()) {
        let line = seen.get(h.id);
        if (!line) {
          const made = lineOf(bed, card.heading, h);
          if (!made) continue;
          line = made;
          seen.set(h.id, line);
        }
        // Clear of the far point, and of the origin, by the rider's own reach and half the mark's half width.
        const clear = hurt + half(line.r);
        const now = { far: touches(h, at(line, line.len)), past: touches(h, at(line, line.len + clear)), behind: touches(h, at(line, -clear)) };
        if (h.phase === 'tell' && line.tell === null) line.tell = now;
        if (h.phase === 'live') {
          line.live.ticks += 1;
          line.live.far ||= now.far;
          line.live.past ||= now.past;
          line.live.behind ||= now.behind;
        }
      }
    };
    note();
    runOut(bed, index, note);
    return [...seen.values()];
  }
  throw new Error(`no place of the card's own numbers begins ${card.heading}`);
}

describe('the elites\' lanes reach their length and no farther, and nothing behind their origin', () => {
  it('the cards that lay a lane, a lash, a strip or a shot are found, of all four forms', () => {
    for (const f of FORMS) expect(cards.some((c) => formsOf(c).includes(f)), f).toBe(true);
  });

  for (const card of cards) {
    const name = card.heading.slice(0, card.heading.indexOf(','));
    it(`${name} (${formsOf(card).join(', ')}): the far point is touched, a place past it and a place behind the origin are not`, () => {
      const lines = ride(card);
      for (const f of formsOf(card)) expect(lines.some((l) => l.form === f), `a ${f} was laid`).toBe(true);
      lines.forEach((l, i) => {
        const what = `mark ${i} (${l.form})`;
        // The mark on the ground says what the strike will do: its whole length, and nothing more.
        expect(l.tell, `${what}: its tell was seen`).not.toBeNull();
        expect(l.tell, `${what}: the mark on the ground`).toEqual({ far: true, past: false, behind: false });
        expect(l.live.ticks, `${what}: it was live`).toBeGreaterThan(0);
        expect(l.live, `${what}: while it hurts`).toMatchObject({ far: true, past: false, behind: false });
      });
    });
  }

  /** The first shots of a card: those that go its `travel_L`, whose disk is its `shot_L` wide, by name. */
  const shotCards = cards.filter((c) => formsOf(c).includes('shot') && eliteHas(c.heading, 'travel_L') && eliteHas(c.heading, 'shot_L'));

  it('the cards whose shots name their travel and their size are found', () => {
    expect(shotCards.length).toBeGreaterThan(0);
  });

  for (const card of shotCards) {
    const name = card.heading.slice(0, card.heading.indexOf(','));
    const travel = eliteNumber(card.heading, 'travel_L');
    const r = half(eliteNumber(card.heading, 'shot_L'));

    it(`${name}: the disk is as wide as its card says, leaves with its back edge at the origin, ends with its front edge at the length and goes evenly between`, () => {
      // Every tick a shot of the card's travel is live: the capsule's two points along its line, and whether a
      // place beside the line's middle by less, and by more, than the disk's half width was touched.
      interface Flight { o: Vec; u: Vec; a: number[]; b: number[]; r: number[]; inside: boolean; outside: boolean }
      const flights = new Map<number, Flight>();
      let begun = false;
      for (const spot of riderSpots(card.heading)) {
        const bed = makeEliteBed(card.elite);
        bed.state.field.solids = [];
        delete bed.state.field.barriers;
        bed.rider(spot.x, spot.y);
        const index = bed.cards.findIndex((c) => c.heading === card.heading);
        const bag = bed.bag();
        bag.cds = bag.cds.map((_, i) => (i === index ? 0 : NEVER));
        bed.step();
        if (bag.card !== index) continue;
        begun = true;
        bag.cds = bag.cds.map(() => NEVER);
        runOut(bed, index, () => {
          for (const h of bed.hazards()) {
            if (h.phase !== 'live' || h.own['form'] !== 'shot' || h.shape.kind !== 'capsule') continue;
            const m = h.own['m'] as { x: number; y: number; ux: number; uy: number; len: number };
            if (m.len !== travel) continue;
            let f = flights.get(h.id);
            if (!f) {
              f = { o: { x: m.x, y: m.y }, u: { x: m.ux, y: m.uy }, a: [], b: [], r: [], inside: false, outside: false };
              flights.set(h.id, f);
            }
            const c = h.shape;
            f.a.push((c.x0 - f.o.x) * f.u.x + (c.y0 - f.o.y) * f.u.y);
            f.b.push((c.x1 - f.o.x) * f.u.x + (c.y1 - f.o.y) * f.u.y);
            f.r.push(c.r);
            const beside = (off: number): Vec => ({ x: f!.o.x + f!.u.x * half(travel) - f!.u.y * off, y: f!.o.y + f!.u.y * half(travel) + f!.u.x * off });
            if (touches(h, beside(hurt + half(r)))) f.inside = true;
            if (touches(h, beside(hurt + r + half(r)))) f.outside = true;
          }
        });
        break;
      }
      expect(begun).toBe(true);
      expect(flights.size).toBeGreaterThan(0);
      for (const f of flights.values()) {
        // Round and whole: the card's half width on every tick; touched beside its line inside that, not past it.
        for (const got of f.r) expect(got).toBeCloseTo(r);
        expect(f.inside).toBe(true);
        expect(f.outside).toBe(false);
        // The back edge at the origin as it leaves; the front edge at the length on its last tick.
        expect(f.a[0]! - r).toBeCloseTo(0);
        expect(f.b[f.b.length - 1]! + r).toBeCloseTo(travel);
        // Evenly: each tick's sweep is as long as the first, and each begins where the one before ended.
        const step = f.b[0]! - f.a[0]!;
        expect(step).toBeGreaterThan(0);
        f.a.forEach((a, i) => {
          expect(f.b[i]! - a, `tick ${i}`).toBeCloseTo(step);
          if (i > 0) expect(a, `tick ${i}`).toBeCloseTo(f.b[i - 1]!);
        });
      }
    });
  }
});
