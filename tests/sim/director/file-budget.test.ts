// The budget of the Marble Acolytes' files, the director's side (the manager's BUILD-34, point 1, Dec 3, 2026,
// 2:20 PM MT, and BUILD-35, 2:29 PM MT; the lead's orders of 2:23, 2:26 and 2:35 PM MT). The laws asked:
//  - over any stretch, no more brackets than the places open at its start plus those opened in it;
//  - where Acolytes keep arriving, no stretch of the plan's drought goes by without a request
//    (game-plan/ENEMIES-behaviours.md l.535, "repeated droughts over 30 s while carriers are present");
//  - a level under the row's levels (l.523, "levels 4 to 10") is as before: no book, every arrival asks.
// In the loop of the rules with the real director. The rule's side is a double here where a law is the
// director's alone (it answers a file by the test's own word, on the real rule's ticks: the bracket rises in
// the first move after a body of the file came into view), and the real enemies' module where the director's
// reading is held to the real rule's brackets. Every number is the data's or the plan's own words: the row
// of the plan's table, the rule's cap by its setting, the drought of l.535, the card's count of a file.
import { describe, expect, it } from 'vitest';
import { levels, settingNumber, views } from '../../../src/data/index';
import { addHazard, stubModules } from '../../../src/sim/contract/index';
import type { Ctx, Enemy, LevelId, Modules, SpawnRequest, State } from '../../../src/sim/contract/index';
import { FILE_CAP, FILE_RULE, askFile, fileBudgeted, filePlaceEveryS, fileRow, newFileBook, openFilePlaces, readFileAnswers } from '../../../src/sim/director/file-budget';
import type { FileBook } from '../../../src/sim/director/file-budget';
import { FILE_CARD, FILE_KEY, fileBody, fileMost } from '../../../src/sim/director/index';
import { BRACKET, FORMATION_RULE, bracketOf } from '../../../src/sim/enemies/formation';
import { enemies } from '../../../src/sim/enemies/index';
import { NEUTRAL_CLASS } from '../../../src/sim/enemies/reads';
import { makeBed, RIDE_LIMIT_MS, text } from './driver';
import type { Bed } from './driver';

/** A unit, no number of the game. */
const S_PER_MIN = 60;

/** The rule's row in the plan's own file, read apart from the data's table: the starts a minute, and the header's levels. */
function planRow(): { starts: [number, number]; levels: [number, number] } {
  const plan = text('game-plan', 'ENEMIES-behaviours.md').split('\n');
  const row = plan.find((l) => l.startsWith(`| ${FILE_RULE} | \`${FILE_CAP}\``))!;
  const cells = row.split('|').map((c) => c.trim()).filter((c) => c !== '');
  const starts = /^(\d+) to (\d+)$/.exec(cells[cells.length - 1]!)!;
  const span = /^\| Land rule \| Concurrent setting, levels (\d+) to (\d+) \|/.exec(plan.find((l) => l.startsWith('| Land rule | Concurrent setting'))!)!;
  return { starts: [Number(starts[1]), Number(starts[2])], levels: [Number(span[1]), Number(span[2])] };
}

/** The plan's drought (l.535), in seconds, by the data's name. */
const droughtS = (): number => views.landRuleTargets.review.droughtS.value;

const CAP = settingNumber(FILE_CAP);
const ROW = planRow();
const LAND = levels.find((land) => land.levels.some((l) => fileBody(makeBed().sim.data, makeBed().sim.data.level(`LA${land.number}.${l.level}` as LevelId)) !== null))!;
const idOf = (level: number): LevelId => `LA${LAND.number}.${level}` as LevelId;
/** The first level the row holds for, and the levels under it. */
const FIRST = idOf(ROW.levels[0]);
const UNDER = LAND.levels.map((l) => l.level).filter((n) => n < ROW.levels[0]);

interface Word { id: number; x: number; y: number }
const wordOf = (e: Enemy): Word | undefined => e.ai[FILE_KEY] as unknown as Word | undefined;

/** What the bed notes of a ride, tick by tick. */
interface Ride extends Bed {
  /** Every body of the files' kind as it was asked for: its tick, and its file's number (-1: an ordinary arrival). */
  arrivals: { tick: number; file: number }[];
  /** The tick each file's bracket first stood, by the file's number. */
  brackets: Map<number, number>;
  book(): FileBook | undefined;
  /** At the end of each tick: the places that wait (open or held), the places opened so far, the brackets so far. */
  log: { waits: number; opened: number; brackets: number }[];
  ride(seconds: number): void;
  /** One tick of the loop. */
  tick(): void;
}

/** What a double of the rule answers a file: it enters, it falls back, or no body of it ever comes into view. */
type Answer = 'yes' | 'no' | 'unseen';

/**
 * The enemies' side as a double: the contract's stub, with the rule's answer to a file by the test's word.
 * A body comes into view a grace after its birth and leaves the field three graces after it (so the cap never
 * stops the waves); a file answered yes shows its bracket from the first move after a body of it came into
 * view, for a grace (ENEMIES-behaviours.md l.606, "for their full visible `arrival_grace_s`").
 */
function double(answer: (id: number) => Answer): Partial<Modules> {
  const stub = stubModules().enemies;
  const raised = new Set<number>();
  return {
    enemies: {
      ...stub,
      move(state: State, ctx: Ctx): void {
        const tick = state.clock.tick;
        const grace = ctx.ticks(ctx.data.number('arrival_grace_s'));
        for (const h of state.hazards) if (h.own['rule'] === FILE_RULE && tick >= h.endAt) h.phase = 'spent';
        for (const e of state.enemies) {
          if (e.gone) continue;
          const w = wordOf(e);
          const says = w ? answer(w.id) : 'no';
          if (w && says === 'yes' && e.onScreenTick >= 0 && tick > e.onScreenTick && !raised.has(w.id)) {
            raised.add(w.id);
            addHazard(state, {
              ownerId: e.id, owner: 'enemies', attack: FILE_RULE, class: NEUTRAL_CLASS, phase: 'tell', shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: 0 },
              liveAt: tick + grace, endAt: tick + grace, once: false, raw: 0, effect: 'none', tellAt: tick, own: { rule: FILE_RULE, file: w.id },
            });
          }
          if (e.onScreenTick < 0 && says !== 'unseen' && tick >= e.spawnTick + grace) e.onScreenTick = tick;
          if (tick >= e.spawnTick + grace + grace + grace) e.gone = true;
        }
      },
    },
  };
}

/** A ride on a level: the real director, the enemies' side as given, no event before the level's end. */
function rideOn(level: LevelId, modules: Partial<Modules>): Ride {
  const side = modules.enemies ?? enemies;
  const arrivals: Ride['arrivals'] = [];
  const bed = makeBed({
    start: { level },
    modules: {
      ...modules,
      enemies: {
        ...side,
        spawn(state: State, ctx: Ctx, req: SpawnRequest): Enemy {
          const e = side.spawn(state, ctx, req);
          arrivals.push({ tick: state.clock.tick, file: -1 });
          born.push(e);
          return e;
        },
      },
    },
  });
  const born: Enemy[] = [];
  const kind = fileBody(bed.sim.data, bed.sim.data.level(level));
  bed.steps(1);
  const own = bed.state.director.own as unknown as { next: Record<string, number>; fileBook?: FileBook };
  const never = bed.sim.data.level(level).lengthS;
  for (const k of Object.keys(own.next)) own.next[k] = never + never;
  const brackets = new Map<number, number>();
  const log: Ride['log'] = [];
  const note = (state: State): void => {
    // The word is written after the body is made: the arrivals of this tick are read here.
    for (let i = arrivals.length - born.length; i < arrivals.length; i++) {
      const e = born[i - (arrivals.length - born.length)]!;
      arrivals[i]!.file = kind && e.body === kind.id ? (wordOf(e)?.id ?? -1) : Number.NaN;
    }
    born.length = 0;
    for (const h of state.hazards) {
      const id = h.own['file'];
      if (h.own['rule'] === FILE_RULE && typeof id === 'number' && h.phase !== 'spent' && !brackets.has(id)) brackets.set(id, state.clock.tick);
    }
    const book = own.fileBook;
    log.push({ waits: book ? book.open + book.held.length : 0, opened: book ? book.opened : 0, brackets: brackets.size });
  };
  note(bed.state);
  return Object.assign(bed, {
    arrivals, brackets, log,
    book: () => own.fileBook,
    ride(seconds: number): void { bed.steps(bed.sim.ctx.ticks(seconds), note); },
    tick(): void { bed.steps(1, note); },
  });
}

/** The arrivals of the files' kind alone (the others are noted with no number). */
const ofKind = (ride: Ride): Ride['arrivals'] => ride.arrivals.filter((a) => !Number.isNaN(a.file));
/** The ticks of the requests: the first arrival of each file's number. */
function requests(ride: Ride): number[] {
  const first = new Map<number, number>();
  for (const a of ofKind(ride)) if (a.file >= 0 && !first.has(a.file)) first.set(a.file, a.tick);
  return [...first.values()];
}

/**
 * The law of the places: over any stretch of the ride, no more brackets than the places that waited at its
 * start plus those opened in it. For every start `a` and every end after it:
 * brackets(end) - opened(end) <= waits(a) + brackets(a) - opened(a).
 */
function lawOfPlaces(ride: Ride): { held: boolean; tightest: number } {
  let most = Number.NEGATIVE_INFINITY;
  let held = true;
  let tightest = Number.POSITIVE_INFINITY;
  for (let a = ride.log.length - 1; a >= 0; a--) {
    const at = ride.log[a]!;
    if (most > Number.NEGATIVE_INFINITY) {
      const room = at.waits + at.brackets - at.opened - most;
      if (room < 0) held = false;
      tightest = Math.min(tightest, room);
    }
    most = Math.max(most, at.brackets - at.opened);
  }
  return { held, tightest };
}

describe('the files\' budget: the row of the plan\'s table, by its own words', () => {
  it('reads the upper number of starts a minute and the levels of the table as the plan\'s file writes them', () => {
    expect(fileRow().startsMost).toBe(ROW.starts[1]);
    expect([fileRow().from, fileRow().to]).toEqual(ROW.levels);
    expect(ROW.starts[1]).toBeGreaterThan(ROW.starts[0]);
    expect(filePlaceEveryS()).toBe(S_PER_MIN / ROW.starts[1]);
    // The rule's name is the card's, and the rule's own; the low levels of the data end where the row's begin.
    expect(FILE_RULE).toBe(FILE_CARD.split(',')[0]);
    expect(FILE_RULE).toBe(FORMATION_RULE);
    expect(views.landRuleTargets.lowLevels.to + 1).toBe(ROW.levels[0]);
    expect(droughtS()).toBe(Number(/repeated droughts over (\d+) s while carriers are present/.exec(text('game-plan', 'ENEMIES-behaviours.md'))![1]));
    for (const l of LAND.levels) expect(fileBudgeted(l.level), `level ${l.level}`).toBe(l.level >= ROW.levels[0] && l.level <= ROW.levels[1]);
    expect(UNDER.length).toBeGreaterThan(0);
  });
});

describe('the files\' budget: the places, as pure parts', () => {
  const every = CAP + CAP;

  it('a place opens each pace; the places that wait never number more than the cap, and an opening past it is dropped', () => {
    const book = newFileBook();
    // The first tick of the waves opens the first place.
    openFilePlaces(book, 0, every, CAP);
    expect([book.open, book.opened, book.dropped]).toEqual([1, 1, 0]);
    // One short of a pace opens none; the pace opens one.
    openFilePlaces(book, every - 1, every, CAP);
    expect(book.open).toBe(1);
    openFilePlaces(book, every, every, CAP);
    expect(book.open).toBe(1 + 1);
    // A lull of many paces: the places pile to the cap and no further.
    const lull = every * (CAP + CAP + CAP);
    openFilePlaces(book, lull, every, CAP);
    expect(book.open).toBe(CAP);
    expect(book.opened).toBe(CAP);
    expect(book.dropped).toBe(lull / every + 1 - CAP);
    // The next opening keeps the pace: it was not put off by the lull.
    expect(book.nextAt).toBe(lull + every);
  });

  it('a place asked for is held: it is no open place, and it counts under the cap until the rule answers', () => {
    const book = newFileBook();
    openFilePlaces(book, every * CAP, every, CAP);
    expect(book.open).toBe(CAP);
    askFile(book, 1, 0);
    expect([book.open, book.held.length, book.asked]).toEqual([CAP - 1, 1, 1]);
    // No place opens while the held one stands with the open ones at the cap.
    openFilePlaces(book, every * (CAP + 1), every, CAP);
    expect(book.open + book.held.length).toBe(CAP);
    expect(book.dropped).toBe(1 + 1);
  });
});

describe('the files\' budget: the rule\'s answer, read in the state', () => {
  /** A ride on the row's first level until its first file is asked for; the file's number. */
  function firstAsked(answer: Answer): { ride: Ride; id: number; at: number } {
    const ride = rideOn(FIRST, double(() => answer));
    let left = ride.sim.ctx.ticks(filePlaceEveryS()) * CAP;
    while (requests(ride).length === 0 && left-- > 0) ride.tick();
    expect(requests(ride).length).toBe(1);
    const id = ofKind(ride).find((a) => a.file >= 0)!.file;
    return { ride, id, at: requests(ride)[0]! };
  }
  const grace = (ride: Ride): number => ride.sim.ctx.ticks(ride.sim.data.number('arrival_grace_s'));

  it('the place is held from the request, and no second arrival asks on it', () => {
    const { ride, id } = firstAsked('yes');
    const book = ride.book()!;
    expect(book.held.map((h) => h.id)).toEqual([id]);
    expect([book.open, book.asked, book.entered, book.fellBack]).toEqual([0, 1, 0, 0]);
    // Until the next place opens, every arrival of the kind is an ordinary one.
    const before = ofKind(ride).length;
    while (ride.book()!.opened === 1) ride.tick();
    const between = ofKind(ride).slice(before).filter((a) => a.tick < ride.state.clock.tick);
    expect(between.length).toBeGreaterThan(0);
    expect(between.every((a) => a.file === -1 || a.file === id)).toBe(true);
    expect(between.some((a) => a.file === -1)).toBe(true);
  });

  it('a file whose bracket stands has entered: its place stays taken', () => {
    const { ride, id, at } = firstAsked('yes');
    while (!ride.brackets.has(id)) ride.tick();
    // The bracket rose in the move after the body came into view; the director reads it on the next tick.
    expect(ride.brackets.get(id)).toBe(at + grace(ride) + 1);
    expect(ride.book()!.held.length).toBe(1);
    ride.tick();
    const book = ride.book()!;
    expect([book.held.length, book.entered, book.fellBack]).toEqual([0, 1, 0]);
    expect(book.open).toBe(book.opened - 1);
  });

  it('a fallback frees the place on the tick the answer is read: a body in view through one move and no bracket', () => {
    const { ride, id, at } = firstAsked('no');
    const open = (): number => ride.book()!.open;
    // In view at the grace's end; the rule's move after it; the director's reading on the tick after that.
    while (ride.state.clock.tick < at + grace(ride) + 1) ride.tick();
    expect(ride.book()!.held.map((h) => h.id)).toEqual([id]);
    const was = open();
    const opened = ride.book()!.opened;
    ride.tick();
    const book = ride.book()!;
    expect([book.held.length, book.entered, book.fellBack]).toEqual([0, 0, 1]);
    // The place is open again (and at once asked for by the next arrival of the kind, if one came).
    expect(open() + book.held.length - (book.opened - opened)).toBe(was + 1);
    expect(ride.brackets.size).toBe(0);
  });

  it('a file whose every body left unseen has fallen back', () => {
    const { ride, id } = firstAsked('unseen');
    while (ride.state.enemies.some((e) => wordOf(e)?.id === id)) ride.tick();
    ride.tick();
    expect(ride.book()!.fellBack).toBeGreaterThan(0);
    expect(ride.book()!.held.some((h) => h.id === id)).toBe(false);
    expect(ride.book()!.entered).toBe(0);
  });

  it('the pure reading: held while no body was in view through a move; entered by the rule\'s name and the file\'s number alone', () => {
    const { ride, id } = firstAsked('unseen');
    const state = ride.state;
    const tick = state.clock.tick;
    const fresh = (): FileBook => ({ ...newFileBook(), held: [{ id, at: tick }] });
    const held = fresh();
    readFileAnswers(held, state.enemies, state.hazards, tick);
    expect(held.held.length).toBe(1);
    const mark = { rule: FILE_RULE, file: id };
    const hazard = (own: Record<string, string | number>, phase: 'tell' | 'spent') => ({ ...addHazard(state, {
      ownerId: 0, owner: 'enemies', attack: FILE_RULE, class: NEUTRAL_CLASS, phase, shape: { kind: 'circle', x: 0, y: 0, r: 0 },
      liveAt: tick, endAt: tick, once: false, raw: 0, effect: 'none', tellAt: tick, own,
    }) });
    for (const [own, phase, entered] of [[mark, 'tell', 1], [mark, 'spent', 0], [{ ...mark, file: id + 1 }, 'tell', 0], [{ file: id }, 'tell', 0]] as const) {
      const book = fresh();
      readFileAnswers(book, state.enemies, [hazard(own, phase)], tick);
      expect([book.entered, book.held.length], JSON.stringify([own, phase])).toEqual([entered, 1 - entered]);
    }
  });
});

describe.each(['yes', 'no', 'both', 'unseen'] as const)('the files\' budget: the laws, the rule\'s side a double that answers "%s"', (answer) => {
  let made: Ride | null = null;
  /** A ride of a minute on the row's first level, made once. 'both': a file enters or falls back by turns. */
  function ridden(): Ride {
    if (!made) {
      made = rideOn(FIRST, double((id) => (answer === 'both' ? (id % (1 + 1) === 0 ? 'yes' : 'no') : answer)));
      made.ride(S_PER_MIN);
    }
    return made;
  }

  it('over any stretch no more brackets than the places that waited at its start and those opened in it; the book counts every file', () => {
    const ride = ridden();
    const book = ride.book()!;
    const asked = requests(ride);
    // The count of requests is the director's own word of the files sent, and the book's.
    expect(book.asked).toBe(asked.length);
    expect((ride.state.director.own as unknown as { files: number }).files).toBe(asked.length);
    expect(book.asked).toBe(book.entered + book.fellBack + book.held.length);
    expect(ride.brackets.size).toBe(book.entered);
    const law = lawOfPlaces(ride);
    expect(law.held).toBe(true);
    for (const at of ride.log) expect(at.waits).toBeLessThanOrEqual(CAP);
    // Between two requests the kind's arrivals are ordinary ones: an Acolyte that asks for no file is no request.
    expect(ofKind(ride).filter((a) => a.file === -1).length).toBeGreaterThan(0);
    const paces = Math.floor(ride.state.clock.wave / ride.sim.ctx.ticks(filePlaceEveryS())) + 1;
    if (answer === 'yes') {
      // Every place is asked for as it opens and every file enters: the minute shows the row's upper number
      // of starts, and the law holds with nothing to spare.
      expect(book.fellBack).toBe(0);
      expect(book.opened).toBe(paces);
      expect(book.dropped).toBe(0);
      expect(paces).toBe(ROW.starts[1] + 1);
      expect(ride.brackets.size).toBeGreaterThanOrEqual(ROW.starts[1] - 1);
      expect(ride.brackets.size).toBeLessThanOrEqual(paces);
      expect(law.tightest).toBe(0);
    } else if (answer === 'both') {
      expect(book.entered).toBeGreaterThan(0);
      expect(book.fellBack).toBeGreaterThan(0);
    } else {
      // No file enters: each place is open again when its answer is read, and the requests go on past the pace.
      expect(book.entered).toBe(0);
      expect(ride.brackets.size).toBe(0);
      expect(book.fellBack).toBeGreaterThan(paces);
      expect(Math.max(...ride.log.map((at) => at.waits))).toBe(CAP);
    }
  }, RIDE_LIMIT_MS);

  it('with Acolytes arriving every second, no stretch of the plan\'s drought passes without a request', () => {
    const drought = droughtS();
    expect(drought).toBeLessThan(S_PER_MIN);
    const ride = ridden();
    const hz = ride.sim.data.stepHz;
    const end = ride.state.clock.tick;
    // The bed's own crowd: from its first arrival on, a body of the kind arrived in every second of the ride.
    const kind = ofKind(ride);
    const seconds = new Set(kind.map((a) => Math.floor(a.tick / hz)));
    const first = kind[0]!.tick;
    expect(first).toBeLessThan(hz + hz);
    for (let s = Math.floor(first / hz); s < Math.floor(end / hz); s++) expect(seconds.has(s), `second ${s}`).toBe(true);
    const asked = [first, ...requests(ride), end];
    const longest = Math.max(...asked.slice(1).map((t, i) => t - asked[i]!));
    expect(longest).toBeLessThan(drought * hz);
    expect(requests(ride).length).toBeGreaterThan(S_PER_MIN / drought);
  }, RIDE_LIMIT_MS);
});

describe('the files\' budget: the levels', () => {
  it('a level under the row\'s levels is as before: no book, and every arrival of the kind asks for a file', () => {
    for (const n of UNDER) {
      const ride = rideOn(idOf(n), double(() => 'yes'));
      ride.ride(filePlaceEveryS() * CAP);
      expect(ride.book(), `level ${n}`).toBeUndefined();
      expect('fileBook' in ride.state.director.own, `level ${n}`).toBe(false);
      const kind = ofKind(ride);
      if (fileBody(ride.sim.data, ride.sim.data.level(idOf(n))) === null) continue;
      expect(kind.length, `level ${n}`).toBeGreaterThan(fileMost(ride.sim.data));
      expect(kind.every((a) => a.file >= 0), `level ${n}`).toBe(true);
      // More requests than the budget's places of the same stretch would have let.
      expect(requests(ride).length, `level ${n}`).toBeGreaterThan(CAP + 1);
    }
  }, RIDE_LIMIT_MS);

  it('every level the row holds for keeps a book from the waves\' first tick', () => {
    for (let n = ROW.levels[0]; n <= ROW.levels[1]; n++) {
      const ride = rideOn(idOf(n), double(() => 'yes'));
      ride.tick();
      expect(ride.book(), `level ${n}`).toBeDefined();
      expect(ride.book()!.opened, `level ${n}`).toBe(1);
    }
  }, RIDE_LIMIT_MS);
});

describe('the files\' budget: the real rule (src/sim/enemies/formation.ts)', () => {
  it('the director counts as entered the files whose bracket the rule raised, each of them, and the law of the places holds', () => {
    const ride = rideOn(FIRST, {});
    const seen = new Set<number>();
    const pace = filePlaceEveryS();
    // The rule's own reader of a bracket, tick by tick, beside the bed's.
    const span = pace * CAP;
    for (let left = ride.sim.ctx.ticks(span); left > 0; left--) {
      ride.tick();
      for (let id = (ride.state.director.own as unknown as { files?: number }).files ?? 0; id > 0; id--) if (!seen.has(id) && bracketOf(ride.state, id)) seen.add(id);
    }
    const book = ride.book()!;
    expect(seen.size).toBeGreaterThan(0);
    expect(new Set(ride.brackets.keys())).toEqual(seen);
    expect(ride.state.hazards.filter((h) => h.own['hand'] === BRACKET).every((h) => h.own['rule'] === FILE_RULE)).toBe(true);
    // Every bracket that stood was read (but one raised on the last tick, read on the next).
    ride.tick();
    expect(book.entered).toBe(ride.brackets.size);
    expect(book.asked).toBe(book.entered + book.fellBack + book.held.length);
    expect((ride.state.director.own as unknown as { files: number }).files).toBe(book.asked);
    expect(book.asked).toBe(requests(ride).length);
    expect(lawOfPlaces(ride).held).toBe(true);
    console.log(`the files' budget, ${FIRST}, the real rule, ${span} s: asked ${book.asked}, entered ${book.entered}, fell back ${book.fellBack}, held ${book.held.length}, open ${book.open}`);
  }, RIDE_LIMIT_MS);
});
