// Keep a way out (game-plan/ENEMIES-behaviours.md l.39: "Check existing and new damage shapes ... through the
// latest scheduled hit ... If none exists, delay the later attack, or cancel it before showing any mark or
// wind-up"), as the elites' hand asks it of the module (src/sim/enemies/frame.ts Host.place, Host.room). The
// rider's answer is the bed's (`bed.out`): the tests say what the hand asks, when, and what it does with a no.
// That every shape that hurts was asked before it was laid is read on every tick of every ride of this folder
// (./bed.ts `wayHolds`). Every place and time below is made of the cards' own numbers, by their keys.
import { describe, expect, it, vi } from 'vitest';
import { eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import { beatsOf, half, makeEliteBed, NEVER, PLAYS, runOut, start } from './bed';
import type { Ask, EliteBed, Seen } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type N = (key: string) => number;
const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();
const num = (heading: string): N => (key) => eliteNumber(heading, key);

interface Ride { bed: EliteBed; seen: Seen; forms: string[] }

/** Play a card once, the rider `d` L ahead of the elite, the way out answered by `out`; no card after it. */
function ride(heading: string, d: number, out: EliteBed['out'], veteran = false, setup?: (bed: EliteBed) => void): Ride {
  const bed = makeEliteBed(eliteOf(heading), false, veteran);
  bed.out = out;
  bed.rider(d, 0);
  setup?.(bed);
  const at = start(bed, heading);
  bed.bag().cds = bed.bag().cds.map(() => NEVER);
  const seen = runOut(bed, at);
  return { bed, seen, forms: seen.laid.map((l) => l.form) };
}

const open: EliteBed['out'] = () => true;
/** The card's first warning has a way out; no later warning of it has. */
const firstAlone: EliteBed['out'] = (_laid, how) => how === 'place';
const rooms = (bed: EliteBed): Ask[] => bed.asked.filter((a) => a.how === 'room');

describe('a card\'s first warning (ENEMIES-behaviours.md l.39; ENEMIES-elites.md l.108, "safe route")', () => {
  const h = 'Triple Briar Lunge, Alpha Dire Wolf';
  const n = num(h);
  const d = half(n('rangeFrom_L') + n('range_L'));

  it('with no way out no card begins: no mark, no wind-up, no beat, no place; it is asked again and begins when there is one', () => {
    const bed = makeEliteBed(eliteOf(h));
    bed.out = () => false;
    bed.rider(d, 0);
    const at = bed.cards.findIndex((c) => c.heading === h);
    bed.bag().cds = bed.bag().cds.map((_, i) => (i === at ? 0 : NEVER));
    const ticks = bed.ctx.ticks(n('tell_s'));
    bed.step(ticks, () => {
      expect(bed.bag().card).toBe(-1);
      expect(bed.keys().st).toBe('move');
      expect(bed.hazards().length).toBe(0);
    });
    expect(beatsOf(bed).length).toBe(0);
    expect(bed.places.took.length).toBe(0);
    expect(bed.held).toBe(false);
    // The hand asks on every tick its card would begin: how often the rider is asked is the module's to hold.
    expect(bed.asked.length).toBe(ticks);
    for (const a of bed.asked) {
      expect(a.how).toBe('place');
      expect(a.body).toBe(bed.e.id);
      // The first lunge's lane alone: the later lunges lock from where he lands, and ask then.
      expect(a.laid.length).toBe(bed.cards[at]!.acts[0]!.marks.filter((m) => m.cls !== null).length);
      for (const l of a.laid) {
        expect(l.from - a.tick).toBe(bed.ctx.ticks(n('tell_s')));
        expect(l.to).toBeGreaterThan(l.from);
      }
    }
    bed.out = open;
    bed.step();
    expect(bed.bag().card).toBe(at);
    expect(bed.places.took).toEqual([bed.state.clock.tick]);
    // What is laid is what was asked on this tick, to the shape and the two ticks.
    const last = bed.asked[bed.asked.length - 1]!;
    expect(last.tick).toBe(bed.state.clock.tick);
    expect(bed.hazards().filter((x) => x.own['harm'] === true).map((x) => ({ shape: x.shape, from: x.liveAt, to: x.endAt }))).toEqual(last.laid);
  });

  it('a body that still holds its place asks the way out all the same, as a later warning', () => {
    const bed = makeEliteBed(eliteOf(h));
    bed.out = () => false;
    bed.rider(d, 0);
    // What his last card left is still warned: the place is his (./places.test.ts), and no place is asked anew.
    bed.held = true;
    bed.bag().place = true;
    const at = bed.cards.findIndex((c) => c.heading === h);
    bed.bag().cds = bed.bag().cds.map((_, i) => (i === at ? 0 : NEVER));
    bed.step();
    expect(bed.bag().card).toBe(-1);
    expect(bed.hazards().length).toBe(0);
    expect(bed.asked.map((a) => a.how)).toEqual(['room']);
    // With nothing of his still warned the hand gave the place back on that tick (./places.test.ts): held again,
    // the card begins on the rider's yes and no place is taken for it.
    bed.held = true;
    bed.bag().place = true;
    bed.out = open;
    bed.step();
    expect(bed.bag().card).toBe(at);
    expect(bed.asked.map((a) => a.how)).toEqual(['room', 'room']);
    expect(bed.places.took.length).toBe(0);
  });

  it('the land\'s place is asked first: with none free the way out is not asked at all', () => {
    const bed = makeEliteBed(eliteOf(h));
    bed.room = false;
    bed.rider(d, 0);
    bed.step(bed.ctx.ticks(n('tell_s')));
    expect(bed.asked.length).toBe(0);
    expect(bed.places.refused.length).toBeGreaterThan(0);
  });
});

// "Before lunge 2 and lunge 3, re-check range (within 3.00 L), clear lane and `EscapeGap` 2.1 L from real
// landed feet (LR471 (13) point 13); abort chain early if any check fails" (l.108).
describe('the linked lunges of Triple Briar Lunge, Alpha Dire Wolf (ENEMIES-elites.md l.108)', () => {
  const h = 'Triple Briar Lunge, Alpha Dire Wolf';
  const n = num(h);
  const d = half(n('rangeFrom_L') + n('range_L'));

  it('each later lunge asks from where he landed, before its lane shows', () => {
    const r = ride(h, d, open);
    const lunges = r.seen.laid.filter((l) => l.form === 'rush');
    expect(lunges.length).toBe(r.bed.cards.find((c) => c.heading === h)!.acts.length);
    // The last asking is the snag's, by the frame's follow (below); the others are the lanes'.
    expect(r.bed.asked.map((a) => a.how)).toEqual(['place', ...lunges.slice(1).map(() => 'room'), 'follow']);
    const lanes = r.bed.asked.filter((a) => a.how !== 'follow');
    // Each asking falls on the tick its lane is laid, with the lane's own two ticks.
    expect(lanes.map((a) => a.tick)).toEqual(lunges.map((l) => l.at));
    expect(lanes.map((a) => a.laid.map((l) => [l.from, l.to]))).toEqual(lunges.map((l) => [[l.liveAt, l.endAt]]));
    // "From real landed feet" (l.108): the answer of the way out notes where he stands each time it is asked.
    const feet: { x: number; y: number }[] = [];
    let its: EliteBed | undefined;
    const again = ride(h, d, () => { feet.push({ ...its!.e.pos }); return true; }, false, (bed) => { its = bed; });
    const from = again.bed.asked.map((a, i) => ({ a, i })).filter(({ a }) => a.how === 'room');
    expect(from.length).toBe(lunges.slice(1).length);
    // Each later lane begins at his feet on the tick it is asked: the box's middle less its half (shapeBox).
    for (const { a, i } of from) {
      const s = a.laid[0]!.shape;
      if (s.kind !== 'box') throw new Error(`A ${s.kind} is no lane`);
      const off = Math.hypot(s.x - s.hx - feet[i]!.x, s.y - s.hy - feet[i]!.y);
      expect(off).toBeCloseTo(0);
    }
    // And he has landed: they are not the feet of the asking before.
    for (const { i } of from) expect(Math.hypot(feet[i]!.x - feet[i - 1]!.x, feet[i]!.y - feet[i - 1]!.y)).toBeGreaterThan(0);
  });

  // "A delayed follow-up consumes one `WarningBudget` place from its tell to the last possible harmful hit,
  // slow or block, transferring the parent place when one is still held ... the rider must keep a reachable
  // `EscapeGap` ... If a follow-up cannot meet the tests, use the plain parent result" (ENEMIES-behaviours.md
  // l.519); "if unavailable, the lunge brakes cleanly with no snag" (ENEMIES-elites.md l.111).
  it('the snag is the frame\'s follow-up: asked once as it would lie, on the tick the last lunge ends; with no way out the lunge brakes with no snag', () => {
    const whole = ride(h, d, open);
    const snag = whole.seen.laid.find((l) => l.form === 'patch')!;
    const lunges = whole.seen.laid.filter((l) => l.form === 'rush');
    const follows = whole.bed.asked.filter((a) => a.how === 'follow');
    expect(follows.map((a) => [a.tick, a.body, a.laid.map((l) => [l.shape.kind, l.from, l.to])])).toEqual([[lunges[lunges.length - 1]!.endAt, whole.bed.e.id, [['circle', snag.liveAt, snag.endAt]]]]);
    expect(snag.at).toBe(follows[0]!.tick);
    expect(whole.bed.places.passed).toEqual([snag.at]);
    expect(whole.bed.places.gave).toEqual([]);
    // No way out with the snag on the ground: every lunge as before, no snag, no moment of one, the same end;
    // the place is given back on the tick it would have passed.
    const none = ride(h, d, (_l, how) => how !== 'follow');
    expect(none.forms).toEqual(lunges.map(() => 'rush'));
    expect(none.bed.asked.filter((a) => a.how === 'follow').length).toBe(1);
    expect(none.bed.ctx.events.some((x) => x.type === 'enemyBeat' && x.beat === 'snag')).toBe(false);
    expect(none.seen.end).toBe(whole.seen.end);
    expect(none.bed.places.passed).toEqual([]);
    expect(none.bed.places.gave).toEqual([snag.at]);
    expect(none.bed.bag().sites ?? []).toEqual([]);
  });

  it('no place of the land to pass and none free: no snag', () => {
    // The Wolf's own place is taken from him on the tick before his last lunge ends, and the land has no other.
    const whole = ride(h, d, open);
    const at = whole.seen.laid.find((l) => l.form === 'patch')!.at;
    const bed = makeEliteBed(eliteOf(h));
    bed.rider(d, 0);
    const card = start(bed, h);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    while (bed.state.clock.tick < at - 1) bed.step();
    bed.held = false;
    bed.bag().place = false;
    bed.room = false;
    const seen = runOut(bed, card);
    expect(seen.laid.some((l) => l.form === 'patch')).toBe(false);
    expect(bed.asked.some((a) => a.how === 'follow')).toBe(false);
    expect(bed.places.refused).toEqual([at]);
  });

  it('a later lunge with no way out is not begun: no lane, the chain ends into the recovery, the snag at the last stop he completed', () => {
    const whole = ride(h, d, open);
    // No later lunge has a way out; the snag's follow-up has.
    const one = ride(h, d, (_l, how) => how !== 'room');
    expect(one.forms).toEqual(['rush', 'patch']);
    expect(rooms(one.bed).length).toBe(1);
    expect(one.seen.end).toBeLessThan(whole.seen.end);
    // The second has one, the third none.
    let asked = 0;
    const two = ride(h, d, (_l, how) => how !== 'room' || (asked += 1) === 1);
    expect(two.forms).toEqual(['rush', 'rush', 'patch']);
    expect(rooms(two.bed).length).toBe(1 + 1);
    // "At the last stop he completed": the snag as it was asked (the follow bears its circle) lies where he stood
    // when the card ended; a lunge alone moves him.
    const snagAt = (r: Ride): { x: number; y: number } => {
      const s = r.bed.asked.find((a) => a.how === 'follow')!.laid[0]!.shape;
      if (s.kind !== 'circle') throw new Error(`A ${s.kind} is no snag`);
      return { x: s.x, y: s.y };
    };
    for (const r of [one, two]) expect(snagAt(r)).toEqual(r.seen.stood);
    // Each lunge carries him on: the snag of two lunges lies neither where the snag of one lies nor where the whole card's does.
    const apart = (a: Ride, b: Ride): number => Math.hypot(snagAt(a).x - snagAt(b).x, snagAt(a).y - snagAt(b).y);
    expect(apart(one, two)).toBeGreaterThan(0);
    expect(apart(two, whole)).toBeGreaterThan(0);
  });
});

// "After R1, if rider stays in 4.80 L and safe route passes ..." (l.147): a veteran's trim is a later warning.
describe('a veteran\'s trim: Double-X Volley of Crossed Hex-Wands, Elder Briar Witch (ENEMIES-elites.md l.147)', () => {
  const h = 'Crossed Hex-Wands, Elder Briar Witch';
  const n = num(h);
  const d = half(n('rangeFrom_L') + n('range_L'));
  const shots = (r: Ride): number => r.forms.filter((f) => f === 'shot').length;

  it('with a way out the trim plays; with none it is not shown and the card ends as the plain card', () => {
    const plain = ride(h, d, open);
    const trim = ride(h, d, open, true);
    expect(shots(trim)).toBe(shots(plain) + shots(plain));
    expect(rooms(trim.bed).length).toBe(1);
    expect(rooms(trim.bed)[0]!.laid.length).toBe(shots(plain));
    const none = ride(h, d, firstAlone, true);
    expect(none.forms).toEqual(plain.forms);
    expect(rooms(none.bed).length).toBe(1);
    expect(none.seen.end - none.seen.laid[0]!.at).toBe(plain.seen.end - plain.seen.laid[0]!.at);
  });
});

// "Re-checking `EscapeGap` 2.1 L (LR471 (13) point 13), locks 3 narrow 2.30 L ... frost-ray lines ...; if
// route check fails, the shockwave finishes cleanly without splinters" (l.309).
describe('the Jarl Frost-Splinters of Glacial Cleave, Frost Giant Jarl (ENEMIES-elites.md l.309)', () => {
  const h = 'Glacial Cleave, Frost Giant Jarl';
  const n = num(h);
  const d = half(n('range_L'));

  it('the cleave asks for its core and its wave; the splinters ask together as the strike ends, and are not laid with no way out', () => {
    const whole = ride(h, d, open);
    const splinters = whole.seen.laid.filter((l) => l.form === 'shot');
    expect(splinters.length).toBeGreaterThan(0);
    expect(whole.bed.asked.map((a) => [a.how, a.laid.length])).toEqual([['place', whole.forms.length - splinters.length], ['room', splinters.length]]);
    expect(whole.bed.asked[1]!.tick).toBe(splinters[0]!.at);
    expect(whole.bed.asked[1]!.laid.map((l) => [l.from, l.to])).toEqual(splinters.map((l) => [l.liveAt, l.endAt]));
    const none = ride(h, d, firstAlone);
    expect(none.forms).toEqual(whole.forms.filter((f) => f !== 'shot'));
    // The shockwave is whole: the same marks with the same ticks, and the same recovery.
    expect(none.seen.laid.map((l) => [l.liveAt - l.at, l.endAt - l.at])).toEqual(whole.seen.laid.slice(0, none.forms.length).map((l) => [l.liveAt - l.at, l.endAt - l.at]));
    expect(none.seen.stages['recover']).toBe(whole.seen.stages['recover']);
    expect(rooms(none.bed).length).toBe(1);
  });
});

// "Each legal pool locks a fixed 1.00 L diameter crimson acid-crest Landing ring ..., obeying
// `LandRule.SiteRest` 1.50 s, no overlap and `EscapeGap` 2.1 L (LR471 (13) point 13). Candidate spots skipped
// by cap or site checks show only a brief harmless cosmetic splash and zero crimson ring" (l.177).
describe('the Troll Bile Pools of Acid Stampede, Bile-Belly Troll (ENEMIES-elites.md l.177)', () => {
  const h = 'Acid Stampede, Bile-Belly Troll';
  const n = num(h);
  const d = half(n('rangeFrom_L') + n('range_L'));
  const pools = (r: Ride): Seen['laid'] => r.seen.laid.filter((l) => l.form === 'pool');

  it('each pool asks for itself as it is laid, its disk from the tick it lies to the tick it dries; with no way out the spot is skipped', () => {
    const whole = ride(h, d, open);
    expect(pools(whole).length).toBeGreaterThan(0);
    expect(rooms(whole.bed).length).toBe(pools(whole).length);
    expect(rooms(whole.bed).map((a) => [a.tick, a.body, a.laid.map((l) => [l.shape.kind, l.from, l.to])])).toEqual(pools(whole).map((p) => [p.at, whole.bed.e.id, [['circle', p.liveAt, p.endAt]]]));
    const none = ride(h, d, firstAlone);
    expect(pools(none).length).toBe(0);
    expect(none.forms).toEqual(whole.forms.filter((f) => f !== 'pool'));
    // Every spot of the wake was tried and skipped: more askings than the cap lets pools lie.
    expect(rooms(none.bed).length).toBeGreaterThan(pools(whole).length);
  });
});

// "0.25 s pivot beat if linking straight into X-Cleave Finish (only if rider is within 2.50 L and safe route
// holds); otherwise 0.68 s standalone Recovery" (l.376).
describe('the link of Twin-Blade Rush into X-Cleave Finish, Dread Champion (ENEMIES-elites.md l.376)', () => {
  const h = 'Twin-Blade Rush, Dread Champion';
  const n = num(h);

  it('the finish asks as the rush stops; with no way out the rush ends in its own recovery and no cleave shows', () => {
    const whole = ride(h, n('range_L'), open);
    expect(whole.forms).toEqual(['rush', 'cone', 'cone']);
    expect(whole.bed.asked.map((a) => [a.how, a.laid.length])).toEqual([['place', 1], ['room', whole.forms.length - 1]]);
    expect(whole.bed.asked[1]!.tick).toBe(whole.seen.laid[0]!.endAt);
    // Asked for the ticks the finish will hurt on: after the pivot's beat and the finish's own tell.
    expect(whole.bed.asked[1]!.laid.map((l) => [l.from, l.to])).toEqual(whole.seen.laid.slice(1).map((l) => [l.liveAt, l.endAt]));
    const none = ride(h, n('range_L'), firstAlone);
    expect(none.forms).toEqual(['rush']);
    expect(none.seen.end - none.seen.laid[0]!.endAt).toBe(none.bed.ctx.ticks(n('recovery_s')));
    // The finish did not play: its cooldown is not begun by this card.
    expect(none.bed.bag().first).toBe(-1);
  });
});

// "Level 6 veteran trim adds Ashen Finality on death (... using an elite `WarningBudget` place): an actual
// lethal hit ... warns a 1.10 L radius ... Landing ring (0.90 s tell, verifying `EscapeGap` 2.1 L ...; skipped
// cleanly on arena clear, withdrawal or blocked exit, leaving ordinary death art harmless)" (l.390).
// The manager's BUILD-31, item 7d: "Ashen Finality holds an elite place from the lethal hit through its Hit; a
// place its body's own attack held is free for it on the lethal tick; with none free it is skipped as the card
// skips it; it never waits and never goes over the ceiling." The place and the way out are the frame's
// follow-up (Host.follow): the place first, then the way out, then the ring stands.
describe('Ashen Finality, Dread Champion (ENEMIES-elites.md l.390; BUILD-31, 7d)', () => {
  const h = 'X-Cleave Finish, Dread Champion';
  const RUSH = 'Twin-Blade Rush, Dread Champion';
  /** The module's kill (src/sim/enemies/index.ts): the hand's `died`, then its `leave`, and the module frees the body's place. */
  const kill = (bed: EliteBed): void => {
    elites.died!(bed.state, bed.ctx, bed.e, bed.host, null);
    bed.leave();
  };
  const veteran = (): EliteBed => {
    const bed = makeEliteBed(eliteOf(h), false, true);
    bed.rider(NEVER, NEVER);
    return bed;
  };
  /** A veteran killed in the tell of his rush: he holds his card's place on the lethal tick. */
  const inTell = (): EliteBed => {
    const bed = makeEliteBed(eliteOf(h), false, true);
    const n = num(RUSH);
    bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
    start(bed, RUSH);
    expect(bed.held).toBe(true);
    expect(bed.hazards().filter((x) => x.phase !== 'spent').length).toBeGreaterThan(0);
    return bed;
  };
  const rings = (bed: EliteBed) => bed.state.hazards.filter((x) => x.own['stays'] === true && x.phase !== 'spent');

  it('he holds no place and one is free: the ring is shown, asked once as a follow-up of his, and the place is its own from its tell through its Hit', () => {
    const bed = veteran();
    const tick = bed.state.clock.tick;
    kill(bed);
    expect(rings(bed).length).toBe(1);
    const ring = rings(bed)[0]!;
    expect(bed.asked).toEqual([{ tick, how: 'follow', body: bed.e.id, laid: [{ shape: ring.shape, from: ring.liveAt, to: ring.endAt }] }]);
    expect(ring.own['place']).toBe(true);
    expect(ring.tellAt).toBe(tick);
    expect(ring.endAt - ring.liveAt).toBe(bed.cards.find((c) => c.death !== null)!.death!.live);
    expect(bed.places).toEqual({ took: [], gave: [], refused: [], passed: [], stray: [] });
  });

  it('he holds his card\'s place on the lethal tick: it passes to the ring, with none free beside it; nothing is given back twice', () => {
    const bed = inTell();
    bed.room = false;
    const tick = bed.state.clock.tick;
    kill(bed);
    expect(rings(bed).length).toBe(1);
    expect(rings(bed)[0]!.own['place']).toBe(true);
    expect(bed.places.passed).toEqual([tick]);
    expect(bed.places.gave).toEqual([]);
    expect(bed.places.stray).toEqual([]);
    expect(bed.places.refused).toEqual([]);
    expect(bed.held).toBe(false);
    // What he had warned ends with him; the ring alone is left.
    expect(bed.state.hazards.filter((x) => x.phase !== 'spent')).toEqual(rings(bed));
  });

  it('the way out is asked with his own marks ended: the ring is not skipped for a mark that dies with him', () => {
    const bed = inTell();
    let live = -1;
    bed.out = (_laid, how) => {
      if (how === 'follow') live = bed.state.hazards.filter((x) => x.ownerId === bed.e.id && x.phase !== 'spent').length;
      return true;
    };
    kill(bed);
    expect(live).toBe(0);
    expect(rings(bed).length).toBe(1);
  });

  it('he holds none and none is free: skipped, with no asking; it never waits, no ring is shown on any later tick', () => {
    const bed = veteran();
    bed.room = false;
    const tick = bed.state.clock.tick;
    kill(bed);
    expect(rings(bed).length).toBe(0);
    expect(bed.asked).toEqual([]);
    expect(bed.places.refused).toEqual([tick]);
    bed.e.gone = true;
    bed.room = true;
    const death = bed.cards.find((c) => c.death !== null)!.death!;
    bed.step(death.tell + death.live);
    expect(bed.state.hazards.length).toBe(0);
    expect(bed.asked).toEqual([]);
  });

  it.each([['holding no place', veteran], ['holding his card\'s place', inTell]] as const)('a blocked exit, %s: no ring is shown, asked once, and no place passes to it', (_name, lay) => {
    const bed = lay();
    bed.out = (_laid, how) => how !== 'follow';
    const tick = bed.state.clock.tick;
    kill(bed);
    expect(rings(bed).length).toBe(0);
    expect(bed.state.hazards.filter((x) => x.phase !== 'spent').length).toBe(0);
    expect(bed.asked.filter((a) => a.tick === tick && a.how === 'follow').length).toBe(1);
    expect(bed.places.passed).toEqual([]);
    expect(bed.places.stray).toEqual([]);
  });

  it('a plain Champion leaves no ring and asks nothing', () => {
    const plain = makeEliteBed(eliteOf(h));
    plain.rider(NEVER, NEVER);
    kill(plain);
    expect(plain.asked.length).toBe(0);
    expect(plain.state.hazards.length).toBe(0);
  });

  it('a host with no follow-up: the ring asks with no body and holds no place', () => {
    const bed = veteran();
    delete bed.host.follow;
    kill(bed);
    expect(rings(bed).length).toBe(1);
    const ring = rings(bed)[0]!;
    expect(bed.asked).toEqual([{ tick: bed.state.clock.tick, how: 'room', body: null, laid: [{ shape: ring.shape, from: ring.liveAt, to: ring.endAt }] }]);
    expect(ring.own['place']).toBeUndefined();
    const none = veteran();
    delete none.host.follow;
    none.out = () => false;
    kill(none);
    expect(none.state.hazards.length).toBe(0);
    expect(none.asked.length).toBe(1);
  });
});

// "Check existing and new damage shapes" (ENEMIES-behaviours.md l.39): what is asked is what will hurt, no more.
// A neutral cue (a rally's outline, a birth circle) is no damage shape, and a mark that follows a shot to the
// place it ends (the one `ends` mark, a veteran's) lies where no asking before the shot can know.
describe('nothing is asked that the card does not lay to hurt: each of the 32 cards, plain and veteran', () => {
  for (const veteran of [false, true]) {
    for (const p of PLAYS) {
      it(`${p.heading}${veteran ? ', veteran' : ''}`, () => {
        const n = num(p.heading);
        const bed = makeEliteBed(eliteOf(p.heading), false, veteran);
        const spot = p.rider(n);
        bed.rider(spot.x, spot.y);
        p.setup?.(bed, n);
        const at = start(bed, p.heading);
        bed.bag().cds = bed.bag().cds.map(() => NEVER);
        const seen = runOut(bed, at);
        const follows: string[] = bed.cards[at]!.acts.flatMap((a) => a.marks.filter((m) => m.ends > 0).map((m) => m.form));
        const hurts = seen.laid.filter((l) => l.harm && !follows.includes(l.form));
        // A follow-up of the land's rule is asked by the frame's follow, of the patch that never hurts: each is
        // laid on the tick it is asked, as asked.
        const follow = bed.asked.filter((a) => a.how === 'follow');
        expect(bed.asked.filter((a) => a.how !== 'follow').flatMap((a) => a.laid).length).toBe(hurts.length);
        expect(follow.map((a) => [a.tick, a.laid.map((l) => [l.from, l.to])])).toEqual(seen.laid.filter((l) => l.form === 'patch' && bed.cards[at]!.patch!.rule).map((l) => [l.at, [[l.liveAt, l.endAt]]]));
        // A card with no shape that hurts still asks, with none: the module tells the rider of the start.
        expect(bed.asked.length).toBeGreaterThan(0);
      });
    }
  }
});
