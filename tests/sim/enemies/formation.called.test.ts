// Geometric Formation, the land rule of LA8: THE FILE A FIGHT CALLS (Land 8's difference D6, the keeper's row
// O2391). game-plan/ENEMIES-behaviours.md l.517: "Other regular bodies of that role and arena helpers keep
// the plain attack unless the fight explicitly calls for the land variant"; game-plan/boss-cards/
// LA8-dawnreach-terrace.md l.117, the Smoke-Chain Bearer: "the kit calls up to 3 Marble Acolytes each loop.
// On this fight they use the land rule, Geometric Formation, exactly as the behaviours file sets it: its
// registered cap and lesson-instance rule (LR46), its 0.40 s neutral file cue before the file moves, ...
// files of up to three bodies 0.80 L apart, and release into their normal chase at `ColumnRelease` (2.00 L
// from him) or at once if the file is hit or blocked. In the file they cannot attack".
//
// The fight's call is the file's word in a helper's bag, written at its birth by the fight's signature
// (src/sim/boss/bombardier-la8.ts; tests/sim/boss/bombardier-la8-files.test.ts), as the director writes it
// for a file of the waves. Held here, in the real module of the enemies:
//  1. a helper of the Acolyte's body that carries the word is a body of a file; a helper with no word, and
//     a helper of another body with one, is none (l.517);
//  2. a file of such helpers is taken: it marches in its file, under its bracket, and its cue is said once,
//     of its first body (l.606; the ride of tests/lands/la8/helper-files-ride.test.ts reads that word);
//  3. it stands under its cue, turned to its bearing, with no stride and no card, until the first grace of
//     a body of it is over, and then marches at the card's gait: "its 0.40 s neutral file cue before the
//     file moves" (l.117); a file of the waves beside it marches from its first tick (l.608);
//  4. a called file none of whose bodies is in view marches in, and stands its cue when one comes into view;
//  5. it counts on the rule's cap and is let go as a file of the waves is: by the knight coming within the
//     release length, and by a hit (l.608, l.605).
// Every number is read from the data: the card's measures, the settings, the view. The word is the test's
// to write, as the side that sends a file writes it; the number of a file is the test's own.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, EnemyForm, Hazard, SimEvent, Vec } from '../../../src/sim/contract/index';
import { enemyCards } from '../../../src/data/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { BRACKET, FILE_KEY, FORMATION_CARRIERS, FORMATION_RULE, GRID_AXES, bracketOf, fileGait, fileMost, fileRelease, formationInPlay, gridPart, marchingIn } from '../../../src/sim/enemies/formation';
import { keysOf } from '../../../src/sim/enemies/hand';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names, as tests/sim/enemies/formation.test.ts. A limit of
 * the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
const LAND = 'LA8';
const CAP = 'LandRule.GeometricFormationCap';
const { bolt: CANTOR, ram: LANCER, file: ACOLYTE } = FORMATION_CARRIERS;
/** The numbers of the files of these scenes: the test's own, no numbers of the game. */
const CALLED = ['a file a fight called'].length;
const SENT = ['a file a fight called', 'a file of the waves'].length;

const raw = (field: string): string => enemyCards.find((c) => c.heading === CARD)!.fields[field]!.raw;
const idOf = (bed: Bed, name: string) => bodyId(bed.data, LAND, name);
type BeatEvent = Extract<SimEvent, { type: 'attackBeat' }>;
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const words = (bed: Bed): BeatEvent[] => bed.events.filter((ev): ev is BeatEvent => ev.type === 'attackBeat' && ev.attack === FORMATION_RULE);
const brackets = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === BRACKET && h.phase !== 'spent');
/** The card's spacing of a file's bodies, by its sentence. */
const fileGap = (): number => Number(/([\d.]+) L apart along the grid bearing/.exec(raw('When'))![1]);
/** The bearing the files of these scenes march on: down the floor's x. */
const WEST = GRID_AXES.find((a) => a.x < 0)!;
/** A row of the floor that a file can march down with the rider never within the release length of it. */
const clearRow = (): number => fileRelease() + fileGap();
/** How far east of the rider a file begins: in view, and a march away from him. */
const east = (bed: Bed): number => bed.state.view.w / 4;

/** A bed on LA8 at the first level where the rule's own cap holds (l.523), as formation.test.ts lays it. */
function bedAt(): Bed {
  const bed = makeBed();
  const land = Number(LAND.replace(/\D/g, ''));
  bed.state.meta.level = { ...bed.state.meta.level, land, level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/**
 * A file of `n` bodies of a form, the first at (dx, dy) from the rider and each next one the card's spacing
 * behind it; with `word`, the file's word in each bag, as the side that sends a file writes it at birth.
 */
function file(bed: Bed, form: EnemyForm, id: number, n: number, dx: number, dy: number, word = true, name: string = ACOLYTE): Enemy[] {
  const rider = bed.state.rider.pos;
  const out: Enemy[] = [];
  for (let i = 0; i < n; i++) {
    const e = bed.put(idOf(bed, name), form, { x: rider.x + dx - WEST.x * fileGap() * i, y: rider.y + dy - WEST.y * fileGap() * i });
    if (word) e.ai[FILE_KEY] = { id, x: WEST.x, y: WEST.y };
    out.push(e);
  }
  return out;
}

describe('Geometric Formation: the file a fight calls (ENEMIES-behaviours.md l.517; LA8-dawnreach-terrace.md l.117)', () => {
  it('a helper of the Acolyte\'s body with the file\'s word is a body of a file; with no word, or of another body, it is none (l.517)', () => {
    const bed = bedAt();
    const [called] = file(bed, 'helper', CALLED, 1, east(bed), clearRow());
    const [plain] = file(bed, 'helper', CALLED, 1, east(bed), -clearRow(), false);
    expect(gridPart(bed.ctx, called!)).toBe('file');
    expect(gridPart(bed.ctx, plain!)).toBeNull();
    // A Cantor and a Lancer a fight calls keep their plain attack, word or none: the word calls a file alone.
    for (const name of [CANTOR, LANCER]) {
      expect(gridPart(bed.ctx, file(bed, 'helper', SENT, 1, east(bed), clearRow() * 2, true, name)[0]!), name).toBeNull();
      expect(gridPart(bed.ctx, file(bed, 'helper', SENT, 1, east(bed), clearRow() * 2, false, name)[0]!), name).toBeNull();
    }
    // The control: the regular's part stands as it was, whichever was asked first.
    expect(gridPart(bed.ctx, file(bed, 'regular', SENT, 1, east(bed), clearRow() * 3, false)[0]!)).toBe('file');
    expect(gridPart(bed.ctx, plain!)).toBeNull();
    expect(gridPart(bed.ctx, called!)).toBe('file');
  });

  it('a file of called helpers is taken: it marches in its file under its bracket, and its cue is said once, of its first body (l.606)', () => {
    const bed = bedAt();
    const all = file(bed, 'helper', CALLED, fileMost(), east(bed), clearRow());
    bed.step(1);
    for (const e of all) expect(marchingIn(e)).toBe(CALLED);
    expect(formationInPlay(bed.state)).toBe([CALLED].length);
    bed.step(1);
    const h = bracketOf(bed.state, CALLED)!;
    expect(h).toBeDefined();
    expect(h.ownerId).toBe(all[0]!.id);
    expect(words(bed)).toHaveLength(1);
    expect(words(bed)[0]).toMatchObject({ id: all[0]!.id, body: all[0]!.body, attack: FORMATION_RULE, beat: 'tell', hazard: h.id });
    // The same helpers with no word chase the knight as the kit's helpers ever did: no file, no bracket.
    const other = bedAt();
    const plain = file(other, 'helper', CALLED, fileMost(), east(other), clearRow(), false);
    other.step(graceTicks(other));
    for (const e of plain) expect(marchingIn(e)).toBe(-1);
    expect(brackets(other)).toHaveLength(0);
    expect(words(other)).toHaveLength(0);
    expect(formationInPlay(other.state)).toBe(0);
  });

  it('a called file stands under its cue until the first grace of a body of it is over, and then marches at the card\'s gait; a file of the waves marches from its first tick (l.117, l.608)', () => {
    const bed = bedAt();
    const called = file(bed, 'helper', CALLED, fileMost(), east(bed), clearRow());
    const sent = file(bed, 'regular', SENT, fileMost(), east(bed), -clearRow());
    const from = called.map((e) => ({ ...e.pos }));
    const sentFrom = sent.map((e) => ({ ...e.pos }));
    const stride = hostOf(bed.state, bed.ctx).stride(called[0]!, fileGait());
    expect(stride).toBeGreaterThan(0);
    // The cue: the arrival grace from the tick the bodies were first in view, the first tick of the bed.
    const cue = graceTicks(bed);
    bed.step(cue, () => {
      called.forEach((e, i) => {
        expect(marchingIn(e)).toBe(CALLED);
        expect(e.pos).toEqual(from[i]);
        expect(e.vel).toEqual({ x: 0, y: 0 });
        expect(keysOf(e).st).toBe('move');
        expect({ x: keysOf(e).fx, y: keysOf(e).fy }).toEqual(WEST);
      });
    });
    expect(bracketOf(bed.state, CALLED)).toBeDefined();
    // The file of the waves has marched every tick of it.
    sent.forEach((e, i) => expect(e.pos.x).toBeCloseTo(sentFrom[i]!.x + WEST.x * stride * cue));
    // Then the march: every body its stride down the bearing each tick, the spacing kept, no card begun.
    const n = cue;
    bed.step(n, () => {
      for (const e of called) {
        expect(marchingIn(e)).toBe(CALLED);
        expect(keysOf(e).st).toBe('move');
        expect(e.vel.x).toBeCloseTo(WEST.x * stride * bed.ctx.data.stepHz);
      }
    });
    called.forEach((e, i) => {
      expect(e.pos.y).toBe(from[i]!.y);
      expect(e.pos.x).toBeCloseTo(from[i]!.x + WEST.x * stride * n);
    });
    // One cue a file: the bracket's one tell, and its end when the graces were over.
    expect(words(bed).filter((w) => w.id === called[0]!.id).map((w) => w.beat)).toEqual(['tell', 'end']);
  });

  it('a called file none of whose bodies is in view marches in, and stands its cue from the tick its first body is seen (l.117, l.606)', () => {
    const bed = bedAt();
    const edge = bed.state.view.w / 2;
    const all = file(bed, 'helper', CALLED, fileMost(), edge + fileGap(), clearRow());
    const head = all[0]!;
    // Out of view, radius and all: it marches, as a file of the waves comes in.
    expect(head.pos.x - head.radius).toBeGreaterThan(bed.state.rider.pos.x + edge);
    let marched = 0;
    const limit = bed.ctx.ticks(bed.state.view.w / bed.data.number('knight_ride_speed_L_s')) * fileMost();
    while (head.onScreenTick < 0 && marched < limit) {
      const was = head.pos.x;
      bed.step(1);
      if (head.onScreenTick < 0) expect(head.pos.x).toBeLessThan(was);
      marched += 1;
    }
    expect(head.onScreenTick).toBeGreaterThanOrEqual(0);
    expect(marchingIn(head)).toBe(CALLED);
    // Seen: it stands for the rest of its first body's grace, and moves on the tick after.
    const stood = all.map((e) => ({ ...e.pos }));
    const left = head.onScreenTick + graceTicks(bed) - bed.state.clock.tick;
    expect(left).toBeGreaterThan(0);
    bed.step(left - 1, () => all.forEach((e, i) => expect(e.pos).toEqual(stood[i])));
    bed.step(2);
    all.forEach((e, i) => expect(e.pos.x).toBeLessThan(stood[i]!.x));
    for (const e of all) expect(marchingIn(e)).toBe(CALLED);
  });

  it('a called file counts on the rule\'s cap and is let go as a file of the waves is: by the knight within the release length, and by a hit (l.605, l.608)', () => {
    const cap = (bed: Bed): number => ruleCap(bed.state, bed.ctx, CAP);
    // The cap: called files up to it march, and the next is denied (its helpers chase plainly).
    const full = bedAt();
    const files = Array.from({ length: cap(full) + 1 }, (_, k) => file(full, 'helper', CALLED + k, 1, east(full), clearRow() * (k + 1)));
    full.step(1);
    expect(formationInPlay(full.state)).toBe(cap(full));
    expect(files.filter((f) => marchingIn(f[0]!) >= 0)).toHaveLength(cap(full));
    expect(marchingIn(files[files.length - 1]![0]!)).toBe(-1);

    // The release length: a file whose row lies within it of the knight is let go when it comes so near.
    const near = bedAt();
    const row = fileRelease() / 2;
    const all = file(near, 'helper', CALLED, fileMost(), east(near), row);
    const limit = near.ctx.ticks(near.state.view.w / near.data.number('knight_ride_speed_L_s')) * fileMost();
    const rider = near.state.rider.pos;
    const away = (e: Enemy): number => Math.hypot(e.pos.x - rider.x, e.pos.y - rider.y);
    near.step(1);
    let ticks = 1;
    // The rule looks before the bodies move: the file marches through a tick it began beyond the length,
    // and is let go on the first tick it began within it.
    let nearest = Math.min(...all.map(away));
    for (; ticks < limit && marchingIn(all[0]!) === CALLED; ticks++) {
      expect(nearest).toBeGreaterThan(fileRelease());
      nearest = Math.min(...all.map(away));
      near.step(1);
    }
    expect(ticks).toBeGreaterThan(graceTicks(near));
    expect(ticks).toBeLessThan(limit);
    for (const e of all) expect(marchingIn(e)).toBe(-1);
    expect(nearest).toBeLessThanOrEqual(fileRelease());

    // A hit: the whole file is let go, under its cue or after it.
    const hit = bedAt();
    const struck = file(hit, 'helper', CALLED, fileMost(), east(hit), clearRow());
    hit.step(2);
    for (const e of struck) expect(marchingIn(e)).toBe(CALLED);
    const last = struck[struck.length - 1]!;
    last.hp -= last.hp / 2;
    hit.step(1);
    for (const e of struck) expect(marchingIn(e)).toBe(-1);
    expect(brackets(hit)).toHaveLength(0);
    expect(words(hit).map((w) => w.beat)).toEqual(['tell', 'end']);
  });
});
