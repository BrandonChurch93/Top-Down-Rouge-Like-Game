// M9 (the gate's seam, GATE2): a card whose plan line names a ground mark lays it before the hit, a card set
// to none lays none. Every card of the hands of this folder is played once in the hands' bed, all the hands
// together, and every card of the module's own code (a Swarmer's, a Pack Flanker's, a Heavy Shieldbearer's)
// once in the real module (driver.ts); what each lays is held against the plan's side.
// A GROUND MARK is a hazard first seen in its tell that is no neutral cue; a neutral cue (a birth circle, a
// rally's outline, a dead fuse's spark, a pool's reservation) carries `own.effect: 'none'` and is no mark
// (the plan's "No danger mark", "Neutral broken spawn circles", "Both are harmless").
// THE PLAN'S SIDE is the data's list card by card (pipeline/GROUND-MARKS.tsv, read as the attack cards of
// src/data/index: attackCardLaysMark, for a regular or not).
import { describe, expect, it } from 'vitest';
import type { Enemy, EnemyForm, Vec } from '../../../src/sim/contract/index';
import { attackCardLaysMark, enemyCardNumber, enemyCards } from '../../../src/data/index';
import { HANDS } from '../../../src/sim/enemies/hands';
import { bodyDef, bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { hazardsOf, makeBed } from './driver';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const mid = (heading: string): number => (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2;
const ORIGIN: Vec = { x: 0, y: 0 };

interface Play {
  heading: string;
  form: EnemyForm;
  /** Lay the scene: the rider, the body that plays the card, whatever the card needs beside it. */
  lay: (bed: HandBed, heading: string) => Enemy | null;
  /** True for a card played by a death: the body is killed on the first tick. */
  onDeath?: boolean;
  /** A card of the module's own code: the body that plays it, in the real module. */
  own?: { land: string; name: string };
  /**
   * A land rule's card (ENEMIES-behaviours.md l.505): it has no tell of a body's; the body plays the card
   * of its own that the rule rides on, and what the rule lays on the ground is what is counted.
   */
  rides?: string;
}

/** The module's own cards lay nothing through the hands' bed. */
const none = (): null => null;

const body = (land: string, name: string, at: (h: string) => Vec, rider: (h: string) => Vec = () => ORIGIN) => (form: EnemyForm) => (bed: HandBed, heading: string): Enemy => {
  bed.rider(rider(heading));
  return bed.put(land, name, form, at(heading));
};

const shooter = body('LA1', 'Brigand Crossbowman', (h) => ({ x: mid(h), y: 0 }));
const toad = body('LA3', 'Venom Toad', () => ({ x: mid('Single Bolt, Skirmisher'), y: 0 }));
const sapper = body('LA1', 'Siege Sapper', () => ({ x: num('Lit Fuse, Sapper', 'range_L'), y: 0 }));
const rammer = body('LA1', 'Battering Rammer', () => ORIGIN, (h) => ({ x: mid(h), y: 0 }));
const wraith = body('LA4', 'Sand Wraith', () => ORIGIN, () => ({ x: num('Shell Snap, Splitter', 'range_L') / 2, y: 0 }));
const hexer = body('LA2', 'Coven Hexer', () => ORIGIN, (h) => ({ x: mid(h), y: 0 }));
const weaver = body('LA7', 'Ring-Weaver', () => ORIGIN, (h) => ({ x: mid(h), y: 0 }));
const gargoyle = body('LA1', 'Rookery Gargoyle', () => ORIGIN, (h) => ({ x: mid(h), y: 0 }));
const creeper = body('LA2', 'Root Creeper', () => ORIGIN, (h) => ({ x: (num(h, 'digFrom_L') + num(h, 'digTo_L')) / 2, y: 0 }));
const looter = body('LA1', 'Camp Looter', () => ORIGIN, (h) => ({ x: 0 - num(h, 'range_L') / 2, y: 0 }));
const herald = (form: EnemyForm) => (bed: HandBed, heading: string): Enemy => {
  bed.rider({ x: 0, y: num(heading, 'range_L') * 3 });
  const e = bed.put('LA1', 'Warhorn Herald', form, ORIGIN);
  bed.put('LA1', 'Boar Raider', 'regular', { x: num(heading, 'range_L') / 2, y: 0 });
  return e;
};
/** A flock outside the left edge of the view, heading right (the event: no body of its own lays the lane). */
const flock = (bed: HandBed): null => {
  const { state, data } = bed;
  for (const file of [-1, 0, 1]) {
    const crow = bed.put('LA1', 'Carrion Crow-Swarm', 'event', ORIGIN);
    crow.pos = { x: state.view.x - state.view.w / 2 - data.number('spawn_ring_margin_L'), y: file * crow.radius * 2 };
    crow.prev = { ...crow.pos };
    crow.vel = { x: 1, y: 0 };
  }
  bed.rider({ x: 0, y: state.view.h });
  return null;
};

const PLAYS: readonly Play[] = [
  { heading: 'Single Bolt, Skirmisher', form: 'regular', lay: shooter('regular') },
  { heading: 'Fan Shot, elite Skirmisher', form: 'elite', lay: shooter('elite') },
  { heading: 'Acid Glob and Puddle, LA3 Venom Toad', form: 'regular', lay: toad('regular') },
  { heading: 'Lit Fuse, Sapper', form: 'regular', lay: sapper('regular') },
  { heading: 'Deep Fuse, elite Sapper', form: 'elite', lay: sapper('elite') },
  { heading: 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast', form: 'regular', lay: sapper('regular'), onDeath: true },
  { heading: 'Ram, Telegraphed Charger', form: 'regular', lay: rammer('regular') },
  { heading: 'Turnback Ram, elite Telegraphed Charger', form: 'elite', lay: rammer('elite') },
  { heading: 'Shell Snap, Splitter', form: 'regular', lay: wraith('regular') },
  { heading: 'Elite Shell Snap, elite Splitter', form: 'elite', lay: wraith('elite') },
  { heading: 'Split, Splitter on death', form: 'regular', lay: wraith('regular'), onDeath: true },
  { heading: 'Backlog Brood, elite Splitter on death', form: 'elite', lay: wraith('elite'), onDeath: true },
  { heading: 'Raise, Summoner', form: 'regular', lay: hexer('regular') },
  { heading: 'Rank Raise, elite Summoner', form: 'elite', lay: hexer('elite') },
  { heading: 'Fairy-ring Raise, LA7 Ring-Weaver', form: 'regular', lay: weaver('regular') },
  { heading: 'Fairy-ring Rank Raise, LA7 elite Summoner', form: 'elite', lay: weaver('elite') },
  { heading: 'Rally, War Banner', form: 'regular', lay: herald('regular') },
  { heading: 'Marching Rally, elite War Banner', form: 'elite', lay: herald('elite') },
  { heading: 'Dive, Flier', form: 'regular', lay: gargoyle('regular') },
  { heading: 'Echo Dive, elite Flier', form: 'elite', lay: gargoyle('elite') },
  { heading: 'Erupt, Burrower', form: 'regular', lay: creeper('regular') },
  { heading: 'Double Break, elite Burrower', form: 'elite', lay: creeper('elite') },
  { heading: 'Back Kick, Plunderer', form: 'regular', lay: looter('regular') },
  { heading: 'Crow Sweep, Carrion Crow-Swarm event only', form: 'event', lay: flock },
  { heading: 'Hook, Swarmer', form: 'regular', lay: none, own: { land: 'LA1', name: 'Boar Raider' } },
  { heading: 'Raking Pair, elite Swarmer', form: 'elite', lay: none, own: { land: 'LA1', name: 'Boar Raider' } },
  { heading: 'Cut-in, Pack Flanker', form: 'regular', lay: none, own: { land: 'LA1', name: 'Gargoyle Hound' } },
  { heading: 'Crossing Pair, elite Pack Flanker', form: 'elite', lay: none, own: { land: 'LA1', name: 'Gargoyle Hound' } },
  { heading: 'Shield Shove, Heavy Shieldbearer', form: 'regular', lay: none, own: { land: 'LA1', name: 'Ogre-Knight' } },
  { heading: 'Braced Shove, elite Heavy Shieldbearer', form: 'elite', lay: none, own: { land: 'LA1', name: 'Ogre-Knight' } },
  { heading: 'Briar Snags, LA2 Swarmer, Skirmisher and Splitter', form: 'regular', lay: none, own: { land: 'LA2', name: 'Briar Thrall' }, rides: 'Hook' },
  { heading: 'Cinder Fall, LA6 Flanker, Heavy Shieldbearer and Charger', form: 'regular', lay: none, own: { land: 'LA6', name: 'Hellhound' }, onDeath: true },
];

/** The cards of the nine behaviours and the event that no hand plays yet. */
const NOT_BUILT: readonly string[] = [];

/** The plan's side: the data's attack cards (DV15). */
function planHasMark(heading: string, form: EnemyForm): boolean {
  return attackCardLaysMark('behaviours', heading, form === 'regular');
}

/**
 * The list's side (pipeline/GROUND-MARKS.tsv, the cell `mark`: the gate's count, the tools agent's mail of
 * Dec 3, 2026, 7:50 AM MT): true for a card whose plan line names a ground mark for any form. Six cards of
 * the set name one that a regular does not lay ("No ground mark for a regular", LR467 (1): Hook, Cut-in,
 * Shield Shove, Single Bolt, Shell Snap, Back Kick): the list counts each with a ground mark.
 */
function listNamesMark(heading: string): boolean {
  return attackCardLaysMark('behaviours', heading, false);
}

interface Laid { marks: number; before: boolean; hits: number; neutral: number }

/** Play a land rule's card that a death plays, in the real module: the body is killed by the module's own kill where it stands. */
function playOwnDeath(p: Play, id: ReturnType<typeof bodyId>): Laid {
  const bed = makeBed();
  const attack = p.heading.split(',')[0]!.trim();
  const rider = bed.state.rider.pos;
  bed.step();
  const e = bed.put(id, p.form, { x: rider.x + bed.state.view.w / 4, y: rider.y });
  bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
  const first = new Map<number, { phase: string; tick: number; liveAt: number; raw: number; patch: boolean }>();
  const note = (): void => {
    for (const h of hazardsOf(bed, e)) {
      if (h.attack === attack && !first.has(h.id)) first.set(h.id, { phase: h.phase, tick: bed.state.clock.tick, liveAt: h.liveAt, raw: h.raw ?? 0, patch: h.effect !== undefined });
    }
  };
  note();
  bed.step(bed.ctx.ticks(enemyCardNumber(p.heading, 'Tell', 'time_s') + enemyCardNumber(p.heading, 'Strike', 'time_s')) + 1, note);
  const seen = [...first.values()];
  const marks = seen.filter((s) => s.phase === 'tell' && !s.patch);
  return { marks: marks.length, before: marks.every((s) => s.liveAt > s.tick), hits: seen.filter((s) => s.raw > 0).length, neutral: seen.filter((s) => s.patch).length };
}

/** Play a card of the module's own code once in the real module: the same count, of the hazards of its body. */
function playOwn(p: Play, own: { land: string; name: string }): Laid {
  const bed = makeBed();
  const attack = p.heading.split(',')[0]!.trim();
  const id = bodyId(bed.data, own.land, own.name);
  if (p.onDeath) return playOwnDeath(p, id);
  const card = bodyDef(bed.data, id, p.form).cards.find((c) => c.name === (p.rides ?? attack));
  if (!card) throw new Error(`The module reads no card "${p.rides ?? attack}" for ${own.name} as ${p.form}`);
  // Where the card's "When" holds: the middle of its range, before the rider.
  const rider = bed.state.rider.pos;
  const e = bed.put(id, p.form, { x: rider.x + (card.minL + card.rangeL) / 2, y: rider.y });
  // A patch that hurts nothing (Hazard.effect: a slow) is no danger mark: it is counted with the neutral cues.
  const first = new Map<number, { phase: string; tick: number; liveAt: number; raw: number; patch: boolean }>();
  const whole = bed.data.number('arrival_grace_s') + (card.pair ? 2 : 1) * (card.tellS + card.strikeS + card.recoveryS);
  bed.step(bed.ctx.ticks(whole) + 1, () => {
    for (const h of hazardsOf(bed, e)) {
      if (h.attack === attack && !first.has(h.id)) first.set(h.id, { phase: h.phase, tick: bed.state.clock.tick, liveAt: h.liveAt, raw: h.raw ?? 0, patch: h.effect !== undefined });
    }
  });
  const seen = [...first.values()];
  const marks = seen.filter((s) => s.phase === 'tell' && !s.patch);
  return { marks: marks.length, before: marks.every((s) => s.liveAt > s.tick), hits: seen.filter((s) => s.raw > 0).length, neutral: seen.filter((s) => s.patch).length };
}

/** Play a card once: the marks it lays in a tell, whether each stood a tick or more before it could hurt, and the hazards that could hurt. */
function play(p: Play): Laid {
  if (p.own) return playOwn(p, p.own);
  const bed = makeHandBed(HANDS.map((h) => h.hand));
  const e = p.lay(bed, p.heading);
  if (p.onDeath && e) {
    bed.step();
    bed.kill(e);
  }
  bed.until(() => false);
  const attack = p.heading.split(',')[0]!.trim();
  const seen = [...bed.seen.values()].filter((s) => s.hazard.attack === attack);
  const marks = seen.filter((s) => s.phase === 'tell' && s.hazard.own['effect'] !== 'none');
  const neutral = seen.filter((s) => s.hazard.own['effect'] === 'none');
  return { marks: marks.length, before: marks.every((s) => s.hazard.liveAt > s.tick), hits: seen.filter((s) => (s.hazard.raw ?? 0) > 0 && s.hazard.own['effect'] !== 'none').length, neutral: neutral.length };
}

describe('M9: a card lays the ground mark its plan line names before the hit, and none where it says none', () => {
  const laid = new Map<string, Laid>();
  for (const p of PLAYS) {
    it(`M9: ${p.heading.split(',')[0]} (${p.form}): ${planHasMark(p.heading, p.form) ? 'a mark before the hit' : 'no mark'}`, () => {
      const got = play(p);
      laid.set(p.heading, got);
      if (planHasMark(p.heading, p.form)) {
        expect(got.marks).toBeGreaterThan(0);
        expect(got.before).toBe(true);
      } else {
        // The card was played (a hit, or a harmless cue), and no danger mark lay on the ground.
        expect(got.hits + got.neutral).toBeGreaterThan(0);
        expect(got.marks).toBe(0);
      }
    });
  }

  it('M9: the count of cards with a ground mark and without, each beside the plan\'s', () => {
    const headings = new Set(enemyCards.map((c) => c.heading));
    for (const p of PLAYS) expect(headings.has(p.heading), p.heading).toBe(true);
    for (const h of NOT_BUILT) expect(headings.has(h), h).toBe(true);
    expect(new Set(PLAYS.map((p) => p.heading)).size).toBe(PLAYS.length);
    // By the form played: what was laid beside what the plan's line says of that form.
    const withMark = PLAYS.filter((p) => (laid.get(p.heading)?.marks ?? 0) > 0).length;
    const without = PLAYS.filter((p) => laid.get(p.heading)?.marks === 0).length;
    const planWith = PLAYS.filter((p) => planHasMark(p.heading, p.form)).length;
    expect([withMark, without]).toEqual([planWith, PLAYS.length - planWith]);
    // By the list's cell `mark`, as the gate counts: a card whose line names a mark is one of the cards with
    // a ground mark when its line held in the form played: the mark laid before the hit, or, for a regular's
    // card whose mark the plan gives to an elite, a giant, a boss or a lord alone, none laid by the regular.
    const held = (p: Play): boolean => {
      const got = laid.get(p.heading);
      return got !== undefined && (planHasMark(p.heading, p.form) ? got.marks > 0 && got.before : got.marks === 0);
    };
    const listWith = PLAYS.filter((p) => listNamesMark(p.heading));
    const listWithout = PLAYS.filter((p) => !listNamesMark(p.heading));
    const regularNone = listWith.filter((p) => !planHasMark(p.heading, p.form));
    const cardsWith = listWith.filter(held).length;
    const cardsWithout = listWithout.filter(held).length;
    console.log(`M9: enemies' hands: with a ground mark ${cardsWith} (the list's ${listWith.length}; ${cardsWith - regularNone.filter(held).length} laid it before the hit, ${regularNone.filter(held).length} are a regular's card that lays none as its line says, its mark being an elite's, a giant's, a boss's or a lord's), without ${cardsWithout} (the list's ${listWithout.length}); ${PLAYS.length} cards played (${PLAYS.filter((p) => p.own).length} of them the module's own, in the real module), ${NOT_BUILT.length} not built`);
    expect([cardsWith, cardsWithout]).toEqual([listWith.length, listWithout.length]);
  });
});
