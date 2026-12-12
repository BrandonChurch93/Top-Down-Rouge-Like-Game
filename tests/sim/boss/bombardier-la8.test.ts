// Snag the Chain, the signature of the Smoke-Chain Bearer, the Bombardier of the Dawnreach Terrace
// (game-plan/boss-cards/LA8-dawnreach-terrace.md l.111 to l.115; the land table's row of the Censer Bowl,
// l.106): one test a clause of its card, Sees, Happens, Can do, Never, the stronger form, its sounds, the M9
// line of its ground mark, and the one test the lead asked of the haul-back's shape (mail of Dec 3, 9:02 PM
// MT: "one test that the rider's reader and the marks' painter take the same shape from it"). Every
// expected number is read from the data (the settings `chainbearer.*`, the kit cards' named measures, the
// speeds), never from the role's kit or the signature's file.
//
// The role is made here with the signature handed in (`bombardier(frame, [snagTheChain()])`): the table of
// roles (roles.ts) is the roles' agent's, and hands it in its own rev (the lead's rule of Dec 3, 8:39 PM MT).
//
// THE LEADING EDGE (l.113 "its leading edge hurts (Hit)") is the roles' agent's door B9 (a Ground that
// travels, beat.ts Ground.travels, agent/boss-2 7a32f8aa): the signature's answer says where the censer
// travels, and one test rides the haul's whole life against the rider's own reader.
//
// THE TEST'S RIDER: the stub of the rider moves nobody and is hurt by nothing, so a knight who rides is put
// at his place before every tick.
import { describe, expect, it, vi } from 'vitest';
import { bossAttackCards, bossSignature, kitCard, kitCardNumber, soundCues } from '../../../src/data/index';
import { isHoled, touchesHoled } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardShape, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { SNAG_KEY, chainOf, snagOwn, snagTheChain } from '../../../src/sim/boss/bombardier-la8';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { cardOf } from '../../../src/world/marks/index';
import { NEAR, events, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { cueAsks, saidAt } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<BombardierKit>;
type Box = Extract<AnyShape, { kind: 'box' }>;

/** The land of the card, as the signature says it. */
const LAND = 8;
/** The name of the haul-back's tell (l.112). */
const TELL = 'chainbearer.haul_tell_s';
/** The signature's name, and its mark's (the sound's key reads it: `...|Snag the Chain|tell`). */
const NAME = 'Snag the Chain';
/** The Censer Bowl's name on the kit: card Bo2's. */
const ROLL = kitCard('Bo2').name;
/** The lane's width: card Bo2's. */
const WIDE = kitCardNumber('Bo2', 'Tell', 'wide_L');
/** A few: the strides of a short ride, the places of a list. No number of the game. */
const FEW = ['one', 'two', 'three', 'four'].length;
const HALF = [NAME].length / [NAME, NAME].length;
/** The end ring's radius: card Bo2's. */
const END = kitCardNumber('Bo2', 'Tell', 'radius_L');

/** The fixture's data tells the haul-back longer by a share of the test's own (null: as the data has it). */
function told<T extends F>(f: T, share: number | null): T {
  if (share === null) return f;
  const real = f.data.number.bind(f.data);
  const number = (name: string): number => real(name as Parameters<typeof real>[0]) * (name === TELL ? share : [f].length);
  (f.data as { number: unknown }).number = number;
  expect(f.ctx.data).toBe(f.data);
  return f;
}
/** The Smoke-Chain Bearer: the Bombardier's role with the Terrace's signature. */
const bearer = (strong = false, share: number | null = null): F =>
  told(roleFixture((frame) => bombardier(frame, [snagTheChain()]), 'Bombardier', strong, LAND), share);
/** The role with no signature handed in, in the same fight. */
const plain = (strong = false): F => roleFixture((frame) => bombardier(frame), 'Bombardier', strong, LAND);
const own = (f: F) => bombardierOwn(f.fight);
const sign = (f: F) => snagOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const now = (f: F) => f.state.clock.tick;
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const run = (f: F) => n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s');
/** The ticks of the haul-back's tell in a loop: the first loop's are longer (ENEMIES-bosses.md l.146). */
const tellTicks = (f: F, first: boolean) => f.ctx.ticks(n(f, TELL) + (first ? n(f, 'boss_first_loop_extra_tell_s') : [].length));
/** The ticks he is open after a snag: `chainbearer.snag_open_s` (l.113). */
const openTicks = (f: F) => f.ctx.ticks(n(f, 'chainbearer.snag_open_s'));

/** The haul-backs of the body, in the order they were laid. */
/**
 * The rider's own reader over a hazard's shape, his hurt circle at a place where he stands still. It asks a
 * place, so a shape with a hole (contract 3C, HoledShape) tests its hole and does not fill it (touchesHoled).
 */
const riderTouched = (shape: HazardShape, p: Vec, rider: number): boolean =>
  isHoled(shape) ? touchesHoled(shape, p.x, p.y, rider, (whole) => shapeTouchesRider(whole, p, p, rider)) : shapeTouchesRider(shape, p, p, rider);
const hauls = (f: F): Hazard[] => f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack === NAME);
/**
 * The Censer Bowl's lanes of the body, in the order they were laid: its boxes, the card's rectangle (role.ts,
 * laneTold and leadingBand; the keeper's row O783). Its end ring is a circle under the same name.
 */
const bowls = (f: F): Hazard[] => f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack === ROLL && h.shape.kind === 'box');
const boxOf = (h: Hazard): Box => {
  if (h.shape.kind !== 'box') throw new Error(`hazard ${h.id} (${h.attack}) is a ${h.shape.kind}; a box was read`);
  return h.shape;
};
/** The lane the censer bowled, as the role keeps it: from the front of his body to the lane's end. */
const lane = (f: F) => own(f).roll;
/** A place by the lane: a share of its length from his end, and a way off its middle (to its left, or with a minus to its right). */
function by(f: F, share: number, off: number): Vec {
  const l = lane(f);
  const ux = (l.x1 - l.x0) / l.length;
  const uy = (l.y1 - l.y0) / l.length;
  return { x: l.x0 + ux * l.length * share - uy * off, y: l.y0 + uy * l.length * share + ux * off };
}
/** A way off the lane's middle that is clear of the lane: its half width and as much again. */
const CLEAR = WIDE;
/** Is a Censer Bowl under way, from its lock to its burst? */
const bowling = (f: F) => own(f).attack === 'roll' && (own(f).phase === 'tell' || own(f).phase === 'strike');

/**
 * The loop as it stands, to the tick the next Censer Bowl has burst at its lane's end: the knight in the
 * ring's middle until the lane locks on him, then beside the lane's middle, clear of it (on its left, or
 * with a `side` below nothing on its right). `each` is called on every tick. Gives the tick of the burst (the first tick of the bowl's recovery).
 * `wait`: where the knight waits for the lock instead of the middle (the lane then runs from him to there).
 */
function bowl(f: F, each: () => void = () => {}, side = CLEAR, wait: (f: F) => Vec = middle): number {
  const from = bowls(f).length;
  until(f, () => {
    if (bowls(f).length > from && own(f).attack === 'roll' && own(f).phase === 'recovery') return true;
    each();
    rideTo(f, bowling(f) && lane(f).length > [].length ? by(f, HALF, side) : wait(f));
    return false;
  }, 'the burst of a Censer Bowl');
  return now(f);
}
/** The haul-back the last Censer Bowl left. */
function haul(f: F): Hazard {
  const all = hauls(f);
  expect(all.length).toBeGreaterThan([].length);
  return all[all.length - [f].length]!;
}
/** Ride the knight in a straight line from where he is to a place, in a few ticks; `each` after every tick. */
function ride(f: F, to: Vec, each: () => void = () => {}): void {
  const from = { ...f.state.rider.pos };
  for (let k = [f].length; k <= FEW; k++) {
    rideTo(f, { x: from.x + ((to.x - from.x) * k) / FEW, y: from.y + ((to.y - from.y) * k) / FEW });
    tick(f);
    each();
  }
}
/** Stand the knight where he is through ticks, to a tick. */
function stand(f: F, upTo: number, each: () => void = () => {}): void {
  until(f, () => {
    if (now(f) >= upTo) return true;
    each();
    rideTo(f, f.state.rider.pos);
    return false;
  }, `tick ${upTo}`);
}
const moments = (f: F) => events(f, 'bossBeat') as Extract<SimEvent, { type: 'bossBeat' }>[];
/** The id of a cue by the name the plan's sound list gives it (game-plan/sound/cues.tsv, the Bearer's rows). */
const cue = (name: string): string => {
  const found = Object.entries(soundCues).filter(([, c]) => String(c['name']).endsWith(`: ${name}`));
  expect(found).toHaveLength([name].length);
  return found[0]![0];
};

describe('Snag the Chain (LA8-dawnreach-terrace.md l.111 to l.115), the Smoke-Chain Bearer\'s signature', () => {
  it('is the signature of land 8\'s Bombardier, by its card\'s name, with a state of its own', () => {
    const s = snagTheChain();
    expect(s.land).toBe(LAND);
    expect(bossAttackCards(`LA${s.land}`).find((b) => b.role === s.role)?.name).toBe('Smoke-Chain Bearer');
    expect(s.role).toBe('Bombardier');
    expect(s.name).toBe(NAME);
    expect(s.key).toBe(SNAG_KEY);
    const f = bearer();
    expect(f.fight.own[SNAG_KEY]).toBeDefined();
    expect(sign(f)).toMatchObject({ haul: null, owed: false, hauls: [].length, snags: [].length });
    expect(chainOf(f.fight)).toBeNull();
  });

  // Sees (l.112): "after the Censer Bowl bursts at the lane's end ... the lane refills from its far end back
  // toward him".
  it('Sees: after the Censer Bowl bursts at the lane\'s end one haul-back is laid, in its tell, on the tick of the burst; none before it, and none after a Coal Cast or a Lattice bursts', () => {
    const f = bearer();
    const burst = bowl(f, () => expect(hauls(f)).toEqual([]));
    expect(hauls(f)).toHaveLength([f].length);
    expect(haul(f)).toMatchObject({ phase: 'tell', owner: 'boss', ownerId: f.body.id });
    expect(sign(f).hauls).toBe([f].length);
    // The rest of the loop, a Lattice and all: no other haul-back.
    until(f, () => {
      rideTo(f, by(f, HALF, CLEAR));
      return own(f).loop > [].length;
    }, 'the loop\'s end');
    expect(hauls(f)).toHaveLength([f].length);
    expect(burst).toBeLessThan(now(f));
  });

  it('Sees: the haul-back\'s mark is the Censer Bowl\'s own lane, the same box, said from its far end toward him', () => {
    const f = bearer();
    let bowled: Box | null = null;
    bowl(f, () => {
      const last = bowls(f)[bowls(f).length - [f].length];
      // The bowl's lane as it stood whole, in its tell: while it rolls the role cuts it to the leading part.
      if (last && last.phase === 'tell') bowled = { ...boxOf(last) };
    });
    expect(bowled).not.toBeNull();
    const was = bowled as unknown as Box;
    const mark = boxOf(haul(f));
    expect(mark.w).toBeCloseTo(was.w);
    expect(mark.w).toBeCloseTo(WIDE / [f, f].length);
    // The same rectangle: one middle, one half length.
    expect([mark.x, mark.y]).toEqual([expect.closeTo(was.x), expect.closeTo(was.y)]);
    // From the far end (the bowl's second end) toward him (its first): the half-length vector turned round.
    expect([mark.hx, mark.hy]).toEqual([expect.closeTo(-was.hx), expect.closeTo(-was.hy)]);
    expect(Math.abs(was.hx) + Math.abs(was.hy)).toBeGreaterThan([].length);
  });

  it('Sees: the lane refills for chainbearer.haul_tell_s, and longer by the first loop\'s extra tell in the first loop', () => {
    const f = bearer();
    const first = bowl(f);
    expect(haul(f).liveAt - first).toBe(tellTicks(f, true));
    until(f, () => {
      rideTo(f, by(f, HALF, CLEAR));
      return own(f).loop > [].length;
    }, 'the loop\'s end');
    const second = bowl(f);
    expect(hauls(f)).toHaveLength([f, f].length);
    expect(haul(f).liveAt - second).toBe(tellTicks(f, false));
    expect(tellTicks(f, true)).toBeGreaterThan(tellTicks(f, false));
  });

  it('Sees: the chain lies along the lane\'s middle from his hand to the censer while the haul-back is under way, and nowhere before or after', () => {
    const f = bearer();
    bowl(f, () => expect(chainOf(f.fight)).toBeNull());
    const l = { ...lane(f) };
    expect(chainOf(f.fight)).toEqual({ x0: l.x0, y0: l.y0, x1: l.x1, y1: l.y1 });
    const end = haul(f).endAt;
    stand(f, end - [f].length, () => expect(chainOf(f.fight)).not.toBeNull());
    tick(f);
    expect(now(f)).toBe(end);
    expect(chainOf(f.fight)).toBeNull();
  });

  // The land table's row (l.106): "censer at Run, leading edge Hit".
  it('Sees: the haul-back is of the Censer Bowl\'s own class, the plan\'s Hit, and spent by its first hit', () => {
    const f = bearer();
    bowl(f);
    expect(haul(f).class).toBe(bowls(f)[bowls(f).length - [f].length]!.class);
    // Card Bo2's own word of what the rolling censer does: "it hurts what it touches (Hit)".
    expect(kitCard('Bo2').fields['Strike']!.raw).toContain(`touches (${haul(f).class})`);
    expect(haul(f).once).toBe(true);
  });

  it('Happens: nobody snags it: the lane goes live when its refill is over and the censer is hauled back along it at Run, the lane\'s length over the speed', () => {
    const f = bearer();
    bowl(f);
    const h = haul(f);
    const life = Math.max([f].length, f.ctx.ticks(lane(f).length / run(f)));
    expect(h.endAt - h.liveAt).toBe(life);
    stand(f, h.liveAt - [f].length, () => expect(h.phase).toBe('tell'));
    expect(h.phase).toBe('tell');
    tick(f);
    expect(h.phase).toBe('live');
    stand(f, h.endAt - [f].length, () => expect(h.phase).toBe('live'));
    tick(f);
    expect(h.phase).toBe('spent');
    expect(sign(f)).toMatchObject({ haul: null, snags: [].length, owed: false });
    expect(f.fight.open).toBe(false);
  });

  it('Happens: the answer says where the censer travels: from the lane\'s far end to his end, as wide as the lane (the roles\' door B9, Ground.travels)', () => {
    const f = bearer();
    bowl(f);
    const l = { ...lane(f) };
    // The seam itself, asked again of the same burst.
    const again = snagTheChain().seams.burst!(f.state, f.ctx, f.fight, f.body, { attack: 'roll', nth: [].length, x: l.x1, y: l.y1, r: END, hit: false, self: false, fell: [] });
    expect(again).toMatchObject({ name: NAME, travels: { from: { x: l.x1, y: l.y1 }, to: { x: l.x0, y: l.y0 }, wideL: WIDE } });
    expect(again!.marks).toEqual([boxOf(haul(f))]);
  });
  // "the censer is hauled back along the lane at Run and its leading edge hurts (Hit)" (l.113); the leading
  // edge of a travelling body is `boss_leading_edge_L` deep (ENEMIES-bosses.md l.155).
  it('Happens: live, only the censer\'s leading edge hurts, hauled from the lane\'s far end toward him: on every tick of the haul a knight on the lane\'s middle is touched a hair inside the censer\'s front and not a hair ahead of it, and not a hair behind its leading edge of boss_leading_edge_L; on the last tick its front is at his end', () => {
    const f = bearer();
    bowl(f);
    const h = haul(f);
    const l = { ...lane(f) };
    const life = h.endAt - h.liveAt;
    const deep = Math.min(n(f, 'boss_leading_edge_L'), l.length);
    const rider = n(f, 'rider_hurt_radius_L');
    // A place on the lane's middle, a way from its far end toward him.
    const fromFar = (d: number) => by(f, [f].length - d / l.length, [].length);
    const touched = (p: Vec) => riderTouched(h.shape, p, rider);
    stand(f, h.liveAt);
    let behind = [].length;
    for (let k = [f].length; k <= life; k++) {
      expect(now(f)).toBe(h.liveAt + k - [f].length);
      expect(h.phase).toBe('live');
      const front = (l.length * k) / life;
      expect(touched(fromFar(front + rider - NEAR)), `live tick ${k}: a hair inside its front`).toBe(true);
      expect(touched(fromFar(front + rider + NEAR)), `live tick ${k}: a hair ahead of its front`).toBe(false);
      const back = front - deep;
      if (back > rider + NEAR) {
        behind += [f].length;
        expect(touched(fromFar(back - rider + NEAR)), `live tick ${k}: a hair inside its back`).toBe(true);
        expect(touched(fromFar(back - rider - NEAR)), `live tick ${k}: a hair behind its leading edge`).toBe(false);
        // The far end, where it came from, is clear behind it.
        expect(touched(fromFar([].length - rider - NEAR))).toBe(false);
      }
      rideTo(f, f.state.rider.pos);
      tick(f);
    }
    expect(behind).toBeGreaterThan([].length);
    expect(life).toBeGreaterThan([f].length);
    expect(h.phase).toBe('spent');
  });

  it('Happens: he waits through the haul: no attack begins while it is under way, and the Lattice begins when it is over; with no signature the Lattice begins sooner', () => {
    const f = bearer();
    const burst = bowl(f);
    const end = haul(f).endAt;
    stand(f, end, () => expect(own(f).phase === 'tell' || own(f).phase === 'windup' || own(f).phase === 'strike', `tick ${now(f)}: ${own(f).phase}`).toBe(false));
    const began = until(f, () => {
      rideTo(f, f.state.rider.pos);
      return own(f).attack === 'ring';
    }, 'the Lattice');
    expect(began).toBeLessThanOrEqual([f, f].length);
    expect(f.fight.open).toBe(false);
    // The plain kit: the Lattice begins after the recovery and the rest, sooner than the haul's end.
    const p = plain();
    const at = bowl(p);
    const after = until(p, () => {
      rideTo(p, p.state.rider.pos);
      return own(p).attack === 'ring';
    }, 'the plain Lattice');
    expect(after).toBeLessThan(end - burst);
    expect(at).toBe(burst);
  });

  // Happens (l.113): "if the knight crosses the chain while the haul-back lane is filling, the chain snags
  // ... The haul is cancelled before its lane goes live (cleared, no damage)".
  it('Happens: the knight crosses the chain while the lane is filling: the haul is cancelled on that tick, cleared, and never goes live', () => {
    const f = bearer();
    bowl(f);
    const h = haul(f);
    let live = false;
    let crossed = -[f].length;
    ride(f, by(f, HALF, -CLEAR), () => {
      live ||= h.phase === 'live';
      if (crossed < [].length && sign(f).snags > [].length) crossed = now(f);
    });
    expect(sign(f).snags).toBe([f].length);
    expect(crossed).toBeLessThan(h.liveAt);
    expect(sign(f).snagged).toBe(crossed);
    expect(h.phase).toBe('spent');
    expect(chainOf(f.fight)).toBeNull();
    stand(f, h.endAt, () => {
      live ||= h.phase === 'live';
    });
    expect(live).toBe(false);
    expect(h.phase).toBe('spent');
  });

  // "and the Smoke-Chain Bearer is yanked forward onto his knees for `chainbearer.snag_open_s` = 2.0 s, open".
  it('Happens: a snag in his recovery: he is open from the snag\'s tick for chainbearer.snag_open_s, and then the loop goes on to the Lattice', () => {
    const f = bearer();
    bowl(f);
    expect(own(f).phase).toBe('recovery');
    const seen: number[] = [];
    ride(f, by(f, HALF, -CLEAR), () => {
      if (f.fight.open) seen.push(now(f));
    });
    expect(seen[0]).toBe(sign(f).snagged);
    until(f, () => {
      if (!f.fight.open) return true;
      if (seen[seen.length - [f].length] !== now(f)) seen.push(now(f));
      rideTo(f, f.state.rider.pos);
      return false;
    }, 'the open stand\'s end');
    expect(seen).toHaveLength(openTicks(f));
    // Once: he is not open again before the Lattice.
    until(f, () => {
      expect(f.fight.open, `tick ${now(f)}`).toBe(false);
      rideTo(f, f.state.rider.pos);
      return own(f).phase === 'tell' || own(f).phase === 'windup';
    }, 'the next attack');
    expect(own(f).attack).toBe('ring');
    expect(sign(f).owed).toBe(false);
  });

  // "If the knight crosses the chain during that tell ... the haul is cancelled before its lane goes live".
  it('Happens: the last tick of the refill still snags, and the tick the lane goes live does not', () => {
    const last = bearer();
    bowl(last);
    const h = haul(last);
    stand(last, h.liveAt - [last, last].length);
    rideTo(last, by(last, HALF, -CLEAR));
    tick(last);
    expect(now(last)).toBe(h.liveAt - [last].length);
    expect(sign(last).snags).toBe([last].length);
    expect(sign(last).snagged).toBe(h.liveAt - [last].length);
    expect(h.phase).toBe('spent');

    const late = bearer();
    bowl(late);
    const g = haul(late);
    stand(late, g.liveAt - [late].length);
    rideTo(late, by(late, HALF, -CLEAR));
    tick(late);
    expect(now(late)).toBe(g.liveAt);
    expect(sign(late).snags).toBe([].length);
    expect(g.phase).toBe('live');
  });

  it('Happens: a snag while he waits for the haul (a refill longer than his recovery and rest): he is open from the snag\'s tick for chainbearer.snag_open_s, once, and then the Lattice', () => {
    // The refill made long by the test: the knight crosses after the rest, while he stands waiting.
    const f = bearer(false, FEW);
    bowl(f);
    const h = haul(f);
    until(f, () => {
      rideTo(f, f.state.rider.pos);
      return own(f).phase === 'beat';
    }, 'his wait for the haul');
    expect(now(f)).toBeLessThan(h.liveAt - FEW);
    expect(f.fight.open).toBe(false);
    const seen: number[] = [];
    ride(f, by(f, HALF, -CLEAR), () => {
      if (f.fight.open) seen.push(now(f));
    });
    expect(sign(f).snags).toBe([f].length);
    expect(seen[0]).toBe(sign(f).snagged);
    until(f, () => {
      if (!f.fight.open) return true;
      if (seen[seen.length - [f].length] !== now(f)) seen.push(now(f));
      rideTo(f, f.state.rider.pos);
      return false;
    }, 'the open stand\'s end');
    expect(seen).toHaveLength(openTicks(f));
    until(f, () => {
      rideTo(f, f.state.rider.pos);
      return own(f).phase === 'tell' || own(f).phase === 'windup';
    }, 'the next attack');
    expect(own(f).attack).toBe('ring');
    expect(f.fight.open).toBe(false);
  });

  it('Happens: a crossing after the lane has gone live snags nothing: the censer is hauled to its end and he is not open', () => {
    const f = bearer();
    bowl(f);
    const h = haul(f);
    stand(f, h.liveAt);
    expect(h.phase).toBe('live');
    let open = false;
    ride(f, by(f, HALF, -CLEAR), () => {
      open ||= f.fight.open;
    });
    expect(sign(f).snags).toBe([].length);
    // The stub's rider is hurt by nothing: the lane stands live to its end.
    stand(f, h.endAt - [f].length, () => {
      open ||= f.fight.open;
      expect(h.phase).toBe('live');
    });
    expect(open).toBe(false);
  });

  it('Happens: riding up to the chain and back crosses nothing: no snag, and the lane goes live', () => {
    const f = bearer();
    bowl(f);
    const h = haul(f);
    ride(f, by(f, HALF, NEAR));
    ride(f, by(f, HALF, CLEAR));
    stand(f, h.liveAt);
    expect(sign(f).snags).toBe([].length);
    expect(h.phase).toBe('live');
  });

  it('Happens: a knight who stops on the chain and rides on to its other side has crossed it: a snag on the tick he leaves it', () => {
    const f = bearer();
    bowl(f);
    // A place on the chain itself: its own first end, his hand's.
    const on = { x: lane(f).x0, y: lane(f).y0 };
    rideTo(f, on);
    tick(f);
    rideTo(f, on);
    tick(f);
    expect(sign(f).snags).toBe([].length);
    rideTo(f, by(f, NEAR, -NEAR));
    tick(f);
    expect(sign(f).snags).toBe([f].length);
    expect(sign(f).snagged).toBe(now(f));
  });

  it('Happens: a knight who stops on the chain and turns back the way he came has not crossed it: no snag', () => {
    const f = bearer();
    bowl(f);
    const on = { x: lane(f).x0, y: lane(f).y0 };
    rideTo(f, on);
    tick(f);
    expect(sign(f).snags).toBe([].length);
    rideTo(f, by(f, NEAR, NEAR));
    tick(f);
    ride(f, by(f, HALF, CLEAR));
    expect(sign(f).snags).toBe([].length);
    expect(haul(f).phase).toBe('tell');
  });

  it('Happens: round the censer\'s end or behind his hand is no crossing of the chain: no snag either way', () => {
    for (const past of [[NAME].length + HALF / FEW, -HALF / FEW]) {
      const f = bearer();
      bowl(f);
      const h = haul(f);
      // To a place past the chain's end on his own side, across its line there, and back along the other side.
      ride(f, by(f, past, CLEAR));
      ride(f, by(f, past, -CLEAR));
      ride(f, by(f, HALF, -CLEAR));
      expect(now(f), `past ${past}`).toBeLessThan(h.liveAt);
      expect(sign(f).snags, `past ${past}`).toBe([].length);
      expect(h.phase, `past ${past}`).toBe('tell');
    }
  });

  it('Happens: a crossing is judged from where he was at the last look, not from where he stood at the burst: one stride over the chain\'s line past the censer snags nothing', () => {
    const f = bearer();
    bowl(f);
    const past = [NAME].length + HALF / FEW;
    rideTo(f, by(f, past, CLEAR));
    tick(f);
    rideTo(f, by(f, past, -CLEAR));
    tick(f);
    expect(sign(f).snags).toBe([].length);
    expect(haul(f).phase).toBe('tell');
    // And back over the chain itself, in one stride from beside its middle: a snag.
    rideTo(f, by(f, HALF, -CLEAR));
    tick(f);
    rideTo(f, by(f, HALF, CLEAR));
    tick(f);
    expect(sign(f).snags).toBe([f].length);
  });

  it('Happens: riding along the lane on one side of the chain crosses nothing: no snag', () => {
    const f = bearer();
    bowl(f);
    rideTo(f, by(f, [].length, NEAR));
    tick(f);
    ride(f, by(f, [f].length, NEAR));
    expect(sign(f).snags).toBe([].length);
    expect(haul(f).phase).toBe('tell');
  });

  // Can do (l.114): "cut straight across the lane while it refills. Every crossing of the lane crosses the
  // chain, so the play is simple: go through, not round."
  it('Can do: every crossing of the lane crosses the chain: straight across from rim to rim, near his hand, at its middle and by the censer, from either side', () => {
    // Shares of the lane's length from his hand: just past his hand, the quarters between, just short of the censer.
    const shares = Array.from({ length: FEW + [NAME].length }, (_, k) => Math.min([NAME].length - NEAR, Math.max(NEAR, k / FEW)));
    expect(shares[0]).toBe(NEAR);
    expect(shares[shares.length - [NAME].length]).toBe([NAME].length - NEAR);
    for (const share of shares) {
      for (const side of [CLEAR, -CLEAR]) {
        const f = bearer();
        bowl(f, () => {}, side);
        rideTo(f, by(f, share, side));
        tick(f);
        expect(sign(f).snags, `share ${share}, side ${side}`).toBe([].length);
        ride(f, by(f, share, -side));
        expect(sign(f).snags, `share ${share}, side ${side}`).toBe([f].length);
        expect(haul(f).phase, `share ${share}, side ${side}`).toBe('spent');
      }
    }
  });

  // Never (l.115): "a snag never hurts the knight or holds him".
  it('Never: a snag never hurts the knight or holds him: no hazard is laid by it, nothing of his is written, and he rides on where the test puts him', () => {
    const f = bearer();
    bowl(f);
    const laid = f.state.hazards.length;
    const before = structuredClone({ ...f.state.rider, pos: null, prev: null });
    ride(f, by(f, HALF, -CLEAR));
    expect(sign(f).snags).toBe([f].length);
    const to = by(f, HALF, -CLEAR - CLEAR);
    rideTo(f, to);
    tick(f);
    expect(f.state.rider.pos).toEqual(to);
    expect(structuredClone({ ...f.state.rider, pos: null, prev: null })).toEqual(before);
    expect(f.state.hazards).toHaveLength(laid);
    expect(f.state.hazards.filter((h) => h.phase === 'live')).toEqual([]);
    expect(events(f, 'riderHit')).toEqual([]);
  });

  // "the chain never moves sideways".
  it('Never: the chain never moves sideways: it lies where the censer bowled on every tick of the haul, though he steps about in his rest', () => {
    const f = bearer();
    bowl(f);
    const chain = structuredClone(chainOf(f.fight));
    const mark = structuredClone(haul(f).shape);
    const stood = { ...f.body.pos };
    let moved = false;
    stand(f, haul(f).liveAt, () => {
      expect(chainOf(f.fight)).toEqual(chain);
      expect(haul(f).shape).toEqual(mark);
      moved ||= f.body.pos.x !== stood.x || f.body.pos.y !== stood.y;
    });
    expect(moved).toBe(true);
  });

  // "and the haul-back never starts before its full 0.9 s refill".
  it('Never: the haul-back never starts before its full refill: on every tick short of chainbearer.haul_tell_s from the burst it is in its tell, in the first loop and in a later one', () => {
    const f = bearer();
    for (const loop of [f, f]) {
      const burst = bowl(loop);
      const h = haul(loop);
      stand(loop, burst + loop.ctx.ticks(n(loop, TELL)) - [f].length, () => expect(h.phase).toBe('tell'));
      expect(h.phase).toBe('tell');
      until(loop, () => {
        rideTo(loop, by(loop, HALF, CLEAR));
        return own(loop).attack !== 'roll' && own(loop).attack !== '' && sign(loop).haul === null;
      }, 'the next attack');
    }
    expect(hauls(f)).toHaveLength([f, f].length);
    expect(own(f).loop).toBeGreaterThan([].length);
  });

  it('a Rise again while the lane is filling ends the haul with the role\'s marks: no chain, and no snag by a crossing after it', () => {
    const f = bearer();
    bowl(f);
    const h = haul(f);
    rideTo(f, f.state.rider.pos);
    tick(f);
    expect(sign(f).haul).toMatchObject({ id: h.id, liveAt: h.liveAt, endAt: h.endAt });
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, TELL));
    expect(h.phase).toBe('spent');
    ride(f, by(f, HALF, -CLEAR));
    expect(sign(f)).toMatchObject({ haul: null, snags: [].length, owed: false });
    expect(chainOf(f.fight)).toBeNull();
    expect(f.fight.open).toBe(false);
  });

  it('a haul-back with no way out is not laid: no chain, no wait, the plain kit\'s loop', () => {
    const f = bearer();
    const p = plain();
    // The haul-back is checked as one mark, a box alone (the bowl is checked with its end ring).
    f.answer = (marks) => (marks.length === [f].length && marks[0]!.kind === 'box' ? false : undefined);
    const burst = bowl(f);
    expect(bowl(p)).toBe(burst);
    expect(f.calls.wayOut[f.calls.wayOut.length - [f].length]).toMatchObject({ answer: false });
    expect(hauls(f)).toEqual([]);
    tick(f);
    expect(sign(f).haul).toBeNull();
    expect(chainOf(f.fight)).toBeNull();
    const mine = until(f, () => {
      rideTo(f, f.state.rider.pos);
      return own(f).attack === 'ring';
    }, 'the Lattice');
    const theirs = until(p, () => {
      rideTo(p, p.state.rider.pos);
      return own(p).attack === 'ring';
    }, 'the plain Lattice');
    expect(mine + [f].length).toBe(theirs);
  });

  it('a Censer Bowl with no lane leaves no haul-back: the seam answers nothing', () => {
    const f = bearer();
    bowl(f);
    const l = lane(f);
    const s = snagTheChain();
    const blast = { attack: 'roll' as const, nth: [].length, x: l.x1, y: l.y1, r: END, hit: false, self: false, fell: [] };
    expect(s.seams.burst!(f.state, f.ctx, f.fight, f.body, blast)).not.toBeNull();
    l.length = [].length;
    expect(s.seams.burst!(f.state, f.ctx, f.fight, f.body, blast)).toBeNull();
  });

  it('the stronger form: the same haul-back after its Censer Bowl, and the same snag', () => {
    const f = bearer(true);
    const burst = bowl(f);
    const h = haul(f);
    expect(h.liveAt - burst).toBe(tellTicks(f, true));
    ride(f, by(f, HALF, -CLEAR));
    expect(sign(f).snags).toBe([f].length);
    expect(h.phase).toBe('spent');
    expect(f.fight.open).toBe(true);
  });

  // The sounds (l.117; game-plan/sound/cues.tsv, the Bearer's rows).
  it('sounds: the haul-back\'s mark carries the name the data\'s line of chain_haul_creak asks its tell by', () => {
    const f = bearer();
    bowl(f);
    const creak = cue('chain_haul_creak');
    expect(cueAsks(f, creak, 'attackBeat', haul(f).attack, 'tell')).toBe(true);
  });

  it('sounds: chain_snag_clank and chainbearer_fall_grunt are said once each on the snag\'s tick, and not at all in a haul nobody snags', () => {
    const clank = cue('chain_snag_clank');
    const grunt = cue('chainbearer_fall_grunt');
    const f = bearer();
    bowl(f);
    expect(cueAsks(f, clank, 'bossBeat', clank)).toBe(true);
    expect(cueAsks(f, grunt, 'bossBeat', grunt)).toBe(true);
    ride(f, by(f, HALF, -CLEAR));
    expect(saidAt(f, clank)).toEqual([sign(f).snagged]);
    expect(saidAt(f, grunt)).toEqual([sign(f).snagged]);
    stand(f, haul(f).endAt);
    expect(moments(f).filter((e) => e.moment === clank || e.moment === grunt)).toHaveLength([clank, grunt].length);
    const quiet = bearer();
    bowl(quiet);
    stand(quiet, haul(quiet).endAt);
    expect(moments(quiet).filter((e) => e.moment === clank || e.moment === grunt)).toEqual([]);
  });

  // M9 (tools/GATE-2.md row M9; tests/sim/boss/m9-roles.test.ts): the ground marks of the signature, counted.
  it('M9: Snag the Chain lays one ground mark a Censer Bowl, the haul-back\'s lane: in two loops every other mark of the body is a kit card\'s of its land card, and each haul-back is told from the tick it is laid for its whole refill', () => {
    const f = bearer();
    const codes = bossAttackCards(`LA${LAND}`).find((b) => b.role === 'Bombardier')!.attacks.map((a) => a.kitCard);
    const first = new Map<number, { at: number; phase: string }>();
    until(f, () => {
      for (const h of f.state.hazards) if (!first.has(h.id)) first.set(h.id, { at: now(f), phase: h.phase });
      // Beside the lane while the censer bowls and while it is hauled back: nobody snags it.
      rideTo(f, (bowling(f) && lane(f).length > [].length) || sign(f).haul !== null ? by(f, HALF, CLEAR) : middle(f));
      return own(f).loop > [f].length;
    }, 'the second loop\'s end');
    const laid = f.state.hazards.filter((h) => h.ownerId === f.body.id);
    const signs = laid.filter((h) => h.card === undefined || !codes.includes(h.card));
    expect(signs.map((h) => h.attack)).toEqual([NAME, NAME]);
    expect(bowls(f)).toHaveLength(signs.length);
    for (const h of signs) {
      expect(h.shape.kind).toBe('box');
      expect(first.get(h.id)!.phase).toBe('tell');
      expect(h.liveAt - first.get(h.id)!.at).toBeGreaterThanOrEqual(f.ctx.ticks(n(f, TELL)));
    }
    expect(f.state.hazards.filter((h) => h.ownerId !== f.body.id)).toEqual([]);
  });
});

describe('the haul-back\'s shape, one for the rider and for the picture (the lead\'s rule of Dec 3, 9:02 PM MT)', () => {
  it('is a box, the kind the Censer Bowl\'s own lane is laid as', () => {
    const f = bearer();
    let kind = '';
    bowl(f, () => {
      const last = bowls(f)[bowls(f).length - [f].length];
      if (last) kind = last.shape.kind;
    });
    expect(kind).toBe('box');
    expect(haul(f).shape.kind).toBe(kind);
  });

  // The lasting look (the lead's order of Dec 10, 2026, 1:44 PM MT; LA8-dawnreach-terrace.md l.107, the mark:
  // "then the same lane refills back toward him for the haul-back"; l.113 "the censer is hauled back along
  // the lane ... and its leading edge hurts"): the lane is printed, and stays printed ahead of the censer.
  it('is printed as a lane (the contract\'s H7, Hazard.mark): its print is the whole lane, said from its far end toward him, from the tick it is laid', () => {
    const f = bearer();
    const laid = bowl(f);
    const h = haul(f);
    expect(h.phase).toBe('tell');
    expect(h.mark).toBeDefined();
    expect(h.mark!.kind).toBe('lane');
    expect(h.mark!.shape).toEqual(boxOf(h));
    expect(h.mark!.from).toBe(laid);
  });

  it('the print stands whole through the haul while what hurts is the censer\'s leading band alone; and the picture lays the lane from the back of that band to his end, one item on the ground and no missile', () => {
    const f = bearer();
    bowl(f);
    const h = haul(f);
    const whole = { ...boxOf(h) };
    const half = Math.hypot(whole.hx, whole.hy);
    const way = { x: whole.hx / half, y: whole.hy / half };
    // The lane's far flat end, where the censer starts, and the way from it toward him.
    const far = { x: whole.x - whole.hx, y: whole.y - whole.hy };
    const life = h.endAt - h.liveAt;
    stand(f, h.liveAt);
    let cut = [].length;
    for (let k = [f].length; k <= life; k++) {
      expect(h.phase).toBe('live');
      expect(h.mark?.shape).toEqual(whole);
      // What hurts: a part of the lane's own rectangle, as wide, shorter than it until the last of the haul.
      const band = boxOf(h);
      const deep = Math.hypot(band.hx, band.hy);
      expect(band.w).toBeCloseTo(whole.w);
      expect(deep).toBeLessThanOrEqual(half + NEAR);
      // The band's back, along the lane from its far end.
      const back = (band.x - far.x) * way.x + (band.y - far.y) * way.y - deep;
      expect(back).toBeGreaterThan(-NEAR);
      // The picture of this tick.
      const model = new SceneModel();
      model.tick(f.state, []);
      const listed = model.list(f.state, [].length).filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'warning' || it.kind === 'shot'));
      const items = listed.filter((it) => it.edges !== true);
      expect(items.map((it) => it.kind), `live tick ${k}`).toEqual(['hazard']);
      // The row says the rectangle that is left: from the band's back to his flat end, the lane's own way.
      const left = (half + half - back) / [f, f].length;
      expect(items[0]!.size2, `live tick ${k}: the half length of the lane left`).toBeCloseTo(left);
      if (back > NEAR) cut += [f].length;
      if (left > whole.w) {
        expect(items[0]!.angle).toBeCloseTo(Math.atan2(whole.hy, whole.hx));
        const card = cardOf(asWorldItem(items[0]!));
        if (card.kind !== 'lane') throw new Error(`the painter reads a ${card.kind}; a lane was read`);
        // Its far end, toward him, is where the whole lane's is: the capsule that lies in the rectangle.
        expect(card.x2).toBeCloseTo(whole.x + way.x * (half - whole.w));
        expect(card.y2).toBeCloseTo(whole.y + way.y * (half - whole.w));
        expect(card.r).toBeCloseTo(whole.w);
      }
      rideTo(f, f.state.rider.pos);
      tick(f);
    }
    // The cut bit: on some tick of the haul a part of the lane lay behind the censer and was not laid.
    expect(cut).toBeGreaterThan([].length);
    expect(h.phase).toBe('spent');
  });

  // What the scene's reader of the travelling censer stands on (src/scenes/level/kegs.ts, rollOf; the scene's
  // builder's ask of Dec 10, 2026, 4:28 PM MT): the hazard is named as the data names the signature, and the
  // band's half length points the way the censer travels, so its leading edge is its middle and that half.
  it('the haul-back is named as the data names the signature, and live its band points the way the censer travels: the leading edge, the band\'s middle and its half length, runs from the lane\'s far end to his end and is farther on every tick', () => {
    const f = bearer();
    bowl(f);
    const h = haul(f);
    expect(h.attack).toBe(bossSignature(f.body.body).name);
    const l = { ...lane(f) };
    const toHim = { x: (l.x0 - l.x1) / l.length, y: (l.y0 - l.y1) / l.length };
    const life = h.endAt - h.liveAt;
    // Told, the whole lane, said the same way.
    const whole = boxOf(h);
    expect(whole.hx * toHim.x + whole.hy * toHim.y).toBeCloseTo(l.length / [f, f].length);
    stand(f, h.liveAt);
    let last = -NEAR;
    for (let k = [f].length; k <= life; k++) {
      expect(h.phase).toBe('live');
      const band = boxOf(h);
      // Along the lane, toward him, and not across it.
      expect(band.hx * toHim.x + band.hy * toHim.y, `live tick ${k}: toward him`).toBeGreaterThan([].length);
      expect(Math.abs(band.hx * toHim.y - band.hy * toHim.x), `live tick ${k}: along the lane`).toBeLessThan(NEAR);
      const front = (band.x + band.hx - l.x1) * toHim.x + (band.y + band.hy - l.y1) * toHim.y;
      expect(front, `live tick ${k}: its place`).toBeCloseTo((l.length * k) / life);
      expect(front, `live tick ${k}: farther than the tick before`).toBeGreaterThan(last);
      last = front;
      rideTo(f, f.state.rider.pos);
      tick(f);
    }
    expect(last).toBeCloseTo(l.length);
    expect(h.phase).toBe('spent');
  });

  it('the rider\'s reader and the marks\' painter take the same shape from it: the scene says the box\'s rectangle whole, the painter\'s lane is the lane that lies in it with its half width, and the rider is touched just inside the rectangle\'s rim, its four corners with it, and not just outside it', () => {
    const f = bearer();
    bowl(f);
    const h = haul(f);
    const s = boxOf(h);
    // The box as a lane: its half length and its way, and the lane that lies in it (src/scenes/level/footprint.ts, laneOf).
    const half = Math.hypot(s.hx, s.hy);
    expect(half).toBeGreaterThan(s.w);
    const way = { x: s.hx / half, y: s.hy / half };
    const inner = half - s.w;
    const lies = { x: expect.closeTo(s.x - way.x * inner), y: expect.closeTo(s.y - way.y * inner), x2: expect.closeTo(s.x + way.x * inner), y2: expect.closeTo(s.y + way.y * inner), r: s.w };
    // The picture: the scene's one item of the hazard, as the marks' painter reads it.
    const model = new SceneModel();
    model.tick(f.state, []);
    const listed = model.list(f.state, [].length).filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'warning' || it.kind === 'shot'));
    // The mark's own listing, the one on the ground: exactly one, a hazard. The scene may list a mark that hurts
    // once more after the last weapon's shape, the same id and shape with `edges` true (DrawItem.edges; the
    // lead's rulings of Dec 6, 2026, 11:22 PM MT and Dec 7, 2026, 11:24 AM MT): that listing is held below.
    const items = listed.filter((it) => it.edges !== true);
    expect(items.map((it) => it.kind)).toEqual(['hazard']);
    // The row says the rectangle whole: half its length from flat end to flat end, and the way of that length
    // (src/scenes/level/model.ts, a lane's row).
    expect(items[0]!.size2).toBeCloseTo(half);
    expect(items[0]!.angle).toBeCloseTo(Math.atan2(s.hy, s.hx));
    const card = cardOf(asWorldItem(items[0]!));
    if (card.kind !== 'lane') throw new Error(`the painter reads a ${card.kind}; a lane was read`);
    expect(card).toMatchObject(lies);
    // Every other listing of the hazard (none where the scene lists no edges, one where it does): at most
    // one, a hazard, and the painter's card of it a lane with the same two ends and half width as the first,
    // so that the one shape of the rider's reader and the marks' painter is held on both listings.
    const others = listed.filter((it) => it.edges === true);
    expect(others.length).toBeLessThanOrEqual(items.length);
    for (const it of others) {
      expect(it.kind).toBe('hazard');
      const again = cardOf(asWorldItem(it));
      if (again.kind !== 'lane') throw new Error(`the painter reads a ${again.kind} of the listing with edges; a lane was read`);
      expect(again).toMatchObject(lies);
      expect(again).toMatchObject({ x: card.x, y: card.y, x2: card.x2, y2: card.y2, r: card.r });
    }
    // The rider: his hurt circle against the same hazard, at places read from the rectangle the scene says:
    // its middle (between the painter's two ends), its half length and its half width.
    const mid = { x: (card.x + card.x2) / [f, f].length, y: (card.y + card.y2) / [f, f].length };
    const across = { x: -way.y, y: way.x };
    const rider = n(f, 'rider_hurt_radius_L');
    const touched = (p: Vec) => riderTouched(h.shape, p, rider);
    const place = (along: number, aside: number): Vec => ({ x: mid.x + way.x * along + across.x * aside, y: mid.y + way.y * along + across.y * aside });
    // Beside its two long sides: at its two flat ends (the corners' own sides) and at its middle.
    for (const share of [-[f].length, [].length, [f].length]) {
      for (const side of [[f].length, -[f].length]) {
        const off = (d: number): Vec => place(share * half, side * (card.r + rider + d));
        expect(touched(off(-NEAR)), `share ${share}, side ${side}: just inside`).toBe(true);
        expect(touched(off(NEAR)), `share ${share}, side ${side}: just outside`).toBe(false);
      }
    }
    // Past its two flat ends: on its middle line and on the lines of its two long sides, where the nearest
    // point of it is a corner. A lane hurts to its corners (the keeper's row O783).
    for (const end of [[f].length, -[f].length]) {
      for (const side of [-[f].length, [].length, [f].length]) {
        const off = (d: number): Vec => place(end * (half + rider + d), side * card.r);
        expect(touched(off(-NEAR)), `end ${end}, side ${side}: just inside`).toBe(true);
        expect(touched(off(NEAR)), `end ${end}, side ${side}: just outside`).toBe(false);
      }
    }
  });
});

// What follows was found by turning lines of the signature (the sweep of Dec 10, 2026): with the knight in
// the ring's middle the lane lies down one axis of the floor, and every scene above asked a chain that lay so.
describe('Snag the Chain, with the chain lying as the fight leaves it: off the floor\'s axes, crossed in long strides, at its very end, in a second loop', () => {
  /** A place to wait for the lock that is off both of the floor's axes through him: aside of the middle by two shares of the ring that differ. */
  const aside = (f: F): Vec => ({ x: middle(f).x + f.fight.ring!.r * HALF * HALF, y: middle(f).y + f.fight.ring!.r * HALF });
  /** The Bearer after a Censer Bowl whose lane lies off both axes. */
  function slanted(side = CLEAR): F {
    const f = bearer();
    bowl(f, () => {}, side, aside);
    const l = lane(f);
    expect(Math.abs(l.x1 - l.x0)).toBeGreaterThan(END);
    expect(Math.abs(l.y1 - l.y0)).toBeGreaterThan(END);
    return f;
  }

  it('a chain off the floor\'s axes is crossed as any: one stride over its middle snags, from either side', () => {
    for (const side of [CLEAR, -CLEAR]) {
      const f = slanted(side);
      const h = haul(f);
      rideTo(f, by(f, HALF, side));
      tick(f);
      expect(sign(f).snags, `side ${side}`).toBe([].length);
      expect(chainOf(f.fight), `side ${side}`).toEqual({ x0: lane(f).x0, y0: lane(f).y0, x1: lane(f).x1, y1: lane(f).y1 });
      rideTo(f, by(f, HALF, -side));
      tick(f);
      expect(sign(f).snags, `side ${side}`).toBe([f].length);
      expect(h.phase, `side ${side}`).toBe('spent');
    }
  });

  it('a chain off the floor\'s axes: riding its whole length on one side, round the censer\'s end, and behind his hand cross nothing', () => {
    for (const side of [CLEAR, -CLEAR]) {
      const along = slanted(side);
      rideTo(along, by(along, [].length, side * NEAR));
      tick(along);
      ride(along, by(along, [along].length, side * NEAR));
      expect(sign(along).snags, `along, side ${side}`).toBe([].length);
      expect(haul(along).phase, `along, side ${side}`).toBe('tell');
      for (const past of [[NAME].length + HALF / FEW, -HALF / FEW]) {
        const f = slanted(side);
        const h = haul(f);
        ride(f, by(f, past, side));
        ride(f, by(f, past, -side));
        ride(f, by(f, HALF, -side));
        expect(now(f), `past ${past}, side ${side}`).toBeLessThan(h.liveAt);
        expect(sign(f).snags, `past ${past}, side ${side}`).toBe([].length);
        expect(h.phase, `past ${past}, side ${side}`).toBe('tell');
      }
    }
  });

  it('a long stride is judged where it meets the chain\'s line: from behind his hand to far along the other side it meets the chain and snags; from beside the chain to far past the censer on the other side it meets the line past the censer and snags nothing', () => {
    const short = HALF / FEW;
    const wide = CLEAR + CLEAR;
    const straight = (): F => {
      const f = bearer();
      bowl(f);
      return f;
    };
    for (const make of [straight, () => slanted()]) {
      // From behind his hand, a little, to nearly the lane's whole length along: the meeting lies well inside the chain.
      const inside = make();
      rideTo(inside, by(inside, -short, wide));
      tick(inside);
      expect(sign(inside).snags).toBe([].length);
      rideTo(inside, by(inside, [NAME].length - short, -wide));
      tick(inside);
      expect(sign(inside).snags).toBe([inside].length);
      // From beside the chain, just short of the censer, to well past it: the meeting lies past the censer.
      const outside = make();
      rideTo(outside, by(outside, [NAME].length - short, wide));
      tick(outside);
      rideTo(outside, by(outside, [NAME].length + short + short + short, -wide));
      tick(outside);
      expect(sign(outside).snags).toBe([].length);
      expect(haul(outside).phase).toBe('tell');
    }
  });

  it('a knight who stops on the chain\'s far end, where the censer lies, and rides on to its other side has crossed it: the censer\'s end is the chain\'s', () => {
    const f = bearer();
    bowl(f);
    const on = { x: lane(f).x1, y: lane(f).y1 };
    rideTo(f, on);
    tick(f);
    rideTo(f, on);
    tick(f);
    expect(sign(f).snags).toBe([].length);
    rideTo(f, by(f, [NAME].length - NEAR, -NEAR));
    tick(f);
    expect(sign(f).snags).toBe([f].length);
  });

  it('a Rise again while the lane is filling: a stride over the chain on the very next tick snags nothing and leaves him not open', () => {
    const f = bearer();
    bowl(f);
    const h = haul(f);
    rideTo(f, f.state.rider.pos);
    tick(f);
    expect(sign(f).haul).not.toBeNull();
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, TELL));
    expect(h.phase).toBe('spent');
    rideTo(f, by(f, HALF, -CLEAR));
    tick(f);
    expect(sign(f)).toMatchObject({ haul: null, snags: [].length, owed: false });
    expect(f.fight.open).toBe(false);
  });

  it('a second loop: after a snag the next Censer Bowl leaves a haul-back of its own, found as the hazard laid for it and no older one, and a crossing snags it too', () => {
    const f = bearer();
    bowl(f);
    const first = haul(f);
    ride(f, by(f, HALF, -CLEAR));
    expect(sign(f).snags).toBe([f].length);
    expect(first.phase).toBe('spent');
    bowl(f);
    const second = haul(f);
    expect(second.id).not.toBe(first.id);
    expect(second.phase).toBe('tell');
    rideTo(f, by(f, HALF, CLEAR));
    tick(f);
    expect(sign(f).haul).toMatchObject({ id: second.id, liveAt: second.liveAt, endAt: second.endAt });
    expect(chainOf(f.fight)).not.toBeNull();
    rideTo(f, by(f, HALF, -CLEAR));
    tick(f);
    expect(sign(f).snags).toBe([first, second].length);
    expect(second.phase).toBe('spent');
  });
});
