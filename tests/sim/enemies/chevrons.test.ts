// The word of a lane whose tell is the plan's way A, travelling chevrons (the lead's row of Dec 5, 2026,
// 8:05 PM MT; the contract's word `chevrons`, the last of DANGER_MARK_KINDS, agent/contract-t50 10c65460).
// game-plan/ENEMIES-behaviours.md l.48: "Quick Cut-in when an elite, a giant, a boss or a lord uses it (LR467
// (8); a regular's Cut-in has no ground mark), and Crow Sweep: Charge or Stampede lane | A: travelling
// chevrons, FX6-2/4"; l.49: "Heavy Ram and boss Stampede lanes with a swept fill ... | B: sweeping band,
// FX6-3/5"; l.131, the Cut-in: "Charge lane FX6-2, 0.72 s; two chevrons slide down the line and stop at the
// far rim"; l.142, the Crossing Pair: "Two 0.85 s Charge lanes, FX6-2 chevrons"; l.153, the Giant Cut-in:
// "0.90 s Charge lane, FX6-2 chevrons"; l.206, the Ram: "Charge lane FX6-3, 0.90 s; a bright band advances".
// The maker of the hazard writes the word (src/sim/contract/types.ts, DANGER_MARK_KINDS): 'chevrons' in place
// of 'lane' on a lane of way A, 'lane' on a lane of way B; the shape is a lane's either way.
// No number of the game stands here: the ways and their codes are read from the plan's table, the cards'
// words from the data's cards. The beds are laid at a view of 1 by name (the lead's rule of 7:55 PM MT, (ii)).
import { describe, expect, it, vi } from 'vitest';
import { attackCardForm, attackCardHas, enemyCards, planTable } from '../../../src/data/index';
import type { EnemyCard } from '../../../src/data/index';
import { DANGER_MARK_KINDS } from '../../../src/sim/contract/index';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, cardDef, laneWay } from '../../../src/sim/enemies/bodies';
import { charger } from '../../../src/sim/enemies/charger';
import { keysOf } from '../../../src/sim/enemies/hand';
import { num } from '../../../src/sim/enemies/reads';
import { VIEW_OF_ONE, besideLine, hazardsOf, makeBed } from './driver';
import { pairStartL } from './pair-start';
import { makeHandBed } from './handbed';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 60,000 for one that reads a pack ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the lesser the rule names, for beds laid by hand that ride no level. A limit of
 * the clock only: no rule of the game reads it and no expect is moved.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const SET = 'behaviours';
const LAND = 'LA1';
const HOUND = 'Gargoyle Hound';
const RAMMER = 'Battering Rammer';
const CUT = 'Cut-in, Pack Flanker';
const PAIR = 'Crossing Pair, elite Pack Flanker';
const RAM = 'Ram, Telegraphed Charger';
const TURNBACK = 'Turnback Ram, elite Telegraphed Charger';
/** The contract's word, found in its list and never typed apart from it. */
const WORD = DANGER_MARK_KINDS[DANGER_MARK_KINDS.length - 1]!;

/** The plan's table of the two FX6 ways (ENEMIES-behaviours.md l.46 to l.55). */
const WAYS = (() => {
  const table = planTable('ENEMIES-behaviours').tables.find((t) => t.header.includes('FX6 way'));
  if (!table) throw new Error('The plan holds no table of the FX6 ways');
  const col = table.header.indexOf('FX6 way');
  /** The row whose way names the words, and the FX6 codes it gives ("FX6-2/4": FX6-2 and FX6-4). */
  const row = (words: string): { attack: string; codes: string[] } => {
    const r = table.rows.find((cells) => cells[col]!.includes(words));
    if (!r) throw new Error(`The table of the FX6 ways holds no row of "${words}"`);
    const found = /(FX\d+)-(\d+(?:\/\d+)*)/.exec(r[col]!);
    if (!found) throw new Error(`The row of "${words}" names no FX code`);
    return { attack: r[0]!, codes: found[2]!.split('/').map((n) => `${found[1]}-${n}`) };
  };
  return { a: row('travelling chevrons'), b: row('sweeping band') };
})();

/** The words of a card's ground mark: the field of the mark an elite's use lays where the card holds one, else its Tell. */
function markWords(card: EnemyCard): string {
  const own = Object.keys(card.fields).find((k) => k.startsWith('Mark when'));
  const f = card.fields[own ?? 'Tell'];
  if (!f) throw new Error(`The card "${card.heading}" holds no Tell`);
  return f.raw;
}

/** The lane cards of the behaviours' set, as the data's attack cards name their form: the giants' inherited moves with them. */
const LANES = enemyCards.filter((c) => c.file.endsWith('ENEMIES-behaviours.md') && attackCardHas(SET, c.heading) && attackCardForm(SET, c.heading) === 'lane');

const live = (hs: Hazard[], attack: string): Hazard[] => hs.filter((h) => h.attack === attack && h.phase !== 'spent');

describe('the plan\'s two ways of a lane\'s tell (ENEMIES-behaviours.md l.48, l.49)', () => {
  it('the contract\'s last danger word is the plan\'s word of way A', () => {
    expect(planTable('ENEMIES-behaviours').tables.some((t) => t.rows.some((r) => r.some((c) => c.includes(`travelling ${WORD}`))))).toBe(true);
  });

  it('way A names the Cut-in and way B the Ram, and no FX code stands in both', () => {
    expect(WAYS.a.attack).toContain('Cut-in');
    expect(WAYS.a.attack).not.toContain('Ram');
    expect(WAYS.b.attack).toContain('Ram');
    expect(WAYS.a.codes.length).toBeGreaterThan(0);
    expect(WAYS.b.codes.length).toBeGreaterThan(0);
    expect(WAYS.a.codes.filter((c) => WAYS.b.codes.includes(c))).toEqual([]);
  });

  it('every lane card of the Pack Flanker and of the Charger, the giants\' with them, names a code of one way alone, and its own words agree', () => {
    expect(LANES.map((c) => c.heading)).toEqual(expect.arrayContaining([CUT, PAIR, RAM, TURNBACK]));
    expect(LANES.some((c) => c.heading.startsWith('Giant '))).toBe(true);
    for (const card of LANES) {
      const words = markWords(card);
      const a = WAYS.a.codes.some((c) => words.split(/[^A-Za-z0-9-]+/).includes(c));
      const b = WAYS.b.codes.some((c) => words.split(/[^A-Za-z0-9-]+/).includes(c));
      expect([a, b].filter(Boolean).length, `${card.heading}: "${words}"`).toBe(1);
      // The card's own words: a lane of way A says its chevrons, a lane of way B says none.
      expect(words.includes(WORD), card.heading).toBe(a);
    }
  });
});

describe('the maker reads the way of a lane card from the plan (src/sim/enemies/bodies.ts, laneWay)', () => {
  it('the Cut-in, the Crossing Pair and the Giant Cut-in are of way A; the Ram, the Turnback Ram and the Giant Ram of way B', () => {
    for (const card of LANES) {
      const a = WAYS.a.codes.some((c) => markWords(card).split(/[^A-Za-z0-9-]+/).includes(c));
      expect(laneWay(card), card.heading).toBe(a ? WORD : 'lane');
    }
    const by = (heading: string): string => laneWay(enemyCards.find((c) => c.heading === heading)!);
    expect([by(CUT), by(PAIR), by(RAM), by(TURNBACK)]).toEqual([WORD, WORD, 'lane', 'lane']);
  });

  it('a card of the module says its way: the Crossing Pair and the Cut-in an elite uses, chevrons; a card that is no lane, none', () => {
    const data = makeBed(undefined, VIEW_OF_ONE).data;
    const elite = bodyDef(data, bodyId(data, LAND, HOUND), 'elite').cards;
    const pair = elite.find((c) => c.heading === PAIR)!;
    expect([pair.kind, pair.mark, pair.chevrons]).toEqual(['lane', true, true]);
    const cut = enemyCards.find((c) => c.heading === CUT)!;
    const used = cardDef(cut, 'Pack Flanker', false);
    expect([used.kind, used.mark, used.chevrons]).toEqual(['lane', true, true]);
    // A regular's Cut-in lays no mark at all (l.130): the way is its card's, and nothing is printed.
    const regular = cardDef(cut, 'Pack Flanker', true);
    expect([regular.kind, regular.mark]).toEqual(['lane', false]);
    for (const c of bodyDef(data, bodyId(data, LAND, 'Boar Raider'), 'elite').cards) {
      if (c.kind !== 'lane') expect(c.chevrons, c.heading).toBe(false);
    }
  });
});

describe('Hazard.mark.kind on the lanes of the module (the contract\'s word chevrons)', () => {
  /** Ride a body of the first land's Pack Flanker through its lane card, noting every hazard of it on every tick. */
  function rideHound(form: 'regular' | 'elite', name: string, each: (h: Hazard, e: Enemy) => void): void {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const id = bodyId(bed.data, LAND, HOUND);
    const card = bodyDef(bed.data, id, form).cards.find((c) => c.name === name)!;
    const rider = bed.state.rider.pos;
    const e = bed.put(id, form, { x: rider.x + (card.minL + card.rangeL) / 2, y: rider.y });
    // A pair is set where its card lets the second cut follow, and held there until its tell begins
    // (./pair-start.ts: begun from the walk of its arrival's grace, the follow-up hung on where that walk
    // ended); the root is lifted on the tell's first tick, which is noted with every other.
    if (card.pair) {
      const at = besideLine(bed.state, e.ai['side'] as number, pairStartL(bed, e));
      e.pos = { ...at };
      e.prev = { ...at };
      e.slowMult = 0;
    }
    const note = (): void => {
      if (card.pair && e.ai['st'] === 'tell') e.slowMult = 1;
      for (const h of live(hazardsOf(bed, e), card.name)) each(h, e);
    };
    note();
    bed.step(bed.ctx.ticks(bed.data.number('arrival_grace_s') + 2 * (card.tellS + card.strikeS + card.recoveryS)) + 1, note);
  }

  it('the Crossing Pair of an elite Pack Flanker: each of its two lanes carries chevrons from the first tick of its tell to the end of its strike, on a lane\'s rectangle', () => {
    const tells = new Set<number>();
    let strikes = 0;
    rideHound('elite', PAIR.split(',')[0]!, (h) => {
      expect(h.mark?.kind, `${h.phase} of the hazard ${h.id}`).toBe(WORD);
      expect(h.mark?.shape.kind).toBe('box');
      if (h.phase === 'tell') tells.add(h.id);
      else strikes += 1;
    });
    // "Two 0.85 s Charge lanes" (l.142): the count is the card's own (the data's `cuts`).
    expect(tells.size).toBe(num(PAIR, 'cuts'));
    expect(strikes).toBeGreaterThan(1);
  });

  it('a regular\'s Cut-in has no ground mark (l.48, l.130): its blow says none, never chevrons and never lane', () => {
    let seen = 0;
    rideHound('regular', CUT.split(',')[0]!, (h) => {
      seen += 1;
      expect(h.phase).not.toBe('tell');
      expect(h.mark?.kind).toBe('none');
    });
    expect(seen).toBeGreaterThan(0);
  });

  for (const [form, heading] of [['regular', RAM], ['elite', TURNBACK]] as const) {
    it(`the Heavy Ram stays way B (l.49): the lane of "${heading}" keeps the word lane`, () => {
      const bed = makeHandBed([charger], undefined, VIEW_OF_ONE);
      bed.rider({ x: (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2, y: 0 });
      const e = bed.put(LAND, RAMMER, form, { x: 0, y: 0 });
      expect(bed.until(() => keysOf(e).st === 'tell')).toBe(true);
      const told = bed.hazardsOf(e);
      expect(told.length).toBeGreaterThan(0);
      for (const h of told) expect(h.mark?.kind).toBe('lane');
    });
  }
});
