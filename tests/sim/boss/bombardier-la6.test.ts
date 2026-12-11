// Crossfire, the signature of the Twin Forge-Wardens, the Bombardier of the Ashen Citadel
// (game-plan/boss-cards/LA6-ashen-citadel.md l.79 to l.85; the body's lines l.63 to l.70; the land table's
// rows l.74 to l.77): one test a clause of its card, the body, Sees, Happens, Can do, Never, the stronger
// form, its sounds and the M9 line of its ground marks. Every expected number is read from the data (the
// settings `warden.*` and `bombardier.*`, the kit cards' named measures, the speeds), never from the role's
// kit or the signature's file.
//
// The role is made here with the signature handed in (`bombardier(frame, [crossfire()])`): the table of roles
// (roles.ts) is the roles' agent's, and hands it in its own rev (the lead's rule of Dec 3, 8:39 PM MT).
//
// THE SECOND BODY is the roles' agent's door (bombardier.ts, `twin`, and `blasted` told which body a blast
// caught; agent/boss-2 49c00c4e, proven on a signature of the test's own in bombardier-twin.test.ts). The
// frame's half (a hit on the second body falls on the one bar, the bonus the struck body's alone) is the boss
// agent's (shared-part.test.ts). Here the card's own answers ride through that door.
//
// THE TWO SECONDS. The data gives the Crossfire's stagger and the kit's stun of a blast of its own the same
// seconds today (`warden.crossfire_open_s`, `bombardier.self_blast_stun_s`). A test that tells the one from
// the other rides a fixture whose data says the Crossfire's seconds longer by a share of the test's own: it
// proves which name is read, and no value.
//
// THE TEST'S RIDER: the stub of the rider moves nobody and is hurt by nothing, so a knight who rides is put
// at his place before a tick.
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_JOIN, bossAttackCards, bossSignature, kitCard, kitCardNumber, kitNumber, soundCues, soundTriggers } from '../../../src/data/index';
import { leftOf, rightOf } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit, Caught } from '../../../src/sim/boss/bombardier';
import { CROSSFIRE_KEY, HAMMER, crossfire, crossfireOwn, hammerOf, rimsOf } from '../../../src/sim/boss/bombardier-la6';
import { PART_FORM, partName } from '../../../src/sim/boss/role';
import { HEALTH, NEAR, at, events, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { turns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<BombardierKit>;

/** The land of the card, as the signature says it. */
const LAND = crossfire().land;
/** The Crossfire's stagger and the kit's stun of a blast of its own, by their names. */
const CROSS = 'warden.crossfire_open_s';
const STUN = 'bombardier.self_blast_stun_s';
/** The kit's names of the four attacks (the land table's rows l.74 to l.77 name their kit cards). */
const LOB = kitCard('Bo1').name;
const ROLL = kitCard('Bo2').name;
const RING = kitCard('Bo3').name;
const BARREL = kitCard('Bo4').name;
/** Counts of the test: no number of the game. */
const ONE = [LOB].length;
const TWO = [LOB, ROLL].length;
const HALF = ONE / TWO;

/** The fixture's data says the Crossfire's seconds longer by a share of the test's own (null: as the data has it). */
function longer<T extends F>(f: T, share: number | null): T {
  if (share === null) return f;
  const real = f.data.number.bind(f.data);
  const number = (name: string): number => real(name as Parameters<typeof real>[0]) * (name === CROSS ? share : ONE);
  (f.data as { number: unknown }).number = number;
  expect(f.ctx.data).toBe(f.data);
  return f;
}
/** The Twin Forge-Wardens: the Bombardier's role with the Citadel's signature. */
const wardens = (strong = false, share: number | null = null): F =>
  longer(roleFixture((frame) => bombardier(frame, [crossfire()]), 'Bombardier', strong, LAND), share);
/** The same, the Crossfire's seconds twice the data's: told from the kit's stun. */
const told = (strong = false): F => wardens(strong, TWO);
/** The role with no signature handed in, in the same fight. */
const plain = (strong = false): F => roleFixture((frame) => bombardier(frame), 'Bombardier', strong, LAND);
const own = (f: F) => bombardierOwn(f.fight);
const sign = (f: F) => crossfireOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const now = (f: F) => f.state.clock.tick;
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const way = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
/** Walk, in L a tick. */
const stride = (f: F) => (n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;
/** Run, in L a tick. */
const runStride = (f: F) => (n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;
/** The share of the bar a blast of its own takes, in health. */
const share = (f: F) => n(f, 'bombardier.self_blast_share') * HEALTH;
const parts = (f: F): Enemy[] => f.state.enemies.filter((e) => e.form === PART_FORM && !e.gone);
/** The Hammer Warden: the one part of the fight, by the signature's word. */
const hammer = (f: F): Enemy => {
  const found = parts(f).filter((e) => partName(e) === HAMMER);
  expect(found).toHaveLength(ONE);
  return found[0]!;
};
/** The Cannon Warden: the fight's first body. */
const cannon = (f: F): Enemy => f.body;
/** How near the Hammer Warden comes to the knight: their two bodies touching. */
const touch = (f: F) => hammer(f).radius + n(f, 'rider_body_radius_L');
/** The length within which a ring of the kit's Lob reaches the Hammer Warden: its radius and his hurt circle. */
/** The Ingot Bowl's lanes (its boxes, role.ts laneTold and leadingBand; its end ring is laid under the same name), in the order they were laid. */
const lanes = (f: F): Hazard[] => laid(f, ROLL).filter((h) => h.shape.kind === 'box');
const lobReach = (f: F) => kitCardNumber('Bo1', 'Tell', 'radius_L') + hammer(f).hurtRadius;
/** Is the Hammer Warden open (the frame's word on a part that shares the bar)? */
const hammerOpen = (f: F) => hammer(f).ai['open'] === true;
const kept = (f: F) => own(f).twin!;
/** The rings of an attack that stand locked. */
const rings = (f: F, attack: string) => own(f).blasts.filter((b) => b.attack === attack);
/** The hazards of an attack by the kit's name, in the order they were laid. */
const laid = (f: F, name: string): Hazard[] => f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack === name);

/**
 * The knight stands apart from the first tick: across the ring's middle from where the wardens come in, two
 * thirds of the ring's radius out. The Hammer Warden is long on his way to him: no ring of the first Lob
 * (thrown on the knight) reaches the Hammer Warden, and in the first loop no ring of the Hammer Warden's
 * reaches the Cannon Warden, who comes in from the far wall a rest at a time. A share of the test's own.
 */
const APART = TWO / [LOB, ROLL, RING].length;
function apart<T extends F>(f: T): T {
  rideTo(f, at(middle(f), Math.PI, f.fight.ring!.r * APART));
  return f;
}
/** The loop with the knight standing where he is, to the tick a thing holds. */
const still = (f: F, holds: () => boolean, what: string): number => until(f, holds, what);
/** The first tick a phase of an attack stands. */
const phaseOf = (f: F, attack: string, phase: string) => () => own(f).attack === attack && own(f).phase === phase;
/** Every way-out check is answered yes: the test asks what is laid, not whether the kit's check lets it. */
const open = (f: F): F => {
  f.answer = () => true;
  return f;
};
/** The first tick a Crossfire has struck. */
const struck = (f: F, count = ONE) => () => sign(f).crossfires >= count;
const moments = (f: F) => events(f, 'bossBeat') as Extract<SimEvent, { type: 'bossBeat' }>[];

/**
 * The knight stands in the ring's middle from the first tick: the Hammer Warden walks up to him and the first
 * ring of the Lob, thrown on the knight, bursts on both. Gives the tick of that Crossfire.
 */
function kited(f: F): number {
  still(f, struck(f), 'the Lob\'s ring on the Hammer Warden');
  return now(f);
}

/**
 * The knight baits the Ingot Bowl at the Cannon Warden (l.82): apart through the Lob, then, from the
 * Lob's recovery on, he stands between the two wardens, the Hammer Warden's body touching his, so that the
 * lane from the Hammer Warden at him runs on at the Cannon Warden. Gives the tick the end ring has burst.
 */
function baited(f: F): number {
  still(apart(f), phaseOf(f, 'lob', 'recovery'), 'the Lob\'s recovery');
  until(f, () => {
    if (sign(f).crossfires > [].length || (own(f).attack === 'roll' && own(f).phase === 'recovery')) return true;
    if (own(f).attack !== 'roll') rideTo(f, at(hammer(f).pos, way(hammer(f).pos, cannon(f).pos), touch(f) + NEAR));
    return false;
  }, 'the Ingot Bowl\'s burst');
  return now(f);
}

describe('Crossfire (LA6-ashen-citadel.md l.79 to l.85), the Twin Forge-Wardens\' signature', () => {
  it('is the signature of land 6\'s Bombardier, by the name the data holds, with a state of its own', () => {
    const s = crossfire();
    const f = wardens();
    const card = bossAttackCards(`LA${s.land}`).find((b) => b.role === 'Bombardier')!;
    expect(card.name).toBe(bossSignature(f.body.body).shown);
    expect(bossSignature(f.body.body).land).toBe(`LA${s.land}`);
    expect(s.role).toBe(bossSignature(f.body.body).role);
    expect(s.name).toBe(bossSignature(f.body.body).name);
    expect(s.key).toBe(CROSSFIRE_KEY);
    expect(f.fight.own[CROSSFIRE_KEY]).toBeDefined();
    expect(sign(f)).toEqual({ crossfires: [].length, struck: -ONE, at: -ONE });
    expect(rimsOf(f.state, f.fight)).toEqual([]);
  });

  // The body (l.63): "Two hulking, squat blackened-iron armoured wardens sharing one health bar".
  it('Body: a second warden stands from the first tick, one part of the boss by the word `hammer`, of the first\'s own size, sharing the bar, and stays the only one through two loops', () => {
    const f = wardens();
    expect(parts(f)).toEqual([]);
    tick(f);
    const h = hammer(f);
    expect(h.id).not.toBe(f.body.id);
    expect(hammerOf(f.state, f.fight)).toBe(h);
    expect(h.radius).toBe(f.body.radius);
    expect(h.ai['shared']).toBe(true);
    expect(h.targetable).toBe(true);
    expect(h.maxHp).toBe(f.body.maxHp);
    still(f, () => own(f).loop > ONE, 'the second loop\'s end');
    expect(parts(f)).toEqual([h]);
    expect(kept(f).laid).toBe(ONE);
  });

  // (l.66): "Both wardens tramp through the ember smoke shoulder to shoulder".
  it('Body: he is laid beside the Cannon Warden, on his left as he faces the knight, their bodies shoulder to shoulder, and stands there through the walk in', () => {
    const f = wardens();
    tick(f);
    const h = hammer(f);
    const first = { ...h.pos };
    const facing = way(cannon(f).pos, f.state.rider.pos);
    // On his left: nearer the place a body's width to his left than the one to his right.
    expect(far(h.pos, at(cannon(f).pos, leftOf(facing), TWO * f.body.radius))).toBeLessThan(far(h.pos, at(cannon(f).pos, rightOf(facing), TWO * f.body.radius)));
    // Shoulder to shoulder: no farther than the two bodies touching, and not on him.
    expect(far(h.pos, cannon(f).pos)).toBeLessThanOrEqual(TWO * f.body.radius + NEAR);
    expect(far(h.pos, cannon(f).pos)).toBeGreaterThan(f.body.radius);
    // Inside the ring.
    expect(far(h.pos, middle(f))).toBeLessThanOrEqual(f.fight.ring!.r - h.radius + NEAR);
    until(f, () => own(f).phase !== 'start', 'the walk in\'s end');
    expect(far(h.pos, first)).toBeLessThanOrEqual(NEAR);
  });

  // (l.64): "the Cannon Warden keeps 4 L away (`warden.gunner_keep_L` = 4.0)".
  it('Body: the Cannon Warden keeps warden.gunner_keep_L from the knight in a rest: a knight in the middle of the kit\'s own band is backed off from to that length, where the plain kit stands', () => {
    const keep = (f: F): number => {
      // The first rest brings him in from the wall; the knight then steps toward him, into the kit's band.
      still(apart(f), phaseOf(f, 'roll', 'recovery'), 'the Ingot Bowl\'s recovery');
      const mid = (n(f, 'bombardier.keep_from_L') + n(f, 'bombardier.keep_to_L')) * HALF;
      until(f, () => own(f).phase === 'rest', 'the rest after the Ingot Bowl');
      rideTo(f, at(cannon(f).pos, way(cannon(f).pos, middle(f)), mid));
      const before = far(cannon(f).pos, f.state.rider.pos);
      expect(before).toBeCloseTo(mid);
      // The ruling O1807 (bombardier.ts, `walksIn`): past this rest's own time he may walk in before a Powder Ring, so the length he keeps is read at the last tick of the rest's own time.
      until(f, () => own(f).phase !== 'rest' || now(f) + ONE >= own(f).until, 'that rest\'s end');
      return far(cannon(f).pos, f.state.rider.pos);
    };
    const f = open(wardens());
    expect(n(f, 'warden.gunner_keep_L')).toBeGreaterThan((n(f, 'bombardier.keep_from_L') + n(f, 'bombardier.keep_to_L')) * HALF);
    expect(keep(f)).toBeCloseTo(n(f, 'warden.gunner_keep_L'));
    const p = open(plain());
    expect(keep(p)).toBeCloseTo((n(p, 'bombardier.keep_from_L') + n(p, 'bombardier.keep_to_L')) * HALF);
  });

  // (l.64): "while the Hammer Warden plods steadily toward the rider at Walk"; (l.74) "Settles into rest pose
  // while the Hammer Warden keeps marching".
  it('Body: the Hammer Warden walks at the knight at Walk, a stride a tick straight at him, in the rests and through the whole Lob', () => {
    const f = apart(open(wardens()));
    const seen = new Set<string>();
    const going = turns(f);
    while (going() && !(own(f).attack === 'roll')) {
      const h = hammerOf(f.state, f.fight);
      const was = h ? far(h.pos, f.state.rider.pos) : null;
      // What he does on a tick is asked before the loop's step of that tick: the word is the one the tick began in.
      const word = own(f).phase === 'rest' ? 'rest' : `${own(f).attack} ${own(f).phase}`;
      tick(f);
      if (h && was !== null && was > touch(f) + stride(f) && (word === 'rest' || word.startsWith('lob'))) {
        expect(was - far(h.pos, f.state.rider.pos)).toBeCloseTo(stride(f));
        seen.add(word);
      }
    }
    expect([...seen].sort()).toEqual(['lob recovery', 'lob strike', 'lob tell', 'lob windup', 'rest']);
  });

  it('Body: he walks until his body touches the knight\'s and stands there: never on the knight', () => {
    const f = open(wardens());
    still(f, phaseOf(f, 'lob', 'recovery'), 'the Lob\'s recovery');
    still(f, phaseOf(f, 'roll', 'tell'), 'the Ingot Bowl\'s tell');
    expect(hammerOpen(f)).toBe(false);
    expect(far(hammer(f).pos, f.state.rider.pos)).toBeCloseTo(touch(f));
    expect(far(hammer(f).pos, f.state.rider.pos)).toBeGreaterThanOrEqual(touch(f) - NEAR);
  });

  it('Body: a knight who rides into him is not backed off from: he stands where he is while the knight is nearer than their bodies touching', () => {
    const f = open(wardens());
    still(f, () => own(f).phase === 'rest' && !hammerOpen(f) && far(hammer(f).pos, f.state.rider.pos) <= touch(f) + NEAR, 'a rest in which he stands by the knight');
    const where = { ...hammer(f).pos };
    rideTo(f, at(where, way(where, f.state.rider.pos), touch(f) * HALF));
    tick(f);
    expect(own(f).phase).toBe('rest');
    expect(hammer(f).pos).toEqual(where);
  });

  // (l.75) "Held taut backswing ... knees bent deep"; (l.76) "Plants both iron boots wide at the centre of
  // the four rings"; "Hammer stays wedged flat on the smoking floor as Hammer Warden drops into the open
  // Opening pose".
  it('Body: he stands through his own attacks, the Ingot Bowl\'s tell, strike and recovery and the Slag-Vent Slam\'s tell and strike, and through the opening, though the knight rides far from him', () => {
    const f = apart(open(wardens()));
    const stood = new Set<string>();
    const going = turns(f);
    while (going() && own(f).loop === [].length) {
      // From his first attack on the knight stands by the ring's middle, away from him: he would walk.
      // The ruling O1807 (bombardier.ts, `walksIn`): the Cannon Warden walks in before the Slam and that rest is the longer by his walk, so the knight stands off the middle to the side, a touch and a half: the Hammer Warden is still on his way at the Slam, and the Cannon Warden still walks in.
      if (own(f).attack === 'roll') rideTo(f, at(middle(f), HALF * Math.PI, (ONE + HALF) * touch(f)));
      const h = hammerOf(f.state, f.fight);
      const word = own(f).phase === 'opening' ? 'opening' : `${own(f).attack} ${own(f).phase}`;
      const was = h ? { ...h.pos } : null;
      tick(f);
      if (h && was && (word === 'opening' || word.startsWith('roll') || word.startsWith('ring'))) {
        expect(far(h.pos, f.state.rider.pos)).toBeGreaterThan(touch(f) + stride(f));
        expect(h.pos).toEqual(was);
        stood.add(word);
      }
    }
    expect([...stood].sort()).toEqual(['opening', 'ring strike', 'ring tell', 'roll recovery', 'roll strike', 'roll tell']);
  });

  // Sees (l.80): "the Cannon Warden stays 4 L away firing Quad-Barrel Lob (Bo1) rings".
  it('Sees: the Lob is the kit\'s own, thrown as the plain kit throws it: the card\'s count of rings on the knight, of the card\'s radius', () => {
    const f = wardens();
    const p = plain();
    for (const x of [f, p]) still(x, phaseOf(x, 'lob', 'recovery'), 'the Lob\'s recovery');
    expect(laid(f, LOB)).toHaveLength(kitNumber('Bo1', 'Tell', 'count'));
    expect(laid(f, LOB).map((h) => h.shape)).toEqual(laid(p, LOB).map((h) => h.shape));
    for (const h of laid(f, LOB)) expect(h.shape).toEqual({ kind: 'circle', ...middle(f), r: kitCardNumber('Bo1', 'Tell', 'radius_L') });
  });

  // Sees (l.80): "the Hammer Warden launches Ingot Bowl (Bo2)"; (l.75) "Drops a glowing white-hot iron ingot
  // ... onto the basalt tiles ahead of his feet".
  it('Sees: the Ingot Bowl\'s lane starts at the front edge of the Hammer Warden\'s body and runs at the knight, not from the Cannon Warden', () => {
    const f = open(wardens());
    still(apart(f), phaseOf(f, 'roll', 'tell'), 'the Ingot Bowl\'s tell');
    const h = hammer(f);
    const lane = own(f).roll;
    const rider = f.state.rider.pos;
    const front = at(h.pos, way(h.pos, rider), h.hurtRadius);
    expect(far({ x: lane.x0, y: lane.y0 }, front)).toBeLessThanOrEqual(NEAR);
    // It runs at the knight: he lies on its line.
    expect(Math.abs(Math.sin(way({ x: lane.x0, y: lane.y0 }, { x: lane.x1, y: lane.y1 }) - way(front, rider)))).toBeLessThanOrEqual(NEAR);
    // Not the plain kit's start, the front edge of the first body.
    expect(far({ x: lane.x0, y: lane.y0 }, at(cannon(f).pos, way(cannon(f).pos, rider), cannon(f).hurtRadius))).toBeGreaterThan(f.body.radius);
    expect(lanes(f)).toHaveLength(ONE);
  });

  // Sees (l.80) "and Slag-Vent Slam (Bo3)"; (l.76) "4 Landing rings (1.5 L radius) in a plus shape ahead,
  // behind, left and right at 2.5 L around Hammer Warden; the centre is the boss's own".
  it('Sees: the Slag-Vent Slam\'s four rings stand round the Hammer Warden, ahead on his aim at the knight, behind, left and right, each the card\'s length from him and of the card\'s radius', () => {
    const f = open(wardens());
    still(apart(f), phaseOf(f, 'ring', 'tell'), 'the Slag-Vent Slam\'s tell');
    const h = hammer(f);
    const aim = way(h.pos, f.state.rider.pos);
    const awayL = kitNumber('Bo3', 'Tell', 'away_L');
    const r = kitCardNumber('Bo3', 'Tell', 'radius_L');
    const four = rings(f, 'ring');
    expect(four).toHaveLength(kitNumber('Bo3', 'Tell', 'count'));
    [aim, aim + Math.PI, leftOf(aim), rightOf(aim)].forEach((dir, k) => {
      expect(far(four[k]!, at(h.pos, dir, awayL))).toBeLessThanOrEqual(NEAR);
      expect(four[k]!.r).toBe(r);
    });
    // None stands round the first body, as the plain kit's do.
    for (const b of four) expect(Math.abs(far(b, cannon(f).pos) - awayL)).toBeGreaterThan(NEAR);
    expect(laid(f, RING).map((x) => x.shape)).toEqual(four.map((b) => ({ kind: 'circle', x: b.x, y: b.y, r: b.r })));
  });

  // (l.76) "while he stands unharmed in the safe centre".
  it('Sees: the four burst and he stands unharmed in their centre: no share is taken and he is not open', () => {
    const f = open(wardens());
    still(apart(f), phaseOf(f, 'ring', 'strike'), 'the Slag-Vent Slam\'s strike');
    expect(rings(f, 'ring').every((b) => b.lit)).toBe(true);
    expect(rings(f, 'ring').some((b) => b.twin === true)).toBe(false);
    for (const b of rings(f, 'ring')) expect(far(b, hammer(f).pos)).toBeGreaterThan(b.r + hammer(f).hurtRadius);
    expect(hammerOpen(f)).toBe(false);
    expect(own(f).blasted).toBe([].length);
    expect(f.body.hp).toBe(HEALTH);
  });

  // Sees (l.80): "Whenever a Landing ring or blast of one warden overlaps the other warden, a bright
  // pale-gold rim light flashes on the overlapping warden's own body, and a broken pale-gold foot rim ...
  // shows at his feet during the tell."
  it('Sees: the rim light: none while the Lob\'s ring does not reach the Hammer Warden; his foot rim from the tick he walks into its reach while it is told; the flash alone once it has burst; none when its strike is over', () => {
    const f = wardens();
    const log: { reach: boolean; lit: boolean; rims: ReturnType<typeof rimsOf> }[] = [];
    still(f, () => {
      const first = rings(f, 'lob').find((b) => b.nth === [].length);
      const h = hammerOf(f.state, f.fight);
      if (first && h) log.push({ reach: far(h.pos, first) <= first.r + h.hurtRadius, lit: first.lit, rims: rimsOf(f.state, f.fight) });
      return own(f).attack === 'lob' && own(f).phase === 'recovery';
    }, 'the Lob\'s recovery');
    const h = hammer(f);
    // While the first ring stands alone: none before he is in its reach, his foot rim from then on.
    const alone = log.filter((_, k) => k < f.ctx.ticks(kitNumber('Bo1', 'Tell', 'gap_s')));
    expect(alone.some((l) => !l.reach)).toBe(true);
    for (const l of alone.filter((x) => !x.reach)) expect(l.rims).toEqual([]);
    const told_ = log.filter((l) => l.reach && !l.lit);
    expect(told_.length).toBeGreaterThan([].length);
    for (const l of told_) expect(l.rims).toEqual([{ id: h.id, foot: true }]);
    // Burst: his body's flash; the foot rim stays only while a later ring of the Lob is still told on him.
    const burst = log.filter((l) => l.lit);
    expect(burst.length).toBeGreaterThan([].length);
    for (const l of burst) expect(l.rims.map((x) => x.id)).toEqual([h.id]);
    // The Lob over: none.
    expect(rings(f, 'lob')).toEqual([]);
    expect(rimsOf(f.state, f.fight)).toEqual([]);
  });

  it('Sees: no rim for a warden\'s own ring: the Slag-Vent Slam\'s four light nothing on the Hammer Warden, and a Lob\'s ring that reaches the Cannon Warden alone lights nothing', () => {
    const f = open(wardens());
    still(apart(f), phaseOf(f, 'ring', 'tell'), 'the Slag-Vent Slam\'s tell');
    expect(rimsOf(f.state, f.fight)).toEqual([]);
    still(f, phaseOf(f, 'ring', 'strike'), 'its strike');
    expect(rimsOf(f.state, f.fight)).toEqual([]);
    const g = ownLob(open(wardens()));
    expect(rings(g, 'lob').some((b) => far(b, cannon(g).pos) <= b.r + cannon(g).hurtRadius)).toBe(true);
    expect(rimsOf(g.state, g.fight)).toEqual([]);
  });

  // Happens (l.81): "If any blast from one warden hits the other warden, it deals
  // `bombardier.self_blast_share` damage to their shared health bar".
  it('Happens: a ring of the Cannon Warden\'s Lob bursts on the Hammer Warden: one share of bombardier.self_blast_share off the one bar, the Crossfire counted with the struck warden and the tick', () => {
    const f = wardens();
    expect(sign(f).crossfires).toBe([].length);
    const at_ = kited(f);
    expect(far(hammer(f).pos, middle(f))).toBeLessThanOrEqual(lobReach(f));
    expect(sign(f)).toEqual({ crossfires: ONE, struck: hammer(f).id, at: at_ });
    expect(own(f).blasted).toBe(ONE);
    expect(f.body.hp).toBeCloseTo(HEALTH - share(f));
    expect(share(f)).toBeGreaterThan([].length);
  });

  // Happens (l.81): "and drops the struck warden into a 1.5 s open stagger (`warden.crossfire_open_s` = 1.5,
  // `open_bonus_boss`)".
  it('Happens: the struck Hammer Warden alone is open, from that tick for warden.crossfire_open_s and not for the kit\'s stun; the Cannon Warden is not open', () => {
    const f = told();
    expect(f.ctx.ticks(n(f, CROSS))).not.toBe(f.ctx.ticks(n(f, STUN)));
    const at_ = kited(f);
    expect(hammerOpen(f)).toBe(true);
    expect(kept(f).openUntil - at_).toBe(f.ctx.ticks(n(f, CROSS)));
    expect(f.fight.open).toBe(false);
    until(f, () => {
      expect(f.fight.open).toBe(false);
      return !hammerOpen(f);
    }, 'his stagger\'s end');
    expect(now(f)).toBe(kept(f).openUntil);
  });

  // (l.75) "If stunned by Crossfire, holds the open Opening pose for 1.5 s"; "Resumes rest march toward the
  // rider".
  it('Happens: he stands where he was struck while he is open, though the knight rides away, and walks at the knight again on the tick his stagger ends', () => {
    const f = wardens();
    kited(f);
    const where = { ...hammer(f).pos };
    apart(f);
    until(f, () => {
      if (!hammerOpen(f)) return true;
      expect(hammer(f).pos).toEqual(where);
      return false;
    }, 'his stagger\'s end');
    const was = far(hammer(f).pos, f.state.rider.pos);
    tick(f);
    expect(was - far(hammer(f).pos, f.state.rider.pos)).toBeCloseTo(stride(f));
  });

  it('Happens: nothing of the Cannon Warden\'s loop is cut by the Hammer Warden\'s stagger: the Lob goes on to its last ring and its recovery as the plain kit\'s does, tick for tick', () => {
    const f = wardens();
    const p = plain();
    kited(f);
    const ends = [f, p].map((x) => {
      still(x, phaseOf(x, 'lob', 'recovery'), 'the Lob\'s recovery');
      return now(x);
    });
    expect(ends[0]).toBe(ends[ONE]);
    expect(laid(f, LOB)).toHaveLength(kitNumber('Bo1', 'Tell', 'count'));
  });

  // Can do (l.82): "or bait Ingot Bowl toward the Cannon Warden".
  it('Happens: the Ingot Bowl\'s end ring bursts on the Cannon Warden: one share off the bar, he is open from that tick for warden.crossfire_open_s and not for the kit\'s stun, and the Hammer Warden is not open', () => {
    const f = open(told());
    const at_ = baited(f);
    const end = { x: own(f).roll.x1, y: own(f).roll.y1 };
    expect(far(end, cannon(f).pos)).toBeLessThanOrEqual(kitCardNumber('Bo2', 'Tell', 'radius_L') + cannon(f).hurtRadius);
    expect(sign(f)).toEqual({ crossfires: ONE, struck: cannon(f).id, at: at_ });
    expect(own(f).blasted).toBe(ONE);
    expect(f.body.hp).toBeCloseTo(HEALTH - share(f));
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - at_).toBe(f.ctx.ticks(n(f, CROSS)));
    expect(hammerOpen(f)).toBe(false);
  });

  it('Happens: the Slag-Vent Slam\'s ring behind the Hammer Warden bursts on the Cannon Warden when the knight stands still: a Crossfire on the Cannon Warden, on the tick the four burst', () => {
    const f = open(wardens());
    still(f, phaseOf(f, 'ring', 'tell'), 'the Slag-Vent Slam\'s tell');
    expect(rings(f, 'ring').some((b) => far(b, cannon(f).pos) <= b.r + cannon(f).hurtRadius)).toBe(true);
    // The Cannon Warden's foot rim through the tell (l.80).
    expect(rimsOf(f.state, f.fight)).toEqual([{ id: cannon(f).id, foot: true }]);
    const before = sign(f).crossfires;
    const bar = f.body.hp;
    still(f, () => rings(f, 'ring').some((b) => b.lit), 'the four burst');
    expect(sign(f)).toEqual({ crossfires: before + ONE, struck: cannon(f).id, at: now(f) });
    expect(f.body.hp).toBeCloseTo(bar - share(f));
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - now(f)).toBe(f.ctx.ticks(n(f, CROSS)));
  });

  // Happens (l.81) "from one warden hits the other warden": a warden's own blast is the kit's
  // (ENEMIES-bosses.md l.362).
  it('Happens: the Cannon Warden caught by his own Lob is no Crossfire: the kit\'s stun, bombardier.self_blast_stun_s, and none counted', () => {
    const f = ownLob(open(told()));
    until(f, () => rings(f, 'lob').some((b) => b.self), 'the ring\'s burst on him');
    expect(sign(f).crossfires).toBe([].length);
    expect(own(f).blasted).toBe(ONE);
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - now(f)).toBe(f.ctx.ticks(n(f, STUN)));
    expect(hammerOpen(f)).toBe(false);
  });

  it('Happens: the Hammer Warden caught by the end ring of his own Ingot Bowl, bowled short at the wall, is no Crossfire: the kit\'s stun, and none counted', () => {
    const f = apart(open(told()));
    still(f, phaseOf(f, 'lob', 'recovery'), 'the Lob\'s recovery');
    // The knight by the ring's wall, and the Hammer Warden (by the test's hand) touching him on the ring's side.
    const wall = at(middle(f), Math.PI, f.fight.ring!.r - n(f, 'rider_body_radius_L'));
    until(f, () => {
      if (own(f).attack === 'roll') return true;
      rideTo(f, wall);
      const h = hammer(f);
      h.pos = at(wall, [].length, touch(f));
      h.prev = { ...h.pos };
      return false;
    }, 'the Ingot Bowl');
    expect(own(f).roll.length).toBeLessThan(kitCardNumber('Bo2', 'Tell', 'radius_L'));
    until(f, () => rings(f, 'roll').some((b) => b.lit) || own(f).phase === 'recovery', 'the end ring\'s burst');
    expect(sign(f).crossfires).toBe([].length);
    expect(own(f).blasted).toBe(ONE);
    expect(hammerOpen(f)).toBe(true);
    expect(kept(f).openUntil - now(f)).toBe(f.ctx.ticks(n(f, STUN)));
    expect(f.fight.open).toBe(false);
  });

  // Happens (l.81): "while also killing any Ash Thrall helpers caught in the blast".
  it('Happens: a helper caught in the Crossfire\'s blast dies in it, and one outside it lives', () => {
    const f = wardens();
    until(f, () => rings(f, 'lob').length > [].length, 'the Lob\'s first ring');
    const helpers = f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);
    expect(helpers.length).toBeGreaterThanOrEqual(TWO);
    const [inIt, outOfIt] = helpers;
    const ring = rings(f, 'lob')[[].length]!;
    until(f, () => {
      if (sign(f).crossfires > [].length) return true;
      inIt!.pos = { x: ring.x, y: ring.y };
      outOfIt!.pos = at(ring, Math.PI * HALF, ring.r + outOfIt!.hurtRadius + ONE);
      return false;
    }, 'the Crossfire');
    expect(sign(f).struck).toBe(hammer(f).id);
    expect(inIt!.gone).toBe(true);
    expect(outOfIt!.gone).toBe(false);
  });

  // (l.75) "If stunned by Crossfire, holds the open Opening pose for 1.5 s": an attack of his waits for him.
  it('Happens: no attack of the Hammer Warden begins while he stands open: an Ingot Bowl whose turn comes then waits, the Cannon Warden not open, and begins on the tick his stagger ends', () => {
    const f = open(wardens());
    const p = open(wardens());
    // The same fight twice; in the first a Freeze holds the struck Hammer Warden, and his stagger is longer by it.
    const begins = [f, p].map((x, k) => {
      kited(x);
      if (k === [].length) hammer(x).stunUntil = now(x) + x.ctx.ticks(n(x, 'boss_opening_s') * TWO);
      const waited: number[] = [];
      until(x, () => {
        if (own(x).attack === 'roll') return true;
        if (own(x).phase === 'beat') {
          waited.push(now(x));
          expect(hammerOpen(x)).toBe(true);
          expect(x.fight.open).toBe(false);
          expect(lanes(x)).toEqual([]);
        }
        return false;
      }, 'the Ingot Bowl');
      return { at: now(x), waited: waited.length, openUntil: kept(x).openUntil };
    });
    expect(begins[ONE]!.waited).toBe([].length);
    expect(begins[[].length]!.waited).toBeGreaterThan([].length);
    expect(begins[[].length]!.at).toBeGreaterThan(begins[ONE]!.at);
    expect(begins[[].length]!.at).toBe(begins[[].length]!.openUntil);
    expect(lanes(f)).toHaveLength(ONE);
  });

  // Never (l.83): "Never hurts the rider without a full marked ring or lane; never lets both wardens fire
  // overlapping unmarked blasts".
  it('Never: no blast unmarked: through two loops of Crossfires every hazard of the fight is the first body\'s, a kit card\'s of the land card, first seen in its tell, and stands its card\'s whole tell before it is live', () => {
    const f = wardens(true);
    const tells: Record<string, number> = { [LOB]: n(f, 'bombardier.lob.tell_s'), [ROLL]: n(f, 'bombardier.roll.tell_s'), [RING]: n(f, 'bombardier.ring.tell_s'), [BARREL]: n(f, 'bombardier.barrel.tell_s') };
    const first = new Map<number, { at: number; phase: string }>();
    still(f, () => {
      for (const h of f.state.hazards) if (!first.has(h.id)) first.set(h.id, { at: now(f), phase: h.phase });
      return own(f).loop > ONE;
    }, 'the second loop\'s end');
    expect(sign(f).crossfires).toBeGreaterThan([].length);
    expect(f.state.hazards.length).toBeGreaterThan([].length);
    for (const h of f.state.hazards) {
      expect(h.ownerId).toBe(f.body.id);
      expect(Object.keys(tells)).toContain(h.attack);
      expect(first.get(h.id)!.phase).toBe('tell');
      expect(h.liveAt - first.get(h.id)!.at).toBeGreaterThanOrEqual(f.ctx.ticks(tells[h.attack]!));
    }
  });

  // Never (l.83): "never heals one warden from the other".
  it('Never: the one bar never rises: through two loops of Crossfires it falls by the shares alone, and the Hammer Warden\'s own health is never read for it', () => {
    const f = wardens(true);
    let bar = f.body.hp;
    still(f, () => {
      expect(f.body.hp).toBeLessThanOrEqual(bar);
      bar = f.body.hp;
      return own(f).loop > ONE;
    }, 'the second loop\'s end');
    expect(own(f).blasted).toBeGreaterThan([].length);
    expect(f.body.hp).toBeCloseTo(HEALTH - own(f).blasted * share(f));
  });

  it('Never: nothing of the knight\'s is written and he is moved by nobody: he stands where the test put him through two loops of Crossfires', () => {
    const f = wardens(true);
    const where = { ...f.state.rider.pos };
    const rider = structuredClone(f.state.rider);
    still(f, () => own(f).loop > ONE, 'the second loop\'s end');
    expect(sign(f).crossfires).toBeGreaterThan([].length);
    expect(f.state.rider.pos).toEqual(where);
    expect(f.state.rider).toEqual(rider);
  });

  // The stronger form (l.84): "adds Molten Crucible (Bo4) to the loop"; (l.77) "7 (both wardens) ... both
  // wardens break into a heavy clanking jog outward ... dig their iron heels outside the ring rim".
  it('the stronger form: the Molten Crucible follows the Slag-Vent Slam; the Hammer Warden stands while it is set, leaves its ring when the Cannon Warden runs, straight out from the spot, and stands clear of it by his own body', () => {
    const f = open(wardens(true));
    still(f, phaseOf(f, 'barrel', 'tell'), 'the Molten Crucible\'s tell');
    const h = hammer(f);
    const barrel = rings(f, 'barrel')[[].length]!;
    const clear = barrel.r + h.hurtRadius + h.radius;
    // The knight stood still: he is inside its ring when it is set.
    expect(far(h.pos, barrel)).toBeLessThan(barrel.r + h.hurtRadius);
    const out = way(barrel, h.pos);
    let stood = [].length;
    let walked = [].length;
    const going = turns(f);
    while (going() && rings(f, 'barrel').some((b) => !b.lit)) {
      // What he does on a tick is asked before the first body's step of that tick.
      const ran = own(f).way !== null;
      const was = { ...h.pos };
      tick(f);
      if (!ran) {
        expect(h.pos).toEqual(was);
        stood += ONE;
      } else if (far(was, barrel) < clear - NEAR) {
        // Straight out from the spot, a stride of Run (l.77 "at Run speed").
        expect(far(h.pos, barrel) - far(was, barrel)).toBeCloseTo(Math.min(runStride(f), clear - far(was, barrel)));
        expect(Math.abs(Math.sin(way(barrel, h.pos) - out))).toBeLessThanOrEqual(NEAR);
        walked += ONE;
      } else {
        expect(h.pos).toEqual(was);
      }
    }
    expect(stood).toBeGreaterThan([].length);
    expect(walked).toBeGreaterThan([].length);
    expect(far(h.pos, barrel)).toBeCloseTo(clear);
    expect(hammerOpen(f)).toBe(false);
  });

  // (l.77) "7 (both wardens)": the Molten Crucible is no warden's on the other.
  it('the stronger form: the Molten Crucible is both wardens\': a Hammer Warden a Freeze holds in its ring is caught for the kit\'s stun, no Crossfire, and so is the Cannon Warden asked of it', () => {
    const f = open(told(true));
    still(f, phaseOf(f, 'barrel', 'tell'), 'the Molten Crucible\'s tell');
    const h = hammer(f);
    const before = sign(f).crossfires;
    const barrel = rings(f, 'barrel')[[].length]!;
    // A Freeze to the tick it bursts: he stands where he is through its whole tell.
    h.stunUntil = barrel.liveAt;
    const where = { ...h.pos };
    still(f, () => barrel.lit, 'the Molten Crucible\'s burst');
    expect(h.pos).toEqual(where);
    expect(barrel.twin).toBe(true);
    expect(sign(f).crossfires).toBe(before);
    expect(hammerOpen(f)).toBe(true);
    expect(kept(f).openUntil - now(f)).toBe(f.ctx.ticks(n(f, STUN)));
    // The Cannon Warden, asked of the same ring: no answer, the kit's.
    const asked: Caught = { attack: 'barrel', nth: barrel.nth, x: barrel.x, y: barrel.y, r: barrel.r, caught: cannon(f).id };
    expect(crossfire().seams.blasted!(f.state, f.ctx, f.fight, f.body, asked)).toBeNull();
    expect(sign(f).crossfires).toBe(before);
  });

  // The sounds (l.85; game-plan/sound/cues.tsv, the Twin Forge-Wardens' rows B256 to B259): no cue names the
  // Crossfire as its moment. The one row that names it (the double stagger groan) plays at "the Opening pose
  // held by both wardens together ... at Crossfire only the one struck warden staggers": the loop's opening.
  it('sounds: the data asks no moment of this body\'s by a bossBeat, the one cue that names the Crossfire is the both wardens\' opening\'s, and the signature says none through two loops of Crossfires', () => {
    const f = wardens(true);
    const lines = Object.values(soundTriggers.cues as Record<string, { key: string; trigger: string }[]>).flat().filter((l) => l.key.split(SOUND_KEY_JOIN)[[].length] === f.body.body);
    expect(lines.length).toBeGreaterThan([].length);
    expect(lines.filter((l) => l.trigger === 'bossBeat')).toEqual([]);
    const naming = Object.values(soundCues).filter((c) => String(c['name']).startsWith(bossSignature(f.body.body).shown) && String(c['plays_when']).includes(crossfire().name));
    expect(naming).toHaveLength(ONE);
    expect(String(naming[[].length]!['plays_when'])).toContain('held by both wardens together');
    still(f, () => own(f).loop > ONE, 'the second loop\'s end');
    expect(sign(f).crossfires).toBeGreaterThan([].length);
    expect(moments(f)).toEqual([]);
  });

  // M9 (tools/GATE-2.md row M9; tests/sim/boss/m9-roles.test.ts): the ground marks of the signature, counted.
  it('M9: Crossfire lays no ground mark of its own: in two loops of the stronger form every hazard is a kit card\'s of the land card, and the signature answers no ground', () => {
    const f = wardens(true);
    const codes = bossAttackCards(`LA${LAND}`).find((b) => b.role === 'Bombardier')!.attacks.map((a) => a.kitCard);
    still(f, () => own(f).loop > ONE, 'the second loop\'s end');
    const all = f.state.hazards.filter((h) => h.ownerId === f.body.id);
    expect(all.length).toBeGreaterThan([].length);
    expect(all.filter((h) => h.card === undefined || !codes.includes(h.card))).toEqual([]);
    expect(f.state.hazards.filter((h) => h.ownerId !== f.body.id)).toEqual([]);
    const seams = crossfire().seams;
    expect(seams.lays).toBeUndefined();
    expect(seams.burst).toBeUndefined();
    expect(seams.beat).toBeUndefined();
  });

  it('its state is plain data: it goes through JSON whole after a Crossfire of each warden', () => {
    const f = open(wardens());
    baited(f);
    expect(sign(f).struck).toBe(cannon(f).id);
    expect(JSON.parse(JSON.stringify(f.fight.own[CROSSFIRE_KEY]))).toEqual(f.fight.own[CROSSFIRE_KEY]);
    const g = wardens();
    kited(g);
    expect(JSON.parse(JSON.stringify(g.fight.own[CROSSFIRE_KEY]))).toEqual(g.fight.own[CROSSFIRE_KEY]);
  });

  // (l.76, l.77) "straight to 2.0 s open for both wardens": the roles' door, `twin`'s word `open` (agent/boss-2
  // 2802558e). The second body is asked before the loop's own step of a tick, so it tells of the opening the
  // tick after the loop wrote it, and of its end the tick after.
  it('(l.76, l.77) "open for both wardens": the Hammer Warden is open through the loop\'s opening with the Cannon Warden, as many ticks as he, each one tick after his, standing where he stood, and shut and walking again after it', () => {
    const f = apart(open(wardens()));
    const cannons: number[] = [];
    const hammers: number[] = [];
    const going = turns(f);
    while (going() && own(f).loop === [].length) {
      const h = hammerOf(f.state, f.fight);
      const was = h ? { ...h.pos } : null;
      tick(f);
      if (f.fight.open) cannons.push(now(f));
      if (h && hammerOpen(f)) {
        hammers.push(now(f));
        expect(h.pos).toEqual(was);
      }
    }
    // No Crossfire in this loop (the knight stands apart): every open tick is the opening's.
    expect(sign(f).crossfires).toBe([].length);
    expect(cannons.length).toBeGreaterThan([].length);
    expect(hammers).toEqual(cannons.map((t) => t + ONE));
    // The first tick past his last open one he is shut, and walks at the knight again.
    const h = hammer(f);
    while (hammerOpen(f)) tick(f);
    // The knight rides off from him (he had walked up to the knight): the farther of two spots of the ring.
    const spots = [middle(f), at(middle(f), [].length, f.fight.ring!.r * APART)];
    rideTo(f, spots.sort((a, b) => far(b, h.pos) - far(a, h.pos))[[].length]!);
    const was = far(h.pos, f.state.rider.pos);
    expect(was).toBeGreaterThan(touch(f) + stride(f));
    tick(f);
    expect(hammerOpen(f)).toBe(false);
    expect(was - far(h.pos, f.state.rider.pos)).toBeCloseTo(stride(f));
  });

  // (l.77) "both wardens break into a heavy clanking jog outward at Run speed": the roles' door, `twin`'s
  // word `run` (agent/boss-2 2802558e).
  it('(l.77) "at Run speed": the Hammer Warden leaves the Molten Crucible\'s ring at Run, speed_run, a stride of Run a tick and no stride of Walk, and walks at Walk again in the rest after it', () => {
    const f = open(wardens(true));
    still(f, phaseOf(f, 'barrel', 'tell'), 'the Molten Crucible\'s tell');
    const h = hammer(f);
    const barrel = rings(f, 'barrel')[[].length]!;
    const clear = barrel.r + h.hurtRadius + h.radius;
    expect(runStride(f)).toBeGreaterThan(stride(f));
    const strides: number[] = [];
    const going = turns(f);
    while (going() && rings(f, 'barrel').some((b) => !b.lit)) {
      const was = far(h.pos, barrel);
      tick(f);
      if (far(h.pos, barrel) > was) strides.push(far(h.pos, barrel) - was);
    }
    expect(strides.length).toBeGreaterThan(ONE);
    // Every stride but the last, which ends where he is clear, is a whole stride of Run.
    for (const went of strides.slice([].length, -ONE)) expect(went).toBeCloseTo(runStride(f));
    expect(strides[strides.length - ONE]!).toBeLessThanOrEqual(runStride(f) + NEAR);
    expect(far(h.pos, barrel)).toBeCloseTo(clear);
    // After the loop's opening he walks at the knight at Walk again.
    still(f, () => own(f).phase === 'rest', 'the rest after the Molten Crucible');
    while (hammerOpen(f)) tick(f);
    const spots = [middle(f), at(middle(f), [].length, f.fight.ring!.r * APART)];
    rideTo(f, spots.sort((a, b) => far(b, h.pos) - far(a, h.pos))[[].length]!);
    const was = far(h.pos, f.state.rider.pos);
    expect(was).toBeGreaterThan(touch(f) + stride(f));
    tick(f);
    expect(was - far(h.pos, f.state.rider.pos)).toBeCloseTo(stride(f));
  });
});

// ---------------------------------------------------------------------------------------------------
// ROW O1851 (the lead's ruling of Dec 6, 2026, 9:00 PM MT: "PICK YES, a row of its own: the Hammer Warden is
// drawn in before the Slag-Vent Slam by the same rule as O1807, so the plus of four rings stands whole inside
// the ring wall"; ENEMIES-bosses.md l.127 "No attack lands from outside the ring"; the card l.76 "4 Landing
// rings ... in a plus shape ahead, behind, left and right at 2.5 L around Hammer Warden"). The rule of O1807
// (the lead, Dec 6, 2026, 4:52 PM MT): "with the ring locked, before the tell he walks toward the rings middle
// until he stands no farther from it than r less the cards away ..., then tells; the loops order stands".
// The riders, the counts of loops and the hair of a comparison are the test's own; the ring's radius is the
// fight's, the card's length the data's.

/** The loops a rider of this row is ridden: a count of the test. */
const LOOPS = [LOB, ROLL, RING].length;
/** How far from the ring's middle the ruling lets the Hammer Warden stand when the Slam is told: the ring's radius less the card's length. */
const reach = (f: F): number => f.fight.ring!.r - kitNumber('Bo3', 'Tell', 'away_L');
/** The ticks a walk in may last: those of a walk across the whole ring at Walk (the PICK of O1807, read from the data). */
const walkTicks = (f: F): number => f.ctx.ticks((TWO * f.fight.ring!.r) / (n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s')));

type Way = 'stands at the ring\'s wall, across from where the wardens come in' | 'stands at the ring\'s wall, a quarter round from where the wardens come in'
  | 'circles the ring\'s middle by the wall, at the ride speed';
/** The knights who keep the Hammer Warden at the wall (the three the roles' file leaves to this one: bombardier-ring-wall.test.ts). */
const AT_THE_WALL: Way[] = [
  'stands at the ring\'s wall, across from where the wardens come in', 'stands at the ring\'s wall, a quarter round from where the wardens come in',
  'circles the ring\'s middle by the wall, at the ride speed',
];
/** Where a knight of the row stands before each tick. */
function putOf(f: F, how: Way): (i: number) => Vec {
  const wall = f.fight.ring!.r - n(f, 'rider_body_radius_L');
  const start = way(middle(f), f.body.pos);
  switch (how) {
    case 'stands at the ring\'s wall, across from where the wardens come in': return () => at(middle(f), start + Math.PI, wall);
    case 'stands at the ring\'s wall, a quarter round from where the wardens come in': return () => at(middle(f), start + Math.PI * HALF, wall);
    case 'circles the ring\'s middle by the wall, at the ride speed': return (i) => at(middle(f), start + Math.PI + (i * n(f, 'knight_ride_speed_L_s')) / wall / f.data.stepHz, wall);
  }
}

/** A Slag-Vent Slam as it locked: its rings' middles and where the Hammer Warden stood on that tick. */
interface Slam {
  loop: number;
  tick: number;
  stood: Vec;
  kegs: Vec[];
}
interface Ridden {
  slams: Slam[];
  /** The attacks in the order their first mark locked, loop by loop. */
  order: string[][];
  /** The Hammer Warden's longest stride of a tick in which he ran from no Molten Crucible, in L. */
  stride: number;
  /** The ticks he moved while a Slam's tell or strike stood. */
  movedInSlam: number;
  /** The ticks he stood too far out for the plus while a Slam's tell or strike stood. */
  outInSlam: number;
}
/** Ride the wardens for so many loops; `put` gives the knight's place before each tick, `each` is the test's own hand before it. */
function ridden(f: F, put: (i: number) => Vec, loops = LOOPS, each?: (i: number) => void): Ridden {
  const out: Ridden = { slams: [], order: [], stride: [].length, movedInSlam: [].length, outInSlam: [].length };
  const seen = new Set<number>();
  // Long enough for the loops asked: a limit of the test, no number of the game.
  const cap = (loops + ONE) * f.ctx.ticks(n(f, 'level_length_s'));
  for (let i = [].length; i < cap && own(f).loop < loops; i += ONE) {
    rideTo(f, put(i));
    f.body.hp = f.body.maxHp;
    each?.(i);
    const h = hammerOf(f.state, f.fight);
    const before = h ? { ...h.pos } : null;
    const was = own(f).attack;
    tick(f);
    const o = own(f);
    if (h && before) {
      const moved = far(before, h.pos);
      if (o.attack !== 'barrel' && was !== 'barrel') out.stride = Math.max(out.stride, moved);
      if (was === 'ring' && o.attack === 'ring' && (o.phase === 'tell' || o.phase === 'strike')) {
        if (moved > [].length) out.movedInSlam += ONE;
        if (far(h.pos, middle(f)) > reach(f) + NEAR) out.outInSlam += ONE;
      }
    }
    const fresh = o.blasts.filter((b) => !seen.has(b.id));
    for (const b of fresh) seen.add(b.id);
    const loop = (out.order[o.loop] ??= []);
    for (const b of fresh) if (loop[loop.length - ONE] !== b.attack) loop.push(b.attack);
    const kegs = fresh.filter((b) => b.attack === 'ring');
    if (kegs.length > [].length) out.slams.push({ loop: o.loop, tick: now(f), stood: { ...hammer(f).pos }, kegs: kegs.map((b) => ({ x: b.x, y: b.y })) });
  }
  return out;
}
/** The farthest ring's middle of a ride from the ring's middle, in L; nought where no Slam locked. */
const farthest = (f: F, r: Ridden): number => Math.max([].length, ...r.slams.flatMap((p) => p.kegs.map((k) => far(k, middle(f)))));

describe('the Slag-Vent Slam\'s plus lies inside a locked ring (row O1851; ENEMIES-bosses.md l.127; LA6-ashen-citadel.md l.76; the lead\'s ruling of Dec 6, 2026, 9:00 PM MT)', () => {
  it('THE ROW: with the ring locked, the middle of every ring of the Slam lies inside the wall against a knight who keeps to the wall, on both forms, and a Slam is told in every loop', () => {
    for (const strong of [false, true]) {
      for (const how of AT_THE_WALL) {
        const f = open(wardens(strong));
        expect(f.fight.ring!.locked, 'the fixture\'s ring is locked').toBe(true);
        const r = ridden(f, putOf(f, how));
        const what = `${strong ? 'the stronger form' : 'the first form'}, the knight who ${how}`;
        console.log(`SLAG-VENT SLAM, ${what}: ${r.slams.length} Slams in ${LOOPS} loops; the farthest ring's middle ${farthest(f, r).toFixed(TWO)} L from the middle of a ring of ${f.fight.ring!.r} L; `
          + `the Hammer Warden stood ${r.slams.map((p) => far(p.stood, middle(f)).toFixed(TWO)).join(', ')} L from the middle when it was told`);
        expect(r.slams.map((p) => p.loop), what).toEqual(Array.from({ length: LOOPS }, (_, k) => k));
        for (const p of r.slams) {
          expect(p.kegs, `${what}, loop ${p.loop}`).toHaveLength(kitNumber('Bo3', 'Tell', 'count'));
          for (const k of p.kegs) expect(far(k, middle(f)), `${what}, loop ${p.loop}, tick ${p.tick}`).toBeLessThanOrEqual(f.fight.ring!.r + NEAR);
        }
      }
    }
  });

  it('the plus stays whole and its middle is drawn in: the Slam is told only where the Hammer Warden stands no farther from the ring\'s middle than its radius less the card\'s length, each ring the card\'s length from him, and he stands through it', () => {
    for (const how of AT_THE_WALL) {
      const f = open(wardens());
      const r = ridden(f, putOf(f, how));
      expect(r.slams.length, how).toBeGreaterThan([].length);
      for (const p of r.slams) {
        expect(far(p.stood, middle(f)), `the knight who ${how}, loop ${p.loop}: where he stood`).toBeLessThanOrEqual(reach(f) + NEAR);
        for (const k of p.kegs) expect(far(k, p.stood), `the knight who ${how}, loop ${p.loop}: a ring's length from him`).toBeCloseTo(kitNumber('Bo3', 'Tell', 'away_L'));
      }
      // (l.76) "Plants both iron boots wide at the centre of the four rings".
      expect(r.movedInSlam, how).toBe([].length);
      expect(r.outInSlam, how).toBe([].length);
    }
  });

  it('he is drawn in at Walk, whole strides and no farther than he must: no stride of his is longer than Walk\'s, and where he walked in he stands less than a stride inside the ruling\'s length', () => {
    const f = open(wardens());
    const r = ridden(f, putOf(f, AT_THE_WALL[[].length]!));
    expect(r.stride).toBeLessThanOrEqual(stride(f) + NEAR);
    expect(r.slams.length).toBeGreaterThan([].length);
    for (const p of r.slams) {
      expect(far(p.stood, middle(f)), `loop ${p.loop}`).toBeLessThanOrEqual(reach(f) + NEAR);
      expect(far(p.stood, middle(f)), `loop ${p.loop}`).toBeGreaterThan(reach(f) - stride(f) - NEAR);
    }
  });

  it('the loop\'s order stands (ENEMIES-bosses.md l.395 "last of the loop"): against the knight at the wall each loop locks its attacks in the order of the knight who stands in the ring\'s middle', () => {
    for (const strong of [false, true]) {
      const calm = open(wardens(strong));
      const first = ridden(calm, () => middle(calm), ONE).order[[].length]!;
      expect(first[first.length - (strong ? TWO : ONE)], 'the Slam\'s place in the loop of the knight in the middle').toBe('ring');
      const f = open(wardens(strong));
      const r = ridden(f, putOf(f, AT_THE_WALL[[].length]!));
      for (let k = [].length; k < LOOPS; k += ONE) expect(r.order[k], `${strong ? 'the stronger form' : 'the first form'}, loop ${k}`).toEqual(first);
    }
  });

  it('a knight who keeps him off the wall draws nobody in: a Slam in every loop, told from inside the ruling\'s length, and the signature\'s state holds no word of a walk on any tick', () => {
    const f = open(wardens());
    const words = Object.keys(sign(f)).sort().join();
    let other = [].length;
    const r = ridden(f, () => middle(f), LOOPS, () => { if (Object.keys(sign(f)).sort().join() !== words) other += ONE; });
    expect(other).toBe([].length);
    expect(r.slams.map((p) => p.loop)).toEqual(Array.from({ length: LOOPS }, (_, k) => k));
    for (const p of r.slams) expect(far(p.stood, middle(f))).toBeLessThanOrEqual(reach(f) + NEAR);
  });

  it('a walk in that does not arrive ends (ENEMIES-bosses.md l.144, l.145: the plain attack in the Slam\'s place, the test below): a Hammer Warden held at the wall for the ticks of a walk across the whole ring tells no Slam, no ring lies outside the wall and the loop goes on', () => {
    const f = open(wardens());
    const put = putOf(f, AT_THE_WALL[[].length]!);
    // The test's own hold: he is set back at the wall, by the knight, before every tick of the first loop.
    const r = ridden(f, put, TWO, (i) => {
      const h = hammerOf(f.state, f.fight);
      if (h && own(f).loop < ONE) h.pos = at(middle(f), way(middle(f), put(i)), f.fight.ring!.r - h.radius);
    });
    expect(r.slams.filter((p) => p.loop < ONE)).toEqual([]);
    expect(farthest(f, r)).toBeLessThanOrEqual(f.fight.ring!.r + NEAR);
    // The loop went on: its second loop tells the Slam, he being free to walk.
    expect(r.slams.filter((p) => p.loop === ONE)).toHaveLength(ONE);
    expect(own(f).loop).toBe(TWO);
  });

  it('a walk in that does not arrive ends in the Keg Lob (row O1968; ENEMIES-bosses.md l.144, l.145 "the plain attack ... in the place of"): a Hammer Warden held at the wall for the ticks of a walk across the whole ring, the Cannon Warden throws his Keg Lob where the Slam stood in the loop, and the next loop is whole', () => {
    const f = open(wardens());
    const put = putOf(f, AT_THE_WALL[[].length]!);
    // The test's own hold, as in the test above: he is set back at the wall, by the knight, before every tick of the first loop.
    const r = ridden(f, put, TWO, (i) => {
      const h = hammerOf(f.state, f.fight);
      if (h && own(f).loop < ONE) h.pos = at(middle(f), way(middle(f), put(i)), f.fight.ring!.r - h.radius);
    });
    // The role's own words of its attacks (bombardier.ts, BombardierAttack), in the order their first mark locked.
    expect(r.order[[].length]).toEqual(['lob', 'roll', 'lob']);
    expect(r.order[ONE]).toEqual(['lob', 'roll', 'ring']);
  });

  /** True while the Cannon Warden stands waiting at the Slam's joint: a stand, the Slam next. */
  const waits = (f: F): boolean => own(f).phase === 'beat' && own(f).inter?.part === 'stand' && own(f).inter?.next === 'ring';
  /**
   * The first loop against a Hammer Warden the test holds at the wall, by the knight, before every tick, to
   * the loop's opening: the ticks the Cannon Warden waited for him, those of them he stood open, and those
   * on which he moved. `each`: the test's own hand before a tick, told whether he waits and the ticks waited.
   */
  function heldWait(f: F, each?: (waiting: boolean, waited: number) => void): { waited: number; openIn: number; movedIn: number } {
    const put = putOf(f, AT_THE_WALL[[].length]!);
    const out = { waited: [].length, openIn: [].length, movedIn: [].length };
    // Long enough for a loop: a limit of the test, no number of the game.
    const cap = TWO * f.ctx.ticks(n(f, 'level_length_s'));
    for (let i = [].length; i < cap && own(f).phase !== 'opening'; i += ONE) {
      rideTo(f, put(i));
      const h = hammerOf(f.state, f.fight);
      if (h) h.pos = at(middle(f), way(middle(f), f.state.rider.pos), f.fight.ring!.r - h.radius);
      const was = waits(f);
      each?.(was, out.waited);
      const stood = { ...cannon(f).pos };
      if (was) {
        out.waited += ONE;
        if (f.fight.open) out.openIn += ONE;
      }
      tick(f);
      if (was && waits(f) && far(stood, cannon(f).pos) > [].length) out.movedIn += ONE;
    }
    expect(own(f).phase).toBe('opening');
    return out;
  }

  it('the wait is the walk across the ring and no longer: held at the wall, the Cannon Warden stands waiting for him for the ticks of a walk across the whole ring at Walk, not open, and the loop\'s opening follows what takes the Slam\'s place', () => {
    const f = open(wardens());
    const r = heldWait(f);
    expect(rings(f, 'ring')).toEqual([]);
    expect(r.waited).toBe(walkTicks(f));
    expect(r.openIn).toBe([].length);
    expect(r.movedIn).toBe([].length);
  });

  it('a tick a Freeze holds him is no tick of his walk (LR67): frozen in the wait for ticks of the test\'s own, the Slam waits that many ticks longer', () => {
    const f = open(wardens());
    // The test's own hold: the ticks of the loop's opening, no number of this rule.
    const frozen = f.ctx.ticks(n(f, 'boss_opening_s'));
    const r = heldWait(f, (waiting, waited) => {
      if (waiting && waited === ONE) hammer(f).stunUntil = now(f) + ONE + frozen;
    });
    expect(rings(f, 'ring')).toEqual([]);
    expect(r.waited).toBe(walkTicks(f) + frozen);
  });

  it('a Rise again in the wait ends it (LR34): the ticks he walked are not kept, the state holds no word of a walk from the next tick, and the Slam of the loop begun again waits the whole walk for him', () => {
    const f = open(wardens());
    const words = Object.keys(sign(f)).sort().join();
    // The test's own: the Rise again falls half the walk into the wait, and its rest is the loop's opening's seconds.
    const half = Math.floor(walkTicks(f) * HALF);
    let rose = [].length;
    let after = [].length;
    // The ticks after the Rise again on which he does not wait and the state yet holds a word of a walk.
    let bare = [].length;
    const r = heldWait(f, (waiting, waited) => {
      if (rose > [].length) {
        if (!waiting) bare += Object.keys(sign(f)).sort().join() === words ? [].length : ONE;
        else after += ONE;
        return;
      }
      if (!waiting || waited < half) return;
      expect(Object.keys(sign(f)).sort().join()).not.toBe(words);
      f.role.rest!(f.state, f.ctx, f.fight, f.body, n(f, 'boss_opening_s'));
      rose = waited;
      tick(f);
    });
    expect(rose).toBe(half);
    expect(bare).toBe([].length);
    expect(after).toBe(walkTicks(f));
    // The ticks counted before it: the half, and the tick of the Rise again itself.
    expect(r.waited).toBe(half + ONE + walkTicks(f));
  });
});

/**
 * The Cannon Warden's own Lob on himself: the knight stands apart but for the tick of the first throw, when
 * he stands by the Cannon Warden, on the side the Hammer Warden is not; the ring thrown on him reaches the
 * Cannon Warden and not the Hammer Warden. Gives the fixture at the tick the first ring has locked.
 */
function ownLob(f: F): F {
  apart(f);
  until(f, () => {
    if (rings(f, 'lob').length > [].length) return true;
    const h = hammerOf(f.state, f.fight);
    if (h && own(f).attack === 'lob' && own(f).phase === 'windup' && now(f) + ONE >= own(f).until) rideTo(f, at(cannon(f).pos, way(h.pos, cannon(f).pos), TWO * cannon(f).radius));
    return false;
  }, 'the Lob\'s first ring');
  const ring = rings(f, 'lob')[[].length]!;
  expect(far(ring, cannon(f).pos)).toBeLessThanOrEqual(ring.r + cannon(f).hurtRadius);
  expect(far(ring, hammer(f).pos)).toBeGreaterThan(ring.r + hammer(f).hurtRadius);
  return apart(f);
}
