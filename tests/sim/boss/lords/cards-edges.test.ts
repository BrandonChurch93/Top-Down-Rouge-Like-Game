// THE EDGES OF THE FIRST FOUR LORDS' KINDS OF CARD (src/sim/boss/lords/cards.ts), held after a sweep of the
// file (Dec 11, 2026, 3:50 AM MT; the lead's order ld9: "in a scratch copy change one rule line at a time,
// see whether a test goes red, and write tests for the changes that stood"). Fifty-one lines were changed
// one at a time; under fourteen of them the whole of tests/sim/boss/lords stayed green. Thirteen change what
// the file says, and each is held here by a clause that goes red under it. The fourteenth changes nothing
// that can be read (the room for helpers with its floor of none taken off: a room under none ends the
// laying on the first place, as a room of none does), so no clause is made of it.
// The cards are made here by the file's own makers on the headings of Castellan Vane, and their tells and
// strikes are called by hand on a lord in his ring. The places, the shares and the hairs are the test's
// own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { views } from '../../../../src/data/index';
import type { Vec } from '../../../../src/sim/contract/index';
import { boltCard, callCard, classOf, gateCallCard, legalEntry, runCard, sweepCard } from '../../../../src/sim/boss/lords/cards';
import { helpersAlive, laid, lordOf, lordOwn } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx } from '../../../../src/sim/boss/lords/frame';
import { TURN, along } from '../../../../src/sim/boss/lords/geometry';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { named } from '../../../../src/sim/boss/lords/numbers';
import { enter, lordFixture } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** A lord in his ring, the headings of his cards, and a tick a tell of his fallback's length would strike on. */
function bed(): { c: CardCtx; h: Record<string, string>; strikeAt: number } {
  const f = lordFixture();
  const body = enter(f);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: lordKit(f.data, f.land), lord: lordOf(f.ctx, f.land) };
  const tellS = c.lord.cards[c.lord.section.fallback]!.tellS;
  return { c, h: c.lord.section.cardHeading, strikeAt: f.state.clock.tick + Math.round(tellS * f.ctx.data.stepHz) };
}

/** Stand the rider at a place, still. */
function rider(c: CardCtx, at: Vec): void {
  c.state.rider.pos = { ...at };
}

describe('cards.ts, a fan', () => {
  it('is ready with the rider at its range to the hair, and not a hair beyond', () => {
    const { c, h } = bed();
    const within = named(h['V1']!, 'When', 'within_L');
    const card = sweepCard('V1', h['V1']!, 1);
    c.body.pos = { x: 0, y: 0 };
    rider(c, { x: within, y: 0 });
    expect(card.ready(c)).toBe(true);
    rider(c, { x: within + within / 1024, y: 0 });
    expect(card.ready(c)).toBe(false);
  });

  it('strikes from the place its tell was laid at, where the lord has been moved since', () => {
    const { c, h, strikeAt } = bed();
    const card = sweepCard('V1', h['V1']!, 1);
    const of = card.tell(c, strikeAt);
    const mark = laid(c)[0]!;
    const told = { x: (mark.shape as { x: number }).x, y: (mark.shape as { y: number }).y };
    const ring = c.fight.ring!;
    c.body.pos = { x: ring.x + ring.r / 4, y: ring.y + ring.r / 4 };
    card.strike(c, 0, of);
    expect({ x: (mark.shape as { x: number }).x, y: (mark.shape as { y: number }).y }).toEqual(told);
  });
});

describe('cards.ts, a strike of no length', () => {
  it('a bolt with no way to fly still strikes for a tick', () => {
    const { c, h, strikeAt } = bed();
    const card = boltCard('X', h['V2']!, { long: 0, wide: c.body.radius, pace: 1, depth: c.body.radius });
    expect(card.tell(c, strikeAt)).toBe(1);
  });

  it('a run from the wall outward still strikes for a tick', () => {
    const { c, h, strikeAt } = bed();
    const ring = c.fight.ring!;
    c.own.aim = 0;
    c.body.pos = { x: ring.x + (ring.r - c.body.radius), y: ring.y };
    const card = runCard('V4', h['V4']!);
    expect(card.tell(c, strikeAt)).toBe(1);
  });
});

describe('cards.ts, a run', () => {
  it('keeps the lord inside the ring\'s wall where he was moved nearer to it after the tell', () => {
    const { c, h, strikeAt } = bed();
    const ring = c.fight.ring!;
    const most = ring.r - c.body.radius;
    c.own.aim = 0;
    c.body.pos = { x: ring.x, y: ring.y };
    const card = runCard('V4', h['V4']!);
    const of = card.tell(c, strikeAt);
    const travel = c.own.mem['travel'] as number;
    expect(travel).toBeGreaterThan(0);
    // Moved on by three parts in four of the run: the run as told would now end past the wall.
    c.body.pos = { x: ring.x + most - travel / 4, y: ring.y };
    for (let t = 0; t < of; t++) {
      card.strike(c, t, of);
      expect(far(c.body.pos, ring), `tick ${t} of the run`).toBeLessThanOrEqual(most);
    }
    expect(far(c.body.pos, ring)).toBe(most);
  });
});

describe('cards.ts, a helper\'s legal entry', () => {
  /** A ring about the ground's middle, the rider at a place: all that the search reads. */
  const about = (c: CardCtx, at: Vec): CardCtx => ({ fight: { ring: { x: 0, y: 0, r: c.fight.ring!.r } }, state: { rider: { pos: at } }, kit: c.kit }) as unknown as CardCtx;
  const middle = { x: 0, y: 0 };

  it('a place at the clear distance from the rider to the hair is legal; a hair nearer it is not', () => {
    const { c, h } = bed();
    const r = named(h['V6']!, 'Tell', 'radius_L');
    const clear = c.kit.helperClearL + r;
    expect(legalEntry(about(c, { x: clear, y: 0 }), middle, r, [])).toEqual(middle);
    expect(legalEntry(about(c, { x: clear - clear / 1024, y: 0 }), middle, r, [])).toBeNull();
  });

  it('a place nearer a taken one than two radii is passed over', () => {
    const { c, h } = bed();
    const r = named(h['V6']!, 'Tell', 'radius_L');
    const out = c.fight.ring!.r / 2;
    expect(out).toBeGreaterThan(c.kit.helperClearL + r);
    const ref = { x: out, y: 0 };
    const taken = [{ x: out, y: r + r / 2 }];
    const at = legalEntry(about(c, middle), ref, r, taken)!;
    expect(at).not.toBeNull();
    expect(far(at, taken[0]!)).toBeGreaterThanOrEqual(r + r);
    // With nothing taken the place asked for is the one given: the taken place is what moved it.
    expect(far(legalEntry(about(c, middle), ref, r, [])!, ref)).toBeLessThan(r / 2);
  });

  it('the whole turn is searched: with half of it taken the place lies in the other half', () => {
    const { c } = bed();
    const out = c.fight.ring!.r / 2;
    const r = out / 128;
    expect(out).toBeGreaterThan(c.kit.helperClearL + r);
    const fine = 4096;
    const taken = Array.from({ length: fine + 1 }, (_, k) => along(middle, (TURN / 2) * (k / fine), out));
    const at = legalEntry(about(c, middle), { x: out, y: 0 }, r, taken);
    expect(at).not.toBeNull();
    expect(at!.y).toBeLessThan(0);
  });
});

describe('cards.ts, a call', () => {
  it('a card whose Strike names a class of damage is refused as a call', () => {
    // The cards of the view whose Tell names a radius and whose Strike names its time: what a call reads first.
    const reads = (heading: string): boolean => {
      try { return named(heading, 'Tell', 'radius_L') > 0 && named(heading, 'Strike', 'duration_s') >= 0; } catch { return false; }
    };
    const harm = Object.keys(views.lordNumbers.cards).filter((heading) => reads(heading) && classOf(heading) !== null);
    expect(harm.length).toBeGreaterThan(0);
    for (const heading of harm) expect(() => callCard('X', heading, () => []), heading).toThrow('X is no call: its Strike names a damage class');
  });

  it('a place with no legal entry is passed over and the next is tried', () => {
    const { c, h, strikeAt } = bed();
    const ring = c.fight.ring!;
    const middle = { x: ring.x, y: ring.y };
    rider(c, middle);
    const card = callCard('V6', h['V6']!, () => [middle, { x: ring.x + ring.r / 2, y: ring.y }]);
    card.tell(c, strikeAt);
    const marks = c.own.marks.filter((m) => m.card === 'V6');
    expect(marks.length).toBe(1);
    expect(far(marks[0]!, middle)).toBeGreaterThan(c.kit.helperClearL);
  });

  it('calls helpers at its own marks alone, where another card\'s neutral mark stands too', () => {
    const { c, h, strikeAt } = bed();
    const ring = c.fight.ring!;
    rider(c, { x: ring.x, y: ring.y });
    const card = callCard('V6', h['V6']!, () => [{ x: ring.x + ring.r / 2, y: ring.y }]);
    const of = card.tell(c, strikeAt);
    const own = c.own.marks.filter((m) => m.card === 'V6');
    expect(own.length).toBe(1);
    expect(c.lord.helpers!.cap).toBeGreaterThan(1);
    c.own.marks.push({ ...own[0]!, id: own[0]!.id + 1024, card: 'Another card of the test', x: ring.x - ring.r / 2 });
    card.strike(c, 0, of);
    expect(helpersAlive(c)).toBe(1);
  });

  it('by the gate, an aside wider than the ring\'s inside still gives places that can be reckoned', () => {
    const { c, h, strikeAt } = bed();
    const ring = c.fight.ring!;
    rider(c, { x: ring.x, y: ring.y });
    const card = gateCallCard('V6', h['V6']!, ring.r + ring.r);
    card.tell(c, strikeAt);
    const marks = c.own.marks.filter((m) => m.card === 'V6');
    expect(marks.length).toBeGreaterThan(0);
    for (const m of marks) expect([Number.isFinite(m.x), Number.isFinite(m.y)]).toEqual([true, true]);
  });
});
