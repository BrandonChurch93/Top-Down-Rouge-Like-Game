// A KNIGHT AT THE HOUNDMASTER'S FEET, AND AT THE OBSIDIAN SCARAB-GUARD'S, ON THE REAL LOOP: THE LEVEL EACH FIRST
// COMES ON, WHEN HE COMES, WHAT HE PLAYS, AND THE BODY HITS THE KNIGHT TAKES ON HIM.
// A MEASURE, AND THE PLAN'S OWN LINES HELD.
//
// WHY: ./knight-at-the-feet.test.ts measures on the bed of one elite that five of the sixteen have no card for
// a knight kept nearer than every least range their cards name. The one a player meets first is the
// Houndmaster, the second named elite of Land 1 (game-plan/ENEMIES-elites.md l.64; l.74 Kennel Call "between
// 2.20 and 5.00 L", l.85 Chain-Collar Lash "within 1.20 to 3.40 L"): by the plan's slots
// (game-plan/ENEMIES-behaviours.md l.676 to l.684, "Body per clock slot") Level 1 of a land sends its first
// named elite alone (E1) and Level 2 opens with its second (E2, slot 1). The lead, Dec 9, 2026, 10:52 PM MT:
// "No cure: the game does what the plans lines say; whether a knight may stand inside the least reach of
// every card is the plans question and goes to Brandon with a recommendation." What that review needs and
// no line held: what a knight who rides at him meets on the real loop. This file rides it and says so in
// its log.
//
// THE SECOND OF THIS FILE, the Obsidian Scarab-Guard (game-plan/ENEMIES-elites.md l.230; l.240 Obsidian
// Lance-Charge "within 1.30 to 3.60 L", l.251 Horn-Toss Fissure "within 1.00 to 2.50 L"): by a probe of mine
// of Dec 9, 2026 (work/reports/elites_builder.md, ELITES 59, third; STATED until this file held it) he is the
// one of the five who goes without a card for the bed's plain fighter too, who does not seek his feet. So the
// plan's question is asked of him by any close fighter, not by a knight who knows the ranges alone.
//
// THE BODY HITS (said in the log, held by no expect): what standing on an elite costs the knight. Each of the
// two is of "Hit contact" by his class words (l.67, l.233). A body hit that lands sets the rider's own timer
// (State.rider.contactUntil, "No body hit lands before this tick"; src/sim/rider/index.ts writes it where a
// hit of a body's touch lands and nowhere else in a ride); the watcher counts each rise of it, and of those
// the ones on an asking where the elite's circle lay on the knight's, and where no other body's did.
//
// THE RIDES: for each of the two, the first level of the data that sends him, found by the director's own
// reading of those slots (eliteSlotBodies; on this data LA1.2 and LA4.1), as the app lays a ride of it (the bed's
// start with the level's id and loan), on the real modules, under the bed's guards at every tick, kept
// alive, on the bed's first seed, at a view of 1 BY NAME (ZOOM_NONE: the test is not about the view). Two
// riders: THE KNIGHT AT THE FEET (the bed's fighter, who from the first asking a named elite is on the field
// steers at the nearest such body, round a solid as the bed's riders go round one) and THE FIGHTER as he is.
//
// HELD, of both rides of each: the ride ends by a Clear inside its cap with no fault; the elite comes; and no
// card that names a least range begins with the rider nearer than it (the plan's When; the watcher sees a
// card no sooner than its first tick, and the rider may have ridden since, a stride a tick: that is the
// slack). Of the knight at the feet too: he does come nearer than every least range of the elite's cards. And
// of the plain fighter on the Scarab-Guard's level, which is why that elite is here: he comes nearer than both
// too, unsought (a pin of a seeded ride, held as more than none and no figure: on main 57b00891 it is 1,437
// askings; if a change of the weapons takes the fighter off him, the line says so and is read again).
// SAID IN THE LOG, held by no expect: each named elite that came, the second of the ride it came in, how long
// the rider stood nearer than every least range of his cards, each card he began, and the body hits.
// No number of the game is typed: the level is found, the ranges are read by their keys.
//
// THE THREE OTHERS OF THE KEEPER'S ROW O2550 (the second describe; "three more named elites play one opening
// card and then none to a knight who stands on them, on the real loop: the Elder Briar Witch, the Obsidian
// Scarab-Guard and the Armillary Countess ... a probe of the elites' builder, held by no test, STATED"; the
// lead's rule: "a figure of a builders own probe is STATED until a test holds it"). Each of the three, as the
// Houndmaster above: the first level of the data that sends him, the real modules (createSim, buildModules;
// no guards of the bed: the Houndmaster's rides above are under them), kept alive, the bed's first seed, a
// view of 1 BY NAME, THE KNIGHT AT THE FEET alone, from the level's first step to the tick the elite is
// gone, or to a minute after he came (WATCH_S, a length of the test's own, no number of the game).
// HELD: he comes; the knight does come nearer than every least range of his cards; no card that names a
// least range begins with the rider nearer than it (the plan's When, with the slack named above).
// SAID IN THE LOG, held by no expect (the lead, Dec 9, 2026, 10:52 PM MT: "No cure: the game does what the
// plans lines say"; a count held here would hold a thing the play review may change): each card he began,
// the askings the rider stood at his feet, and those of them on which he played no card.
import { describe, expect, it } from 'vitest';
import { STEER_GRID, ZOOM_NONE, buildModules, createSim, levelId, ticksOf } from '../../../../src/sim/index';
import type { InputBody, LevelData, RunStart, State } from '../../../../src/sim/index';
import { loanAt } from '../../../../src/sim/cards/index';
import { eliteSlotBodies } from '../../../../src/sim/director/index';
import { eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { BED_SEEDS, BODY_L, FightRider, bedRun, clearSteer, data, start } from '../../integration/bed';
import type { BedRider } from '../../integration/bed';
import { idByName, PLAYS } from './bed';

/** The time limit of one test of this file, in the machine's milliseconds: it rides the real loop (the lead's rule of Dec 4, 2026: "at least 240,000 for a test that rides the real loop"). No number of the game. */
const LIMIT_MS = 480_000;
/** Counts of the test, no number of the game. */
const NONE = 0;
/** The cap of a ride in the level's lengths, as the bed's own CAP_STEPS: a bound, not a figure of a rule. */
const CAP_LENGTHS = 2;
/** The bed's first seed. */
const SEED = BED_SEEDS[NONE];
/** The first and the second of a pair (a steer's x and y) and the first of a list. Places, no number of the game. */
const FIRST = 0;
const SECOND = 1;
/** One body and no other. A count, no number of the game. */
const ALONE = 1;
/** The seconds of a minute, to say a tick as a clock. */
const MINUTE_S = 60;
/** The two elites of this file's first describe, by the plan's names (game-plan/ENEMIES-elites.md l.64, l.230). */
const HOUNDMASTER = 'Houndmaster';
const SCARAB_GUARD = 'Obsidian Scarab-Guard';
const ELITES = [HOUNDMASTER, SCARAB_GUARD] as const;
/**
 * How many strides of the knight a circle may stand off his and still be read as having lain on it when a
 * body hit landed: the watcher sees the field after the tick's moves, his and the body's. A count of the
 * test's own for a figure of the log; no expect stands on it and it is no number of the game.
 */
const TOUCH_STRIDES = 2;
/** The three others of the row O2550, by the names the plan gives them (game-plan/ENEMIES-elites.md, their headings). */
const THREE = ['Elder Briar Witch', 'Obsidian Scarab-Guard', 'Armillary Countess'] as const;
/** How long one of the three is watched from the tick he came, in seconds: a length of the test's own, no number of the game. */
const WATCH_S = MINUTE_S;

/** The sixteen by the bed's plays ("<card>, <elite>"): each elite's body id and his cards' headings. */
const HEADINGS = PLAYS.map((p) => p.heading);
const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();
const nameOf = (heading: string): string => heading.slice(NONE, heading.indexOf(','));
const BODY_NAMES = new Map<string, string>([...new Set(HEADINGS.map(eliteOf))].map((elite) => [idByName(elite).id as string, elite]));
/** The least range a card names ("Rider within 1.20 to 3.40 L": `rangeFrom_L`), or none. */
const least = (heading: string): number => (eliteHas(heading, 'rangeFrom_L') ? eliteNumber(heading, 'rangeFrom_L') : NONE);
/** Nearer than this the rider is nearer than every least range the elite's cards name; none when no card of his names one. */
function feetOf(elite: string): number {
  const leasts = HEADINGS.filter((h) => eliteOf(h) === elite).map(least).filter((d) => d > NONE);
  return leasts.length === NONE ? NONE : Math.min(...leasts);
}

/** A card a named elite began, as the watcher first saw it: its heading, the tick its tell began, the tick it was seen, and how far the rider stood from the body then, in L. */
interface Cast { card: string; since: number; seen: number; away: number }
/** A named elite of the ride: who, the ticks he was first and last seen on, the askings the rider stood nearer than every least range of his cards, those of them on which he played no card, his cards, the body hits that landed with his circle on the knight's, and those of them with no other body's on it. */
interface Seen { elite: string; from: number; to: number; nearest: number; atFeet: number; idleAtFeet: number; last: string; casts: Cast[]; touched: number; touchedAlone: number }

type Who = 'the knight at the feet' | 'the fighter';

/** The bed's fighter, watched; as 'the knight at the feet' he steers at the nearest named elite while one is on the field. It writes nothing. */
class Watcher implements BedRider {
  private readonly fighter = new FightRider();
  readonly seen = new Map<number, Seen>();
  /** The body hits that landed on the knight in the ride, whoever's (each rise of State.rider.contactUntil). */
  bodyHits = NONE;
  private contactUntil = NONE;

  constructor(private readonly who: Who) {}

  inputs(state: State): InputBody[] {
    // A body hit landed since the last asking: the rider's own timer rose. Who lay on him then, as the field stands now.
    const landed = state.rider.contactUntil > this.contactUntil;
    this.contactUntil = state.rider.contactUntil;
    if (landed) this.bodyHits += 1;
    const reach = BODY_L + TOUCH_STRIDES * (data.number('knight_ride_speed_L_s') / data.stepHz);
    const on = landed ? state.enemies.filter((e) => !e.gone && e.contact && Math.hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y) <= e.radius + reach) : [];
    let near = Infinity;
    let way: readonly [number, number] | null = null;
    for (const e of state.enemies) {
      if (e.form !== 'namedElite' || e.gone) continue;
      const elite = BODY_NAMES.get(e.body as string) ?? `a body of no name (${String(e.body)})`;
      const dx = e.pos.x - state.rider.pos.x;
      const dy = e.pos.y - state.rider.pos.y;
      const d = Math.hypot(dx, dy);
      const s = this.seen.get(e.id) ?? { elite, from: state.clock.tick, to: state.clock.tick, nearest: d, atFeet: NONE, idleAtFeet: NONE, last: '', casts: [], touched: NONE, touchedAlone: NONE };
      this.seen.set(e.id, s);
      s.to = state.clock.tick;
      s.nearest = Math.min(s.nearest, d);
      const card = e.act?.card ?? '';
      if (card !== '' && card !== s.last) s.casts.push({ card, since: e.act!.since, seen: state.clock.tick, away: d });
      s.last = card;
      if (on.includes(e)) {
        s.touched += 1;
        if (on.length === ALONE) s.touchedAlone += 1;
      }
      if (d < feetOf(elite)) {
        s.atFeet += 1;
        if (card === '') s.idleAtFeet += 1;
      }
      if (d > NONE && d < near) {
        near = d;
        way = [dx / d, dy / d];
      }
    }
    const ridden = this.fighter.inputs(state);
    if (this.who === 'the fighter' || state.run.overlay !== null || way === null) return ridden;
    // Round a solid as the bed's riders go round one; `+ 0` so that no minus zero goes into an input.
    const [x, y] = clearSteer(state, way[FIRST], way[SECOND]) ?? way;
    return [{ type: 'steer', x: Math.round(x * STEER_GRID) + 0, y: Math.round(y * STEER_GRID) + 0 }];
  }
}

/** A tick as the ride's minute and second. */
function clockOf(tick: number): string {
  const s = Math.floor(tick / data.stepHz);
  return `${Math.floor(s / MINUTE_S)}:${String(s % MINUTE_S).padStart(2, '0')}`;
}

/** The level an elite first comes on: the first of the data's levels, in their order, one of whose elite slots the director's reading of the plan gives to him as a named body. */
function levelOf(elite: string): LevelData {
  for (const land of data.tables.levels) {
    for (const row of land.levels) {
      const level = data.level(levelId({ land: land.number, level: row.level }));
      if (eliteSlotBodies(level.landCode, level.level).some((slot) => slot.named && slot.name === elite)) return level;
    }
  }
  throw new Error(`No level of the data sends the ${elite}`);
}

/** What a ride says of a named elite it saw: one line of the log, in the words of the first describe's. */
function sayOf(s: Seen): string {
  return `${s.elite}, seen from ${clockOf(s.from)} (tick ${s.from}) to ${clockOf(s.to)} (tick ${s.to}); the rider no nearer than ${s.nearest.toFixed(2)} L of him; nearer than every least range of his cards (${feetOf(s.elite)} L) on ${s.atFeet} askings, on ${s.idleAtFeet} of them no card of his under way; body hits that landed with his circle on the knight's ${s.touched}, ${s.touchedAlone} of them with no other body's on it; his cards: ${s.casts.length === NONE ? 'NONE' : s.casts.map((c) => `${nameOf(c.card)} at ${clockOf(c.since)} (tick ${c.since}; the rider ${c.away.toFixed(2)} L of him)`).join(', ')}`;
}

describe.each(ELITES)(`a knight at the %s's feet on the real loop, on the level he first comes on (ENEMIES-elites.md l.74, l.85, l.240, l.251; ENEMIES-behaviours.md l.676 to l.684)`, (elite) => {
  for (const who of ['the knight at the feet', 'the fighter'] as const) {
    it(`MEASURE, ${who}: the ride ends by a Clear under the bed's guards with no fault; the ${elite} comes; no card that names a least range begins with the rider nearer than it; who came, what he played and the body hits the knight took are said in the log`, () => {
      const level = levelOf(elite);
      const begin: RunStart = { ...start, level: level.id, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE, loan: loanAt(level.id, start.poolUnlocks) };
      const cap = CAP_LENGTHS * ticksOf(level.lengthS);
      const watcher = new Watcher(who);
      const run = bedRun(`${who} on ${level.id}, seed ${SEED}, a view of 1, the named elites watched`, SEED, watcher, { start: begin, capSteps: cap });
      const stride = data.number('knight_ride_speed_L_s') / data.stepHz;
      const all = [...watcher.seen.values()];
      const said = all.map((s) => `${s.elite}, seen from ${clockOf(s.from)} (tick ${s.from}) to ${clockOf(s.to)} (tick ${s.to}); the rider no nearer than ${s.nearest.toFixed(2)} L of him; nearer than every least range of his cards (${feetOf(s.elite)} L) on ${s.atFeet} askings, on ${s.idleAtFeet} of them no card of his under way; body hits that landed with his circle on the knight's ${s.touched}, ${s.touchedAlone} of them with no other body's on it; his cards: ${s.casts.length === NONE ? 'NONE' : s.casts.map((c) => `${nameOf(c.card)} at ${clockOf(c.since)} (the rider ${c.away.toFixed(2)} L of him)`).join(', ')}`);
      console.log(`MEASURE, ${who} on ${level.id}, seed ${SEED}: ${run.steps} steps of a cap of ${cap} (${clockOf(run.steps)}), the end ${run.file.end?.route ?? 'none'}, faults ${run.faultCount}; body hits landed in the ride ${watcher.bodyHits}; ${all.length} named elites:\n  ${said.join('\n  ')}`);
      expect(run.capped, run.faults.join('\n')).toBe(false);
      expect(run.file.end?.route).toBe('clear');
      expect(run.faults, `${level.id}: ${run.faultCount} faults`).toEqual([]);
      const his = all.filter((s) => s.elite === elite);
      expect(his.length, `${elite}s on ${level.id}`).toBeGreaterThan(NONE);
      for (const s of all) {
        for (const c of s.casts) {
          if (least(c.card) > NONE) expect(c.away, `${c.card} begun on tick ${c.since}, seen on ${c.seen}: the rider no nearer than its least range`).toBeGreaterThanOrEqual(least(c.card) - stride * (c.seen - c.since + 1));
        }
      }
      if (who === 'the knight at the feet' || elite === SCARAB_GUARD) expect(his.reduce((sum, s) => sum + s.atFeet, NONE), `askings with the rider nearer than ${feetOf(elite)} L of the ${elite}`).toBeGreaterThan(NONE);
    }, LIMIT_MS);
  }
});

describe('the three others of the row O2550: a knight at the feet of the Elder Briar Witch, the Obsidian Scarab-Guard and the Armillary Countess on the real loop, each on the level he first comes on (ENEMIES-elites.md, each card\'s When)', () => {
  for (const elite of THREE) {
    it(`MEASURE, the knight at the feet of the ${elite}: he comes; the knight comes nearer than every least range of his cards; no card that names a least range begins with the rider nearer than it; what he played is said in the log`, () => {
      const level = levelOf(elite);
      const begin: RunStart = { ...start, level: level.id, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE, loan: loanAt(level.id, start.poolUnlocks) };
      // The loop's bound, as the bed's own cap: so many of the level's lengths, in steps.
      const cap = CAP_LENGTHS * ticksOf(level.lengthS);
      const watch = ticksOf(WATCH_S);
      const watcher = new Watcher('the knight at the feet');
      const sim = createSim(begin, SEED, 'computer', buildModules());
      const state = sim.state;
      const hisOf = (): Seen[] => [...watcher.seen.values()].filter((s) => s.elite === elite);
      const onField = (): boolean => state.enemies.some((e) => e.form === 'namedElite' && !e.gone && BODY_NAMES.get(e.body as string) === elite);
      let steps = NONE;
      let why = 'the cap';
      while (steps < cap) {
        if (state.run.end !== null) { why = `the ride's end (${state.run.end.route})`; break; }
        sim.step(watcher.inputs(state));
        steps += 1;
        const his = hisOf();
        if (his.length === NONE) continue;
        if (!onField()) { why = 'he is gone'; break; }
        if (state.clock.tick - Math.min(...his.map((s) => s.from)) >= watch) { why = `${WATCH_S} s after he came`; break; }
      }
      const his = hisOf();
      const all = [...watcher.seen.values()];
      console.log(`MEASURE O2550, the knight at the feet on ${level.id}, seed ${SEED}, a view of 1: ${steps} steps of a cap of ${cap}, to tick ${state.clock.tick} (${clockOf(state.clock.tick)}), stopped by ${why}; ${all.length} named elites:\n  ${all.map(sayOf).join('\n  ')}`);
      expect(his.length, `${elite}s on ${level.id}`).toBeGreaterThan(NONE);
      const stride = data.number('knight_ride_speed_L_s') / data.stepHz;
      for (const s of all) {
        for (const c of s.casts) {
          if (least(c.card) > NONE) expect(c.away, `${c.card} begun on tick ${c.since}, seen on ${c.seen}: the rider no nearer than its least range`).toBeGreaterThanOrEqual(least(c.card) - stride * (c.seen - c.since + 1));
        }
      }
      expect(feetOf(elite), `the least of the least ranges the ${elite}'s cards name`).toBeGreaterThan(NONE);
      expect(his.reduce((sum, s) => sum + s.atFeet, NONE), `askings with the rider nearer than ${feetOf(elite)} L of the ${elite}`).toBeGreaterThan(NONE);
    }, LIMIT_MS);
  }
});
