// M9 (the gate's seam, GATE2): a card whose plan line names a ground mark lays it before the hit, a card set
// to none lays none. Every card of the hands of this folder is played once in the hands' bed, all the hands
// together, and every card of the module's own code (a Swarmer's, a Pack Flanker's, a Heavy Shieldbearer's)
// once in the real module (driver.ts); what each lays is held against the plan's side.
// A GROUND MARK is a hazard first seen in its tell that is no neutral cue; a neutral cue (a birth circle, a
// rally's outline, a dead fuse's spark, a pool's reservation) carries `own.effect: 'none'` and is no mark
// (the plan's "No danger mark", "Neutral broken spawn circles", "Both are harmless").
// THE PLAN'S SIDE is the data's list card by card (pipeline/GROUND-MARKS.tsv, read as the attack cards of
// src/data/index: attackCardLaysMark) as soon as this tree holds it. Until then it is a STAND-IN: a card has
// a mark when its Tell names one of the plan's mark terms; for a regular whose Tell opens "No ground mark"
// only the terms outside the sentence of the stronger forms count (the Toad's pool keeps its Landing ring).
import { describe, expect, it } from 'vitest';
import type { Enemy, EnemyForm, Vec } from '../../../src/sim/contract/index';
import * as dataIndex from '../../../src/data/index';
import { enemyCards } from '../../../src/data/index';
import { HANDS } from '../../../src/sim/enemies/hands';
import { bodyDef, bodyId } from '../../../src/sim/enemies/index';
import { cardOf, num } from '../../../src/sim/enemies/reads';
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
];

/** The cards of the nine behaviours and the event that no hand plays yet. */
const NOT_BUILT: readonly string[] = [];

/** The data's own answer, once the attack cards are on this tree (DV15). */
const fromData = (dataIndex as unknown as Record<string, unknown>)['attackCardLaysMark'] as ((set: string, card: string, forRegular?: boolean) => boolean) | undefined;

/** The plan's terms for a danger mark on the ground and the code of their family of looks (ENEMIES-behaviours.md l.40, l.217; the stand-in's alone). */
const TERMS = ['Bolt line', 'Charge lane', 'Clamp box', 'Cone', 'Fissure strip', 'Landing ring', 'Shockwave ring', 'Stampede lane', 'FX6-'];

/** The plan's side: the data's, else the stand-in of this file's head. */
function planHasMark(heading: string, form: EnemyForm): boolean {
  if (fromData) return fromData('behaviours', heading, form === 'regular');
  const tell = cardOf(heading).fields['Tell']?.raw ?? '';
  const names = (text: string): boolean => TERMS.some((t) => text.includes(t));
  if (!(form === 'regular' && tell.startsWith('No ground mark'))) return names(tell);
  return tell.split('. ').slice(1).some((sentence) => !sentence.startsWith('Mark when an elite') && names(sentence));
}

interface Laid { marks: number; before: boolean; hits: number; neutral: number }

/** Play a card of the module's own code once in the real module: the same count, of the hazards of its body. */
function playOwn(p: Play, own: { land: string; name: string }): Laid {
  const bed = makeBed();
  const attack = p.heading.split(',')[0]!.trim();
  const id = bodyId(bed.data, own.land, own.name);
  const card = bodyDef(bed.data, id, p.form).cards.find((c) => c.name === attack);
  if (!card) throw new Error(`The module reads no card "${attack}" for ${own.name} as ${p.form}`);
  // Where the card's "When" holds: the middle of its range, before the rider.
  const rider = bed.state.rider.pos;
  const e = bed.put(id, p.form, { x: rider.x + (card.minL + card.rangeL) / 2, y: rider.y });
  const first = new Map<number, { phase: string; tick: number; liveAt: number; raw: number }>();
  const whole = bed.data.number('arrival_grace_s') + (card.pair ? 2 : 1) * (card.tellS + card.strikeS + card.recoveryS);
  bed.step(bed.ctx.ticks(whole) + 1, () => {
    for (const h of hazardsOf(bed, e)) {
      if (h.attack === attack && !first.has(h.id)) first.set(h.id, { phase: h.phase, tick: bed.state.clock.tick, liveAt: h.liveAt, raw: h.raw ?? 0 });
    }
  });
  const seen = [...first.values()];
  const marks = seen.filter((s) => s.phase === 'tell');
  return { marks: marks.length, before: marks.every((s) => s.liveAt > s.tick), hits: seen.filter((s) => s.raw > 0).length, neutral: 0 };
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
    const withMark = PLAYS.filter((p) => (laid.get(p.heading)?.marks ?? 0) > 0).length;
    const without = PLAYS.filter((p) => laid.get(p.heading)?.marks === 0).length;
    const planWith = PLAYS.filter((p) => planHasMark(p.heading, p.form)).length;
    const planWithout = PLAYS.length - planWith;
    console.log(`M9: enemies' hands: with a ground mark ${withMark} (the plan's ${planWith}), without ${without} (the plan's ${planWithout}); ${PLAYS.length} cards played (${PLAYS.filter((p) => p.own).length} of them the module's own, in the real module), ${NOT_BUILT.length} not built; the plan's side is ${fromData ? 'the data\'s attack cards' : 'a stand-in until the attack cards of pipeline/GROUND-MARKS'}.tsv`);
    expect([withMark, without]).toEqual([planWith, planWithout]);
  });
});
