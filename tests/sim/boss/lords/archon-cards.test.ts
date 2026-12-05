// The Dawn Archon's eight cards, one test a card and more where a card has more to say, each from its warning
// to its strike and its recovery (game-plan/ENEMIES-lords.md l.662 to l.748). What a test expects is the
// plan's own line (plan-lords.ts) or a setting; the shapes are read the way step 10 reads them (inside, of the
// boss's tests). Where the plan's line is silent the test holds the PICK that archon.ts names.
import { describe, expect, it, vi } from 'vitest';
import type { BoxShape, Hazard, Shape, Vec } from '../../../../src/sim/contract/index';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/index';
import { answerable, heldMarks, hold, laid, lay, wayOut } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { lane } from '../../../../src/sim/boss/lords/geometry';
import { NEAR, at, enter, events, hazards, inside, kit, lordBody, lordFixture, own, radians, rideTo, tick, toGate, toPhase, until, untilStep, view } from './helpers';
import type { LordFixture } from './helpers';
import { lasts, rawOf, toTell } from './lord-suite';
import { take, takeWords } from './plan-lords';

/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole
 * npm test: this file's longest test took 4,598 ms. A limit of the clock only: no rule of the game reads it
 * and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const R1 = 'R1. Justiciar Point, The Dawn Archon';
const R2 = 'R2. Divide the Terrace, The Dawn Archon';
const R3 = 'R3. Procession of Blades, The Dawn Archon';
const R4 = 'R4. Marble Sentence, The Dawn Archon';
const R5 = 'R5. The Three Edicts, The Dawn Archon';
const R6 = 'R6. First Light, The Dawn Archon';
const R7 = 'R7. Hinge Line, The Dawn Archon';
const R8 = 'R8. A Terrace Apart, The Dawn Archon';
const LAND = 8;
const TURN = 2 * Math.PI;
const QUARTER = Math.PI / 2;
const HALF = Math.PI;
/**
 * The limit of the one test here that asks R3 by hand at every place, every length of tell and two phases, in the
 * machine's milliseconds. MEASURED Dec 3, 2026: 3,933 ms alone (the boss agent's measure, its report of 5:01 PM MT)
 * and 4,267 ms in a run of this folder alone on two cores (5:18 PM MT), against vitest's 5,000 ms for a test that
 * names no limit; it timed out once in a whole run beside other work. A limit of the clock only, as the rides'
 * (ride-suite.ts RIDE_MS): no rule of the game reads it and no expect is moved. Dec 4, 2026: the file's own
 * named limit (the lead's rule of 1:22 AM MT; it was 60,000); 4,598 ms in the whole npm test of 2:15 AM MT.
 */
const BY_HAND_MS = FILE_LIMIT_MS;
/** A small turn beside an edge, and a turn off an axis that is nearer to it than to any other: of the test, no number of the game. */
const BESIDE = radians(1);
const OFF_AXIS = QUARTER / 9;
/** Words of the plan's prose for a count: words of English, no numbers of the game. */
const COUNTS = ['none', 'one', 'two', 'three', 'four', 'five', 'six'];
/** The phases as the plan writes them. */
const ROMAN = ['', 'I', 'II', 'III'];

const archon = (rider = false): LordFixture => lordFixture({ land: LAND, rider });
const ringOf = (f: LordFixture) => f.state.boss!.ring!;
/** The direction from the ring's middle to the gate. */
const gate = (f: LordFixture): number => view(f).gate;
/** A point of the ring by its bearing and its radius from the ring's middle. */
const on = (f: LordFixture, angle: number, r: number): Vec => at(ringOf(f), angle, r);
/** True when a point is in any standing mark of his. */
const marked = (f: LordFixture, p: Vec): boolean => hazards(f).some((h) => h.mark?.preview !== true && inside(h.shape, p));
/** True when a point is in a mark of his that hurts now. */
const hurts = (f: LordFixture, p: Vec): boolean => hazards(f).some((h) => h.phase === 'live' && inside(h.shape, p));
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const bearingOf = (from: Vec, to: Vec): number => Math.atan2(to.y - from.y, to.x - from.x);
/** The difference of two angles, from 0 to half a turn. */
const turnBetween = (a: number, b: number): number => Math.abs(((((a - b) % TURN) + 3 * HALF) % TURN) - HALF);
/** The ticks of a tell: with the first pass's hold in the first loop of Phase I (l.33). */
const tellTicks = (f: LordFixture, tellS: number): number =>
  f.ctx.ticks(tellS + (own(f).phase === 1 && own(f).loop === 0 ? kit(f).firstLoopExtraS : 0));
/** The hits the rider took from one card. */
const hitsOf = (f: LordFixture, attack: string) => events(f, 'riderHit').filter((e) => e.attack === attack);
/** The marks of one card that stand. */
const marksOf = (f: LordFixture, attack: string): Hazard[] => hazards(f).filter((h) => h.attack === attack);
/** The later pair of R6 while it is shown and no mark: his hazards with the contract's preview key (contract 3, H7). */
const previews = (f: LordFixture): Hazard[] => hazards(f).filter((h) => h.mark?.preview === true);
/** His marks that are no preview. */
const filled = (f: LordFixture): Hazard[] => hazards(f).filter((h) => h.mark?.preview !== true);
/** How far it is from a point to the ring's wall along a direction. */
function toRim(f: LordFixture, p: Vec, dir: number): number {
  const ring = ringOf(f);
  const dx = p.x - ring.x;
  const dy = p.y - ring.y;
  const b = dx * Math.cos(dir) + dy * Math.sin(dir);
  return -b + Math.sqrt(b * b - (dx * dx + dy * dy - ring.r * ring.r));
}
/** The real rider is kept alive by the test's hand, so that a later beat's hit can be counted. */
function whole(f: LordFixture): void {
  f.state.rider.hp = f.state.rider.maxHp;
}
/** Bring the fight to the first tell of a phase (from 1), the rider put where `place` says on every tick of each break. */
function phaseWith(f: LordFixture, phase: number, place: () => Vec): void {
  const put = (): boolean => { whole(f); rideTo(f, place()); return own(f).step !== 'break'; };
  while (own(f).phase < phase) {
    until(f, put, 'the break ends');
    toGate(f);
    until(f, put, 'the break ends');
  }
}
/** Run to the tell of a card with the rider held at a place. */
function tellWith(f: LordFixture, card: string, place: () => Vec): void {
  toTell(f, card, () => { whole(f); rideTo(f, place()); });
}
/** Run a card of the real rider's fight to its recovery, the rider put where `place` says on every tick. */
function struckBy(f: LordFixture, card: string, place: () => Vec | null): void {
  until(f, () => {
    whole(f);
    const p = place();
    if (p) rideTo(f, p);
    return own(f).step === 'recovery' && own(f).card === card;
  }, `${card}'s recovery`);
}
/** The ticks into the strike under way. */
const into = (f: LordFixture): number => f.state.clock.tick - own(f).from;

/** The spokes and rings of the places a card is asked at by hand, and the lengths of tell tried from no ride to the named tell: of the test, no numbers of the game. */
const SPOKES = 36;
const RINGS = 12;
const TELLS = 4;
/**
 * A card asked by hand in a phase of the stub rider's fight (or the real rider's, where a test asks his shove): the marks before it taken away, the rider put at
 * a place, the card's tell laid with `ticks` to its strike. THE TEST'S HAND: a tell shorter than the card's
 * named one is no tell of the game; it is the one way to a place where a card's first placement leaves no
 * room to answer, since at the named tell it leaves room everywhere in his ring (each test below holds that).
 */
function byHand(phase: number, real = false): { f: LordFixture; c: CardCtx; ask: (card: LordCard, p: Vec, ticks: number) => number } {
  const f = archon(real);
  const body = enter(f);
  toPhase(f, phase);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord: lordOf(f.ctx, LAND) };
  return {
    f,
    c,
    ask(card, p, ticks) {
      for (const h of hazards(f)) h.phase = 'spent';
      f.state.hazards.length = 0;
      c.own.hazards = [];
      c.own.held = [];
      c.own.mem = {};
      rideTo(f, p);
      c.own.aim = bearingOf(body.pos, p);
      return card.tell(c, f.state.clock.tick + ticks);
    },
  };
}
/** The places asked: on every spoke, off every tie between two axes, from the first ring out to the wall. */
function places(f: LordFixture): Vec[] {
  const list: Vec[] = [];
  const most = ringOf(f).r - kit(f).riderBodyR;
  for (let i = 0; i < SPOKES; i++) for (let j = 1; j <= RINGS; j++) list.push(on(f, gate(f) + TURN / SPOKES / 3 + (i * TURN) / SPOKES, (most * j) / RINGS));
  return list;
}
/** The lengths of tell tried, in ticks: from the read time alone (no ride) to the card's named tell. */
function tells(f: LordFixture, tellS: number): number[] {
  const none = f.ctx.ticks(kit(f).reachMarginS);
  const named = f.ctx.ticks(tellS);
  return Array.from({ length: TELLS + 1 }, (_, k) => none + Math.round((k * (named - none)) / TELLS));
}

describe('R1 Justiciar Point', () => {
  const [stepL] = take(R1, 'When', 'The body steps up to NUM L inside that lane');
  const [wide, long, tellS] = take(R1, 'Tell', '^NUM L wide Bolt line to NUM L, NUM s\\.');
  const [strikeS, depth] = take(R1, 'Strike', '^NUM s, Heavy\\. .*only the moving head \\(NUM L deep');
  const [recoveryS] = take(R1, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: a lane from his front foot through the rider; the head alone hurts as it runs the lane; he steps his named step inside the lane, and no farther', () => {
    const f = archon();
    const body = enter(f);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'R1', slot: 0, fallback: false });
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(bearingOf(body.pos, f.state.rider.pos));
    const start = { ...body.pos };
    const foot = at(start, aim, body.hurtRadius);
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Justiciar Point', owner: 'boss', ownerId: body.id, once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    const line = marks[0]!.shape;
    expect(inside(line, at(foot, aim, long! - NEAR))).toBe(true);
    expect(inside(line, at(foot, aim, long! + NEAR))).toBe(false);
    expect(inside(line, at(foot, aim, -NEAR))).toBe(false);
    for (const side of [-1, 1]) {
      expect(inside(line, at(at(foot, aim, long! / 2), aim + QUARTER, side * (wide! / 2 - NEAR)))).toBe(true);
      expect(inside(line, at(at(foot, aim, long! / 2), aim + QUARTER, side * (wide! / 2 + NEAR)))).toBe(false);
    }
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    expect(own(f)).toMatchObject({ step: 'strike', card: 'R1' });
    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      const lead = (long! * (t + 1)) / of;
      expect(hazards(f)).toHaveLength(1);
      expect(hurts(f, at(foot, aim, lead - NEAR))).toBe(true);
      expect(hurts(f, at(foot, aim, lead + NEAR))).toBe(false);
      // "only the moving head ... hurts".
      if (lead - depth! > NEAR) expect(hurts(f, at(foot, aim, lead - depth! - NEAR))).toBe(false);
      // PICK (l.664): the step is taken through the strike at an even pace.
      expect(away(body.pos, start)).toBeCloseTo((stepL! * (t + 1)) / of);
      tick(f);
    }
    // "The body steps up to 0.65 L inside that lane ... and never crosses it."
    expect(away(body.pos, at(start, aim, stepL!))).toBeLessThan(NEAR);
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'R1' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  // Contract 3 (src/sim/contract/events.ts, V3: bossBeat).
  it('his own step is said once, on the strike\'s first tick (contract 3, V3: lordSteps)', () => {
    const f = archon();
    const body = enter(f);
    const steps = () => events(f, 'bossBeat').filter((e) => e.moment === 'lordSteps');
    expect(own(f)).toMatchObject({ step: 'tell', card: 'R1' });
    until(f, () => { expect(steps()).toHaveLength(0); return own(f).until === f.state.clock.tick + 1; }, 'the tell\'s last tick');
    const start = { ...body.pos };
    tick(f);
    expect(own(f)).toMatchObject({ step: 'strike', card: 'R1' });
    expect(away(body.pos, start)).toBeGreaterThan(0);
    expect(steps()).toEqual([{ type: 'bossBeat', tick: f.state.clock.tick, id: body.id, body: body.body, moment: 'lordSteps' }]);
    untilStep(f, 'recovery', 'R1');
    expect(steps()).toHaveLength(1);
  });

  it('his step stops where his body would meet the locked rider\'s: it never sets him on the knight (PICK l.664, addendum 008)', () => {
    const f = archon();
    const body = enter(f);
    untilStep(f, 'strike', 'R1');
    const k = kit(f);
    const beside = (): Vec => at(lordBody(f).pos, gate(f) + HALF, body.radius + k.riderBodyR + stepL! / 2);
    tellWith(f, 'R1', beside);
    const start = { ...body.pos };
    untilStep(f, 'recovery', 'R1');
    expect(away(body.pos, start)).toBeCloseTo(stepL! / 2);
    expect(away(body.pos, f.state.rider.pos)).toBeGreaterThanOrEqual(body.radius + k.riderBodyR - NEAR);
    // Contract 3 (V3): with the rider's body against his he has no step, and none is said.
    const touching = (): Vec => at(lordBody(f).pos, gate(f) + HALF, body.radius + k.riderBodyR);
    tellWith(f, 'R1', touching);
    const stood = { ...body.pos };
    const said = events(f, 'bossBeat').filter((e) => e.moment === 'lordSteps').length;
    untilStep(f, 'recovery', 'R1');
    expect(away(body.pos, stood)).toBe(0);
    expect(events(f, 'bossBeat').filter((e) => e.moment === 'lordSteps')).toHaveLength(said);
  });

  it('hurts the rider once, as a Heavy hit of a lord; the rider who crosses the line is not hurt', () => {
    const f = archon(true);
    const body = enter(f);
    const stood = { ...f.state.rider.pos };
    struckBy(f, 'R1', () => stood);
    const hits = hitsOf(f, 'Justiciar Point');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
    // "Cross the line": beside the lane by the lane's own width.
    const aside = (): Vec => at(stood, own(f).aim + QUARTER, wide!);
    untilStep(f, 'rest', 'R1');
    until(f, () => { whole(f); if (own(f).card === 'R1' && own(f).step !== 'rest') rideTo(f, aside()); return own(f).card === 'R1' && own(f).step === 'recovery' && own(f).loop > 0; }, 'R1\'s recovery in the next loop');
    expect(hitsOf(f, 'Justiciar Point')).toHaveLength(1);
  });
});

describe('R2 Divide the Terrace', () => {
  const [turnDeg, countsFrom] = take(R2, 'When', 'rotate the full cross NUM degrees around the same center.* only from NUM L from the centre outward');
  const [turnedIn] = takeWords(R2, 'When', 'In Phase (\\w+) rotate');
  const [rays] = takeWords(R2, 'Tell', '^(\\w+) radial');
  const [wide, tellS] = take(R2, 'Tell', 'radial NUM L Bolt lines, NUM s\\.');
  const [strikeS, onS] = take(R2, 'Strike', '^NUM s, Heavy\\. At NUM s all four center-to-rim rays light together');
  const [recoveryS] = take(R2, 'Recovery', '^NUM s\\.');
  const count = COUNTS.indexOf(rays!.toLowerCase());

  function cross(f: LordFixture, first: number): void {
    const ring = ringOf(f);
    const marks = hazards(f);
    expect(marks).toHaveLength(count);
    for (const h of marks) expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Divide the Terrace', once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    for (let i = 0; i < count; i++) {
      const way = first + (i * TURN) / count;
      // "center-to-rim rays".
      expect(marked(f, on(f, way, ring.r - NEAR))).toBe(true);
      expect(marked(f, on(f, way, NEAR))).toBe(true);
      for (const side of [-1, 1]) {
        expect(marked(f, at(on(f, way, ring.r / 2), way + QUARTER, side * (wide! / 2 - NEAR)))).toBe(true);
        expect(marked(f, at(on(f, way, ring.r / 2), way + QUARTER, side * (wide! / 2 + NEAR)))).toBe(false);
      }
      // The blank quadrant between this ray and the next.
      expect(marked(f, on(f, way + TURN / count / 2, ring.r / 2))).toBe(false);
    }
  }

  it('from its warning to its strike: four rays from the arena\'s middle along and across the gate line; all four hurt together from the named instant to the strike\'s end', () => {
    const f = archon();
    enter(f);
    expect(count).toBeGreaterThan(0);
    untilStep(f, 'tell', 'R2');
    expect(own(f)).toMatchObject({ phase: 1, slot: 1, fallback: false });
    cross(f, gate(f));
    const ring = ringOf(f);
    const body = { ...lordBody(f).pos };
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    expect(own(f)).toMatchObject({ step: 'strike', card: 'R2' });
    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      const live = t >= f.ctx.ticks(onS!);
      expect(hazards(f)).toHaveLength(count);
      for (let i = 0; i < count; i++) {
        expect(hurts(f, on(f, gate(f) + (i * TURN) / count, ring.r / 2))).toBe(live);
        expect(hurts(f, on(f, gate(f) + (i * TURN) / count + TURN / count / 2, ring.r / 2))).toBe(false);
      }
      tick(f);
    }
    expect(away(lordBody(f).pos, body)).toBe(0);
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'R2' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('in the phase the plan names the whole cross is turned by the named angle about the same middle, and nowhere else', () => {
    const turnedPhase = ROMAN.indexOf(turnedIn!);
    expect(turnedPhase).toBeGreaterThan(0);
    for (const phase of [1, turnedPhase]) {
      const f = archon();
      enter(f);
      phaseWith(f, phase, () => f.state.rider.pos);
      untilStep(f, 'tell', 'R2');
      expect(own(f)).toMatchObject({ phase, fallback: false });
      cross(f, gate(f) + (phase === turnedPhase ? radians(turnDeg!) : 0));
    }
  });

  it('a blank quadrant counts as the way out only from the named distance from the middle outward', () => {
    const f = archon();
    const body = enter(f);
    const fight = f.state.boss!;
    const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord: lordOf(f.ctx, LAND) };
    const card = lordOf(f.ctx, LAND).cards['R2']!;
    for (let i = 0; i < count; i++) {
      const blank = gate(f) + (i * TURN) / count + TURN / count / 2;
      expect(card.refuge!(c, on(f, blank, countsFrom! + NEAR))).toBe(true);
      expect(card.refuge!(c, on(f, blank, countsFrom! - NEAR))).toBe(false);
    }
    expect(card.refuge!(c, { x: ringOf(f).x, y: ringOf(f).y })).toBe(false);
  });

  it('hurts the rider on a ray once, as a Heavy hit of a lord; the rider in a blank quadrant is not hurt', () => {
    for (const where of ['ray', 'blank'] as const) {
      const f = archon(true);
      const body = enter(f);
      const spot = (): Vec => on(f, gate(f) + QUARTER + (where === 'ray' ? 0 : TURN / count / 2), ringOf(f).r / 2);
      untilStep(f, 'recovery', 'R1');
      struckBy(f, 'R2', spot);
      const hits = hitsOf(f, 'Divide the Terrace');
      expect(hits).toHaveLength(where === 'ray' ? 1 : 0);
      if (where === 'ray') expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
    }
  });
});

describe('R3 Procession of Blades', () => {
  const [wide, off] = take(R3, 'When', 'Set a pair of parallel NUM L strips, each with its center NUM L off that axis');
  const [tellS] = take(R3, 'Tell', '^Two Stampede lanes, NUM s\\.');
  const [strikeS, depth] = take(R3, 'Strike', '^NUM s, Heavy\\. .*The moving fronts alone hurt, each NUM L deep');
  const [plainS, openS] = take(R3, 'Recovery', '^NUM s plain, NUM s open');
  const [diagonalIn] = takeWords(R3, 'What changes', '^In (\\w+) use the diagonal instead of the (?:\\w+) cardinal axis');
  /** The two strips beside an axis: each its start at the wall, its way and its length (PICK l.686: the strip on the side of the growing angle runs with the axis, the other against it). */
  function strips(f: LordFixture, axis: number): { from: Vec; aim: number; length: number }[] {
    const ring = ringOf(f);
    const half = Math.sqrt(ring.r * ring.r - off! * off!);
    return [1, -1].map((side) => {
      const aim = side === 1 ? axis : axis + HALF;
      return { from: at(on(f, axis + side * QUARTER, off!), aim, -half), aim, length: 2 * half };
    });
  }
  function lanes(f: LordFixture, axis: number): void {
    const marks = hazards(f);
    expect(marks).toHaveLength(2);
    for (const h of marks) expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Procession of Blades', once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    // "The wide middle aisle stays clear."
    expect(marked(f, on(f, axis, 0))).toBe(false);
    expect(marked(f, on(f, axis, ringOf(f).r - NEAR))).toBe(false);
    for (const s of strips(f, axis)) {
      // "across their rim-to-rim chords".
      expect(marked(f, at(s.from, s.aim, NEAR))).toBe(true);
      expect(marked(f, at(s.from, s.aim, s.length - NEAR))).toBe(true);
      for (const side of [-1, 1]) {
        expect(marked(f, at(at(s.from, s.aim, s.length / 2), s.aim + QUARTER, side * (wide! / 2 - NEAR)))).toBe(true);
        expect(marked(f, at(at(s.from, s.aim, s.length / 2), s.aim + QUARTER, side * (wide! / 2 + NEAR)))).toBe(false);
      }
    }
  }

  it('from its warning to its strike, in Phase I: two lanes beside the cardinal axis nearer the rider\'s bearing; two fronts run them opposite ways and they alone hurt; open in the last slot of the loop', () => {
    const f = archon();
    enter(f);
    const across = gate(f) + QUARTER;
    tellWith(f, 'R3', () => on(f, across + OFF_AXIS, ringOf(f).r / 2));
    expect(own(f)).toMatchObject({ phase: 1, slot: 3, fallback: false });
    lanes(f, across);
    const pair = strips(f, across);
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    expect(own(f)).toMatchObject({ step: 'strike', card: 'R3' });
    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      expect(hazards(f)).toHaveLength(2);
      for (const s of pair) {
        const lead = (s.length * (t + 1)) / of;
        expect(hurts(f, at(s.from, s.aim, lead - NEAR))).toBe(true);
        if (s.length - lead > NEAR) expect(hurts(f, at(s.from, s.aim, lead + NEAR))).toBe(false);
        if (lead - depth! > NEAR) expect(hurts(f, at(s.from, s.aim, lead - depth! - NEAR))).toBe(false);
      }
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'R3' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(openS!));
    expect(openS).toBeGreaterThan(plainS!);
  });

  it('in Phase I the gate line is taken for a rider near it, and of two axes as near the gate line first', () => {
    const f = archon();
    enter(f);
    tellWith(f, 'R3', () => on(f, gate(f) + HALF + OFF_AXIS, ringOf(f).r / 2));
    lanes(f, gate(f));
    const g = archon();
    enter(g);
    // The rider on the middle is as near every axis: the gate line.
    tellWith(g, 'R3', () => on(g, gate(g), 0));
    lanes(g, gate(g));
  });

  it('in the phase the plan names the diagonal nearer the rider\'s bearing is taken instead, with a plain recovery in its slot', () => {
    const phase = ROMAN.indexOf(diagonalIn!);
    expect(phase).toBeGreaterThan(0);
    for (const side of [1, -1]) {
      const f = archon();
      enter(f);
      const across = gate(f) + QUARTER;
      const spot = (): Vec => on(f, across + side * OFF_AXIS, ringOf(f).r / 2);
      phaseWith(f, phase, spot);
      tellWith(f, 'R3', spot);
      expect(own(f)).toMatchObject({ phase, fallback: false });
      lanes(f, across + (side * QUARTER) / 2);
      untilStep(f, 'recovery', 'R3');
      expect(f.state.boss!.open).toBe(false);
      expect(lasts(f)).toBe(f.ctx.ticks(plainS!));
    }
  });

  it('where the nearer axis of the phase\'s kind leaves no room to answer the other axis of that kind is taken, then the nearer of the other kind, then the other (l.686 "that gives a legal safe route", l.693 "when safe"); at the named tell the nearer axis of the phase\'s kind is taken at every place', () => {
    const diagonalPhase = ROMAN.indexOf(diagonalIn!);
    let otherAxis = 0;
    let otherKind = 0;
    let none = 0;
    for (const phase of [1, diagonalPhase]) {
      const { f, c, ask } = byHand(phase);
      const card = c.lord.cards['R3']!;
      const lengths = tells(f, tellS!);
      // The four fixed axes as lines, from the gate line round: the cardinals lie at the even places.
      const axes = Array.from({ length: 4 }, (_, i) => gate(f) + (i * QUARTER) / 2);
      const offLine = (axis: number, way: number): number => Math.min(turnBetween(axis, way), HALF - turnBetween(axis, way));
      for (const ticks of lengths) {
        for (const p of places(f)) {
          const way = bearingOf(ringOf(f), p);
          const nearer = (a: number, b: number): number => offLine(axes[a]!, way) - offLine(axes[b]!, way);
          const kind = (diagonal: boolean): number[] => [0, 1, 2, 3].filter((i) => (i % 2 === 1) === diagonal).sort(nearer);
          const order = [...kind(phase === diagonalPhase), ...kind(phase !== diagonalPhase)];
          ask(card, p, ticks);
          const room = (i: number): boolean => wayOut(c, strips(f, axes[i]!).map((s) => lane(s.from, s.aim, s.length, wide!)), ticks / f.data.stepHz);
          const first = order.findIndex(room);
          // With no room on any axis the first is laid, and the frame's own order follows (l.30).
          lanes(f, axes[order[Math.max(0, first)]!]!);
          if (first === 1) otherAxis += 1;
          if (first > 1) otherKind += 1;
          if (first < 0) none += 1;
          if (ticks === lengths[TELLS]) expect(first).toBe(0);
        }
      }
    }
    expect(otherAxis).toBeGreaterThan(0);
    expect(otherKind).toBeGreaterThan(0);
    console.log(`R3 asked by hand at ${SPOKES * RINGS} places, ${TELLS + 1} lengths of tell, two phases: the other axis of the kind taken ${otherAxis} times, an axis of the other kind ${otherKind}, no axis with room ${none}`);
  }, BY_HAND_MS);

  it('hurts the rider in a lane once, as a Heavy hit of a lord; the rider in the middle aisle is not hurt', () => {
    for (const where of ['lane', 'aisle'] as const) {
      const f = archon(true);
      const body = enter(f);
      const across = gate(f) + QUARTER;
      const spot = (): Vec => (where === 'lane' ? at(on(f, across, ringOf(f).r / 2), across + QUARTER, off!) : on(f, across + OFF_AXIS, ringOf(f).r / 2));
      untilStep(f, 'recovery', 'R1');
      struckBy(f, 'R3', spot);
      const hits = hitsOf(f, 'Procession of Blades');
      expect(hits).toHaveLength(where === 'lane' ? 1 : 0);
      if (where === 'lane') expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
    }
  });
});

describe('R4 Marble Sentence', () => {
  const [side] = take(R4, 'When', '^Any range, Phase II only\\. Lock four adjacent NUM L square slabs');
  const [slabsWord] = takeWords(R4, 'Tell', '^(\\w+) square Landing patches');
  const [tellS] = take(R4, 'Tell', 'square Landing patches, NUM s\\.');
  const [strikeS, firstOn, firstOff, lowers, secondOn, secondOff] = take(R4, 'Strike', '^NUM s, Heavy once\\. At NUM s one wing stamps and the first opposite pair rises instantly, live through NUM s\\. At NUM s it lowers .* At NUM s the other wing stamps, lifting the other pair through NUM s\\.');
  const [recoveryS] = take(R4, 'Recovery', '^NUM s\\.');
  const slabs = COUNTS.indexOf(slabsWord!.toLowerCase());
  /** The middles of the standing slabs: each a square of the card's side, the contract's box (types.ts, BoxShape: its middle, its half length, its half width). */
  function middles(f: LordFixture): Vec[] {
    return marksOf(f, 'Marble Sentence').map((h) => {
      const s = h.shape as BoxShape;
      expect(s.kind).toBe('box');
      expect(Math.hypot(s.hx, s.hy)).toBeCloseTo(side! / 2);
      expect(s.w).toBeCloseTo(side! / 2);
      return { x: s.x, y: s.y };
    });
  }
  const middleOf = (list: Vec[]): Vec => ({ x: list.reduce((a, p) => a + p.x, 0) / list.length, y: list.reduce((a, p) => a + p.y, 0) / list.length });
  /** The slab of the gate-aligned layout that lies `i` quarters on from the first met from the gate line going clockwise. */
  const slab = (f: LordFixture, board: Vec, i: number): Vec => at(board, gate(f) + QUARTER / 2 + i * QUARTER, side! / Math.SQRT2);

  it('from its warning to its strike: four slabs in a checkerboard about the rider\'s point, gate-aligned; the first opposite pair hurts through its beat, nothing hurts between the beats, the other pair hurts through the second', () => {
    const f = archon();
    const body = enter(f);
    // Four slabs about one point: a quarter of a turn apart.
    expect(TURN / slabs).toBeCloseTo(QUARTER);
    const spot = (): Vec => on(f, gate(f) + QUARTER, ringOf(f).r / 3);
    phaseWith(f, 2, spot);
    untilStep(f, 'tell', 'R4');
    expect(own(f)).toMatchObject({ phase: 2, slot: 0, fallback: false });
    const board = spot();
    const marks = hazards(f);
    expect(marks).toHaveLength(slabs);
    for (const h of marks) expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Marble Sentence', ownerId: body.id, once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    const mids = middles(f);
    expect(away(middleOf(mids), board)).toBeLessThan(NEAR);
    for (let i = 0; i < slabs; i++) expect(mids.some((m) => away(m, slab(f, board, i)) < NEAR)).toBe(true);
    // "Opposite corners pair by beat": the slabs of a pair lie across the board's middle from each other.
    const first = [slab(f, board, 0), slab(f, board, 2)];
    const second = [slab(f, board, 1), slab(f, board, 3)];
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    expect(own(f)).toMatchObject({ step: 'strike', card: 'R4' });
    expect(firstOn).toBe(0);
    expect(lowers).toBe(firstOff);
    expect(secondOff).toBe(strikeS);
    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      const one = t < f.ctx.ticks(firstOff!);
      const two = t >= f.ctx.ticks(secondOn!);
      for (const p of first) expect(hurts(f, p)).toBe(one);
      for (const p of second) expect(hurts(f, p)).toBe(two);
      expect(hazards(f)).toHaveLength(one ? slabs : slabs / 2);
      // "Staying outside all four is always valid."
      expect(hurts(f, at(board, gate(f), 2 * side!))).toBe(false);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'R4' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  /** The four corners of a slab's shape: of the contract's box, its middle, its half length along and its half width across (types.ts, BoxShape). */
  function cornersOf(h: Hazard): Vec[] {
    const s = h.shape as BoxShape;
    expect(s.kind).toBe('box');
    const half = Math.hypot(s.hx, s.hy);
    const across = { x: (-s.hy / half) * s.w, y: (s.hx / half) * s.w };
    return [1, -1].flatMap((a) => [1, -1].map((b) => ({ x: s.x + a * s.hx + b * across.x, y: s.y + a * s.hy + b * across.y })));
  }
  /** A slab's corner that lies farthest from the board's middle, drawn in toward the slab's middle by the test's nearness. */
  const outerCorner = (f: LordFixture, board: Vec, i: number): Vec => at(board, gate(f) + QUARTER / 2 + i * QUARTER, side! * Math.SQRT2 - NEAR);
  /** The place of a slab that lies nearest the board's middle, as far inside the slab. */
  const innerCorner = (f: LordFixture, board: Vec, i: number): Vec => at(board, gate(f) + QUARTER / 2 + i * QUARTER, NEAR);

  it('a slab is the whole square the card states (l.697 "four adjacent 2.25 L square slabs"): its corners are the board\'s middle, the ends of its two edges on the layout\'s lines and the board\'s outer corner (O526)', () => {
    const f = archon();
    enter(f);
    const spot = (): Vec => on(f, gate(f) + QUARTER, ringOf(f).r / 3);
    phaseWith(f, 2, spot);
    untilStep(f, 'tell', 'R4');
    const board = spot();
    const marks = marksOf(f, 'Marble Sentence');
    expect(marks).toHaveLength(slabs);
    for (let i = 0; i < slabs; i++) {
      const h = marks.find((m) => inside(m.shape, slab(f, board, i)))!;
      expect(h).toBeDefined();
      const corners = cornersOf(h);
      const stated = [board, at(board, gate(f) + i * QUARTER, side!), at(board, gate(f) + (i + 1) * QUARTER, side!), at(board, gate(f) + QUARTER / 2 + i * QUARTER, side! * Math.SQRT2)];
      for (const q of stated) expect(corners.some((c) => away(c, q) < NEAR)).toBe(true);
    }
  });

  it('a slab hurts to its corners through its pair\'s beat: at the board\'s outer corners and beside the board\'s middle, where the circle inside the square did not reach (O526)', () => {
    const f = archon();
    enter(f);
    const spot = (): Vec => on(f, gate(f) + QUARTER, ringOf(f).r / 3);
    phaseWith(f, 2, spot);
    untilStep(f, 'tell', 'R4');
    const board = spot();
    // The places asked lie farther outside the circle that stands inside a slab's square than a knight's hurt circle is wide.
    expect(side! / Math.SQRT2 - NEAR - side! / 2).toBeGreaterThan(f.data.number('rider_hurt_radius_L'));
    const first = [0, 2].flatMap((i) => [outerCorner(f, board, i), innerCorner(f, board, i)]);
    const second = [1, 3].flatMap((i) => [outerCorner(f, board, i), innerCorner(f, board, i)]);
    untilStep(f, 'strike', 'R4');
    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      const one = t < f.ctx.ticks(firstOff!);
      const two = t >= f.ctx.ticks(secondOn!);
      for (const p of first) expect(hurts(f, p)).toBe(one);
      for (const p of second) expect(hurts(f, p)).toBe(two);
      tick(f);
    }
  });

  it('hurts the rider who stands on a first-pair slab\'s outer corner through the first beat, once, as a Heavy hit of a lord (O526)', () => {
    const f = archon(true);
    const body = enter(f);
    const spot = (): Vec => on(f, gate(f) + QUARTER, ringOf(f).r / 3);
    phaseWith(f, 2, spot);
    untilStep(f, 'tell', 'R4');
    const board = spot();
    expect(side! / Math.SQRT2 - NEAR - side! / 2).toBeGreaterThan(f.data.number('rider_hurt_radius_L'));
    struckBy(f, 'R4', () => outerCorner(f, board, 0));
    const hits = hitsOf(f, 'Marble Sentence');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
  });

  it('no part of a slab crosses the rim: for a rider at the wall the board is drawn in along his bearing until its four outer corners stand inside', () => {
    for (const bearing of [QUARTER, QUARTER + OFF_AXIS, HALF, -QUARTER / 2]) {
      const f = archon();
      enter(f);
      const ring = ringOf(f);
      const way = gate(f) + bearing;
      const spot = (): Vec => on(f, way, ring.r - kit(f).riderBodyR);
      phaseWith(f, 2, spot);
      untilStep(f, 'tell');
      if (own(f).card !== 'R4') continue;
      const mids = middles(f);
      expect(mids).toHaveLength(slabs);
      const board = middleOf(mids);
      expect(turnBetween(bearingOf(ring, board), way)).toBeLessThan(BESIDE);
      // The squares' own corners: the board's outer four, the farthest from its middle.
      const turnOf = bearingOf(board, mids[0]!);
      const reach = Array.from({ length: slabs }, (_, i) => away(at(board, turnOf + i * QUARTER, side! * Math.SQRT2), ring));
      expect(Math.max(...reach)).toBeLessThanOrEqual(ring.r + NEAR);
      // Drawn in no farther than the rim asks.
      expect(Math.max(...reach)).toBeGreaterThan(ring.r - NEAR);
    }
  });

  it('the diagonal layout is laid where the gate-aligned one leaves no room to answer and the diagonal one does, and nowhere else (l.697 "Pick a legal gate-aligned or diagonal layout"); its first pair holds the slab on the gate line; at the named tell the gate-aligned one is laid at every place', () => {
    const { f, c, ask } = byHand(ROMAN.indexOf('II'));
    const card = c.lord.cards['R4']!;
    const ring = ringOf(f);
    const lengths = tells(f, tellS!);
    /**
     * The test's own board of a layout turned by `turn` from the gate-aligned one: the rider's point drawn in
     * along his bearing as far as the rim asks, found by halving (the card finds it by a sum), and its slabs.
     */
    const boardOf = (p: Vec, turn: number): { middle: Vec; slabs: Vec[] } => {
      const way = bearingOf(ring, p);
      const slabAt = (middle: Vec, i: number, far: number): Vec => at(middle, gate(f) + turn + QUARTER / 2 + i * QUARTER, far);
      const fits = (out: number): boolean => Array.from({ length: slabs }, (_, i) => slabAt(at(ring, way, out), i, side! * Math.SQRT2)).every((q) => away(q, ring) <= ring.r);
      let lo = 0;
      let hi = away(p, ring);
      if (fits(hi)) lo = hi;
      else for (let n = 0; n < 60; n++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
      const middle = at(ring, way, lo);
      return { middle, slabs: Array.from({ length: slabs }, (_, i) => slabAt(middle, i, side! / Math.SQRT2)) };
    };
    let diagonal = 0;
    let none = 0;
    for (const ticks of lengths) {
      for (const p of places(f)) {
        const of = ask(card, p, ticks);
        const mids = middles(f);
        expect(mids).toHaveLength(slabs);
        const aligned = boardOf(p, 0);
        const turned = boardOf(p, QUARTER / 2);
        // The test's own squares: a slab's middle, half a side along the layout's first line, half a side across.
        const room = (b: { slabs: Vec[] }, turn: number): boolean => wayOut(c, b.slabs.map((q): BoxShape => ({ kind: 'box', x: q.x, y: q.y, hx: Math.cos(gate(f) + turn) * side! / 2, hy: Math.sin(gate(f) + turn) * side! / 2, w: side! / 2 })), ticks / f.data.stepHz);
        const alignedRoom = room(aligned, 0);
        const turnedRoom = !alignedRoom && room(turned, QUARTER / 2);
        // With no room in either the gate-aligned one is laid, and the frame's own order follows (l.30).
        const board = turnedRoom ? turned : aligned;
        for (const q of board.slabs) expect(mids.some((m) => away(m, q) < NEAR)).toBe(true);
        if (!alignedRoom && !turnedRoom) none += 1;
        if (ticks === lengths[TELLS]) expect(alignedRoom).toBe(true);
        if (!turnedRoom) continue;
        diagonal += 1;
        if (diagonal > 1) continue;
        // PICK l.697: the first pair holds the first slab met from the gate line going clockwise, a slab on
        // the line counted first: of the diagonal layout the two slabs on the gate line.
        const onLine = [at(turned.middle, gate(f), side! / Math.SQRT2), at(turned.middle, gate(f) + HALF, side! / Math.SQRT2)];
        const across = [at(turned.middle, gate(f) + QUARTER, side! / Math.SQRT2), at(turned.middle, gate(f) - QUARTER, side! / Math.SQRT2)];
        for (const q of [...onLine, ...across]) expect(turned.slabs.some((m) => away(m, q) < NEAR)).toBe(true);
        card.strike(c, 0, of);
        for (const q of onLine) expect(hurts(f, q)).toBe(true);
        for (const q of across) expect(hurts(f, q)).toBe(false);
        card.strike(c, f.ctx.ticks(secondOn!), of);
        for (const q of onLine) expect(hurts(f, q)).toBe(false);
        for (const q of across) expect(hurts(f, q)).toBe(true);
      }
    }
    expect(diagonal).toBeGreaterThan(0);
    console.log(`R4 asked by hand at ${SPOKES * RINGS} places, ${TELLS + 1} lengths of tell: the diagonal layout laid ${diagonal} times, no layout with room ${none}`);
  });

  it('hurts the rider once, as a Heavy hit of a lord, though he stands on a slab of the first pair and then on one of the second', () => {
    const f = archon(true);
    const body = enter(f);
    const spot = (): Vec => on(f, gate(f) + QUARTER, ringOf(f).r / 3);
    phaseWith(f, 2, spot);
    untilStep(f, 'tell', 'R4');
    const board = spot();
    struckBy(f, 'R4', () => (own(f).step === 'strike' && into(f) >= f.ctx.ticks(firstOff!) ? slab(f, board, 1) : slab(f, board, 0)));
    const hits = hitsOf(f, 'Marble Sentence');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
    // The second beat lies past the grace of the first hit: the cap is the card's own.
    expect(secondOn! - firstOn!).toBeGreaterThan(kit(f).hitGraceS);
  });

  it('the rider who waits on a second-beat slab and leaves it between the beats, and the rider who stays outside all four, are not hurt', () => {
    for (const how of ['off-beat', 'outside'] as const) {
      const f = archon(true);
      enter(f);
      const spot = (): Vec => on(f, gate(f) + QUARTER, ringOf(f).r / 3);
      phaseWith(f, 2, spot);
      untilStep(f, 'tell', 'R4');
      const board = spot();
      const out = at(board, gate(f), 2 * side!);
      struckBy(f, 'R4', () => {
        if (how === 'outside') return out;
        return own(f).step === 'strike' && into(f) >= f.ctx.ticks(firstOff!) ? out : slab(f, board, 1);
      });
      expect(hitsOf(f, 'Marble Sentence')).toHaveLength(0);
    }
  });
});

describe('R5 The Three Edicts', () => {
  const [vertexR] = take(R5, 'When', 'with vertices at radius NUM L');
  const [sidesWord] = takeWords(R5, 'Tell', '^(\\w+) ');
  const [wide, tellS] = take(R5, 'Tell', '^Three NUM L Bolt line segments, NUM s\\.');
  const [strikeS, oneOn, oneOff, , , twoOn, , twoOff, threeOn, , threeOff] = take(R5, 'Strike', '^NUM s, Heavy\\. S1, NUM to NUM s: .* S2, NUM to NUM s: .* S3, NUM to NUM s: .* harmless at NUM s; S4, NUM to NUM s: .* harmless after NUM s\\.');
  const [plainS, openS] = take(R5, 'Recovery', '^NUM s plain, NUM s open');
  const sides = COUNTS.indexOf(sidesWord!.toLowerCase());
  const spans: [number, number][] = [[oneOn!, oneOff!], [twoOn!, twoOff!], [threeOn!, threeOff!]];
  const vertex = (f: LordFixture, first: number, i: number): Vec => on(f, first + (i * TURN) / sides, vertexR!);
  /** The middle of a side, numbered clockwise from the first vertex (the state's growing angle turns clockwise on the screen). */
  const mid = (f: LordFixture, first: number, i: number): Vec => {
    const a = vertex(f, first, i);
    const b = vertex(f, first, i + 1);
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };
  function triangle(f: LordFixture, first: number): void {
    const marks = hazards(f);
    expect(marks).toHaveLength(sides);
    for (const h of marks) expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'The Three Edicts', once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    // "Triangle interior and exterior are unfilled."
    expect(marked(f, on(f, first, 0))).toBe(false);
    for (let i = 0; i < sides; i++) {
      const a = vertex(f, first, i);
      const b = vertex(f, first, i + 1);
      const way = bearingOf(a, b);
      expect(marked(f, mid(f, first, i))).toBe(true);
      for (const s of [-1, 1]) {
        expect(marked(f, at(mid(f, first, i), way + QUARTER, s * (wide! / 2 - NEAR)))).toBe(true);
        expect(marked(f, at(mid(f, first, i), way + QUARTER, s * (wide! / 2 + NEAR)))).toBe(false);
      }
      // "Live sides end at their vertices, not past them."
      expect(marked(f, at(a, way, NEAR))).toBe(true);
      expect(marked(f, on(f, first + (i * TURN) / sides, vertexR! + NEAR))).toBe(false);
      expect(marked(f, on(f, first + ((i + 0.5) * TURN) / sides, vertexR!))).toBe(false);
    }
  }

  it('from its warning to its strike: three sides of a triangle about the arena\'s middle, a vertex on the rider\'s bearing; the sides light one after the other in their named beats, clockwise; open in the last slot of the loop', () => {
    const f = archon();
    enter(f);
    expect(sides).toBe(spans.length);
    const first = gate(f) + QUARTER + OFF_AXIS;
    const spot = (): Vec => on(f, first, ringOf(f).r / 3);
    phaseWith(f, 2, spot);
    tellWith(f, 'R5', spot);
    expect(own(f)).toMatchObject({ phase: 2, slot: 3, fallback: false });
    triangle(f, first);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    expect(own(f)).toMatchObject({ step: 'strike', card: 'R5' });
    expect(oneOn).toBe(0);
    const of = f.ctx.ticks(strikeS!);
    const seen = [0, 0, 0];
    for (let t = 0; t < of; t++) {
      for (let i = 0; i < sides; i++) {
        const live = t >= f.ctx.ticks(spans[i]![0]) && t < f.ctx.ticks(spans[i]![1]);
        expect(hurts(f, mid(f, first, i))).toBe(live);
        if (live) seen[i]! += 1;
      }
      tick(f);
    }
    // Each side had its beat, and no two at once: "S2 ...: no side active".
    for (let i = 0; i < sides; i++) expect(seen[i]).toBe(f.ctx.ticks(spans[i]![1]) - f.ctx.ticks(spans[i]![0]));
    expect(twoOn).toBeGreaterThan(oneOff!);
    expect(threeOn).toBeGreaterThan(twoOff!);
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'R5' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(openS!));
    expect(openS).toBeGreaterThan(plainS!);
  });

  it('for a rider on the arena\'s middle the first vertex is the gate\'s', () => {
    const f = archon();
    enter(f);
    const spot = (): Vec => on(f, gate(f), 0);
    phaseWith(f, 2, spot);
    tellWith(f, 'R5', spot);
    triangle(f, gate(f));
  });

  it('hurts the rider once, as a Heavy hit of a lord, though he stands on side one and then on side three; the rider in the triangle\'s middle is not hurt', () => {
    for (const where of ['sides', 'middle'] as const) {
      const f = archon(true);
      const body = enter(f);
      const first = gate(f) + QUARTER + OFF_AXIS;
      const lock = (): Vec => on(f, first, ringOf(f).r / 3);
      phaseWith(f, 2, lock);
      tellWith(f, 'R5', lock);
      struckBy(f, 'R5', () => {
        if (where === 'middle') return on(f, first, 0);
        return own(f).step === 'strike' && into(f) >= f.ctx.ticks(oneOff!) ? mid(f, first, 2) : mid(f, first, 0);
      });
      const hits = hitsOf(f, 'The Three Edicts');
      expect(hits).toHaveLength(where === 'sides' ? 1 : 0);
      if (where === 'sides') {
        expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
        // Side three lights past the grace of the first hit: the cap is the card's own.
        expect(threeOn! - oneOn!).toBeGreaterThan(kit(f).hitGraceS);
      }
    }
  });
});

describe('R6 First Light', () => {
  const [fullDeg] = take(R6, 'When', 'Four alternating sectors, each NUM degrees from center to rim');
  const [refugeR] = take(R6, 'When', 'Leave a refuge of radius NUM L at the center');
  const [tellS] = take(R6, 'Tell', '^Four Cone marks in two opposite pairs, NUM s before the first blow');
  const [strikeS, , , , firstOff, , , secondOn, secondOff, handoverS] = take(R6, 'Strike', '^NUM s minimum, Crushing once\\. S1, NUM to NUM s: .* S2, NUM to NUM s: .* S3, NUM to NUM s: .* S4, NUM to NUM s: .* The NUM s handover is fully harmless');
  const [plainS, openS] = take(R6, 'Recovery', '^NUM s plain, NUM s open');
  const half = radians(fullDeg!) / 2;
  /**
   * The handover's ticks. PICK (l.722 "the longest legal side-step at starting speed plus the read margin"):
   * from the centre line of a later sector at the wall, square to its nearer edge, to half the safe gap past it.
   */
  function handover(f: LordFixture): number {
    const k = kit(f);
    const sideStep = (ringOf(f).r - k.riderBodyR) * Math.sin(half) + k.safeGapL / 2;
    return f.ctx.ticks(Math.max(handoverS!, sideStep / k.rideLs + k.reachMarginS));
  }
  /** The middle bearings of the preview's two sectors. */
  const shown = (f: LordFixture): number[] => previews(f).map((p) => {
    const s = p.shape as Shape & { kind: 'sector' };
    expect(s).toMatchObject({ kind: 'sector', rInner: refugeR, rOuter: ringOf(f).r });
    expect(s.halfAngle).toBeCloseTo(half);
    // The outline the scene draws is the footprint itself.
    expect(p.mark!.shape).toEqual(s);
    return s.dir;
  });
  const points = (f: LordFixture, axis: number, r: number): Vec[] => [on(f, axis, r), on(f, axis + HALF, r)];

  it('from its warning to its strike: the first pair on the fixed axis nearest the rider\'s bearing, the later pair shown and no mark; the first fronts sweep out from the refuge and go out; the handover hurts nowhere and warns the later pair; the later pair sweeps; open in the last slot of the loop', () => {
    const f = archon();
    const body = enter(f);
    const axis = gate(f) + QUARTER;
    const spot = (): Vec => on(f, axis + OFF_AXIS, ringOf(f).r / 2);
    phaseWith(f, 3, spot);
    tellWith(f, 'R6', spot);
    expect(own(f)).toMatchObject({ phase: 3, slot: 3, fallback: false });
    const ring = ringOf(f);
    const stood = { ...body.pos };
    const marks = filled(f);
    expect(marks).toHaveLength(2);
    for (const h of marks) expect(h).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'First Light', ownerId: body.id, once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Crushing'));
    // "The later pair is a preview (`mark_state` = `preview`) until the first pair has struck": the contract's
    // preview (types.ts, HazardMark.preview) from the tell's first tick, its fill to start when the first
    // pair has struck and its blow at the handover's end; a mark of the card's list, which the frame's
    // way-out check leaves out and its beats call 'preview'.
    const told = own(f).from;
    const strikeAt = own(f).until;
    const later = previews(f);
    expect(later).toHaveLength(2);
    for (const h of later) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'First Light', ownerId: body.id, owner: 'boss', once: true });
      expect(h.mark).toMatchObject({ kind: 'cone', from: told, preview: true });
      expect(h.tellAt).toBe(strikeAt + f.ctx.ticks(firstOff!));
      expect(h.liveAt).toBe(strikeAt + f.ctx.ticks(firstOff!) + handover(f));
      expect(h.raw).toBeCloseTo(rawOf(f, 'Crushing'));
      expect(own(f).hazards).toContain(h.id);
    }
    const laterIds = later.map((h) => h.id);
    // contract 3, V1: 'preview' "when such an outline is first shown", once a mark, on the tell's first tick.
    const said = (beat: string) => events(f, 'attackBeat').filter((e) => e.beat === beat && laterIds.includes(e.hazard));
    expect(said('preview').map((e) => [e.hazard, e.tick])).toEqual(laterIds.map((id) => [id, told]));
    expect(said('tell')).toHaveLength(0);
    const firstPair = points(f, axis, ring.r / 2);
    const laterPair = points(f, axis + QUARTER, ring.r / 2);
    for (const way of [axis, axis + HALF]) {
      expect(marked(f, on(f, way, ring.r - NEAR))).toBe(true);
      expect(marked(f, on(f, way, refugeR! + NEAR))).toBe(true);
      // "Leave a refuge ... at the center, never marked and never damaging."
      expect(marked(f, on(f, way, refugeR! - NEAR))).toBe(false);
      for (const s of [-1, 1]) {
        expect(marked(f, on(f, way + s * (half - BESIDE), ring.r / 2))).toBe(true);
        expect(marked(f, on(f, way + s * (half + BESIDE), ring.r / 2))).toBe(false);
      }
    }
    // "The later pair is a preview ... so it does not close floor on the first beat."
    for (const p of laterPair) expect(marked(f, p)).toBe(false);
    const dirs = shown(f);
    expect(dirs).toHaveLength(2);
    for (const way of [axis + QUARTER, axis - QUARTER]) expect(dirs.some((d) => turnBetween(d, way) < BESIDE)).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    expect(own(f)).toMatchObject({ step: 'strike', card: 'R6' });
    const one = f.ctx.ticks(firstOff!);
    const hand = handover(f);
    const two = f.ctx.ticks(secondOff! - secondOn!);
    expect(secondOff).toBe(strikeS);
    expect(hand).toBeGreaterThanOrEqual(f.ctx.ticks(handoverS!));
    const of = one + hand + two;
    for (let t = 0; t < of; t++) {
      for (const p of points(f, axis, refugeR! / 2)) expect(hurts(f, p)).toBe(false);
      if (t < one) {
        // "the first sectors sweep from the refuge ... first fronts reach the rim and go out".
        const front = refugeR! + ((ring.r - refugeR!) * (t + 1)) / one;
        for (const way of [axis, axis + HALF]) {
          expect(hurts(f, on(f, way, front - NEAR))).toBe(true);
          if (ring.r - front > NEAR) expect(hurts(f, on(f, way, front + NEAR))).toBe(false);
          // PICK (l.722): the floor a front has swept stays live behind it until the front goes out.
          expect(hurts(f, on(f, way, refugeR! + NEAR))).toBe(true);
        }
        for (const p of laterPair) expect(marked(f, p)).toBe(false);
        for (const p of laterPair) expect(hurts(f, p)).toBe(false);
        expect(previews(f).map((h) => h.id)).toEqual(laterIds);
        for (const h of previews(f)) expect(h.phase).toBe('tell');
      } else if (t < one + hand) {
        // "The 2.00 s handover is fully harmless ... the later quarters are already under warning": the
        // same two hazards, their preview key cleared ("its owner clears the key when the fill starts"),
        // and their 'tell' said on that tick ("'tell' for such a mark when its fill starts").
        expect(hazards(f).map((h) => h.id)).toEqual(laterIds);
        for (const h of hazards(f)) {
          expect(h.phase).toBe('tell');
          expect(h.mark).toMatchObject({ kind: 'cone', from: told });
          expect(h.mark).not.toHaveProperty('preview');
          expect(own(f).hazards).toContain(h.id);
        }
        if (t === one) expect(f.state.clock.tick).toBe(later[0]!.tellAt);
        expect(said('tell').map((e) => [e.hazard, e.tick])).toEqual(laterIds.map((id) => [id, later[0]!.tellAt]));
        expect(said('preview')).toHaveLength(2);
        for (const p of firstPair) expect(marked(f, p)).toBe(false);
        for (const p of laterPair) expect(marked(f, p)).toBe(true);
        expect(previews(f)).toHaveLength(0);
      } else {
        if (t === one + hand) expect(f.state.clock.tick).toBe(later[0]!.liveAt);
        const front = refugeR! + ((ring.r - refugeR!) * (t - one - hand + 1)) / two;
        for (const way of [axis + QUARTER, axis - QUARTER]) {
          expect(hurts(f, on(f, way, front - NEAR))).toBe(true);
          if (ring.r - front > NEAR) expect(hurts(f, on(f, way, front + NEAR))).toBe(false);
        }
        for (const p of firstPair) expect(hurts(f, p)).toBe(false);
      }
      tick(f);
    }
    // "It plants where the slot starts."
    expect(away(body.pos, stood)).toBe(0);
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'R6' });
    expect(hazards(f)).toHaveLength(0);
    expect(previews(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(openS!));
    expect(openS).toBeGreaterThan(plainS!);
  });

  // Contract 3 (src/sim/contract/events.ts, V3: bossBeat).
  it('the handover is said once, on the tick the first pair has struck and the later pair is laid (contract 3, V3: handover)', () => {
    const f = archon();
    const body = enter(f);
    const spot = (): Vec => on(f, gate(f) + QUARTER + OFF_AXIS, ringOf(f).r / 2);
    phaseWith(f, 3, spot);
    tellWith(f, 'R6', spot);
    const handovers = () => events(f, 'bossBeat').filter((e) => e.moment === 'handover');
    untilStep(f, 'strike', 'R6');
    const from = f.state.clock.tick;
    const one = f.ctx.ticks(firstOff!);
    until(f, () => { whole(f); rideTo(f, ringOf(f)); expect(handovers()).toHaveLength(0); return f.state.clock.tick === from + one - 1; }, 'the first beat\'s last tick');
    expect(previews(f)).toHaveLength(2);
    tick(f);
    expect(handovers()).toEqual([{ type: 'bossBeat', tick: f.state.clock.tick, id: body.id, body: body.body, moment: 'handover' }]);
    expect(previews(f)).toHaveLength(0);
    expect(hazards(f).filter((h) => h.phase === 'tell')).toHaveLength(2);
    untilStep(f, 'recovery', 'R6');
    expect(handovers()).toHaveLength(1);
  });

  it('the axis is the fixed one nearest the rider\'s bearing: a diagonal for a rider near it; the gate line for a rider on the arena\'s middle and for one as near two axes', () => {
    const cases: [string, (f: LordFixture) => Vec, (f: LordFixture) => number][] = [
      ['near a diagonal', (f) => on(f, gate(f) + QUARTER / 2 + OFF_AXIS, ringOf(f).r / 2), (f) => gate(f) + QUARTER / 2],
      ['near the other diagonal', (f) => on(f, gate(f) - QUARTER / 2 - OFF_AXIS, ringOf(f).r / 2), (f) => gate(f) - QUARTER / 2],
      ['on the middle', (f) => on(f, gate(f), 0), (f) => gate(f)],
      ['behind the gate line', (f) => on(f, gate(f) + HALF, ringOf(f).r / 2), (f) => gate(f)],
    ];
    for (const [what, spot, axis] of cases) {
      const f = archon();
      enter(f);
      phaseWith(f, 3, () => spot(f));
      tellWith(f, 'R6', () => spot(f));
      expect(own(f).fallback, what).toBe(false);
      const r = ringOf(f).r / 2;
      for (const p of points(f, axis(f), r)) expect(marked(f, p), what).toBe(true);
      for (const p of points(f, axis(f) + QUARTER, r)) expect(marked(f, p), what).toBe(false);
    }
  });

  it('hurts the rider once, as a Crushing hit of a lord: after the first pair has landed the later pair, a preview still, ends with it and never fills', () => {
    const f = archon(true);
    const body = enter(f);
    const axis = gate(f) + QUARTER;
    const spot = (): Vec => on(f, axis, ringOf(f).r / 2);
    phaseWith(f, 3, spot);
    tellWith(f, 'R6', spot);
    let later = 0;
    /** The ticks of the first beat on which the preview was looked for after the hit had been read. */
    let early = 0;
    struckBy(f, 'R6', () => {
      const hit = hitsOf(f, 'First Light')[0];
      // The frame reads a landing on the tick after it (the rider's step runs after the lord's).
      if (hit && f.state.clock.tick > hit.tick + 1) {
        expect(previews(f)).toHaveLength(0);
        if (own(f).step === 'strike' && into(f) < f.ctx.ticks(firstOff!)) early += 1;
      }
      if (own(f).step !== 'strike' || into(f) <= f.ctx.ticks(firstOff!)) return spot();
      later = Math.max(later, hazards(f).length);
      return on(f, axis + QUARTER, ringOf(f).r / 2);
    });
    const hits = hitsOf(f, 'First Light');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Crushing', from: body.id });
    expect(later).toBe(0);
    // The preview ended with the first pair's fellows, before the first beat was over.
    expect(early).toBeGreaterThan(0);
  });

  it('the preview ends with every mark of his at his death, and says its end', () => {
    const f = archon();
    const body = enter(f);
    const spot = (): Vec => on(f, gate(f) + QUARTER + OFF_AXIS, ringOf(f).r / 2);
    phaseWith(f, 3, spot);
    tellWith(f, 'R6', spot);
    expect(previews(f)).toHaveLength(2);
    const before = events(f, 'hazardEnded').length;
    // "clear all enemy hazards" (l.43): his last health goes in the tell.
    toGate(f);
    tick(f);
    expect(hazards(f)).toHaveLength(0);
    const ended = events(f, 'hazardEnded').slice(before);
    expect(ended.filter((e) => e.attack === 'First Light' && e.id === body.id && !e.hit)).toHaveLength(4);
  });

  it('the rider who steps into a first gap and crosses back over a spent edge in the handover, and the rider in the refuge, are not hurt', () => {
    for (const how of ['gap', 'refuge'] as const) {
      const f = archon(true);
      enter(f);
      const axis = gate(f) + QUARTER;
      const lock = (): Vec => on(f, axis, how === 'gap' ? ringOf(f).r / 2 : refugeR! / 2);
      phaseWith(f, 3, lock);
      tellWith(f, 'R6', lock);
      const firstGap = on(f, axis + QUARTER, ringOf(f).r / 2);
      let laid = 0;
      struckBy(f, 'R6', () => {
        if (how === 'refuge') return lock();
        if (own(f).step === 'strike' && into(f) > f.ctx.ticks(firstOff!)) {
          laid = Math.max(laid, marksOf(f, 'First Light').length);
          return lock();
        }
        return firstGap;
      });
      expect(hitsOf(f, 'First Light')).toHaveLength(0);
      // Nothing had landed: the later pair was laid and swept the gap he had left.
      if (how === 'gap') expect(laid).toBe(2);
    }
  });

  it('where no axis has room to answer the first beat the later pair is not laid and the frame is told so (l.719 "the one nearest the bearing ... that still passes the room-to-answer check"); asked by hand over the ring an axis has room at every place at the named tell, and at a shorter tell everywhere but under his own body', () => {
    const { f, c, ask } = byHand(ROMAN.indexOf('III'));
    const card = c.lord.cards['R6']!;
    const ring = ringOf(f);
    const offLine = (axis: number, way: number): number => Math.min(turnBetween(axis, way), HALF - turnBetween(axis, way));
    // MEASURED, and held: the card asked by hand at every place of the ring, from the read time alone to its
    // named tell. A quarter of the floor on each side of the first pair is no mark on the first beat, and one
    // of the four axes always leaves the rider a sixteenth of a turn or more inside such a quarter: where he
    // stands counts, unless a solid is on him. The one solid in the ring is the lord (addendum 007, rule 1).
    const named = f.ctx.ticks(tellS!);
    let asked = 0;
    let none = 0;
    let noneAtNamed = 0;
    let under = 0;
    for (const ticks of tells(f, tellS!)) {
      for (const p of places(f)) {
        ask(card, p, ticks);
        asked += 1;
        // The knight's circle over the lord's body (the stub rider's module has no shove: the contract's
        // moveRound stands for it in the frame's check).
        const over = away(p, c.body.pos) < c.body.radius + kit(f).riderBodyR;
        if (over && ticks === named) under += 1;
        // The card's own word to the frame: the way it found on the axis it took, or none.
        const fits = c.own.way !== null;
        // Where no axis fits no later pair is laid; where one does, both of the pair are.
        expect(previews(f), `ticks ${ticks}, place ${p.x}, ${p.y}`).toHaveLength(fits ? 2 : 0);
        if (fits) continue;
        none += 1;
        if (ticks === named) noneAtNamed += 1;
        // No axis has room only under his body, and only at a tell shorter than the card's (the test's hand).
        expect(over, `ticks ${ticks}, place ${p.x}, ${p.y}`).toBe(true);
      }
    }
    expect(noneAtNamed).toBe(0);
    // The hand reached the case, and places under his body were asked at the named tell too.
    expect(none).toBeGreaterThan(0);
    expect(under).toBeGreaterThan(0);
    // THE TEST'S HAND, a second way to the case, at the named tell and clear of his body: a mark kept over the
    // whole floor. No card of his keeps a mark into R6 (his third phase runs R8, R7, R2, R6 and R8's sector is
    // drained in R7).
    const p = on(f, gate(f) + OFF_AXIS, ring.r / 2);
    ask(card, p, f.ctx.ticks(tellS!));
    for (const h of hazards(f)) h.phase = 'spent';
    f.state.hazards.length = 0;
    c.own.hazards = [];
    c.own.mem = {};
    const now = f.state.clock.tick;
    hold(c, lay(c, card, { kind: 'circle', x: ring.x, y: ring.y, r: ring.r }, now + named + named, 1), now + named + named);
    expect(heldMarks(c)).toHaveLength(1);
    card.tell(c, now + named);
    // No axis fits: the first pair alone is laid, on the axis nearest the rider's bearing, for the frame to
    // read and end (its own check finds no way either, and it waits for the kept mark and takes the fallback).
    expect(c.own.way).toBeNull();
    expect(previews(f)).toHaveLength(0);
    const first = laid(c);
    expect(first).toHaveLength(2);
    for (const h of first) {
      expect(h.own['part']).toBe('first');
      expect(h.mark?.preview).not.toBe(true);
      expect(offLine(h.own['axis'] as number, gate(f))).toBeLessThan(NEAR);
    }
    expect(answerable(c, card)).toBe(false);
    console.log(`R6 asked by hand at ${SPOKES * RINGS} places, ${TELLS + 1} lengths of tell, phase III (${asked} asks): no axis with room at ${none}, all with the knight's circle over the lord's body at a tell shorter than the card's; at the named tell ${noneAtNamed} of ${SPOKES * RINGS}, ${under} of those places under his body`);
  });

  it('with the real rider, whose shove names the way out from under a body (addendum 008, rule 3): the knight under the lord at the stand, at the ring\'s middle and at its wall, at the named tell, has an axis with room at every place asked, and his shove names a way at each', () => {
    const { f, c, ask } = byHand(ROMAN.indexOf('III'), true);
    const card = c.lord.cards['R6']!;
    const ring = ringOf(f);
    const named = f.ctx.ticks(tellS!);
    const body = c.body;
    const reach = body.radius + kit(f).riderBodyR;
    const most = ring.r - kit(f).riderBodyR;
    // The lord put by the test's hand: where he stands, on the ring's middle, at the wall on the gate line, on a
    // diagonal and between the two, and a knight's width off the wall (a knight between him and the wall).
    const stands: Vec[] = [
      { ...body.pos },
      { x: ring.x, y: ring.y },
      on(f, gate(f), ring.r - body.radius),
      on(f, gate(f) + QUARTER / 2, ring.r - body.radius),
      on(f, gate(f) + QUARTER / 3, ring.r - body.radius),
      on(f, gate(f) + QUARTER, ring.r - body.radius - kit(f).riderBodyR),
    ];
    let asked = 0;
    let atWall = 0;
    let none = 0;
    let noShove = 0;
    for (const stand of stands) {
      body.pos.x = stand.x;
      body.pos.y = stand.y;
      body.prev.x = stand.x;
      body.prev.y = stand.y;
      for (let i = 0; i < SPOKES; i++) {
        for (let j = 0; j < RINGS; j++) {
          // A place under his body: off every axis' tie, from his middle to just inside his rim; held in the ring.
          let p = at(stand, BESIDE + (i * TURN) / SPOKES, (reach * j) / RINGS);
          const out = away(p, ring);
          if (out > most) {
            p = on(f, bearingOf(ring, p), most);
            atWall += 1;
          }
          if (away(p, stand) >= reach - NEAR) continue;
          ask(card, p, named);
          asked += 1;
          if (f.ctx.modules.rider.shoveWay?.(f.state, f.ctx, body, p) === null) noShove += 1;
          if (c.own.way === null) none += 1;
          else expect(previews(f)).toHaveLength(2);
        }
      }
    }
    expect(f.ctx.modules.rider.shoveWay).toBeDefined();
    expect(asked).toBeGreaterThan(stands.length * SPOKES);
    expect(atWall).toBeGreaterThan(0);
    expect(noShove).toBe(0);
    expect(none).toBe(0);
    console.log(`R6 asked by hand with the real rider under the lord's body, ${stands.length} places of the lord (3 at the wall), the named tell: ${asked} asks (${atWall} of them held at the ring's wall): the shove names no way at ${noShove}, no axis with room at ${none}`);
  });
});

describe('R7 Hinge Line', () => {
  const [wide, long] = take(R7, 'When', 'lock a NUM L wide, NUM L line along the nearest legal cardinal');
  const [tellS] = take(R7, 'Tell', '^NUM s\\.');
  const [strikeS, onS, depth, paceL, paceS] = take(R7, 'Strike', '^Up to NUM s, Hit\\. At NUM s heel breaks the seam; a NUM L deep front runs at NUM L per NUM s');
  const [recoveryS] = take(R7, 'Recovery', '^NUM s\\.');
  // PICK (l.730): the hinges are where the four fixed axes cross the inlay's circle, the radius R8 names as the inlay's.
  const [inlayR] = take(R8, 'When', '^Any range, III\\. From the inlay lock two opposing NUM-degree sectors from radius NUM to NUM L').slice(1);
  // The four fixed arena axes (l.719), each with its two ends on the inlay's circle.
  const [axesWord] = takeWords(R6, 'When', 'along one of the (\\w+) fixed arena axes');
  const HINGES = 2 * COUNTS.indexOf(axesWord!.toLowerCase());
  const hingeAt = (f: LordFixture, i: number): Vec => on(f, gate(f) + (i * TURN) / HINGES, inlayR!);

  it('from its warning to its strike: a line from the hinge nearest the rider along the cardinal nearest the way to him; a front runs it at the named pace and alone hurts', () => {
    const f = archon();
    const body = enter(f);
    const across = gate(f) + QUARTER;
    const spot = (): Vec => on(f, across, inlayR! + long! / 2);
    tellWith(f, 'R7', spot);
    expect(own(f)).toMatchObject({ phase: 1, slot: 2, fallback: false });
    expect(HINGES).toBeGreaterThan(0);
    const hinge = hingeAt(f, HINGES / 4);
    expect(away(hinge, on(f, across, inlayR!))).toBeLessThan(NEAR);
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Hit', attack: 'Hinge Line', ownerId: body.id, once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Hit'));
    const line = marks[0]!.shape;
    expect(inside(line, at(hinge, across, long! - NEAR))).toBe(true);
    expect(inside(line, at(hinge, across, long! + NEAR))).toBe(false);
    expect(inside(line, at(hinge, across, -NEAR))).toBe(false);
    for (const side of [-1, 1]) {
      expect(inside(line, at(at(hinge, across, long! / 2), across + QUARTER, side * (wide! / 2 - NEAR)))).toBe(true);
      expect(inside(line, at(at(hinge, across, long! / 2), across + QUARTER, side * (wide! / 2 + NEAR)))).toBe(false);
    }
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    expect(own(f)).toMatchObject({ step: 'strike', card: 'R7' });
    expect(onS).toBe(0);
    expect(paceL).toBe(long);
    expect(paceS).toBe(strikeS);
    const of = f.ctx.ticks((long! * paceS!) / paceL!);
    for (let t = 0; t < of; t++) {
      const lead = (long! * (t + 1)) / of;
      expect(hazards(f)).toHaveLength(1);
      expect(hurts(f, at(hinge, across, lead - NEAR))).toBe(true);
      if (long! - lead > NEAR) expect(hurts(f, at(hinge, across, lead + NEAR))).toBe(false);
      if (lead - depth! > NEAR) expect(hurts(f, at(hinge, across, lead - depth! - NEAR))).toBe(false);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'R7' });
    expect(hazards(f)).toHaveLength(0);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('the hinge is the nearest of the eight and the cardinal the nearest to the way from it to the rider', () => {
    for (let i = 0; i < HINGES; i++) {
      for (const turn of [0, 1, 2, 3]) {
        const f = archon();
        enter(f);
        const cardinal = gate(f) + turn * QUARTER;
        // Off the cardinal by less than half a quarter, and nearer this hinge than any other.
        const spot = (): Vec => at(hingeAt(f, i), cardinal + OFF_AXIS, inlayR! / 4);
        tellWith(f, 'R7', spot);
        if (own(f).fallback) continue;
        const marks = hazards(f);
        expect(marks).toHaveLength(1);
        const hinge = hingeAt(f, i);
        // "Clip at rim": in his own ring no line from a hinge is long enough to meet the wall.
        expect(toRim(f, hinge, cardinal)).toBeGreaterThan(long!);
        expect(inside(marks[0]!.shape, at(hinge, cardinal, long! - NEAR))).toBe(true);
        expect(inside(marks[0]!.shape, at(hinge, cardinal, long! + NEAR))).toBe(false);
        expect(inside(marks[0]!.shape, at(hinge, cardinal, -NEAR))).toBe(false);
      }
    }
  });

  it('hurts the rider on the line once, as a Hit of a lord; the rider who crosses its short side is not hurt', () => {
    for (const where of ['line', 'aside'] as const) {
      const f = archon(true);
      const body = enter(f);
      const across = gate(f) + QUARTER;
      const lock = (): Vec => on(f, across, inlayR! + long! / 2);
      untilStep(f, 'recovery', 'R1');
      struckBy(f, 'R7', () => (where === 'aside' && own(f).card === 'R7' ? at(lock(), across + QUARTER, wide!) : lock()));
      const hits = hitsOf(f, 'Hinge Line');
      expect(hits).toHaveLength(where === 'line' ? 1 : 0);
      if (where === 'line') expect(hits[0]).toMatchObject({ class: 'Hit', from: body.id });
    }
  });
});

describe('R8 A Terrace Apart', () => {
  const [fullDeg, inner, reach] = take(R8, 'When', 'lock two opposing NUM-degree sectors from radius NUM to NUM L');
  const [tellS] = take(R8, 'Tell', '^Two opposed, hollow-centered Cone sectors, NUM s\\.');
  const [strikeS, holdS] = take(R8, 'Strike', '^NUM s, Heavy once\\. .*The dotted sector stays live for another NUM s if followed by R7');
  const [recoveryS] = take(R8, 'Recovery', '^NUM s\\.');
  const half = radians(fullDeg!) / 2;
  const dottedWay = (f: LordFixture): number => (marksOf(f, 'A Terrace Apart').find((h) => h.own['dotted'] === true)!.shape as Shape & { kind: 'sector' }).dir;

  it('from its warning to its strike: two opposed sectors on the fixed axis nearest the rider\'s bearing, hollow at the middle, the dotted one on his side; both hurt through the strike; the undotted drops away and the dotted lingers its named time into R7\'s warning', () => {
    const f = archon();
    const body = enter(f);
    const axis = gate(f) + QUARTER;
    const spot = (): Vec => on(f, axis + OFF_AXIS, (inner! + reach!) / 2);
    phaseWith(f, 3, spot);
    untilStep(f, 'tell', 'R8');
    expect(own(f)).toMatchObject({ phase: 3, slot: 0, fallback: false });
    const marks = hazards(f);
    expect(marks).toHaveLength(2);
    for (const h of marks) expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'A Terrace Apart', ownerId: body.id, once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    for (const way of [axis, axis + HALF]) {
      expect(marked(f, on(f, way, reach! - NEAR))).toBe(true);
      expect(marked(f, on(f, way, reach! + NEAR))).toBe(false);
      expect(marked(f, on(f, way, inner! + NEAR))).toBe(true);
      expect(marked(f, on(f, way, inner! - NEAR))).toBe(false);
      for (const s of [-1, 1]) {
        expect(marked(f, on(f, way + s * (half - BESIDE), (inner! + reach!) / 2))).toBe(true);
        expect(marked(f, on(f, way + s * (half + BESIDE), (inner! + reach!) / 2))).toBe(false);
      }
    }
    // "Empty connecting quarters stay open".
    expect(marked(f, on(f, axis + QUARTER, (inner! + reach!) / 2))).toBe(false);
    expect(turnBetween(dottedWay(f), axis)).toBeLessThan(BESIDE);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    expect(own(f)).toMatchObject({ step: 'strike', card: 'R8' });
    const of = f.ctx.ticks(strikeS!);
    const near = on(f, axis, (inner! + reach!) / 2);
    const far = on(f, axis + HALF, (inner! + reach!) / 2);
    // "Take the empty connector": the rider leaves the dotted sector, as its warning asks. (For a rider who
    // stays in it R7 has no line with room to answer while it is live, and the frame waits for its cutoff.)
    rideTo(f, on(f, axis + QUARTER, (inner! + reach!) / 2));
    for (let t = 0; t < of; t++) {
      expect(hurts(f, near)).toBe(true);
      expect(hurts(f, far)).toBe(true);
      expect(hurts(f, on(f, axis + QUARTER, (inner! + reach!) / 2))).toBe(false);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'R8' });
    // "it lifts the undotted wing and that sector drops away. The dotted sector stays live for another 1.24 s".
    let lingered = 0;
    let recovered = -1;
    until(f, () => {
      if (own(f).step !== 'recovery' && recovered < 0) recovered = lingered;
      if (!hurts(f, near)) return true;
      expect(hurts(f, far)).toBe(false);
      lingered += 1;
      return false;
    }, 'the dotted sector\'s cutoff');
    expect(lingered).toBe(f.ctx.ticks(holdS!));
    expect(recovered).toBe(f.ctx.ticks(recoveryS!));
    // It lingered into R7's warning, whose own line stands with it gone.
    expect(own(f)).toMatchObject({ step: 'tell', card: 'R7', fallback: false });
    expect(marksOf(f, 'A Terrace Apart')).toHaveLength(0);
    expect(marksOf(f, 'Hinge Line')).toHaveLength(1);
  });

  it('for a rider who stays in the dotted sector as it lingers R7 has no line with room to answer: no line is laid while the sector stands, and R7 comes at its cutoff as the plain fallback (l.33)', () => {
    const f = archon();
    enter(f);
    const axis = gate(f) + QUARTER;
    const spot = (): Vec => on(f, axis + OFF_AXIS, (inner! + reach!) / 2);
    phaseWith(f, 3, spot);
    untilStep(f, 'recovery', 'R8');
    expect(marksOf(f, 'A Terrace Apart')).toHaveLength(1);
    const lingered = until(f, () => {
      if (marksOf(f, 'A Terrace Apart').length === 0) return true;
      expect(marksOf(f, 'Hinge Line')).toHaveLength(0);
      return false;
    }, 'the dotted sector\'s cutoff');
    expect(lingered).toBe(f.ctx.ticks(holdS!));
    untilStep(f, 'tell');
    expect(own(f)).toMatchObject({ card: 'R7', slot: 1, fallback: true });
    expect(marksOf(f, 'Hinge Line')).toHaveLength(1);
  });

  it('for a rider inside the hollow the dotted sector is the one nearer the gate, or on the axis across the gate line the one first met going clockwise from the gate', () => {
    const cases: [string, (f: LordFixture) => Vec, (f: LordFixture) => number][] = [
      ['on the middle', (f) => on(f, gate(f), 0), (f) => gate(f)],
      ['behind the gate line', (f) => on(f, gate(f) + HALF, inner! / 2), (f) => gate(f)],
      ['clockwise on the line across', (f) => on(f, gate(f) + QUARTER, inner! / 2), (f) => gate(f) + QUARTER],
      ['the other way on the line across', (f) => on(f, gate(f) - QUARTER, inner! / 2), (f) => gate(f) + QUARTER],
      ['on a diagonal away from the gate', (f) => on(f, gate(f) + HALF - QUARTER / 2, inner! / 2), (f) => gate(f) - QUARTER / 2],
    ];
    for (const [what, spot, way] of cases) {
      const f = archon();
      enter(f);
      phaseWith(f, 3, () => spot(f));
      untilStep(f, 'tell', 'R8');
      expect(own(f).fallback, what).toBe(false);
      expect(turnBetween(dottedWay(f), way(f)), what).toBeLessThan(BESIDE);
    }
  });

  it('hurts the rider once, as a Heavy hit of a lord, though he stands in the undotted sector through the strike and in the dotted one as it lingers', () => {
    const f = archon(true);
    const body = enter(f);
    const axis = gate(f) + QUARTER;
    const lock = (): Vec => on(f, axis, (inner! + reach!) / 2);
    const far = (): Vec => on(f, axis + HALF, (inner! + reach!) / 2);
    phaseWith(f, 3, lock);
    untilStep(f, 'tell', 'R8');
    struckBy(f, 'R8', () => (own(f).step === 'strike' ? far() : lock()));
    expect(hitsOf(f, 'A Terrace Apart')).toHaveLength(1);
    until(f, () => { whole(f); rideTo(f, lock()); return marksOf(f, 'A Terrace Apart').length === 0; }, 'the dotted sector\'s cutoff');
    const hits = hitsOf(f, 'A Terrace Apart');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
    expect(holdS).toBeGreaterThan(kit(f).hitGraceS);
  });

  it('the dotted sector still hurts as it lingers: the rider who rode the connector through the strike and steps into it is hurt, once', () => {
    const f = archon(true);
    const body = enter(f);
    const axis = gate(f) + QUARTER;
    const lock = (): Vec => on(f, axis, (inner! + reach!) / 2);
    const connector = (): Vec => on(f, axis + QUARTER, (inner! + reach!) / 2);
    phaseWith(f, 3, lock);
    untilStep(f, 'tell', 'R8');
    struckBy(f, 'R8', connector);
    expect(hitsOf(f, 'A Terrace Apart')).toHaveLength(0);
    until(f, () => { whole(f); rideTo(f, lock()); return marksOf(f, 'A Terrace Apart').length === 0; }, 'the dotted sector\'s cutoff');
    const hits = hitsOf(f, 'A Terrace Apart');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
  });
});
