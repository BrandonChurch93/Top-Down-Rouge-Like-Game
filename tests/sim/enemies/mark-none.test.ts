// A regular's strike paints nothing on the ground (ENEMIES-behaviours.md l.81: "No ground mark for a regular
// (LR467 (1)). The wind-up is the warning"; l.40, `attack.<card>.ground_mark_for_regular = none`): on the
// cards the data names so, the hazard of a regular's own blow carries the contract's mark kind 'none' ("no
// mark at all", Hazard.mark, H7); an elite's keeps its mark, laid in its tell; a missile in flight carries
// no mark and is drawn as a shot; a regular's attack that keeps its mark (the Ram, l.40: 2.0 L or more of
// ground travel) is laid in its tell as before. Which card is which is read from the data's cards.
import { describe, expect, it } from 'vitest';
import { attackCard, attackCardForm, attackCardHas, attackCardLaysMark, enemyCards } from '../../../src/data/index';
import type { Enemy, EnemyForm, Hazard, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, cardDef } from '../../../src/sim/enemies/bodies';
import { HANDS } from '../../../src/sim/enemies/hands';
import { num, unmarked } from '../../../src/sim/enemies/reads';
import { hazardsOf, makeBed } from './driver';
import { makeHandBed, spendBurst } from './handbed';
import type { HandBed } from './handbed';

const SET = 'behaviours';
const ORIGIN: Vec = { x: 0, y: 0 };
const nameOf = (heading: string): string => heading.split(',')[0]!.trim();

/** What one hazard of a played card was: its phase when first seen, its mark then, and whether its mark's shape was its shape on every tick. */
interface Seen { phase: Hazard['phase']; tick: number; mark: Hazard['mark']; raw: number; same: boolean; hand?: unknown }

/** The forms of a card that are a missile in flight (the data's form of the card). */
const MISSILES: readonly string[] = ['shot', 'shotPool'];

/** The cards the data names with no ground mark for a regular, that lay nothing at all for one, by missile or not. */
/** The headings the data holds an attack card for. */
const CARDS = enemyCards.map((c) => c.heading).filter((h) => attackCardHas(SET, h));
const NONE = CARDS.filter((h) => attackCard(SET, h).groundMark.regularNone && !attackCardLaysMark(SET, h, true));
const BLOWS = NONE.filter((h) => !MISSILES.includes(attackCardForm(SET, h)));

/** A card of the module's own code, played once in the real module by the body named. */
function playOwn(heading: string, form: EnemyForm, land: string, name: string): Seen[] {
  const bed = makeBed();
  const attack = nameOf(heading);
  const id = bodyId(bed.data, land, name);
  const card = bodyDef(bed.data, id, form).cards.find((c) => c.name === attack);
  if (!card) throw new Error(`The module reads no card "${attack}" for ${name} as ${form}`);
  const rider = bed.state.rider.pos;
  const e = bed.put(id, form, { x: rider.x + (card.minL + card.rangeL) / 2, y: rider.y });
  const seen = new Map<number, Seen>();
  const note = (): void => {
    for (const h of hazardsOf(bed, e)) {
      if (h.attack !== attack) continue;
      const s = seen.get(h.id) ?? { phase: h.phase, tick: bed.state.clock.tick, mark: h.mark ? { ...h.mark } : undefined, raw: h.raw ?? 0, same: true };
      if (h.mark && h.mark.shape !== h.shape) s.same = false;
      seen.set(h.id, s);
    }
  };
  note();
  bed.step(bed.ctx.ticks(bed.data.number('arrival_grace_s') + (card.pair ? 2 : 1) * (card.tellS + card.strikeS + card.recoveryS)) + 1, note);
  return [...seen.values()];
}

/** A hand's card, played once in the hands' bed. */
function playHand(heading: string, lay: (bed: HandBed) => Enemy): Seen[] {
  const bed = makeHandBed(HANDS.map((h) => h.hand));
  lay(bed);
  bed.until(() => false);
  const attack = nameOf(heading);
  return [...bed.seen.values()].filter((s) => s.hazard.attack === attack)
    .map((s) => ({ phase: s.phase, tick: s.tick, mark: s.hazard.mark, raw: s.hazard.raw ?? 0, same: !s.hazard.mark || JSON.stringify(s.hazard.mark.shape) === JSON.stringify(s.hazard.shape), hand: s.hazard.own?.['hand'] }));
}

const wraith = (form: EnemyForm) => (bed: HandBed): Enemy => {
  bed.rider({ x: num('Shell Snap, Splitter', 'range_L') / 2, y: 0 });
  return bed.put('LA4', 'Sand Wraith', form, ORIGIN);
};
const looter = (form: EnemyForm) => (bed: HandBed): Enemy => {
  bed.rider({ x: 0 - num('Back Kick, Plunderer', 'range_L') / 2, y: 0 });
  const e = bed.put('LA1', 'Camp Looter', form, ORIGIN);
  // Its burst spent: a body in a Sprint burst kicks at no one (ENEMIES-behaviours.md l.492).
  spendBurst(bed, e);
  return e;
};
const shooter = (land: string, name: string, heading: string) => (bed: HandBed): Enemy => {
  bed.rider(ORIGIN);
  return bed.put(land, name, 'regular', { x: (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2, y: 0 });
};
const rammer = (bed: HandBed): Enemy => {
  const h = 'Ram, Telegraphed Charger';
  bed.rider({ x: (num(h, 'rangeFrom_L') + num(h, 'range_L')) / 2, y: 0 });
  return bed.put('LA1', 'Battering Rammer', 'regular', ORIGIN);
};

/** The five own blows of a regular, each by the body that plays it. */
const PLAYED: Record<string, (form: EnemyForm) => Seen[]> = {
  'Hook, Swarmer': (form) => playOwn('Hook, Swarmer', form, 'LA1', 'Boar Raider'),
  'Cut-in, Pack Flanker': (form) => playOwn('Cut-in, Pack Flanker', form, 'LA1', 'Gargoyle Hound'),
  'Shield Shove, Heavy Shieldbearer': (form) => playOwn('Shield Shove, Heavy Shieldbearer', form, 'LA1', 'Ogre-Knight'),
  'Shell Snap, Splitter': (form) => playHand('Shell Snap, Splitter', wraith(form)),
  'Back Kick, Plunderer': (form) => playHand('Back Kick, Plunderer', looter(form)),
};

/** The cards of the module's own code among the five. */
const OWN: readonly string[] = ['Hook, Swarmer', 'Cut-in, Pack Flanker', 'Shield Shove, Heavy Shieldbearer'];

/** The elite of each body, on its own card. */
const ELITES: Record<string, () => Seen[]> = {
  'Raking Pair, elite Swarmer': () => playOwn('Raking Pair, elite Swarmer', 'elite', 'LA1', 'Boar Raider'),
  'Crossing Pair, elite Pack Flanker': () => playOwn('Crossing Pair, elite Pack Flanker', 'elite', 'LA1', 'Gargoyle Hound'),
  'Braced Shove, elite Heavy Shieldbearer': () => playOwn('Braced Shove, elite Heavy Shieldbearer', 'elite', 'LA1', 'Ogre-Knight'),
  'Elite Shell Snap, elite Splitter': () => playHand('Elite Shell Snap, elite Splitter', wraith('elite')),
};

/** The elites' cards whose mark is a rectangle, and the family of each (the Crossing Pair's lane is of way A: the contract's word chevrons, chevrons.test.ts). */
const RECTANGLES: Record<string, string> = { 'Crossing Pair, elite Pack Flanker': 'chevrons', 'Elite Shell Snap, elite Splitter': 'clamp' };

describe('a regular\'s strike paints no ground mark: mark kind none on its own blows (l.81, l.40)', () => {
  it('the data names the own blows of a regular that lay nothing, and each is played here', () => {
    expect(BLOWS.length).toBeGreaterThan(0);
    expect([...BLOWS].sort()).toEqual(Object.keys(PLAYED).sort());
  });

  for (const heading of Object.keys(PLAYED)) {
    it(`${nameOf(heading)}, a regular: no hazard in its tell, and its strike's hazard carries mark kind none`, () => {
      const seen = PLAYED[heading]!('regular');
      expect(seen.filter((s) => s.raw > 0).length).toBeGreaterThan(0);
      for (const s of seen) {
        expect(s.phase).toBe('live');
        expect(s.mark?.kind).toBe('none');
        // The mark is laid on the tick the strike is, and its shape is the hazard's own on every tick (a lane moves).
        expect(s.mark?.from).toBe(s.tick);
        expect(s.same).toBe(true);
      }
    });
  }

  it('Hook, a body of an event: a regular too, mark kind none', () => {
    const seen = playOwn('Hook, Swarmer', 'event', 'LA1', 'Boar Raider');
    expect(seen.filter((s) => s.raw > 0).length).toBeGreaterThan(0);
    for (const s of seen) expect([s.phase, s.mark?.kind]).toEqual(['live', 'none']);
  });

  // The stronger forms keep their marks (l.40: "each of those cards keeps its mark shape as the mark when an
  // elite, a giant, a boss or a lord uses the move"): read as no regular, each of the five cards lays its
  // mark in its tell; and the elite of each body plays its own card with its mark, laid in its tell.
  it('each of the five cards, read for a form that is no regular, lays its mark', () => {
    for (const heading of BLOWS) {
      expect(attackCardLaysMark(SET, heading, false), heading).toBe(true);
      const card = enemyCards.find((c) => c.heading === heading)!;
      const role = heading.split(',')[1]!.trim();
      if (!OWN.includes(heading)) continue;
      expect(cardDef(card, role, false).mark, heading).toBe(true);
      expect(cardDef(card, role, true).mark, heading).toBe(false);
    }
  });

  // Written where the next hand meets it (the lead, Dec 6, 2026, 5:41 PM MT; nothing built in src): bodyDef
  // reads every form that is no elite as a regular, so a body of the form giant that came through it would
  // lay no mark. No giant does today: the boss's module adds its giants itself and plays its own cards
  // (src/sim/boss/index.ts, addEnemy with the owner boss; kit.ts, the Giant Shield Shove), read and not tested.
  it.todo('ENEMIES-behaviours.md l.169: a body of the form giant with the Shield Shove lays the cone of l.169 as its mark, if a giant ever comes through bodyDef');

  for (const [heading, play] of Object.entries(ELITES)) {
    it(`${nameOf(heading)}, an elite's card: its mark is laid in its tell and is no kind none`, () => {
      expect(attackCardLaysMark(SET, heading, false)).toBe(true);
      const seen = play();
      expect(seen.length).toBeGreaterThan(0);
      for (const s of seen) {
        expect(s.phase).toBe('tell');
        // A fan's mark is its own shape (no mark written); a lane's and a box's is the card's rectangle
        // (BUILD-36; card-marks.test.ts), of its own family.
        if (heading in RECTANGLES) expect([s.mark?.kind, s.mark?.shape.kind]).toEqual([RECTANGLES[heading], 'box']);
        else expect(s.mark).toBeUndefined();
      }
    });
  }

  it('the read: kind none where the data\'s card lays nothing for the body, nothing where it lays a mark', () => {
    const shape = { kind: 'circle' as const, x: 0, y: 0, r: 1 };
    for (const heading of CARDS) {
      for (const regular of [true, false]) {
        const got = unmarked(heading, regular, shape, 0);
        if (attackCardLaysMark(SET, heading, regular)) expect(got, heading).toBeNull();
        else expect(got, heading).toEqual({ kind: 'none', shape, from: 0 });
      }
    }
    for (const heading of BLOWS) {
      expect(unmarked(heading, true, shape, 0)?.kind, heading).toBe('none');
      expect(unmarked(heading, false, shape, 0), heading).toBeNull();
    }
  });

  it('a missile in flight carries no mark at all: the Single Bolt and the Acid Glob of a regular', () => {
    const bolt = 'Single Bolt, Skirmisher';
    const glob = 'Acid Glob and Puddle, LA3 Venom Toad';
    for (const h of [bolt, glob]) {
      expect(attackCard(SET, h).groundMark.regularNone, h).toBe(true);
      expect(MISSILES, h).toContain(attackCardForm(SET, h));
    }
    const shots = [...playHand(bolt, shooter('LA1', 'Brigand Crossbowman', bolt)), ...playHand(glob, shooter('LA3', 'Venom Toad', bolt))];
    expect(shots.filter((s) => s.raw > 0).length).toBeGreaterThan(1);
    // The puddle a glob leaves is no missile: it is lingering ground and carries the word 'patch' (the
    // lead's rulings of Dec 5, 2026, 7:12 and 7:14 AM MT; patch-word.test.ts holds the word itself).
    const flights = shots.filter((s) => s.hand !== 'skirmisher.pool');
    const pools = shots.filter((s) => s.hand === 'skirmisher.pool');
    expect(flights.length).toBeGreaterThan(1);
    expect(pools.length).toBeGreaterThan(0);
    for (const s of flights) expect(s.mark).toBeUndefined();
    for (const s of pools) expect(s.mark?.kind).toBe('patch');
  });

  it('a regular\'s attack that keeps its ground mark keeps it: the Ram\'s lane is laid in its tell, with no kind none', () => {
    const ram = 'Ram, Telegraphed Charger';
    expect(attackCard(SET, ram).groundMark.regularNone).toBe(false);
    expect(attackCardLaysMark(SET, ram, true)).toBe(true);
    const seen = playHand(ram, rammer);
    expect(seen.length).toBeGreaterThan(0);
    for (const s of seen) {
      expect(s.phase).toBe('tell');
      // The lane's mark is its card's rectangle (BUILD-36), of the lanes' family, never the kind none.
      expect(s.mark?.kind).toBe('lane');
      expect(s.mark?.shape.kind).toBe('box');
    }
  });
});
