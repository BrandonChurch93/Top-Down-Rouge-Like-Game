// The Marble Acolytes' file, the director's side (game-plan/ENEMIES-behaviours.md l.605: "Marble Acolyte may
// use the waves' rostered column budget, first a single open file, up to three bodies per file, 0.80 L apart
// along the grid bearing"; the lead's ruling of Dec 3, 2026, 10:16 AM MT: the sending is the director's).
// In the loop of the rules with the real director and the real enemies' module. Every number is the data's:
// the card's own count and gap (read by src/sim/director/file.ts), the bodies' radii, the spawn margin, the
// budget of the level.
import { describe, expect, it, vi } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { stubModules } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, LevelId, SpawnRequest, State, Vec } from '../../../src/sim/contract/index';
import { FILE_CARD, FILE_KEY, bodyRadius, budgetAt, fileBearing, fileBody, fileGapL, fileHead, fileMost, filePlace, minutePlan, owedCounts } from '../../../src/sim/director/index';
import { enemies } from '../../../src/sim/enemies/index';
import { makeBed, mine } from './driver';
import type { Bed } from './driver';

/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop, at least
 * 60,000 for one that reads a pack ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names for a ride: the corner test rides the director's bed until a file is set from the ring. A limit of the clock only: no rule of the game reads it and no expect
 * is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROUND = 1e-9;
const MARGIN = settingNumber('spawn_ring_margin_L');
const IDS = levels.flatMap((land) => land.levels.map((l) => `LA${land.number}.${l.level}` as LevelId));

/** A body the director asked for: the tick, the place it asked, and the body as the enemies made it. */
interface Asked { tick: number; pos: Vec; form: string; e: Enemy }
interface FileBed extends Bed { asked: Asked[] }
interface Word { id: number; x: number; y: number }

const wordOf = (e: Enemy): Word | undefined => e.ai[FILE_KEY] as unknown as Word | undefined;

/** A bed on a level whose every spawn request is noted as it was asked (the place before the body moves). */
function bedOn(level: LevelId, field?: FieldModule): FileBed {
  const asked: Asked[] = [];
  const bed = makeBed({
    start: { level },
    modules: {
      ...(field ? { field } : {}),
      enemies: {
        ...enemies,
        spawn(state: State, ctx: Parameters<typeof enemies.spawn>[1], req: SpawnRequest): Enemy {
          const e = enemies.spawn(state, ctx, req);
          asked.push({ tick: state.clock.tick, pos: { x: req.pos.x, y: req.pos.y }, form: req.form, e });
          return e;
        },
      },
    },
  });
  // No event before the level's end: the waves alone.
  bed.steps(1);
  const own = bed.state.director.own as unknown as { next: Record<string, number> };
  const never = bed.sim.data.level(level).lengthS;
  for (const k of Object.keys(own.next)) own.next[k] = never + never;
  return Object.assign(bed, { asked });
}

const data = makeBed().sim.data;
/** The first level whose waves send the body of the files, and the first that sends none. */
const WITH = IDS.find((id) => fileBody(data, data.level(id)) !== null)!;
const WITHOUT = IDS.find((id) => fileBody(data, data.level(id)) === null)!;
const MOST = fileMost(data);
const GAP = fileGapL(data);

/** How far a place lies past the edge of the view (its centre). */
function past(state: State, pos: Vec): number {
  return Math.max(Math.abs(pos.x - state.view.x) - state.view.w / 2, Math.abs(pos.y - state.view.y) - state.view.h / 2);
}

/** The files asked so far: the requests that share a word's number, in the order asked. */
function filesOf(bed: FileBed): Asked[][] {
  const by = new Map<number, Asked[]>();
  for (const a of bed.asked) {
    const w = wordOf(a.e);
    if (!w) continue;
    by.set(w.id, [...(by.get(w.id) ?? []), a]);
  }
  return [...by.values()];
}

/** Step until a file was asked for (or the level's length ran out); the first file. */
function firstFile(bed: FileBed): Asked[] {
  let left = bed.sim.ctx.ticks(bed.sim.data.level(bed.state.meta.start.level).lengthS);
  while (filesOf(bed).length === 0 && left-- > 0) bed.steps(1);
  return filesOf(bed)[0] ?? [];
}

describe('the file\'s measures, read from the card', () => {
  it('the card names a body, a count of more than one and a gap; a level of its land sends the body, a level of another land none', () => {
    expect(WITH).toBeDefined();
    expect(WITHOUT).toBeDefined();
    const body = fileBody(data, data.level(WITH))!;
    const card = data.tables.enemyCards.find((c) => c.heading === FILE_CARD)!;
    expect(card.fields['When']!.raw.startsWith(body.name)).toBe(true);
    expect(card.heading).toContain(data.level(WITH).landCode);
    expect(card.heading).not.toContain(data.level(WITHOUT).landCode);
    expect(MOST).toBeGreaterThan(1);
    expect(card.fields['When']!.measures.map((m) => m.value)).toContain(GAP);
    expect(GAP).toBeGreaterThan(0);
  });

  it('a file\'s bearing leads into the screen from the edge its place lies past, on a floor axis', () => {
    const view = { x: MARGIN, y: -MARGIN, w: MARGIN * MOST * MOST, h: MARGIN * MOST };
    const out = MARGIN;
    expect(fileBearing(view, { x: view.x + view.w / 2 + out, y: view.y })).toEqual({ x: -1, y: 0 });
    expect(fileBearing(view, { x: view.x - view.w / 2 - out, y: view.y })).toEqual({ x: 1, y: 0 });
    expect(fileBearing(view, { x: view.x, y: view.y + view.h / 2 + out })).toEqual({ x: 0, y: -1 });
    expect(fileBearing(view, { x: view.x, y: view.y - view.h / 2 - out })).toEqual({ x: 0, y: 1 });
    // Past a corner: the edge it lies farther past.
    expect(fileBearing(view, { x: view.x + view.w / 2 + out + out, y: view.y + view.h / 2 + out })).toEqual({ x: -1, y: 0 });
    expect(fileBearing(view, { x: view.x + view.w / 2 + out, y: view.y - view.h / 2 - out - out })).toEqual({ x: 0, y: 1 });
    // Past the top edge and far to a side, where the place is farther from the middle sideways than up:
    // still in across the top edge, never along it.
    expect(fileBearing(view, { x: view.x + view.w / 2, y: view.y - view.h / 2 - out })).toEqual({ x: 0, y: 1 });
  });

  it('the first body\'s place is the place given, but past a corner: there it is set on the nearest line that crosses the screen whole', () => {
    const view = { x: MARGIN, y: -MARGIN, w: MARGIN * MOST * MOST, h: MARGIN * MOST };
    const r = GAP / MOST;
    const right = view.x + view.w / 2 + MARGIN;
    const top = view.y - view.h / 2;
    // Beside the screen: as it is.
    expect(fileHead(view, { x: right, y: view.y + r }, { x: -1, y: 0 }, r)).toEqual({ x: right, y: view.y + r });
    expect(fileHead(view, { x: view.x - r, y: top - MARGIN }, { x: 0, y: 1 }, r)).toEqual({ x: view.x - r, y: top - MARGIN });
    // Past a corner: onto the last row, or column, on which the whole body is on the screen.
    expect(fileHead(view, { x: right, y: top - r }, { x: -1, y: 0 }, r)).toEqual({ x: right, y: top + r });
    expect(fileHead(view, { x: right, y: top + view.h + r }, { x: -1, y: 0 }, r)).toEqual({ x: right, y: top + view.h - r });
    expect(fileHead(view, { x: right, y: top - MARGIN }, { x: 0, y: 1 }, r)).toEqual({ x: view.x + view.w / 2 - r, y: top - MARGIN });
    expect(fileHead(view, { x: view.x - view.w / 2 - r, y: top - MARGIN }, { x: 0, y: 1 }, r)).toEqual({ x: view.x - view.w / 2 + r, y: top - MARGIN });
    const from = { x: MARGIN, y: GAP };
    // Each next body the gap behind the one before, against the bearing.
    expect(filePlace(from, { x: -1, y: 0 }, GAP, MOST)).toEqual({ x: from.x + GAP * MOST, y: from.y });
    expect(filePlace(from, { x: 0, y: 1 }, GAP, 1)).toEqual({ x: from.x, y: from.y - GAP });
  });
});

describe('a file of the waves', () => {
  it('is born on one tick in one line: as many bodies as the card lets, each with the file\'s number and bearing in its bag', () => {
    const bed = bedOn(WITH);
    const file = firstFile(bed);
    const body = fileBody(data, data.level(WITH))!;
    expect(file.length).toBe(MOST);
    const word = wordOf(file[0]!.e)!;
    // A unit vector on a floor axis.
    expect([word.x, word.y].map(Math.abs).sort()).toEqual([0, 1]);
    for (const a of file) {
      expect(a.tick).toBe(file[0]!.tick);
      expect(a.e.body).toBe(body.id);
      expect(a.form).toBe('regular');
      expect(wordOf(a.e)).toEqual(word);
    }
    // No body was asked for alone on that tick: the slot's arrivals are files.
    for (const a of bed.asked.filter((x) => x.tick === file[0]!.tick)) expect(wordOf(a.e)).toBeDefined();
  });

  it('stands off the screen, the first nearest it and each next the card\'s gap behind, on a line that crosses the screen, its bearing into it', () => {
    const bed = bedOn(WITH);
    const file = firstFile(bed);
    const word = wordOf(file[0]!.e)!;
    const head = file[0]!.pos;
    const view = bed.state.view;
    const r = file[0]!.e.radius;
    // The whole of the first body the spawn margin past the edge, as every arrival.
    expect(past(bed.state, head) - r).toBeCloseTo(MARGIN);
    file.forEach((a, n) => {
      expect(a.pos.x).toBeCloseTo(head.x - word.x * GAP * n);
      expect(a.pos.y).toBeCloseTo(head.y - word.y * GAP * n);
      expect(past(bed.state, a.pos) - r).toBeCloseTo(MARGIN + GAP * n);
    });
    // The bearing leads into the screen, and the line crosses it: across the bearing the first body's
    // whole width lies within the view's own span.
    expect((view.x - head.x) * word.x + (view.y - head.y) * word.y).toBeGreaterThan(0);
    const across = Math.abs((view.x - head.x) * word.y - (view.y - head.y) * word.x);
    expect(across + r).toBeLessThanOrEqual((word.x !== 0 ? view.h : view.w) / 2 + ROUND);
    expect(fileBearing(view, head)).toEqual({ x: word.x, y: word.y });
  });

  it('every file of a level has a number of its own, and none holds more bodies than the card lets', () => {
    const bed = bedOn(WITH);
    firstFile(bed);
    const until = bed.state.clock.tick * MOST * MOST;
    bed.steps(until);
    const files = filesOf(bed);
    expect(files.length).toBeGreaterThan(MOST);
    for (const file of files) {
      expect(file.length).toBeGreaterThan(0);
      expect(file.length).toBeLessThanOrEqual(MOST);
      expect(new Set(file.map((a) => a.tick)).size).toBe(1);
      // One number, one file: its bodies stand on one line, a gap apart (two files of one number would not).
      const word = wordOf(file[0]!.e)!;
      file.forEach((a, n) => {
        expect(wordOf(a.e)).toEqual(word);
        expect(a.pos.x).toBeCloseTo(file[0]!.pos.x - word.x * GAP * n);
        expect(a.pos.y).toBeCloseTo(file[0]!.pos.y - word.y * GAP * n);
      });
    }
    // Every body of the files' kind came in a file.
    const body = fileBody(data, data.level(WITH))!;
    for (const a of bed.asked) if (a.e.body === body.id && a.form === 'regular') expect(wordOf(a.e)).toBeDefined();
  });

  it('takes its bodies from the waves\' own budget: the arrivals not yet spent fall by every body born, so a file adds none to the level', () => {
    const bed = bedOn(WITH);
    const level = data.level(WITH);
    const own = bed.state.director.own as unknown as { acc: number };
    const hz = data.stepHz;
    let files = 0;
    let under = 0;
    const until = bed.sim.ctx.ticks(settingNumber('ev_min_gap_s'));
    for (let i = 0; i < until; i++) {
      const before = own.acc;
      const alive = mine(bed.state).filter((e) => e.form === 'regular').length;
      const had = bed.asked.length;
      bed.steps(1);
      // The director's own sum of the tick (BALANCE.md l.297 on): the flow, and each second the top-up.
      const budget = budgetAt(data, level, bed.state.clock.wave / hz, bed.state.fightsDone);
      let want = before + budget.flowPerS / hz;
      if (bed.state.clock.wave % hz === 0) {
        const short = budget.aliveMin - (alive + want);
        if (short > 0) want += short * settingNumber('topup_share_per_s');
      }
      const born = bed.asked.length - had;
      expect(own.acc).toBeCloseTo(want - born);
      if (born > 1) files += 1;
      if (own.acc < 0) under += 1;
      // Never more than a file's other bodies under nought.
      expect(own.acc).toBeGreaterThan(-MOST);
    }
    expect(files).toBeGreaterThan(0);
    expect(under).toBeGreaterThan(0);
  });

  it('counts every body of a file as an arrival of its slot, so the roster\'s shares stand', () => {
    const bed = bedOn(WITH);
    const level = data.level(WITH);
    const minute = bed.state.clock.minute;
    const plan = minutePlan(data, level, minute);
    const own = bed.state.director.own as unknown as { arrivals: number[] };
    firstFile(bed);
    bed.steps(bed.state.clock.tick);
    // Within the minute the count was begun in.
    expect(bed.state.clock.minute).toBe(minute);
    expect(filesOf(bed).length).toBeGreaterThan(1);
    const born = plan.slots.map((slot) => bed.asked.filter((a) => a.e.body === slot.body && a.form === 'regular').length);
    expect(own.arrivals).toEqual(born);
    expect(bed.state.director.owed).toEqual(owedCounts(plan.slots.map((x) => x.share), born));
    expect(bed.state.director.alive).toBe(mine(bed.state).filter((e) => e.form === 'regular').length);
  });

  it('holds as many bodies as the cap has room for; with no room none is born and the stopped arrival is counted', () => {
    const bed = bedOn(WITH);
    const room = MOST - 1;
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: room };
    const file = firstFile(bed);
    expect(file.length).toBe(room);
    const own = bed.state.director.own as unknown as { acc: number };
    // The file took one arrival and the room's others: no more than it bore.
    expect(own.acc).toBeGreaterThan(-room);
    const stoppedBefore = bed.state.director.unspawned;
    bed.steps(file[0]!.tick * MOST);
    expect(bed.asked.length).toBe(room);
    expect(bed.state.director.unspawned).toBeGreaterThan(stoppedBefore);
  });

  it('is never bent: a body whose place behind the first a solid blocks is not born, nor any after it', () => {
    // A field that blocks every place farther past the screen than the first body's own.
    let state: State | null = null;
    const r = bodyRadius(data, 'Fodder', 'regular');
    const field: FieldModule = {
      ...stubModules().field,
      freePlace: (_s, _c, pos) => (state !== null && past(state, pos) > MARGIN + r + GAP / 2 ? { x: pos.x + GAP, y: pos.y + GAP } : { x: pos.x, y: pos.y }),
    };
    const bed = bedOn(WITH, field);
    state = bed.state;
    const file = firstFile(bed);
    expect(file[0]!.e.radius).toBe(r);
    expect(file.length).toBe(1);
    expect(wordOf(file[0]!.e)).toBeDefined();
    // It took one arrival, and no more.
    const own = bed.state.director.own as unknown as { acc: number };
    expect(own.acc).toBeGreaterThanOrEqual(0);
  });

  it('a first place a solid blocks goes out along the file\'s own line, and the others stand behind it', () => {
    // A field that blocks a band beside each edge of the screen, a radius and a half deep past an arrival's
    // place, and leaves the corners free: an arrival's place past a corner is free, and the file's first
    // place, set from it onto the screen's span, is not.
    let state: State | null = null;
    const r = bodyRadius(data, 'Fodder', 'regular');
    const deep = MARGIN + r + r / 2;
    const corner = (st: State, pos: Vec): boolean => Math.abs(pos.x - st.view.x) > st.view.w / 2 && Math.abs(pos.y - st.view.y) > st.view.h / 2;
    const blocked = (st: State, pos: Vec): boolean => past(st, pos) < deep && !corner(st, pos);
    const field: FieldModule = {
      ...stubModules().field,
      freePlace: (_s, _c, pos) => (state !== null && blocked(state, pos) ? { x: pos.x + GAP, y: pos.y + GAP } : { x: pos.x, y: pos.y }),
    };
    const bed = bedOn(WITH, field);
    state = bed.state;
    // Files, each looked at on the tick of its birth (the view moves on), until one came from past a corner:
    // its first place lies on the last line that crosses the screen whole.
    let seen = 0;
    let fromCorner = 0;
    let onRing = 0;
    let left = bed.sim.ctx.ticks(data.level(WITH).lengthS);
    while (onRing === 0 && left-- > 0) {
      bed.steps(1);
      const files = filesOf(bed);
      for (const file of files.slice(seen)) {
        const word = wordOf(file[0]!.e)!;
        const head = file[0]!.pos;
        const view = bed.state.view;
        expect(file[0]!.e.radius).toBe(r);
        // No first place stands where the field blocks.
        expect(blocked(bed.state, head)).toBe(false);
        file.forEach((a, n) => {
          expect(a.pos.x).toBeCloseTo(head.x - word.x * GAP * n);
          expect(a.pos.y).toBeCloseTo(head.y - word.y * GAP * n);
        });
        const across = Math.abs((view.x - head.x) * word.y - (view.y - head.y) * word.x);
        if (Math.abs(across + r - (word.x !== 0 ? view.h : view.w) / 2) < ROUND) {
          // Out by whole radii along the bearing's own line, to the first free place: the first place is
          // free (asked above), and the place a radius nearer the screen on its line is no free place on
          // the ring or past it: the field blocks it, or it lies nearer the screen than the ring (the first
          // place is then the arrival's own, which went out past the band on its own bearing before the
          // file was set, spawnPlace, and never moved). Which file comes first is the draw's, and the
          // draw's places are the view's: nothing here is reckoned for one view (the lead's rule of Dec 5,
          // 2026, 7:55 PM MT, (i)).
          fromCorner += 1;
          const inward = { x: head.x + word.x * r, y: head.y + word.y * r };
          const nearer = past(bed.state, inward);
          expect(blocked(bed.state, inward) || nearer < MARGIN + r).toBe(true);
          // A first place set from the ring itself went out one radius.
          if (Math.abs(nearer - MARGIN - r) < ROUND) {
            onRing += 1;
            expect(blocked(bed.state, inward)).toBe(true);
            expect(past(bed.state, head)).toBeCloseTo(MARGIN + r + r);
          }
          expect(fileBearing(view, head)).toEqual({ x: word.x, y: word.y });
          expect(file.length).toBe(MOST);
        }
      }
      seen = files.length;
    }
    // The ride goes on, to the level's end at the most, until one went out from the ring itself.
    expect(fromCorner).toBeGreaterThan(0);
    expect(onRing).toBeGreaterThan(0);
  });

  it('a level whose waves send no such body sends no file: each arrival alone, no word in any bag', () => {
    const bed = bedOn(WITHOUT);
    bed.steps(bed.sim.ctx.ticks(settingNumber('ev_min_gap_s')));
    expect(bed.asked.length).toBeGreaterThan(0);
    for (const a of bed.asked) expect(wordOf(a.e)).toBeUndefined();
    const own = bed.state.director.own as unknown as { acc: number; files?: number };
    expect(own.files).toBeUndefined();
    expect(own.acc).toBeGreaterThanOrEqual(0);
  });
});
