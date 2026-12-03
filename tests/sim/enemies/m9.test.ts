// M9 (the gate's seam, GATE2): a card whose plan line names a ground mark lays it before the hit, a card set
// to none lays none. Every card of the hands of this folder is played once in the hands' bed, all the hands
// together, and what it lays is held against the plan's side.
// THE PLAN'S SIDE IS A STAND-IN until the data lays pipeline/GROUND-MARKS.tsv (the list card by card, each
// beside the plan line that names its mark or says none): today a card is `none` when its Tell opens with
// "No ground mark" and a regular body plays it (ENEMIES-behaviours.md l.243, l.318, l.493), and has a mark
// otherwise, the neutral marks among them (a birth circle, a rally's outline, a dead fuse's spark).
import { describe, expect, it } from 'vitest';
import type { Enemy, EnemyForm, Vec } from '../../../src/sim/contract/index';
import { enemyCards } from '../../../src/data/index';
import { HANDS } from '../../../src/sim/enemies/hands';
import { cardOf, num } from '../../../src/sim/enemies/reads';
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
}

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
];

/** The cards of the nine behaviours and the event that no hand plays yet. */
const NOT_BUILT: readonly string[] = [];

/** The plan's side (the stand-in of this file's head). */
function planHasMark(heading: string, form: EnemyForm): boolean {
  const tell = cardOf(heading).fields['Tell']?.raw ?? '';
  return !(form === 'regular' && tell.startsWith('No ground mark'));
}

interface Laid { marks: number; before: boolean; hits: number }

/** Play a card once: the marks it lays in a tell, whether each stood a tick or more before it could hurt, and the hazards that could hurt. */
function play(p: Play): Laid {
  const bed = makeHandBed(HANDS.map((h) => h.hand));
  const e = p.lay(bed, p.heading);
  if (p.onDeath && e) {
    bed.step();
    bed.kill(e);
  }
  bed.until(() => false);
  const attack = p.heading.split(',')[0]!.trim();
  const seen = [...bed.seen.values()].filter((s) => s.hazard.attack === attack);
  const marks = seen.filter((s) => s.phase === 'tell');
  return { marks: marks.length, before: marks.every((s) => s.hazard.liveAt > s.tick), hits: seen.filter((s) => (s.hazard.raw ?? 0) > 0 && s.hazard.own['effect'] !== 'none').length };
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
        // The hit is there, and nothing on the ground gave it away.
        expect(got.hits).toBeGreaterThan(0);
        expect(got.marks).toBe(0);
      }
    });
  }

  it('M9: Acid Glob and Puddle (regular): the pool\'s ring is laid before the pool can hurt', () => {
    // The Toad's glob has no mark (the row above); the pool it leaves is the land rule's deposit, a hazard
    // of its own name with a tell of its own (ENEMIES-behaviours.md l.266: "lock a solid Landing ring ...
    // fill inward for 0.60 s ... No rider damage during the puddle tell").
    const bed = makeHandBed(HANDS.map((h) => h.hand));
    toad('regular')(bed, 'Acid Glob and Puddle, LA3 Venom Toad');
    const ring = (): boolean => bed.state.hazards.some((h) => h.shape.kind === 'circle' && h.shape.r > 0);
    expect(bed.until(ring)).toBe(true);
    const pool = bed.state.hazards.find((h) => h.shape.kind === 'circle' && h.shape.r > 0)!;
    expect(pool.phase).toBe('tell');
    expect(pool.liveAt).toBe(bed.state.clock.tick + bed.ctx.ticks(num('Acid Glob and Puddle, LA3 Venom Toad', 'poolTell_s')));
    const before = bed.touches.length;
    bed.step(pool.liveAt - bed.state.clock.tick - 1);
    expect(bed.touches.length).toBe(before);
    bed.step();
    expect(bed.touches.length).toBe(before + 1);
    expect(bed.touches[before]!.id).toBe(pool.id);
  });

  it('M9: the count of cards with a ground mark and without, each beside the plan\'s', () => {
    const headings = new Set(enemyCards.map((c) => c.heading));
    for (const p of PLAYS) expect(headings.has(p.heading), p.heading).toBe(true);
    for (const h of NOT_BUILT) expect(headings.has(h), h).toBe(true);
    expect(new Set(PLAYS.map((p) => p.heading)).size).toBe(PLAYS.length);
    const withMark = PLAYS.filter((p) => (laid.get(p.heading)?.marks ?? 0) > 0).length;
    const without = PLAYS.filter((p) => laid.get(p.heading)?.marks === 0).length;
    const planWith = PLAYS.filter((p) => planHasMark(p.heading, p.form)).length;
    const planWithout = PLAYS.length - planWith;
    console.log(`M9: enemies' hands: with a ground mark ${withMark} (the plan's ${planWith}), without ${without} (the plan's ${planWithout}); ${PLAYS.length} cards played, ${NOT_BUILT.length} not built; the plan's side is a stand-in until pipeline/GROUND-MARKS.tsv`);
    expect([withMark, without]).toEqual([planWith, planWithout]);
  });
});
