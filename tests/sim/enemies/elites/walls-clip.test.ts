// The walls' clip of the elites' marks (game-plan/ENEMIES-elites.md l.20: "danger marks and projectiles clip
// strictly at solid boundary walls ..., never at field pillars"; the lead's ruling of Dec 3, 2026, 5:27,
// 5:31, 5:59 and 6:12 PM MT; the manager's BUILD-36A, 6:07 PM MT): the six marks whose own line says the
// clip carry the contract's key `Hazard.clip`, and no other mark of the 32 cards does:
// - Belly Belch, l.188: "fixed 2.00 L radius disk clipped at walls";
// - Chain-Snare Orbit, l.452: "Clipped at solid boundary walls only (never at field pillars per LR71)";
// - Ashen Finality, the veteran's death ring of X-Cleave Finish, l.390: "1 impact key pulsing Hit once over
//   0.14 s clipped at walls";
// - Closing Rim Echo, the veteran's ring of Fairy Ring Snare, l.479: "0.14 s active Graze pulse clipped at
//   walls";
// - the Bell-Arc of the Resonant Chime-Staff, l.543: "2.60 L radius, clipped at solid boundary walls only,
//   never at field pillars per LR71", "centred on the planted Chime-Staff" (l.541);
// - the veteran's wedge of the same staff, l.536, by the manager's word: "cut from the same staff, by l.20".
// The key is read by the contract's one reading (src/sim/contract/clip.ts): a place is cut off when the line
// of no width from the shape's centre to it meets a wall, and never by a pillar. Every place below is made
// of the shape the card itself laid; no size is typed.
import { describe, expect, it, vi } from 'vitest';
import { clipCentre, clippedAt, clipStrays, isHazardClip } from '../../../../src/sim/contract/index';
import type { Hazard, Solid, Vec } from '../../../../src/sim/contract/index';
import { eliteHas, eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import { half, loopBound, makeEliteBed, NEVER, PLAYS, polar, runOut, start } from './bed';
import type { EliteBed, Play } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();
const playOf = (heading: string): Play => {
  const p = PLAYS.find((x) => x.heading === heading);
  if (!p) throw new Error(`No play of ${heading}`);
  return p;
};

interface Ride { bed: EliteBed; laid: Hazard[]; stood: Vec }

/** Play a card once on an open floor; every hazard it laid, in the order laid, as it was when first seen. */
function ride(p: Play, veteran: boolean): Ride {
  const bed = makeEliteBed(eliteOf(p.heading), false, veteran);
  bed.state.field.solids = [];
  delete bed.state.field.barriers;
  const n = (k: string): number => (eliteHas(p.heading, k) ? eliteNumber(p.heading, k) : 0);
  p.setup?.(bed, n);
  const at = p.rider(n);
  bed.rider(at.x, at.y);
  const stood = { ...bed.e.pos };
  const seen = new Map<number, Hazard>();
  const note = (): void => {
    for (const h of bed.hazards()) if (!seen.has(h.id)) seen.set(h.id, { ...h, shape: { ...h.shape } });
  };
  const index = start(bed, p.heading);
  note();
  runOut(bed, index, note);
  return { bed, laid: [...seen.values()], stood };
}

/** A veteran Dread Champion killed where he stands: the ring his death leaves (l.390). */
function finality(): { bed: EliteBed; ring: Hazard; fell: Vec } {
  const bed = makeEliteBed('Dread Champion', false, true);
  bed.state.field.solids = [];
  delete bed.state.field.barriers;
  bed.rider(NEVER, NEVER);
  const fell = { ...bed.e.pos };
  elites.died!(bed.state, bed.ctx, bed.e, bed.host, null);
  elites.leave(bed.state, bed.ctx, bed.e);
  expect(bed.hazards().length, 'the death leaves one ring').toBe(1);
  return { bed, ring: bed.hazards()[0]!, fell };
}

/**
 * The point a shape is shadowed from and the way from it to a place the shape hurts: half way out of a disk,
 * the middle of a ring's band (any bearing: the ground's x), the middle of a wedge on its own bearing.
 */
function inside(h: Hazard): { centre: Vec; to: Vec } {
  const s = h.shape;
  if (s.kind === 'circle') return { centre: { x: s.x, y: s.y }, to: polar(half(s.r), 0) };
  if (s.kind === 'ring') return { centre: { x: s.x, y: s.y }, to: polar(half(s.rInner + s.rOuter), 0) };
  if (s.kind === 'sector') {
    const d = half(s.rInner + s.rOuter);
    return { centre: { x: s.x, y: s.y }, to: { x: d * Math.cos(s.dir), y: d * Math.sin(s.dir) } };
  }
  throw new Error(`A ${s.kind} bears no walls' clip`);
}

/**
 * The key on one hazard and its one reading: with a wall between the point the shape is shadowed from and a
 * place it hurts the place is cut off, the place across the point is not; a pillar where the wall stood cuts
 * nothing, and so does an open floor.
 */
function clips(bed: EliteBed, h: Hazard, at: Vec): void {
  expect(isHazardClip(h.clip), `${h.attack}: the key is a word of the contract's list`).toBe(true);
  expect(clipStrays(h), `${h.attack}: the key lies on a shape with a point to be shadowed from`).toBe(false);
  const point = clipCentre(h.shape);
  expect(point, `${h.attack}: the shape has that point`).not.toBeNull();
  expect(point!.x, `${h.attack}: the point is where the plan lays the mark`).toBeCloseTo(at.x);
  expect(point!.y, `${h.attack}: the point is where the plan lays the mark`).toBeCloseTo(at.y);
  const { centre, to } = inside(h);
  const place = { x: centre.x + to.x, y: centre.y + to.y };
  const across = { x: centre.x - to.x, y: centre.y - to.y };
  // A round solid half way to the place, small enough to hold neither the point nor the place.
  const solid = (cls: 'wall' | 'pillar'): Solid => ({ id: 0, class: cls, shape: { kind: 'circle', x: centre.x + half(to.x), y: centre.y + half(to.y), r: half(half(Math.hypot(to.x, to.y))) } });
  bed.state.field.solids = [];
  expect(clippedAt(bed.state, h, place.x, place.y), 'an open floor cuts nothing').toBe(false);
  bed.state.field.solids = [solid('wall')];
  expect(clippedAt(bed.state, h, place.x, place.y), 'behind the wall the place is cut off').toBe(true);
  expect(clippedAt(bed.state, h, across.x, across.y), 'across the point it is not').toBe(false);
  bed.state.field.solids = [solid('pillar')];
  expect(clippedAt(bed.state, h, place.x, place.y), 'a pillar cuts nothing (l.20)').toBe(false);
  bed.state.field.solids = [];
}

describe('the walls\' clip: the six marks whose line says it carry the contract\'s key', () => {
  for (const veteran of [false, true]) {
    const who = veteran ? 'a veteran' : 'below the veteran\'s level';
    it(`Belly Belch (l.188), ${who}: the disk at the Troll's feet`, () => {
      const r = ride(playOf('Belly Belch, Bile-Belly Troll'), veteran);
      const disk = r.laid.find((h) => h.attack === 'Belly Belch' && h.own['form'] === 'disk');
      expect(disk, 'the disk is laid').toBeDefined();
      clips(r.bed, disk!, r.stood);
    });

    it(`Chain-Snare Orbit (l.452), ${who}: the ring round his boots`, () => {
      const r = ride(playOf('Chain-Snare Orbit, Huntsman of the Glade'), veteran);
      const ring = r.laid.find((h) => h.attack === 'Chain-Snare Orbit' && h.own['form'] === 'donut');
      expect(ring, 'the ring is laid').toBeDefined();
      clips(r.bed, ring!, r.stood);
    });
  }

  it('Ashen Finality (l.390): the ring where a veteran Dread Champion fell', () => {
    const { bed, ring, fell } = finality();
    clips(bed, ring, fell);
  });

  it('Closing Rim Echo (l.479): the veteran\'s hollow ring round the Fairy Ring Snare\'s disk', () => {
    const r = ride(playOf('Fairy Ring Snare, Armillary Countess'), true);
    const disk = r.laid.find((h) => h.attack === 'Fairy Ring Snare' && h.own['form'] === 'disk');
    const echo = r.laid.find((h) => h.attack === 'Fairy Ring Snare' && h.own['form'] === 'donut');
    expect(disk, 'the disk is laid').toBeDefined();
    expect(echo, 'the echo is laid').toBeDefined();
    if (disk!.shape.kind !== 'circle') throw new Error('The snare\'s disk is a circle');
    clips(r.bed, echo!, { x: disk!.shape.x, y: disk!.shape.y });
  });

  // "2.60 L outer radius centred on the planted Chime-Staff" (l.541): the staff stands `plant_L` ahead of the
  // Caller on his bearing to the rider (l.540), and the rider of the play stands on the ground's x.
  const STAFF = 'Resonant Chime-Staff, Chime Caller';
  const staff = (r: Ride): Vec => ({ x: r.stood.x + eliteNumber(STAFF, 'plant_L'), y: r.stood.y });
  for (const veteran of [false, true]) {
    it(`the Bell-Arc (l.543), ${veteran ? 'a veteran' : 'below the veteran\'s level'}: the arc from the planted staff`, () => {
      const r = ride(playOf(STAFF), veteran);
      const arc = r.laid.find((h) => h.attack === 'Resonant Chime-Staff' && h.own['form'] === 'arc');
      expect(arc, 'the arc is laid').toBeDefined();
      clips(r.bed, arc!, staff(r));
    });
  }

  it('the veteran\'s second pulse (l.536; BUILD-36A, c): the wedge from the same staff', () => {
    const r = ride(playOf(STAFF), true);
    const wedge = r.laid.find((h) => h.attack === 'Resonant Chime-Staff' && h.own['form'] === 'cone');
    expect(wedge, 'the wedge is laid').toBeDefined();
    clips(r.bed, wedge!, staff(r));
  });
});

// The rider's own module reads the key (src/sim/rider, its step of the hits; the lead's order of 5:31 PM MT:
// "a rider behind a wall inside a clipped disk: not hurt ...; behind a pillar: hurt"). Here the mark is the
// card's own, laid by the hand, and the rider is the rider's module: he stands at a place the mark hurts
// from the tick it is first seen, with a wall, a pillar or nothing between him and the point it is shadowed
// from, set down on that tick (after the card's lock, so that no "When" reads it).
describe('the walls\' clip: the rider takes the mark\'s hit on an open floor and behind a pillar, and none behind a wall', () => {
  type Between = 'wall' | 'pillar' | null;
  /** The hits of the mark that landed on him: of its attack and class, on a tick it was live. */
  function taken(bed: EliteBed, of: (h: Hazard) => boolean, between: Between, run: (each: () => void) => void): { hits: number; seen: boolean } {
    let mark: Hazard | null = null;
    let from = 0;
    let to = 0;
    const each = (): void => {
      if (mark) {
        // A held tick moves a hazard's two ticks: the last the list showed is kept.
        if (bed.state.hazards.includes(mark)) [from, to] = [mark.liveAt, mark.endAt];
        return;
      }
      mark = bed.hazards().find(of) ?? null;
      if (!mark) return;
      [from, to] = [mark.liveAt, mark.endAt];
      const { centre, to: way } = inside(mark);
      bed.rider(centre.x + way.x, centre.y + way.y);
      if (between) bed.state.field.solids = [{ id: 0, class: between, shape: { kind: 'circle', x: centre.x + half(way.x), y: centre.y + half(way.y), r: half(half(Math.hypot(way.x, way.y))) } }];
    };
    run(each);
    const seen = mark !== null;
    const m = mark as Hazard | null;
    return { seen, hits: m ? bed.hits.filter((h) => h.attack === m.attack && h.class === m.class && h.tick >= from && h.tick <= to).length : 0 };
  }
  /** A card's mark, the card played once. */
  function card(heading: string, veteran: boolean, form: string, between: Between): { hits: number; seen: boolean } {
    const p = playOf(heading);
    const bed = makeEliteBed(eliteOf(heading), true, veteran);
    bed.state.field.solids = [];
    delete bed.state.field.barriers;
    const n = (k: string): number => (eliteHas(heading, k) ? eliteNumber(heading, k) : 0);
    p.setup?.(bed, n);
    const at = p.rider(n);
    bed.rider(at.x, at.y);
    const name = bed.cards.find((c) => c.heading === heading)!.name;
    return taken(bed, (h) => h.attack === name && h.own['form'] === form, between, (each) => {
      const index = start(bed, heading);
      each();
      runOut(bed, index, each);
    });
  }
  /** The ring a veteran Dread Champion's death leaves. */
  function death(between: Between): { hits: number; seen: boolean } {
    const bed = makeEliteBed('Dread Champion', true, true);
    bed.state.field.solids = [];
    delete bed.state.field.barriers;
    bed.rider(NEVER, NEVER);
    elites.died!(bed.state, bed.ctx, bed.e, bed.host, null);
    elites.leave(bed.state, bed.ctx, bed.e);
    bed.e.gone = true;
    // His body is gone: the ticks are the module's share alone (its hazards turn by the clock) and the rider's.
    return taken(bed, () => true, between, (each) => {
      each();
      const turn = loopBound(bed, 'every hazard of his spent');
      while (bed.state.hazards.length > 0) {
        turn();
        bed.state.clock.tick += 1;
        for (const h of bed.state.hazards) {
          if (h.phase === 'tell' && bed.state.clock.tick >= h.liveAt) h.phase = 'live';
          if (h.phase !== 'spent' && bed.state.clock.tick >= h.endAt) h.phase = 'spent';
        }
        bed.ctx.modules.rider.takeHits(bed.state, bed.ctx);
        for (const ev of bed.ctx.takeEvents()) if (ev.type === 'riderHit') bed.hits.push({ tick: bed.state.clock.tick, class: ev.class, attack: ev.attack });
        each();
        bed.state.hazards = bed.state.hazards.filter((h) => h.phase !== 'spent');
      }
    });
  }
  const MARKS: { name: string; of: (between: Between) => { hits: number; seen: boolean } }[] = [
    { name: 'Belly Belch\'s disk (l.188)', of: (b) => card('Belly Belch, Bile-Belly Troll', false, 'disk', b) },
    { name: 'Chain-Snare Orbit\'s ring (l.452)', of: (b) => card('Chain-Snare Orbit, Huntsman of the Glade', false, 'donut', b) },
    { name: 'Ashen Finality\'s ring (l.390)', of: (b) => death(b) },
    { name: 'Closing Rim Echo\'s ring (l.479)', of: (b) => card('Fairy Ring Snare, Armillary Countess', true, 'donut', b) },
    { name: 'the Bell-Arc (l.543)', of: (b) => card('Resonant Chime-Staff, Chime Caller', false, 'arc', b) },
    { name: 'the veteran\'s wedge of the Chime-Staff (l.536)', of: (b) => card('Resonant Chime-Staff, Chime Caller', true, 'cone', b) },
  ];
  for (const m of MARKS) {
    it(m.name, () => {
      const [open, pillar, wall] = [m.of(null), m.of('pillar'), m.of('wall')];
      for (const r of [open, pillar, wall]) expect(r.seen, 'the mark is laid').toBe(true);
      expect(open.hits, 'an open floor: the hit lands').toBeGreaterThan(0);
      expect(pillar.hits, 'behind a pillar: as on an open floor (l.20)').toBe(open.hits);
      expect(wall.hits, 'behind a wall: none').toBe(0);
    });
  }
});

describe('the walls\' clip: no other mark of the 32 cards carries the key, and no key strays', () => {
  const CLIPPED = [
    'Belly Belch, Bile-Belly Troll: disk',
    'Chain-Snare Orbit, Huntsman of the Glade: donut',
    'Fairy Ring Snare, Armillary Countess: donut',
    'Resonant Chime-Staff, Chime Caller: arc',
    'Resonant Chime-Staff, Chime Caller: cone',
  ];
  for (const veteran of [false, true]) {
    it(`every card played once, ${veteran ? 'as a veteran' : 'below the veteran\'s level'}`, () => {
      const keyed = new Set<string>();
      let seen = 0;
      for (const p of PLAYS) {
        for (const h of ride(p, veteran).laid) {
          seen++;
          expect(clipStrays(h), `${p.heading}: a ${String(h.own['form'])} of ${h.shape.kind}`).toBe(false);
          if (h.clip !== undefined) keyed.add(`${p.heading}: ${String(h.own['form'])}`);
        }
      }
      expect(seen).toBeGreaterThan(half(PLAYS.length));
      // Below the veteran's level the Countess lays no echo and the Caller no second pulse.
      const want = CLIPPED.filter((k) => veteran || !(k.startsWith('Fairy Ring Snare') || k.endsWith('cone')));
      expect([...keyed].sort()).toEqual([...want].sort());
    });
  }
});
