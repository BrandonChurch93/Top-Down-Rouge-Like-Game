// The reach of the elites' lanes (the manager's BUILD-28, point 2a and 2b, Dec 3, 2026, 7:47 AM MT): a lane, a
// strip and a lash reach no farther than the card's length and nothing behind its origin. The cards' own
// words: game-plan/ENEMIES-elites.md l.111, l.442 "hurtbox clipped inside lane"; l.521 "strictly inside the
// four bars"; l.86, l.440 "anchored at his boots".
// A shot's line is not a lane (BUILD-28, 2c and 2d): "the disk's middle flies from the shot's origin to the
// card's length in the card's time. The shot's line is the ground that disk sweeps: as wide as the disk, round
// at both ends, half a disk past the length and half a disk behind the origin" (l.286 "travelling exactly
// 3.00 L over 0.62 s along the drawn line").
// BUILD-36 (the manager, Dec 3, 2026, 4:54 PM MT: "a lane hurts, is checked for a way out and is painted as its
// card's rectangle, square at its two ends"; the lead's order of Dec 4, 2026, 9:30 PM MT, row O785: "the boxes
// in the stand-ins place"): a lane, a lash and a strip are the contract's box, in their tell the card's whole
// rectangle, the very shape they print; the four corners of that rectangle are in the mark and hurt. A shot
// stays the ground its disk sweeps, round at its ends.
// Asked of every card of the sixteen that lays such a mark, in its tell and on every tick it is live: the
// rider standing on the far point at the card's length is touched; one standing clear of the mark's end by
// less than the mark's own half width is not, nor one standing as far clear of its beginning. Every place is
// made of what the card itself says; no size is typed.
import { describe, expect, it, vi } from 'vitest';
import { isNeutralMarkKind, shapeBox } from '../../../../src/sim/contract/index';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { shapeTouchesRider } from '../../../../src/sim/rider/geometry';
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
  /** A shot's round ends: whether the ground half way out of each (past the length, behind the origin) was inside the mark. */
  caps: { tell: { far: boolean; behind: boolean } | null; live: { far: boolean; behind: boolean } };
  /** The kind of the printed footprint the hazard held when first seen (Hazard.mark); null: none. */
  marked: string | null;
  /**
   * The printed footprint beside the hazard: whether it was the shape the tell drew when first seen, the tick
   * it says it shows from beside the tick the tell began, and whether it stood unchanged to the hazard's end.
   */
  printed: { asLaid: boolean; from: number; began: number; kept: boolean } | null;
  /** A lane's half width as its card words it (the box a rush's body carries may be of another width). */
  wide: number;
  /** The printed footprint's shape when first seen, as it was. */
  shape: NonNullable<Hazard['mark']>['shape'] | null;
  /** The farthest the shape that hurts or is told stood out of the lane's rectangle, on any tick: along its line past either end, and across it. */
  out: { along: number; across: number };
  /** The kinds the shape that is told and hurts had, of every tick it was seen. */
  kinds: string[];
  /** The corners of the rectangle, each a little inside it: whether the mark on the ground held the two far ones and the two near ones, and whether the shape that hurts ever did. */
  corners: { tell: { far: boolean; near: boolean } | null; live: { far: boolean; near: boolean } };
}

/**
 * The footprint each form prints, by the word its cards' Tells give it (ENEMIES-elites.md): "Bolt lines" for
 * the shots, "Charge lane" for the rushes, "Fissure strip" and "Fissure-style arms" for the strips (l.252,
 * l.519). The lead's rulings of Dec 3, 2026, 7:59 and 8:22 AM MT. The lash's Charge lane is told by
 * travelling chevrons (l.86), the plan's way A, and says so by the contract's word of T50 (the lead's row of
 * Dec 5, 2026, 8:05 PM MT; tests/sim/enemies/elites/lane-chevrons.test.ts): the same rectangle, another word.
 */
const PRINTS: Record<LaneForm, NonNullable<Hazard['mark']>['kind']> = { shot: 'boltLine', rush: 'lane', lash: 'chevrons', strip: 'fissure' };
/**
 * The rush cards whose Tell gives the lane the code of the plan's way A, and so the lash's word (ENEMIES-elites.md
 * l.109, "Three separate Charge lanes FX6-2"; l.440, "Single long crimson Charge lane FX6-2"; the lead's order
 * of Dec 6, 2026, 3:04 AM MT: "where the plan's line gives the card FX6-2 it prints 'chevrons' as the
 * Houndmaster's lash does"). tests/sim/enemies/elites/lane-chevrons.test.ts holds that these are all of them.
 */
const WAY_A_RUSHES: readonly string[] = ['Triple Briar Lunge, Alpha Dire Wolf', 'Glamour Spear-Vault, Huntsman of the Glade'];
const printOf = (heading: string, form: LaneForm): NonNullable<Hazard['mark']>['kind'] => (form === 'rush' && WAY_A_RUSHES.includes(heading) ? PRINTS.lash : PRINTS[form]);

/** The places a rider may stand for a card to begin, of the card's own numbers. */
function riderSpots(heading: string): Vec[] {
  const n = (k: string): number => (eliteHas(heading, k) ? eliteNumber(heading, k) : 0);
  const mid = half(n('rangeFrom_L') + n('range_L'));
  return [{ x: mid, y: 0 }, { x: n('range_L'), y: 0 }, { x: half(n('range_L')), y: 0 }, { x: half(n('range_L')), y: half(n('range_L')) }];
}

const at = (l: Line, d: number): Vec => ({ x: l.o.x + l.u.x * d, y: l.o.y + l.u.y * d });
const touches = (h: Hazard, p: Vec): boolean => shapeTouchesRider(h.shape, p, p, hurt);
/** The point itself, with no reach of a rider round it. */
const holds = (h: Hazard, p: Vec): boolean => shapeTouchesRider(h.shape, p, p, 0);
/** How far a mark's ground goes past its length and behind its origin: a shot's by half its disk, a lane's by nothing. */
const round = (l: Line): number => (l.form === 'shot' ? l.r : 0);
/**
 * The lane as its card draws it (the manager's BUILD-36, Dec 3, 2026, 4:54 PM MT: "a lane hurts, is checked
 * for a way out and is painted as its card's rectangle, square at its two ends"): from the origin to the
 * card's length, the card's width across, as the contract's box.
 */
const rectOf = (l: Line): ReturnType<typeof shapeBox> => shapeBox(l.o.x, l.o.y, l.o.x + l.u.x * l.len, l.o.y + l.u.y * l.len, l.wide);

/**
 * The line of a mark, apart from its shape: a head that moves says its own (the origin, the bearing and the
 * length its card handed it); a strip that stands is its card's lane from where its caster stood.
 */
function lineOf(bed: EliteBed, heading: string, h: Hazard): Line | null {
  const form = FORMS.find((f) => f === h.own['form']);
  if (!form || (h.shape.kind !== 'capsule' && h.shape.kind !== 'box')) return null;
  const m = h.own['m'] as { k: string; x?: number; y?: number; ox?: number; oy?: number; ux?: number; uy?: number; len?: number; r?: number };
  const blank = { tell: null, live: { far: false, past: false, behind: false, ticks: 0 }, caps: { tell: null, live: { far: false, behind: false } }, marked: null, printed: null, shape: null, out: { along: 0, across: 0 }, kinds: [], corners: { tell: null, live: { far: false, near: false } } };
  // A lash and a rush go their card's reach, by name; a shot's length is its card's travel or, for the shots a
  // card lays after its first (the Split-Orb's pair, the Cleave's splinters), the length its motion says.
  if (form === 'lash' || form === 'rush') expect(m.len, `${heading}: the ${form}'s length`).toBe(eliteNumber(heading, 'reach_L'));
  if (m.k === 'sweep') return { form, o: { x: m.x!, y: m.y! }, u: { x: m.ux!, y: m.uy! }, len: m.len!, r: m.r!, wide: m.r!, ...blank };
  if (m.k === 'body') return { form, o: { x: m.ox!, y: m.oy! }, u: { x: m.ux!, y: m.uy! }, len: m.len!, r: m.r!, wide: half(eliteNumber(heading, 'laneWidth_L')), ...blank };
  // A strip that stands lies along its shape: a box's half vector, a capsule's two points.
  const c = h.shape;
  const way = c.kind === 'box' ? { x: c.hx, y: c.hy } : { x: c.x1 - c.x0, y: c.y1 - c.y0 };
  const d = Math.hypot(way.x, way.y);
  return { form, o: { ...bed.e.pos }, u: { x: way.x / d, y: way.y / d }, len: eliteNumber(heading, 'reach_L'), r: half(eliteNumber(heading, 'laneWidth_L')), wide: half(eliteNumber(heading, 'laneWidth_L')), ...blank };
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
    const first = new Map<number, string>();
    const note = (): void => {
      for (const h of bed.hazards()) {
        let line = seen.get(h.id);
        if (!line) {
          const made = lineOf(bed, card.heading, h);
          if (!made) continue;
          line = made;
          line.marked = h.mark?.kind ?? null;
          if (h.mark) line.printed = { asLaid: JSON.stringify(h.mark.shape) === JSON.stringify(h.shape), from: h.mark.from, began: h.tellAt ?? NEVER, kept: true };
          line.shape = h.mark ? { ...h.mark.shape } : null;
          first.set(h.id, JSON.stringify(h.mark ?? null));
          seen.set(h.id, line);
        }
        if (line.printed && JSON.stringify(h.mark ?? null) !== first.get(h.id)) line.printed.kept = false;
        // Clear of the mark's end, and of its beginning, by the rider's own reach and half the mark's half width.
        const clear = round(line) + hurt + half(line.r);
        const now = { far: touches(h, at(line, line.len)), past: touches(h, at(line, line.len + clear)), behind: touches(h, at(line, -clear)) };
        const caps = { far: holds(h, at(line, line.len + half(line.r))), behind: holds(h, at(line, -half(line.r))) };
        // How far the shape of this tick stands out of the lane's rectangle: its two points and its half width.
        if (h.phase !== 'spent') {
          // A capsule reaches its radius past each of its two points; a box ends square at its two ends.
          const s = h.shape;
          const ends = s.kind === 'capsule' ? [{ x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 }] : s.kind === 'box' ? [{ x: s.x - s.hx, y: s.y - s.hy }, { x: s.x + s.hx, y: s.y + s.hy }] : [];
          const round = s.kind === 'capsule' ? s.r : 0;
          const side = s.kind === 'capsule' ? s.r : s.kind === 'box' ? s.w : 0;
          for (const p of ends) {
            const d = (p.x - line.o.x) * line.u.x + (p.y - line.o.y) * line.u.y;
            const off = Math.abs((p.x - line.o.x) * line.u.y - (p.y - line.o.y) * line.u.x);
            line.out.along = Math.max(line.out.along, round - d, d + round - line.len);
            line.out.across = Math.max(line.out.across, off + side - line.wide);
          }
          if (!line.kinds.includes(s.kind)) line.kinds.push(s.kind);
        }
        // The corners of the rectangle, each drawn in along and across by an eighth of the half width: inside
        // the rectangle, and outside a round end that lies in it (a round end leaves a corner short by more).
        const nook = (along: number, wide: number): boolean => {
          const in8 = half(half(half(wide)));
          const d = along === 0 ? in8 : along - in8;
          return [1, -1].every((sign) => holds(h, { x: line!.o.x + line!.u.x * d - line!.u.y * sign * (wide - in8), y: line!.o.y + line!.u.y * d + line!.u.x * sign * (wide - in8) }));
        };
        if (h.phase === 'tell' && line.tell === null) {
          line.tell = now;
          line.caps.tell = caps;
          line.corners.tell = { far: nook(line.len, line.wide), near: nook(0, line.wide) };
        }
        if (h.phase === 'live') {
          line.live.ticks += 1;
          line.live.far ||= now.far;
          line.live.past ||= now.past;
          line.live.behind ||= now.behind;
          line.caps.live.far ||= caps.far;
          line.caps.live.behind ||= caps.behind;
          line.corners.live.far ||= nook(line.len, line.r);
          line.corners.live.near ||= nook(0, line.r);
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

  // A mark that never hurts (Hazard.effect written) is no danger mark: it prints nothing, or one of the
  // contract's neutral words alone (R71; the summons' circles print 'spot' by the lead's ruling of Dec 5, 2026,
  // 5:55 AM MT, held in ./looks.ts and the cards' own tests).
  it('a mark whose shape is no capsule and no box prints no footprint of its own: a cone, a disk, a ring; one that never hurts prints nothing or a neutral word alone', () => {
    let seen = 0;
    let neutral = 0;
    for (const card of all.filter((c) => formsOf(c).length === 0 && c.acts.some((a) => a.marks.some((m) => m.cls !== null)))) {
      for (const spot of riderSpots(card.heading)) {
        const bed = makeEliteBed(card.elite);
        bed.rider(spot.x, spot.y);
        const index = bed.cards.findIndex((c) => c.heading === card.heading);
        const bag = bed.bag();
        bag.cds = bag.cds.map((_, i) => (i === index ? 0 : NEVER));
        bed.step();
        if (bag.card !== index) continue;
        bag.cds = bag.cds.map(() => NEVER);
        runOut(bed, index, () => {
          for (const h of bed.hazards()) {
            if (h.shape.kind === 'capsule' || h.shape.kind === 'box') continue;
            if (h.effect !== undefined) {
              neutral += 1;
              expect(h.mark === undefined || isNeutralMarkKind(h.mark.kind), `${card.heading}: a ${h.shape.kind} that never hurts`).toBe(true);
              continue;
            }
            seen += 1;
            expect(h.mark, `${card.heading}: a ${h.shape.kind}`).toBeUndefined();
          }
        });
        break;
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(neutral).toBeGreaterThan(0);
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
        // A shot's ground is round at both ends, half a disk past the length and half a disk behind the origin,
        // on the ground as in the flight; a lane's ends at its length and begins at its origin.
        expect(l.caps.tell, `${what}: the ends of the mark on the ground`).toEqual({ far: l.form === 'shot', behind: l.form === 'shot' });
        expect(l.caps.live, `${what}: the ends while it hurts`).toEqual({ far: l.form === 'shot', behind: l.form === 'shot' });
        // Each prints its card's own footprint apart from the shape that hurts: the mark as the tell drew it,
        // from the tick the tell began, and it stands as laid while the shape that hurts moves (open floor).
        expect(l.marked, `${what}: Hazard.mark`).toBe(printOf(card.heading, l.form));
        // A shot prints the ground its disk sweeps, the very shape of its tell. A lane, a lash and a strip
        // print the card's rectangle as the contract's box, and that rectangle is the very shape they are told
        // with (BUILD-36; row O785: no stand-in inside it). So every mark is printed as it was laid.
        expect(l.printed, `${what}: the printed footprint`).toMatchObject({ asLaid: true, kept: true });
        // What is told and what hurts is a box for a lane, a lash and a strip on every tick, a capsule for a shot.
        expect(l.kinds, `${what}: the kind of the shape that is told and hurts`).toEqual([l.form === 'shot' ? 'capsule' : 'box']);
        if (l.form !== 'shot') {
          const want = rectOf(l);
          expect(l.shape!.kind, `${what}: the printed footprint is a box`).toBe(want.kind);
          const got = l.shape as typeof want;
          for (const k of ['x', 'y', 'hx', 'hy', 'w'] as const) expect(got[k], `${what}: the box's ${k}`).toBeCloseTo(want[k]);
          // It stands out of the card's rectangle nowhere: not past either end, not across either side.
          expect(Math.max(l.out.along, 0), `${what}: the shape past an end of the rectangle`).toBeCloseTo(0);
          expect(Math.max(l.out.across, 0), `${what}: the shape across a side of the rectangle`).toBeCloseTo(0);
          // Square at its two ends: the rectangle's corners are in the mark on the ground, and they hurt.
          expect(l.corners.tell, `${what}: the corners of the mark on the ground`).toEqual({ far: true, near: true });
          expect(l.corners.live, `${what}: the corners while it hurts`).toEqual({ far: true, near: true });
        }
        expect(l.printed!.from, `${what}: shown from the tick its tell began`).toBe(l.printed!.began);
      });
    });
  }

  /**
   * The shots of a card, by the names its card gives their length, their disk and their time: its `travel_L`,
   * `shot_L` and `travel_s`, or, for the card whose shots are its splinters (l.309), `splinter_L`,
   * `splinterShot_L` and `splinter_s`.
   */
  const shotCards = cards.filter((c) => formsOf(c).includes('shot'));
  const namesOf = (heading: string): [string, string, string] => (eliteHas(heading, 'travel_L') ? ['travel_L', 'shot_L', 'travel_s'] : ['splinter_L', 'splinterShot_L', 'splinter_s']);

  it('every card that lays a shot names its length, its disk and its time', () => {
    expect(shotCards.length).toBeGreaterThan(0);
    for (const c of shotCards) for (const key of namesOf(c.heading)) expect(eliteHas(c.heading, key), `${c.heading}: ${key}`).toBe(true);
  });

  for (const card of shotCards) {
    const name = card.heading.slice(0, card.heading.indexOf(','));
    const [lenKey, diskKey, timeKey] = namesOf(card.heading);
    const travel = eliteNumber(card.heading, lenKey);
    const r = half(eliteNumber(card.heading, diskKey));

    it(`${name}: the disk is as wide as its card says, and its middle flies from the origin to the card's length in the card's time, evenly`, () => {
      // Every tick a shot of the card's travel is live: the capsule's two points along its line, and whether a
      // place beside the line's middle by less, and by more, than the disk's half width was touched.
      interface Flight { o: Vec; u: Vec; a: number[]; b: number[]; r: number[]; inside: boolean; outside: boolean; marks: (Hazard['mark'])[]; from: number }
      const flights = new Map<number, Flight>();
      let begun = false;
      let time = 0;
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
        time = bed.ctx.ticks(eliteNumber(card.heading, timeKey));
        bag.cds = bag.cds.map(() => NEVER);
        runOut(bed, index, () => {
          for (const h of bed.hazards()) {
            if (h.phase !== 'live' || h.own['form'] !== 'shot' || h.shape.kind !== 'capsule') continue;
            const m = h.own['m'] as { x: number; y: number; ux: number; uy: number; len: number };
            if (m.len !== travel) continue;
            let f = flights.get(h.id);
            if (!f) {
              f = { o: { x: m.x, y: m.y }, u: { x: m.ux, y: m.uy }, a: [], b: [], r: [], inside: false, outside: false, marks: [], from: h.tellAt ?? NEVER };
              flights.set(h.id, f);
            }
            const c = h.shape;
            f.a.push((c.x0 - f.o.x) * f.u.x + (c.y0 - f.o.y) * f.u.y);
            f.b.push((c.x1 - f.o.x) * f.u.x + (c.y1 - f.o.y) * f.u.y);
            f.r.push(c.r);
            f.marks.push(h.mark ? { ...h.mark, shape: { ...h.mark.shape } } : undefined);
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
        // The middle at the origin as it leaves; at the length on its last tick; the card's time between.
        expect(f.a[0]!).toBeCloseTo(0);
        expect(f.b[f.b.length - 1]!).toBeCloseTo(travel);
        expect(f.a.length).toBe(time);
        // The printed footprint (CONTRACT 3, H7; the lead's ruling of Dec 3, 2026, 7:59 AM MT): a 'boltLine' from
        // the tick the tell began, the ground the disk sweeps from the origin to the length, the same on every tick.
        for (const mark of f.marks) {
          expect(mark).toEqual({
            kind: 'boltLine', from: f.from,
            shape: { kind: 'capsule', x0: f.o.x, y0: f.o.y, x1: f.o.x + f.u.x * travel, y1: f.o.y + f.u.y * travel, r: f.r[0]! },
          });
        }
        // Evenly: each tick's flight is the length over the time, and each begins where the one before ended.
        const step = f.b[0]! - f.a[0]!;
        expect(step).toBeCloseTo(travel / time);
        f.a.forEach((a, i) => {
          expect(f.b[i]! - a, `tick ${i}`).toBeCloseTo(step);
          if (i > 0) expect(a, `tick ${i}`).toBeCloseTo(f.b[i - 1]!);
        });
      }
    });
  }
});
