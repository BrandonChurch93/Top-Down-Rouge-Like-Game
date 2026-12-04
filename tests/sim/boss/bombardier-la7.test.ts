// Trample the Buds, the signature of the Spore Duchess, the Bombardier of the Gloaming Glade
// (game-plan/boss-cards/LA7-gloaming-glade.md l.108 to l.115; game-plan/ENEMIES-bosses.md, the roster's row
// of land 7): one test a clause of its card, Sees, Happens, Can do, Never, the stronger form, its sounds and
// the M9 line of its ground marks. Every expected number is read from the data (the settings `duchess.*`,
// the kit cards' named measures), never from the role's kit or the signature's file.
//
// The role is made here with the signature handed in (`bombardier(frame, [trampleTheBuds(frame)])`): the
// table of roles (roles.ts) is the roles' agent's, and hands it in its own rev (the lead's rule of Dec 3,
// 8:39 PM MT). The maker takes the frame: a bud that grows is a helper, and the frame brings helpers in.
//
// THE LEAST COUNT OF BUDS ("If every bud one Cap Lob left is crushed (at least two)", l.110) has no name in
// the data yet (asked of the data's agent for DV31 as `duchess.wilt_buds_min`): the signature reads it
// `namedOrNull`, and every fixture here names it for the data it rides on (`named`), so these tests stand
// before and after the name lands.
//
// THE TEST'S RIDER: the stub of the rider moves nobody and is hurt by nothing, so a knight who rides is put
// at his place before every tick, and a ring that catches him is spent by the test's own hand, as the
// rider's module spends it.
import { describe, expect, it, vi } from 'vitest';
import { bossAttackCards, kitCard, kitCardNumber, kitNumber, rosters, soundCues } from '../../../src/data/index';
import type { Hazard, Shape, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import type { Frame } from '../../../src/sim/boss/role';
import { TRAMPLE_KEY, budsOf, trampleOwn, trampleTheBuds } from '../../../src/sim/boss/bombardier-la7';
import { NEAR, events, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<BombardierKit>;

/** The land of the card, as the signature says it. */
const LAND = 7;
/** The name the data is asked for the least count of buds by. */
const LEAST = 'duchess.wilt_buds_min';
/** "(at least two)" (l.110), as this test counts it: a bud and another. No number of the game is typed. */
const AT_LEAST = ['a bud', 'another'].length;

/** The fixture's data names the least count of buds (null: it names none, as before DV31). */
function named<T extends F>(f: T, least: number | null, grows: number | null = null): T {
  const real = f.data.number.bind(f.data);
  const number = (name: string): number => {
    // A test may make a bud's growing longer by a share of its own (`grows`), to have buds stand through a loop.
    if (name === 'duchess.bud_grow_s' && grows !== null) return real(name) * grows;
    if (name !== LEAST) return real(name as Parameters<typeof real>[0]);
    if (least === null) throw new Error(`no setting ${LEAST}`);
    return least;
  };
  (f.data as { number: unknown }).number = number;
  expect(f.ctx.data).toBe(f.data);
  return f;
}
/** The Duchess: the Bombardier's role with the Glade's signature. */
const duchess = (strong = false, least: number | null = AT_LEAST, grows: number | null = null): F =>
  named(roleFixture((frame) => bombardier(frame, [trampleTheBuds(frame)]), 'Bombardier', strong, LAND), least, grows);
/** The role with no signature handed in, in the same fight. */
const plain = (strong = false): F => roleFixture((frame) => bombardier(frame), 'Bombardier', strong, LAND);
const own = (f: F) => bombardierOwn(f.fight);
const sign = (f: F) => trampleOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const now = (f: F) => f.state.clock.tick;
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const away = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/** The caps of a Cap Lob: the count of card Bo1 (ENEMIES-bosses.md l.375). */
const COUNT = kitNumber('Bo1', 'Tell', 'count');
/** The name its rings carry: card Bo1's. */
const LOB = kitCard('Bo1').name;
/** A Cap Lob ring's radius: card Bo1's. */
const RING = kitCardNumber('Bo1', 'Tell', 'radius_L');
/** The dotted circle's radius: `duchess.trample_L` (l.109). */
const circle = (f: F) => n(f, 'duchess.trample_L');
/** The ticks a bud grows: `duchess.bud_grow_s` (l.109). */
const growTicks = (f: F) => f.ctx.ticks(n(f, 'duchess.bud_grow_s'));
/** The ticks of the wilt: `duchess.wilt_open_s` (l.110). */
const wiltTicks = (f: F) => f.ctx.ticks(n(f, 'duchess.wilt_open_s'));
/** The land's Sapper, as the roster names it (l.110 "a Cap-Blight Toadstool (the land's Sapper ...)"). */
const SAPPER = rosters.find((l) => l.number === LAND)!.bodies.find((b) => b.name === 'Cap-Blight Toadstool')!.fields['Behaviour']!.raw;

/** The rings of the body that are Cap Lobs, in the order they locked. */
const caps = (f: F): Hazard[] => f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack === LOB);
const ringOf = (h: Hazard) => h.shape as Extract<Shape, { kind: 'circle' }>;
const helpers = (f: F) => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);
/** The knight has slain her helpers: the cap has room. */
function slay(f: F): void {
  for (const e of helpers(f)) e.gone = true;
}
/**
 * Where the knight stands at each throw of a Cap Lob: "dodging in a short line" (l.111). A line across the
 * ring's middle, each place clear of the others' rings and of their buds' circles.
 */
function spots(f: F): Vec[] {
  const m = middle(f);
  const step = RING + RING + circle(f);
  return Array.from({ length: COUNT }, (_, k) => ({ x: m.x, y: m.y + (k - (COUNT - [f].length) / [f, f].length) * step }));
}
/** A place clear of every ring and circle of that line. */
function aside(f: F): Vec {
  const m = middle(f);
  return { x: m.x - (RING + RING + circle(f)), y: m.y };
}
/**
 * A whole Cap Lob from the loop as it stands: the knight at the line's first place to the first throw, at
 * the next place from each throw on, and aside from the last. A ring whose number is in `caught` is spent
 * on its first live tick (it caught the knight). `each` is called on every tick. Ends on the first tick
 * every ring of this Cap Lob is spent. Gives its rings.
 */
function lob(f: F, caught: number[] = [], each: () => void = () => {}): Hazard[] {
  const from = caps(f).length;
  const line = spots(f);
  until(f, () => {
    const mine = caps(f).slice(from);
    mine.forEach((h, k) => {
      if (caught.includes(k) && h.phase === 'live') h.phase = 'spent';
    });
    if (mine.length === COUNT && mine.every((h) => h.phase === 'spent')) return true;
    each();
    rideTo(f, mine.length < COUNT ? line[mine.length]! : aside(f));
    return false;
  }, 'the last ring of a Cap Lob spent');
  return caps(f).slice(from);
}
/** One tick with the knight at a place. */
function stepAt(f: F, p: Vec): void {
  rideTo(f, p);
  tick(f);
}
/** The knight rides over every bud that grows, one a tick. */
function sweep(f: F): void {
  while (sign(f).buds.length > [].length) {
    const b = sign(f).buds[0]!;
    stepAt(f, { x: b.x, y: b.y });
  }
}
/** Is the wilt under way (the role's phase `beat`, the signature's own word)? */
const wilting = (f: F) => own(f).phase === 'beat' && sign(f).wilted >= [].length && own(f).from >= sign(f).wilted && fightOpen(f);
const fightOpen = (f: F) => f.fight.open;
/** The id of a cue by the name the plan's sound list gives it (game-plan/sound/cues.tsv, the Duchess's rows). */
const cue = (name: string): string => {
  const found = Object.entries(soundCues).filter(([, c]) => String(c['name']).endsWith(`: ${name}`));
  expect(found).toHaveLength([name].length);
  return found[0]![0];
};
const moments = (f: F) => events(f, 'bossBeat') as Extract<SimEvent, { type: 'bossBeat' }>[];

describe('Trample the Buds (LA7-gloaming-glade.md l.108 to l.115), the Spore Duchess\'s signature', () => {
  it('is the signature of land 7\'s Bombardier, by its card\'s name, with a state of its own', () => {
    // The maker's frame is asked for nothing before a bud grows: its card's words are read with none.
    const s = trampleTheBuds({} as Frame);
    expect(s.land).toBe(LAND);
    expect(bossAttackCards(`LA${s.land}`).find((b) => b.role === s.role)?.name).toBe('Spore Duchess');
    expect(s.role).toBe('Bombardier');
    expect(s.name).toBe('Trample the Buds');
    expect(s.key).toBe(TRAMPLE_KEY);
    const f = duchess();
    expect(f.fight.own[TRAMPLE_KEY]).toBeDefined();
    expect(sign(f).buds).toEqual([]);
    expect(budsOf(f.fight, now(f))).toEqual([]);
    expect(sign(f).wilts).toBe([].length);
  });

  // Sees (l.109): "a Cap Lob ring that bursts without catching the knight leaves a bud at its centre: a small
  // ochre knob with a thin dotted plum-grey circle of radius `duchess.trample_L` = 0.6 L round it".
  it('Sees: a Cap Lob ring that bursts without catching the knight leaves a bud at its centre, with a circle of duchess.trample_L round it, on the tick its strike is over', () => {
    const f = duchess();
    const seen: number[] = [];
    const rings = lob(f, [], () => {
      const spent = caps(f).filter((h) => h.phase === 'spent');
      expect(sign(f).buds).toHaveLength(spent.length);
      if (seen.length < spent.length) seen.push(now(f));
    });
    expect(rings).toHaveLength(COUNT);
    expect(sign(f).buds).toHaveLength(COUNT);
    const shown = budsOf(f.fight, now(f));
    rings.forEach((h, k) => {
      expect(shown[k]).toMatchObject({ x: ringOf(h).x, y: ringOf(h).y, r: circle(f) });
      // The strike is over on the ring's last tick (Hazard.endAt): the bud is there from that tick.
      expect(sign(f).buds[k]!.born).toBe(h.endAt);
    });
    expect(seen.slice([].length, COUNT - [f].length)).toEqual(rings.slice([].length, COUNT - [f].length).map((h) => h.endAt));
  });

  // Sees (l.109): "without catching the knight".
  it('Sees: a ring that catches the knight leaves no bud', () => {
    const f = duchess();
    const rings = lob(f, [[f].length]);
    expect(sign(f).buds.map((b) => ({ x: b.x, y: b.y }))).toEqual(
      rings.filter((_, k) => k !== [f].length).map((h) => ({ x: ringOf(h).x, y: ringOf(h).y })),
    );
    const all = duchess();
    lob(all, Array.from({ length: COUNT }, (_, k) => k));
    expect(sign(all).buds).toEqual([]);
  });

  // Sees (l.109): "the bud itself swells in three steps over `duchess.bud_grow_s` = 2.0 s and the circle
  // does not fill".
  it('Sees: the bud swells over duchess.bud_grow_s: its share grown rises tick by tick from nothing at its birth to whole at the tick it grows, and its circle stays as it was', () => {
    const f = duchess();
    lob(f);
    const first = sign(f).buds[0]!;
    const at = { x: first.x, y: first.y };
    const of = () => budsOf(f.fight, now(f)).find((b) => b.x === at.x && b.y === at.y);
    let last = -[f].length;
    while (now(f) < first.born + growTicks(f)) {
      const b = of()!;
      expect(b.r).toBe(circle(f));
      expect(b.grown).toBeCloseTo((now(f) - first.born) / growTicks(f));
      expect(b.grown).toBeGreaterThan(last);
      expect(b.grown).toBeLessThan([f].length);
      last = b.grown;
      stepAt(f, aside(f));
    }
    // The tick its growing is over it is no bud any more.
    expect(of()).toBeUndefined();
  });

  // Sees (l.109): "The circle is a growth mark, never the danger colour, and it never hurts." Never (l.112):
  // "a crushed bud never hurts".
  it('Sees, Never: a bud, its circle and its crushing lay no hazard: through a Cap Lob, its buds and their crushing the marks of the body are its rings alone', () => {
    const f = duchess();
    const others = () => f.state.hazards.filter((h) => !caps(f).includes(h));
    lob(f, [], () => expect(others()).toEqual([]));
    expect(sign(f).buds).toHaveLength(COUNT);
    while (sign(f).buds.length > [].length) {
      const b = sign(f).buds[0]!;
      stepAt(f, { x: b.x, y: b.y });
      expect(others()).toEqual([]);
    }
    expect(caps(f)).toHaveLength(COUNT);
  });

  // Happens (l.110): "a bud the knight rides over while it grows is crushed in a harmless puff."
  it('Happens: a bud the knight rides over while it grows is crushed: it is gone, counted, and no helper comes of it', () => {
    const f = duchess();
    lob(f);
    slay(f);
    const called = f.calls.helpers.length;
    const b = sign(f).buds[0]!;
    stepAt(f, { x: b.x, y: b.y });
    expect(sign(f).buds).toHaveLength(COUNT - [f].length);
    expect(sign(f).buds).not.toContain(b);
    expect(sign(f).crushed).toBe([f].length);
    while (now(f) <= b.born + growTicks(f)) stepAt(f, { x: b.x, y: b.y });
    expect(f.calls.helpers.slice(called).filter((h) => h.mark.x === b.x && h.mark.y === b.y)).toEqual([]);
  });

  // Sees (l.109): "circle of radius `duchess.trample_L`". PICK of the signature's file: the knight rides
  // over a bud when his middle is inside its circle, the rim counted.
  it('Happens: the circle is the measure: the knight a hair outside it crushes nothing, a hair inside it crushes the bud, to each hand', () => {
    // A quarter turn (the arc whose cosine is nothing), the test's own: no number of the game.
    const quarter = Math.acos([].length);
    for (const turn of [[].length, quarter, Math.PI, -quarter]) {
      const f = duchess();
      lob(f);
      const b = sign(f).buds[0]!;
      const out = { x: b.x + Math.cos(turn) * (circle(f) + NEAR), y: b.y + Math.sin(turn) * (circle(f) + NEAR) };
      const inn = { x: b.x + Math.cos(turn) * (circle(f) - NEAR), y: b.y + Math.sin(turn) * (circle(f) - NEAR) };
      stepAt(f, out);
      expect(sign(f).buds, `turn ${turn}`).toContain(b);
      stepAt(f, inn);
      expect(sign(f).buds, `turn ${turn}`).not.toContain(b);
      expect(sign(f).crushed).toBe([f].length);
    }
  });

  // Happens (l.110): "A bud left alone grows into a Cap-Blight Toadstool (the land's Sapper, its own card and
  // moves), counted in the Bombardier's helper cap".
  it('Happens: a bud left alone grows, after duchess.bud_grow_s, into the land\'s Sapper at its place, a helper under the Bombardier\'s cap', () => {
    const f = duchess();
    const rings = lob(f);
    slay(f);
    const called = f.calls.helpers.length;
    const buds = [...sign(f).buds];
    for (const b of buds) {
      while (now(f) < b.born + growTicks(f)) {
        expect(sign(f).buds).toContain(b);
        stepAt(f, aside(f));
      }
      // The role is moved on the tick: the bud grows on the tick its seconds are over.
      expect(sign(f).buds).not.toContain(b);
    }
    expect(f.calls.helpers.slice(called)).toEqual(rings.map((h) => ({ behaviour: SAPPER, mark: { x: ringOf(h).x, y: ringOf(h).y } })));
    expect(helpers(f)).toHaveLength(COUNT);
    expect(helpers(f).length).toBeLessThanOrEqual(f.kit.helperCap);
    for (const [k, e] of helpers(f).entries()) expect(e.pos).toEqual({ x: ringOf(rings[k]!).x, y: ringOf(rings[k]!).y });
    expect(sign(f).grew).toBe(COUNT);
    expect(sign(f).withered).toBe([].length);
    expect(sign(f).crushed).toBe([].length);
  });

  // Happens (l.110): "at the cap, a bud withers instead."
  it('Happens: at the cap a bud withers: with her helpers at the Bombardier\'s cap no bud grows into one, and with room for one, one does and the rest wither', () => {
    const full = duchess();
    lob(full);
    expect(helpers(full)).toHaveLength(full.kit.helperCap);
    const called = full.calls.helpers.length;
    until(full, () => {
      rideTo(full, aside(full));
      return sign(full).buds.length === [].length;
    }, 'the last bud\'s end');
    expect(full.calls.helpers.slice(called).filter((h) => h.behaviour === SAPPER)).toEqual([]);
    expect(helpers(full)).toHaveLength(full.kit.helperCap);
    expect(sign(full).withered).toBe(COUNT);
    expect(sign(full).grew).toBe([].length);

    const one = duchess();
    lob(one);
    helpers(one)[0]!.gone = true;
    until(one, () => {
      rideTo(one, aside(one));
      return sign(one).buds.length === [].length;
    }, 'the last bud\'s end');
    expect(helpers(one)).toHaveLength(one.kit.helperCap);
    expect(sign(one).grew).toBe([one].length);
    expect(sign(one).withered).toBe(COUNT - [one].length);
  });

  // Happens (l.110): "If every bud one Cap Lob left is crushed (at least two), her spores fail: ... she wilts
  // for `duchess.wilt_open_s` = 2.0 s, open (`open_bonus_boss`), in place of the next rest."
  it('Happens: every bud of one Cap Lob crushed: the next rest is the wilt, open for duchess.wilt_open_s, and what follows the rest follows it', () => {
    const f = duchess();
    const p = plain();
    lob(f);
    lob(p);
    sweep(f);
    expect(sign(f).crushed).toBe(COUNT);
    // The plain role, in the same ride, rests after its Cap Lob's recovery.
    until(p, () => own(p).phase !== 'recovery', 'the plain role\'s recovery over');
    expect(own(p).phase).toBe('rest');
    const rest = now(p);
    until(p, () => own(p).phase !== 'rest', 'the plain role\'s rest over');
    const next = { phase: own(p).phase, attack: own(p).attack };
    // The Duchess wilts on that tick, in the rest's place.
    until(f, () => own(f).phase !== 'recovery', 'the Duchess\'s recovery over');
    expect(now(f)).toBe(rest);
    expect(own(f).phase).toBe('beat');
    expect(sign(f).wilts).toBe([f].length);
    expect(sign(f).wilted).toBe(rest);
    let open = [].length;
    while (own(f).phase === 'beat') {
      expect(f.fight.open, `tick ${now(f)}`).toBe(true);
      expect(wilting(f)).toBe(true);
      open += [f].length;
      tick(f);
    }
    expect(open).toBe(wiltTicks(f));
    // No rest is played after it: the loop goes on with what the rest came before.
    expect({ phase: own(f).phase, attack: own(f).attack }).toEqual(next);
    expect(f.fight.open).toBe(false);
    // Once: the next rest is a rest.
    until(f, () => own(f).phase === 'rest', 'the next rest');
    expect(sign(f).wilts).toBe([f].length);
  });

  // Happens (l.110): "in place of the next rest".
  it('Happens: the wilt waits for the next rest: buds crushed in a rest, the attack after it is played as it is, and she wilts in the rest after that attack', () => {
    const f = duchess();
    lob(f);
    until(f, () => {
      rideTo(f, aside(f));
      return own(f).phase === 'rest';
    }, 'the rest after the Cap Lob');
    sweep(f);
    expect(sign(f).crushed).toBe(COUNT);
    expect(own(f).phase).toBe('rest');
    until(f, () => {
      rideTo(f, aside(f));
      return own(f).phase !== 'rest';
    }, 'the rest over');
    // The attack after the rest begins: no wilt at its joint.
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('roll');
    expect(sign(f).wilts).toBe([].length);
    until(f, () => {
      rideTo(f, aside(f));
      expect(wilting(f)).toBe(own(f).phase === 'beat');
      return own(f).phase === 'beat' || own(f).phase === 'rest';
    }, 'the next rest\'s joint');
    expect(own(f).phase).toBe('beat');
    expect(own(f).last).toBe(trampleTheBuds({} as Frame).name);
    expect(sign(f).wilts).toBe([f].length);
    expect(sign(f).wilted).toBe(now(f));
  });

  // Happens (l.110): "every bud", "(at least two)".
  it('Happens: a bud left to grow or to wither, or fewer buds than the least count, earns no wilt; with the least count met it does', () => {
    // One bud of three left alone (it withers at the cap): no wilt.
    const left = duchess();
    lob(left);
    const keep = sign(left).buds[0]!;
    while (sign(left).buds.length > [left].length) {
      const b = sign(left).buds.find((x) => x !== keep)!;
      stepAt(left, { x: b.x, y: b.y });
    }
    until(left, () => {
      rideTo(left, aside(left));
      return own(left).loop > [].length;
    }, 'the loop\'s end');
    expect(sign(left).crushed).toBe(COUNT - [left].length);
    expect(sign(left).wilts).toBe([].length);

    // One ring caught the knight: the two buds left, both crushed, are the least count: she wilts.
    const two = duchess(false, COUNT - [left].length);
    lob(two, [[].length]);
    expect(sign(two).buds).toHaveLength(COUNT - [left].length);
    sweep(two);
    until(two, () => own(two).phase !== 'recovery', 'the recovery over');
    expect(sign(two).wilts).toBe([two].length);

    // The same ride where the least count is one more: no wilt.
    const few = duchess(false, COUNT);
    lob(few, [[].length]);
    sweep(few);
    until(few, () => {
      rideTo(few, aside(few));
      return own(few).loop > [].length;
    }, 'the loop\'s end');
    expect(sign(few).crushed).toBe(COUNT - [few].length);
    expect(sign(few).wilts).toBe([].length);
  });

  // WAITS for the data's name of the least count (DV31): no stand-in is typed.
  it('Happens: while the data names no least count of buds the wilt is off: every bud crushed, she rests', () => {
    const f = duchess(false, null);
    lob(f);
    sweep(f);
    expect(sign(f).crushed).toBe(COUNT);
    until(f, () => own(f).phase !== 'recovery', 'the recovery over');
    expect(own(f).phase).toBe('rest');
    expect(sign(f).wilts).toBe([].length);
  });

  // Can do (l.111): "dodge each cap, then turn back and ride over the buds in the rings you just left. The
  // buds sit where you were at each throw, so dodging in a short line makes them easy to sweep."
  it('Can do: a knight who dodges each cap in a short line and rides back over the buds is inside no live ring, crushes every bud where he stood at each throw, and she wilts', () => {
    const f = duchess();
    const line = spots(f);
    const inLive = () => caps(f).filter((h) => h.phase === 'live' && away(f.state.rider.pos, ringOf(h)) <= ringOf(h).r);
    const rings = lob(f, [], () => expect(inLive()).toEqual([]));
    expect(rings.map((h) => ({ x: ringOf(h).x, y: ringOf(h).y }))).toEqual(line);
    expect(sign(f).buds.map((b) => ({ x: b.x, y: b.y }))).toEqual(line);
    for (const p of [...line].reverse()) {
      stepAt(f, p);
      expect(inLive()).toEqual([]);
    }
    expect(sign(f).buds).toEqual([]);
    expect(sign(f).crushed).toBe(COUNT);
    until(f, () => own(f).phase !== 'recovery', 'the recovery over');
    expect(wilting(f)).toBe(true);
  });

  // Can do (l.111): "Missed buds become Sappers, so a sloppy dodge pays the price later."
  it('Can do: a bud missed becomes a Sapper where the cap has room, and the others crushed earn no wilt', () => {
    const f = duchess();
    lob(f);
    slay(f);
    const missed = sign(f).buds[0]!;
    while (sign(f).buds.length > [f].length) {
      const b = sign(f).buds.find((x) => x !== missed)!;
      stepAt(f, { x: b.x, y: b.y });
    }
    until(f, () => {
      rideTo(f, aside(f));
      return sign(f).buds.length === [].length;
    }, 'the missed bud grown');
    expect(helpers(f).filter((e) => e.pos.x === missed.x && e.pos.y === missed.y)).toHaveLength([f].length);
    until(f, () => {
      rideTo(f, aside(f));
      return own(f).loop > [].length;
    }, 'the loop\'s end');
    expect(sign(f).wilts).toBe([].length);
  });

  // Never (l.112): "a bud never grows under the knight".
  it('Never: a bud never grows under the knight: one he stands on at the last tick of its growing is crushed, and no helper comes', () => {
    const f = duchess();
    lob(f);
    slay(f);
    const b = sign(f).buds[0]!;
    while (now(f) < b.born + growTicks(f) - [f].length) stepAt(f, aside(f));
    expect(sign(f).buds).toContain(b);
    const called = f.calls.helpers.length;
    stepAt(f, { x: b.x, y: b.y });
    expect(sign(f).buds).not.toContain(b);
    expect(sign(f).crushed).toBe([f].length);
    expect(sign(f).grew).toBe([].length);
    expect(f.calls.helpers.slice(called).filter((h) => h.mark.x === b.x && h.mark.y === b.y)).toEqual([]);
  });

  // Never (l.112): "only Cap Lob makes buds, so the rule is one thing to learn."
  it('Never: only Cap Lob makes buds: through a whole loop every bud is born at the middle of a Cap Lob ring, and the Puffball Bowl and the Curtsey leave none, though the Cap Lob\'s buds still grow when their rings burst', () => {
    // The buds grow for many times their seconds here (the test's own share), so that the Cap Lob is not
    // yet judged when the rings of the other attacks burst.
    const f = duchess(false, AT_LEAST, COUNT * COUNT);
    const born: Vec[] = [];
    const known = new Set<number>();
    let others = [].length;
    const note = () => {
      for (const b of sign(f).buds) {
        if (known.has(b.born * COUNT + b.nth)) continue;
        known.add(b.born * COUNT + b.nth);
        born.push({ x: b.x, y: b.y });
      }
      others = Math.max(others, f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack !== LOB && h.phase === 'spent').length);
    };
    lob(f, [], note);
    until(f, () => {
      note();
      rideTo(f, aside(f));
      return own(f).loop > [].length;
    }, 'the loop\'s end');
    expect(others).toBeGreaterThan([f].length);
    const first = caps(f).slice([].length, COUNT);
    expect(born).toEqual(first.map((h) => ({ x: ringOf(h).x, y: ringOf(h).y })));
    // They stood through the other attacks' rings: the Cap Lob was open to the loop's end.
    expect(sign(f).buds).toHaveLength(COUNT);
  });

  // The card changes no ring of hers: the kit's rows of the land card carry "Overrides: none".
  it('Never: her rings are the plain role\'s, letter for letter, in the same ride with no bud crushed and her helpers at the cap', () => {
    const f = duchess();
    const p = plain();
    const rider = (x: F) => rideTo(x, caps(x).length % [x, x].length === [].length ? middle(x) : aside(x));
    const both = (x: F) => until(x, () => {
      rider(x);
      return own(x).loop > [].length;
    }, 'the loop\'s end');
    both(f);
    both(p);
    expect(now(f)).toBe(now(p));
    expect(f.state.hazards).toEqual(p.state.hazards);
    expect(f.body.pos).toEqual(p.body.pos);
  });

  // Stronger form (l.114): "Added attack Bo4 Great Cap, slotted after Curtsey of Spores."
  it('Stronger form: the Dread Duchess\'s buds are trampled the same way, and her Great Cap leaves no bud', () => {
    const f = duchess(true);
    lob(f);
    sweep(f);
    until(f, () => own(f).phase !== 'recovery', 'the recovery over');
    expect(wilting(f)).toBe(true);
    expect(sign(f).wilts).toBe([f].length);
    const great = kitCard('Bo4').name;
    let seen = false;
    until(f, () => {
      rideTo(f, middle(f));
      const barrel = f.state.hazards.find((h) => h.attack === great);
      if (barrel && barrel.phase === 'spent') seen = true;
      if (seen) expect(sign(f).buds).toEqual([]);
      return own(f).loop > [].length;
    }, 'the loop\'s end');
    expect(seen).toBe(true);
  });

  // Sounds (l.115): `bud_creak_grow`, `bud_crush_puff`, `duchess_wilt_sigh` (game-plan/sound/cues.tsv, the
  // Duchess's rows): moments of the boss, said by her body.
  it('Sounds: a bud\'s creak is said on the tick it is born, its puff on the tick it is crushed, her sigh on the wilt\'s first tick, each by the Duchess\'s body', () => {
    const f = duchess();
    const creak = cue('bud_creak_grow');
    const puff = cue('bud_crush_puff');
    const sigh = cue('duchess_wilt_sigh');
    const said = (id: string) => moments(f).filter((e) => e.moment === id);
    const at: { [id: string]: number[] } = { [creak]: [], [puff]: [], [sigh]: [] };
    const hear = () => {
      for (const id of [creak, puff, sigh]) while (at[id]!.length < said(id).length) at[id]!.push(now(f));
    };
    const rings = lob(f, [], hear);
    hear();
    expect(at[creak]).toEqual(rings.map((h) => h.endAt));
    expect(said(creak)[0]).toMatchObject({ type: 'bossBeat', id: f.body.id, body: f.body.body, moment: creak });
    expect(at[puff]).toEqual([]);
    const crushedAt: number[] = [];
    while (sign(f).buds.length > [].length) {
      const b = sign(f).buds[0]!;
      stepAt(f, { x: b.x, y: b.y });
      crushedAt.push(now(f));
      hear();
    }
    expect(at[puff]).toEqual(crushedAt);
    expect(at[sigh]).toEqual([]);
    until(f, () => {
      hear();
      return own(f).phase !== 'recovery';
    }, 'the recovery over');
    hear();
    expect(at[sigh]).toEqual([sign(f).wilted]);
    expect(said(sigh)[0]).toMatchObject({ type: 'bossBeat', id: f.body.id, body: f.body.body, moment: sigh });
    // A bud that grows or withers says no puff, and a rest that is no wilt no sigh.
    const q = duchess();
    lob(q);
    until(q, () => {
      rideTo(q, aside(q));
      return own(q).loop > [].length;
    }, 'the loop\'s end');
    expect(moments(q).filter((e) => e.moment === puff || e.moment === sigh)).toEqual([]);
    expect(moments(q).filter((e) => e.moment === creak)).toHaveLength(COUNT);
  });

  // M9 (tools/GATE-2.md row M9; tests/sim/boss/m9-roles.test.ts): the ground marks of the signature, counted.
  it('M9: Trample the Buds lays no ground mark: in a loop with its buds, their crushing and the wilt every mark of the body is a kit card\'s of its land card, and none is first seen in the wilt', () => {
    const f = duchess();
    const card = bossAttackCards(`LA${LAND}`).find((b) => b.role === 'Bombardier')!;
    const codes = card.attacks.map((a) => a.kitCard);
    const known = new Set<number>();
    const inWilt: number[] = [];
    const note = () => {
      for (const h of f.state.hazards) {
        if (known.has(h.id)) continue;
        known.add(h.id);
        if (wilting(f)) inWilt.push(h.id);
      }
    };
    lob(f, [], note);
    sweep(f);
    until(f, () => {
      note();
      rideTo(f, middle(f));
      return own(f).loop > [].length;
    }, 'the loop\'s end');
    expect(sign(f).wilts).toBe([f].length);
    const laid = f.state.hazards.filter((h) => h.ownerId === f.body.id);
    expect(laid.length).toBeGreaterThan(COUNT);
    const signs = laid.filter((h) => h.card === undefined || !codes.includes(h.card) || inWilt.includes(h.id));
    expect(signs).toEqual([]);
    expect(f.state.hazards.filter((h) => h.ownerId !== f.body.id)).toEqual([]);
  });
});
