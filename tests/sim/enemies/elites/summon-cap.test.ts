// A summon at the device's cap (the manager's BUILD-53, point 10, as the lead told it on Dec 4, 2026, 8:47 AM
// MT; kit/addenda/023, rule 1: "No warning is shown for a body that is not born"). The plan:
// game-plan/ENEMIES-elites.md l.21, "Every summon cast clamps its spawn batch to `min(requested, LiveAdds -
// current_live_adds, valid_sites)` (never overshooting `LiveAdds`, skipping the summon cleanly if zero slots
// or zero valid sites at least 1.50 L from the rider fit, and marking only the exact count of circles that
// will actually spawn)"; game-plan/ENEMIES-behaviours.md l.366, "skip if cap or spawn budget is full, or use
// fewer valid positions". BUILD-53, 10: (a) the clamp takes the cap's room as one more term, and where there
// is no room the cast is skipped; (b) the count told is the count born.
//
// In the real module (../driver `makeBed`: the enemies' own module, its Host and its spawnChild), each of the
// six cards that summon by circles alone on a field with its elite and a rider who stands where the card's
// "When" has him. The cap the births are held to is the state's row (src/sim/enemies/index.ts, spawnChild);
// a test here sets that row's count to the bodies that stand and the room it speaks of, so the rule is read of
// the room whatever the row's own count is.
import { describe, expect, it, vi } from 'vitest';
import type { DataId, Enemy, Hazard, Vec } from '../../../../src/sim/contract/index';
import { eliteCards, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import type { Card } from '../../../../src/sim/enemies/elites/index';
import { hazardsOf, makeBed } from '../driver';
import type { Bed } from '../driver';
import { atWindowItself, half, idByName, makeEliteBed, NEVER, PLAYS, runOut, start } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A test that rides the real loop has its own limit (the lead's three rules of Dec 4, 2026, 1:22 AM MT). */
const LIMIT_MS = 240_000;

const probe = atWindowItself(makeBed());
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const SUMMONS = all.filter((c) => c.summon !== null);

/** The bodies the cap counts (src/sim/enemies/index.ts, spawnChild: the enemies' own, not gone, no part). */
const standing = (bed: Bed): number => bed.state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && o.form !== 'part').length;

/** The device's cap leaves this many places beyond the bodies that stand now. */
const leave = (bed: Bed, room: number): void => {
  bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: standing(bed) + room };
};

interface Cast { bed: Bed; e: Enemy; began: boolean; told: number; born: number; beats: number }

/** Where the card's "When" has the rider, from the body (./bed, PLAYS: as in the card's own test). */
const whereOf = (card: Card): { x: number; y: number } => PLAYS.find((p) => p.heading === card.heading)!.rider((key) => eliteNumber(card.heading, key));

/** The card's elite with the rider where the card's "When" has him. */
const field = (card: Card): { bed: Bed; e: Enemy; at: number } => {
  const where = whereOf(card);
  const bed = atWindowItself(makeBed());
  const rider = bed.state.rider.pos;
  const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x - where.x, y: rider.y - where.y });
  return { bed, e, at: all.filter((c) => c.elite === card.elite).indexOf(card) };
};

/** The rider stands where the card's "When" has him from where the body is now (a body that waits walks). */
const stand = (card: Card, bed: Bed, e: Enemy): void => {
  const where = whereOf(card);
  bed.state.rider.pos = { x: e.pos.x + where.x, y: e.pos.y + where.y };
  bed.state.rider.prev = { ...bed.state.rider.pos };
};

/**
 * The ride from now until the card's cast is over, or for the time of every card's cooldown when none begins:
 * the neutral spawn circles it laid (one hazard a site, by its id), the bodies born of the elite and the
 * 'summon' beats said.
 */
const ride = (card: Card, bed: Bed, e: Enemy, at: number): Cast => {
  const cards = all.filter((c) => c.elite === card.elite);
  const circle = (h: Hazard): boolean => h.attack === card.name && h.own['elite'] === true && h.own['form'] === 'mark' && h.own['harm'] === false
    && h.shape.kind === 'circle' && h.shape.r === card.summon!.markR;
  const circles = new Set<number>();
  const before = new Set(bed.state.enemies.map((o) => o.id));
  const from = bed.events.length;
  let began = false;
  let over = false;
  let born = 0;
  let beats = 0;
  bed.step(cards.reduce((sum, c) => sum + c.cooldown, 0), () => {
    if (over) return;
    const bag = e.ai['elite'] as { cds?: number[]; card?: number } | undefined;
    if (bag?.cds && !began) bag.cds = bag.cds.map((cd, i) => (i === at ? Math.min(cd, bed.state.clock.tick) : NEVER));
    if (bag?.card === at) began = true;
    else if (began) over = true;
    for (const h of hazardsOf(bed, e)) if (circle(h)) circles.add(h.id);
    born = bed.state.enemies.filter((o) => !before.has(o.id) && o.ai['parent'] === e.id).length;
    beats = bed.events.slice(from).filter((ev) => ev.type === 'enemyBeat' && ev.id === e.id && ev.beat === 'summon').length;
  });
  return { bed, e, began, told: circles.size, born, beats };
};

describe('a summon at the device\'s cap, in the real module (BUILD-53, 10; ENEMIES-elites.md l.21; addendum 023, rule 1)', () => {
  it('the cards that summon by circles are the plan\'s six', () => {
    expect(SUMMONS.map((c) => c.heading)).toEqual([
      'Kennel Call, Houndmaster',
      'Briar Ring Call, Elder Briar Witch',
      'Drowned Toll, Coven Mire-Witch',
      'Drift Summon, Blizzard Caller',
      'Cinder Muster, Brimstone Warlock',
      'Fairy Ring Snare, Armillary Countess',
    ]);
  });

  describe.each(SUMMONS.map((c) => [c.heading, c] as const))('%s', (_heading, card) => {
    it('on an open field the count told is the count born, and the beat is said once', () => {
      const { bed, e, at } = field(card);
      const cast = ride(card, bed, e, at);
      expect(cast.began).toBe(true);
      expect(cast.told).toBeGreaterThan(0);
      expect(cast.born).toBe(cast.told);
      expect(cast.beats).toBe(1);
    }, LIMIT_MS);

    it('with room at the cap for one body, one circle is told and one body is born (10 a, b)', () => {
      const { bed, e, at } = field(card);
      leave(bed, 1);
      const cast = ride(card, bed, e, at);
      expect(cast.began).toBe(true);
      expect(cast.told).toBe(1);
      expect(cast.born).toBe(cast.told);
      expect(cast.beats).toBe(1);
    }, LIMIT_MS);

    it('with no room at the cap the cast is skipped: no circle, no body, no beat; and it is cast when the cap gives room (10 a)', () => {
      const { bed, e, at } = field(card);
      const row = bed.state.meta.capRow;
      leave(bed, 0);
      const full = ride(card, bed, e, at);
      expect(full.began).toBe(false);
      expect(full.told).toBe(0);
      expect(full.born).toBe(0);
      expect(full.beats).toBe(0);
      // The same field, the row its own again and the rider where the "When" has him: the card that was skipped is cast.
      bed.state.meta.capRow = row;
      stand(card, bed, e);
      const open = ride(card, bed, e, at);
      expect(open.began).toBe(true);
      expect(open.told).toBeGreaterThan(0);
      expect(open.born).toBe(open.told);
    }, LIMIT_MS);
  });
});

// The hand alone, in its own bed (./bed: a host that notes what is asked of it). The two words are the frame's
// (src/sim/enemies/frame.ts, Host.births: "It asks, and takes nothing"; Host.promise: "The same answer as
// `births`, taken"); the bed's host lends none of its own, so a test here lends the two it speaks of.
describe('a summon in the hand\'s own bed: what it asks of the frame\'s two words (Host.births, Host.promise)', () => {
  const HEADING = 'Kennel Call, Houndmaster';
  const n = (key: string): number => eliteNumber(HEADING, key);
  const card = all.find((c) => c.heading === HEADING)!;

  interface Asked { word: 'births' | 'promise'; tick: number; child: DataId; sent: Vec[]; said: Vec[] }
  /** The bed's host lends the two words: `legal` is the frame's answer to the sites it is sent; every ask is noted. */
  const lend = (bed: EliteBed, legal: (sites: readonly Vec[]) => Vec[], taken: (sites: readonly Vec[]) => Vec[] = legal): Asked[] => {
    const asked: Asked[] = [];
    const word = (name: Asked['word'], answer: (sites: readonly Vec[]) => Vec[]) => (_e: Enemy, child: DataId, sites: readonly Vec[]): Vec[] => {
      const said = answer(sites);
      asked.push({ word: name, tick: bed.state.clock.tick, child, sent: [...sites], said });
      return said;
    };
    bed.host.births = word('births', legal);
    bed.host.promise = word('promise', taken);
    return asked;
  };
  const made = (): EliteBed => {
    const bed = makeEliteBed(card.elite);
    bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
    return bed;
  };
  /** The neutral spawn circles on the list now, by their centres. */
  const circles = (bed: EliteBed): Vec[] => bed.hazards()
    .filter((h) => h.own['form'] === 'mark' && h.own['harm'] === false && h.shape.kind === 'circle' && h.shape.r === card.summon!.markR)
    .map((h) => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: NaN, y: NaN }));
  const places = (bodies: readonly Enemy[]): Vec[] => bodies.map((b) => ({ x: b.pos.x, y: b.pos.y }));
  const all3 = (sites: readonly Vec[]): Vec[] => [...sites];

  it('a host that lends neither word: the card plays as it did, the batch told and the batch born', () => {
    const bed = made();
    const at = start(bed, HEADING);
    expect(circles(bed).length).toBe(n('batch'));
    runOut(bed, at);
    expect(bed.children.length).toBe(n('batch'));
  }, LIMIT_MS);

  it('the "When" and the tell ask `births` of every site clear of the rider, the tell promises the batch of the answer, the circles lie on the promise, and the promise is ended once the births are made', () => {
    const bed = made();
    const asked = lend(bed, all3);
    const at = start(bed, HEADING);
    const tell = bed.state.clock.tick;
    const asks = asked.filter((a) => a.word === 'births');
    expect(asks.length).toBeGreaterThan(0);
    // Not clamped by the hand: more sites are sent than the cap of live children would leave with all but one alive.
    for (const a of asks) expect(a.sent).toEqual(asks[0]!.sent);
    const promised = asked.filter((a) => a.word === 'promise');
    expect(promised.map((a) => a.tick)).toEqual([tell]);
    expect(promised[0]!.sent).toEqual(asks[0]!.sent.slice(0, n('batch')));
    expect(circles(bed)).toEqual(promised[0]!.said);
    // The child is the card's, by its shown name in the elite's land.
    expect(promised[0]!.child).toBe(idByName(card.summon!.child).id);
    const told = circles(bed);
    runOut(bed, at);
    expect(places(bed.children)).toEqual(told);
    const all = asked.filter((a) => a.word === 'promise');
    expect(all.length).toBe(promised.length + 1);
    expect(all[all.length - 1]!.sent).toEqual([]);
    expect(all[all.length - 1]!.tick).toBe(tell + card.acts[0]!.tell);
  }, LIMIT_MS);

  it('a site that is not legal costs no legal site behind it: with one place left under the cap of live children, the second site is told and born (l.21, the min of the three terms)', () => {
    const bed = made();
    // Calls until the cap of live children is full, then one child falls: one place is left.
    for (let calls = 0; bed.children.length < n('liveAdds'); calls++) {
      expect(calls).toBeLessThan(n('liveAdds'));
      runOut(bed, start(bed, HEADING));
    }
    bed.children[0]!.gone = true;
    // The hand counts its live children at the end of its tick: one tick, and the place is free.
    bed.step();
    const before = bed.children.length;
    // The frame's answer leaves the first of the card's sites out (a solid stands on it); what is promised
    // after it holds no such site and is answered whole.
    const asked = lend(bed, (sites) => sites.slice(1), all3);
    const at = start(bed, HEADING);
    const sent = asked.find((a) => a.word === 'births')!.sent;
    expect(sent.length).toBeGreaterThan(1);
    expect(circles(bed)).toEqual([sent[1]!]);
    runOut(bed, at);
    expect(places(bed.children.slice(before))).toEqual([sent[1]!]);
  }, LIMIT_MS);

  it('the circles are laid on the promise\'s answer and not on what was sent: a promise of one site of the batch, one circle and one birth', () => {
    const bed = made();
    const asked = lend(bed, all3, (sites) => sites.slice(0, 1));
    const at = start(bed, HEADING);
    const promised = asked.find((a) => a.word === 'promise')!;
    expect(promised.sent.length).toBe(n('batch'));
    expect(circles(bed)).toEqual(promised.said);
    expect(promised.said.length).toBe(1);
    runOut(bed, at);
    expect(places(bed.children)).toEqual(promised.said);
  }, LIMIT_MS);

  it('`births` answers none: the card does not begin, and nothing is promised (BUILD-53, 10 a)', () => {
    const bed = made();
    const asked = lend(bed, () => []);
    const bag = bed.bag();
    const at = bed.cards.findIndex((c) => c.heading === HEADING);
    bag.cds = bag.cds.map((_, i) => (i === at ? 0 : NEVER));
    bed.step();
    expect(asked.some((a) => a.word === 'births')).toBe(true);
    expect(bag.card).toBe(-1);
    expect(bed.hazards().length).toBe(0);
    expect(asked.some((a) => a.word === 'promise')).toBe(false);
    // The frame has room again: the card begins.
    lend(bed, all3);
    bed.step();
    expect(bag.card).toBe(at);
  }, LIMIT_MS);
});
