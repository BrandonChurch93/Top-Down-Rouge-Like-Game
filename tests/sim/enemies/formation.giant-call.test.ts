// Geometric Formation, the land rule of LA8: THE FILES A GIANT CALLS (Land 8's difference D6, the keeper's
// row O2391). game-plan/boss-cards/LA8-dawnreach-terrace.md l.219, the Giant Marble Acolyte's Warcry Rally:
// "Called Acolytes: they carry the land rule as their regular does: the six arrive in files of up to three,
// 0.80 L apart; in a file they cannot attack"; l.220: "as do the files of the Acolytes it calls";
// game-plan/ENEMIES-behaviours.md l.517: "arena helpers keep the plain attack unless the fight explicitly
// calls for the land variant"; l.605, the file's count and spacing; game-plan/ENEMIES-bosses.md l.108:
// "Helpers enter at least 2 L from the rider".
//
// The giant's kit bears its helpers on its entry marks and tells the land's rule of them once a call, after
// the last birth (the contract's seam EnemiesModule.landRuleCalled; src/sim/boss/index.ts, callHelpers). The
// rule's answer is held here, through the real module's door:
//  1. the helpers a Giant Marble Acolyte called are sorted, in the order born, into files of up to the
//     card's count: a file's first body stays where it was born, each next one stands the card's spacing
//     behind it against the file's bearing, and all of a file carry one word (the file's number, the bearing);
//  2. the bearing is the floor's axis that leads in through the ring wall where the first body stands;
//  3. the files are then the rule's as any file a fight calls: they march in their files and the cue is
//     said once a file, of its first body;
//  4. the file's number is never one the director counts and never another file's; a called file takes no
//     place of the waves' file budget and writes nothing in the director's bag (the enemies' builder's
//     conditions (a) and (b) of Dec 10, 2026, 4:56 AM MT);
//  5. a call the rule does not answer leaves the state as it was: another giant's, another land's, helpers
//     of another body, a fight with no ring;
//  6. no helper is set nearer the knight than the helpers' clearance: the file ends before such a place.
//  7. the edges of the call, each held after a mutation sweep of `called` and `wayThrough` (Dec 10, 2026): the
//     tie of two axes, the bodies passed over, a caller that is no giant, a march that leads no nearer the
//     knight, a place exactly the clearance away, a place the field denies, a word of its own for each body.
// The scenes are made cases: the ring is laid round the knight as the boss leaves a fight's in the state,
// the marks stand evenly round its wall as the kit lays them, and the helpers are born by the real module.
// Every number is read from the data by its name; the count of marks is the test's own (two full files).
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { landRuleAttackNumber, settingNumber } from '../../../src/data/index';
import { addEnemy, hashState } from '../../../src/sim/contract/index';
import type { BossFight, DataId, Enemy, Hazard, SimEvent, Vec } from '../../../src/sim/contract/index';
import { askFile, newFileBook, readFileAnswers } from '../../../src/sim/director/file-budget';
import type { FileBook } from '../../../src/sim/director/file-budget';
import { BRACKET, FILE_KEY, FORMATION_CARRIERS, FORMATION_GIANTS, FORMATION_RULE, GRID_AXES, fileGait, fileMost, gridPart, marchingIn } from '../../../src/sim/enemies/formation';
import { bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names, as tests/sim/enemies/formation.called.test.ts. A
 * limit of the clock only: no rule of the game reads it.
 */
const CALL_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: CALL_LIMIT_MS });

const CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
const LAND = 'LA8';
const CAP = 'LandRule.GeometricFormationCap';
const { bolt: CANTOR, file: ACOLYTE } = FORMATION_CARRIERS;
/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** A whole turn and half a step: geometry, no numbers of the game. */
const TURN = Math.PI + Math.PI;
const HALF = TURN / (TURN + TURN);
/** The number of a file of the waves in these scenes, as the director counts them from one: the test's own. */
const SENT = ['a file of the waves'].length;

/** The card's spacing of a file's bodies and its count, by the data's names. */
const gap = (): number => landRuleAttackNumber(CARD, 'fileGap_L');
const most = (): number => landRuleAttackNumber(CARD, 'fileMost');
/** The marks of these scenes: two full files' worth, the test's own count. */
const marksCount = (): number => most() + most();

type BeatEvent = Extract<SimEvent, { type: 'attackBeat' }>;
const tells = (bed: Bed): BeatEvent[] => bed.events.filter((ev): ev is BeatEvent => ev.type === 'attackBeat' && ev.attack === FORMATION_RULE && ev.beat === 'tell');
const brackets = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === BRACKET && h.phase !== 'spent');
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const wordOf = (e: Enemy): { id: number; x: number; y: number } | undefined => e.ai[FILE_KEY] as { id: number; x: number; y: number } | undefined;

/** A bed on LA8 at the first level where the rule's own cap holds, as formation.called.test.ts lays it; `land` false: the bed's own land. */
function bedAt(land = true): Bed {
  const bed = makeBed();
  if (!land) return bed;
  bed.state.meta.level = { ...bed.state.meta.level, land: Number(LAND.replace(/\D/g, '')), level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/** The data id of a giant's body by its shown name, as the boss finds it (the catalogue's row). */
function giantId(bed: Bed, name: string): DataId {
  for (const group of Object.values(bed.data.tables.catalogue)) {
    for (const id of group.order) if (group.items[id]!['Land']?.raw === LAND && group.items[id]!['Shown name']?.raw === name) return id as DataId;
  }
  throw new Error(`no body "${name}" of ${LAND}`);
}

/** The floor's axis that leads in through the ring wall at a place: of the four, the one most toward the ring's middle. */
function wayIn(ring: Vec, p: Vec): Vec {
  const toward = (a: Vec): number => (ring.x - p.x) * a.x + (ring.y - p.y) * a.y;
  return GRID_AXES.reduce((best, a) => (toward(a) > toward(best) ? a : best));
}

interface Scene { bed: Bed; ring: NonNullable<BossFight['ring']>; giant: Enemy; marks: Vec[]; born: Enemy[] }

/**
 * A fight's ring round the knight, the giant in it, and a call's helpers born on the marks, evenly round the
 * wall from half a step on, as the kit lays them (src/sim/boss/index.ts, the Warcry's marks). `name`: the
 * giant; `helper`: the body called; `ringed` false: no fight in the state.
 */
function scene(o: { name?: string; helper?: string; land?: boolean; ringed?: boolean } = {}): Scene {
  const bed = bedAt(o.land ?? true);
  const rider = bed.state.rider.pos;
  const tick = bed.state.clock.tick;
  const ring = { x: rider.x, y: rider.y, r: settingNumber('boss_arena_radius_L'), locked: true };
  const at = { x: rider.x + ring.r * HALF, y: rider.y };
  const hp = bed.state.view.w;
  const giant = addEnemy(bed.state, {
    body: giantId(bed, o.name ?? FORMATION_GIANTS.file), role: 'Swarmer', hpClass: 'Boss', form: 'giant', owner: 'boss', pos: at, prev: { ...at }, vel: { x: 0, y: 0 },
    radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: hp,
    spawnTick: tick, onScreenTick: tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
  if (o.ringed ?? true) {
    const fight: BossFight = { fight: 0, last: false, card: '', enemyId: giant.id, stage: 'fight', warningUntil: tick, ring, open: false, openUntil: tick, own: {} };
    bed.state.boss = fight;
  }
  const n = marksCount();
  const marks: Vec[] = [];
  for (let k = 0; k < n; k++) {
    const a = ((k + HALF) * TURN) / n;
    marks.push({ x: ring.x + Math.cos(a) * ring.r, y: ring.y + Math.sin(a) * ring.r });
  }
  const born = marks.map((m) => bed.put(bodyId(bed.data, LAND, o.helper ?? ACOLYTE), 'helper', { ...m }));
  return { bed, ring, giant, marks, born };
}

/** The giant's call told through the real module's door, as the boss tells it. */
const call = (s: Scene, born: readonly Enemy[] = s.born): void => enemies.landRuleCalled!(s.bed.state, s.bed.ctx, s.giant, born);

describe('Geometric Formation: the files a giant calls (LA8-dawnreach-terrace.md l.219, l.220; ENEMIES-behaviours.md l.517, l.605)', () => {
  it('the count and the spacing of a file are the card\'s by the data\'s names, and the count is the one the rule marches by', () => {
    expect(most()).toBe(fileMost());
    expect(most()).toBeGreaterThan(1);
    expect(gap()).toBeGreaterThan(0);
  });

  it('the helpers a Giant Marble Acolyte called are sorted, in the order born, into files of up to the card\'s count: the first stays on its mark, each next stands the spacing behind it against the bearing, and all carry the file\'s word (l.219)', () => {
    const s = scene();
    for (const [i, e] of s.born.entries()) expect(far(e.pos, s.marks[i]!), `helper ${i} is born on its mark`).toBeLessThanOrEqual(ROUND);
    call(s);
    const ids = new Set<number>();
    for (let from = 0; from < s.born.length; from += most()) {
      const head = s.born[from]!;
      const way = wayIn(s.ring, s.marks[from]!);
      // The first body: where it was born, and the word with the file's number and the way in at its mark.
      expect(far(head.pos, s.marks[from]!), `the head of the file from ${from}`).toBeLessThanOrEqual(ROUND);
      expect(wordOf(head), `the head of the file from ${from}`).toEqual({ id: Number.MAX_SAFE_INTEGER - head.id, x: way.x, y: way.y });
      ids.add(wordOf(head)!.id);
      for (let k = 1; k < most(); k++) {
        const e = s.born[from + k]!;
        const place = { x: head.pos.x - way.x * gap() * k, y: head.pos.y - way.y * gap() * k };
        expect(far(e.pos, place), `body ${k} of the file from ${from}`).toBeLessThanOrEqual(ROUND);
        // Set there, not carried there: no stride is drawn between the mark and the place.
        expect(e.prev, `body ${k} of the file from ${from}`).toEqual(e.pos);
        expect(wordOf(e), `body ${k} of the file from ${from}`).toEqual(wordOf(head));
      }
    }
    // One number a file; every body of the call is a body of a file by the rule's own reading.
    expect(ids.size).toBe(s.born.length / most());
    for (const e of s.born) expect(gridPart(s.bed.ctx, e)).toBe('file');
  });

  it('a call of fewer than a file\'s count more than a full file: the last heads a file of its own, on its own mark', () => {
    const s = scene();
    const some = s.born.slice(0, most() + [s.born[most()]].length);
    call(s, some);
    const last = some[some.length - 1]!;
    const way = wayIn(s.ring, s.marks[most()]!);
    expect(far(last.pos, s.marks[most()]!)).toBeLessThanOrEqual(ROUND);
    expect(wordOf(last)).toEqual({ id: Number.MAX_SAFE_INTEGER - last.id, x: way.x, y: way.y });
    expect(wordOf(last)!.id).not.toBe(wordOf(some[0]!)!.id);
    // The helpers of the marks the call did not name are left as they were born: no word, on their marks.
    for (let i = some.length; i < s.born.length; i++) {
      expect(wordOf(s.born[i]!), `helper ${i}`).toBeUndefined();
      expect(far(s.born[i]!.pos, s.marks[i]!), `helper ${i}`).toBeLessThanOrEqual(ROUND);
    }
  });

  it('the files are the rule\'s from the next move: they march in their files, and the cue is said once a file, of its first body (l.606)', () => {
    const s = scene();
    call(s);
    const heads = s.born.filter((_, i) => i % most() === 0);
    s.bed.step(1);
    for (const e of s.born) expect(marchingIn(e)).toBe(wordOf(e)!.id);
    // The cue comes when a body of the file is in view: within a march of the ring's radius and the grace.
    const stride = hostOf(s.bed.state, s.bed.ctx).stride(s.born[0]!, fileGait());
    expect(stride).toBeGreaterThan(0);
    const within = Math.ceil(s.ring.r / stride) + s.bed.ctx.ticks(s.bed.data.number('arrival_grace_s'));
    for (let t = 0; t < within && tells(s.bed).length < heads.length; t++) s.bed.step(1);
    expect(tells(s.bed).map((w) => w.id).sort((a, b) => a - b)).toEqual(heads.map((e) => e.id).sort((a, b) => a - b));
    // The same call with no answer asked: plain helpers, no file, no bracket, no cue (the control).
    const plain = scene();
    plain.bed.step(within);
    for (const e of plain.born) expect(marchingIn(e)).toBe(-1);
    expect(brackets(plain.bed)).toHaveLength(0);
    expect(tells(plain.bed)).toHaveLength(0);
  });

  it('the file\'s number is no number of the waves and no other file\'s, and a called file takes no place of the waves\' file budget: the director\'s bag and its book stand as with no call', () => {
    // A file of the waves asked for and not answered yet, its bodies out of view: the book as the director keeps it.
    const lay = (s: Scene): FileBook => {
      const book = newFileBook();
      (s.bed.state.director.own as unknown as { fileBook: FileBook }).fileBook = book;
      const rider = s.bed.state.rider.pos;
      const west = GRID_AXES.find((a) => a.x < 0)!;
      for (let k = 0; k < most(); k++) {
        const e = s.bed.put(bodyId(s.bed.data, LAND, ACOLYTE), 'regular', { x: rider.x + s.bed.state.view.w - west.x * gap() * k, y: rider.y });
        e.ai[FILE_KEY] = { id: SENT, x: west.x, y: west.y };
      }
      askFile(book, SENT, s.bed.state.clock.tick);
      return book;
    };
    const read = (s: Scene, book: FileBook): void => readFileAnswers(book, s.bed.state.enemies, s.bed.state.hazards, s.bed.state.clock.tick);
    const called = scene();
    const book = lay(called);
    const before = JSON.stringify(called.bed.state.director);
    call(called);
    // The call itself: nothing of the director's is written.
    expect(JSON.stringify(called.bed.state.director)).toBe(before);
    const ids = new Set(called.born.map((e) => wordOf(e)!.id));
    expect(ids.size).toBe(called.born.length / most());
    expect(ids.has(SENT)).toBe(false);
    for (const id of ids) expect(book.held.some((h) => h.id === id)).toBe(false);
    // The control: the same scene with no call. The book reads the same answers on every tick of the two.
    const plain = scene();
    const plainBook = lay(plain);
    const ticks = called.bed.ctx.ticks(called.bed.data.number('arrival_grace_s')) + called.bed.ctx.ticks(called.bed.data.number('arrival_grace_s'));
    for (let t = 0; t < ticks; t++) {
      called.bed.step(1);
      plain.bed.step(1);
      read(called, book);
      read(plain, plainBook);
      expect(book, `tick ${t}`).toEqual(plainBook);
    }
    expect(JSON.stringify(called.bed.state.director)).toBe(JSON.stringify(plain.bed.state.director));
    // The called files did stand in that time: the control is no empty one.
    expect(called.born.some((e) => marchingIn(e) === wordOf(e)!.id)).toBe(true);
  });

  it('a call the rule does not answer leaves the state as it was: another giant\'s, another land\'s, helpers of another body, a fight with no ring', () => {
    const cases: [string, Scene][] = [
      ['the Giant Dawn Lancer calls', scene({ name: FORMATION_GIANTS.ram })],
      ['a level of another land', scene({ land: false })],
      ['helpers of the Cantor\'s body', scene({ helper: CANTOR })],
      ['no ring in the state', scene({ ringed: false })],
    ];
    for (const [what, s] of cases) {
      const before = hashState(s.bed.state);
      call(s);
      expect(hashState(s.bed.state), what).toBe(before);
      for (const e of s.born) expect(wordOf(e), what).toBeUndefined();
    }
    // A body in the call that is no helper of the enemies' is passed over; the helpers beside it are sorted.
    const s = scene();
    const regular = s.bed.put(bodyId(s.bed.data, LAND, ACOLYTE), 'regular', { x: s.ring.x, y: s.ring.y + s.ring.r * HALF });
    const was = { ...regular.pos };
    call(s, [regular, ...s.born]);
    expect(wordOf(regular)).toBeUndefined();
    expect(regular.pos).toEqual(was);
    expect(wordOf(s.born[0]!)).toBeDefined();
  });

  it('no helper is set nearer the knight than the helpers\' clearance: the file ends before such a place, and the helper keeps its own mark (ENEMIES-bosses.md l.108)', () => {
    const s = scene();
    const clear = s.bed.data.number('boss_helper_clearance_L');
    const head = s.born[0]!;
    const way = wayIn(s.ring, s.marks[0]!);
    // The knight one spacing ahead of the first body, on its bearing: the place behind it is within the clearance.
    s.bed.state.rider.pos = { x: head.pos.x + way.x * gap(), y: head.pos.y + way.y * gap() };
    const rider = s.bed.state.rider.pos;
    expect(far({ x: head.pos.x - way.x * gap(), y: head.pos.y - way.y * gap() }, rider)).toBeLessThan(clear);
    call(s);
    expect(wordOf(head)).toEqual({ id: Number.MAX_SAFE_INTEGER - head.id, x: way.x, y: way.y });
    // The second born was not set behind the first: it stands on its own mark, in no file of the first's number.
    expect(far(s.born[1]!.pos, s.marks[1]!)).toBeLessThanOrEqual(ROUND);
    for (const [i, e] of s.born.entries()) {
      if (i > 0) expect(wordOf(e)?.id, `helper ${i}`).not.toBe(wordOf(head)!.id);
      const moved = far(e.pos, s.marks[i]!) > ROUND;
      if (moved) expect(far(e.pos, rider), `helper ${i} was set`).toBeGreaterThanOrEqual(clear);
    }
    // The others still came in files: the call is not thrown away for one place.
    expect(s.born.some((e, i) => i > 0 && far(e.pos, s.marks[i]!) > ROUND)).toBe(true);
  });
});

/** A body of a call set on a place of the test's own, as born there: no stride between. */
function setAt(e: Enemy, p: Vec): void {
  e.pos.x = p.x;
  e.pos.y = p.y;
  e.prev.x = p.x;
  e.prev.y = p.y;
}

/** The place one spacing behind a body, against a bearing. */
const behind = (e: Enemy, way: Vec): Vec => ({ x: e.pos.x - way.x * gap(), y: e.pos.y - way.y * gap() });

describe('Geometric Formation: the edges of a giant\'s call (the picks of src/sim/enemies/formation.ts, called and wayThrough)', () => {
  it('of two axes that lead in as far, the first of the floor\'s four is the bearing: a fixed order, no draw', () => {
    const s = scene();
    const head = s.born[0]!;
    // The ring round the floor's own middle and the first body on its diagonal: two axes lead in as far.
    s.ring.x = 0;
    s.ring.y = 0;
    s.bed.state.rider.pos = { x: 0, y: 0 };
    setAt(head, { x: s.ring.r * HALF, y: s.ring.r * HALF });
    const toward = (a: Vec): number => (s.ring.x - head.pos.x) * a.x + (s.ring.y - head.pos.y) * a.y;
    const best = Math.max(...GRID_AXES.map(toward));
    const tied = GRID_AXES.filter((a) => toward(a) === best);
    expect(tied.length, 'the scene is a tie').toBeGreaterThan(1);
    call(s);
    expect(wordOf(head)).toEqual({ id: Number.MAX_SAFE_INTEGER - head.id, x: tied[0]!.x, y: tied[0]!.y });
  });

  it('a body of the call that is gone, that is the boss\'s own, or that marches in a file already is passed over: it keeps its place and its word, and the next born stands in its stead', () => {
    const west = GRID_AXES.find((a) => a.x < 0)!;
    const cases: [string, (e: Enemy) => void][] = [
      ['gone in the tick of its birth', (e) => { e.gone = true; }],
      ['a body of the boss\'s own', (e) => { e.owner = 'boss'; }],
      ['in a file already', (e) => { e.ai[FILE_KEY] = { id: SENT, x: west.x, y: west.y }; }],
    ];
    for (const [what, mark] of cases) {
      const s = scene();
      const head = s.born[0]!;
      const out = s.born[1]!;
      const next = s.born[2]!;
      mark(out);
      const was = JSON.stringify({ pos: out.pos, prev: out.prev, ai: out.ai });
      call(s);
      expect(JSON.stringify({ pos: out.pos, prev: out.prev, ai: out.ai }), what).toBe(was);
      // The third born stands where the second would have: one spacing behind the first, in its file.
      expect(far(next.pos, behind(head, wayIn(s.ring, s.marks[0]!))), what).toBeLessThanOrEqual(ROUND);
      expect(wordOf(next), what).toEqual(wordOf(head));
    }
  });

  it('a caller that is no giant of a fight is not answered, though its body is the Giant Marble Acolyte\'s', () => {
    const cases: [string, (e: Enemy) => void][] = [
      ['a body of the enemies\'', (e) => { e.owner = 'enemies'; }],
      ['a body of another form', (e) => { e.form = 'elite'; }],
    ];
    for (const [what, mark] of cases) {
      const s = scene();
      mark(s.giant);
      const before = hashState(s.bed.state);
      call(s);
      expect(hashState(s.bed.state), what).toBe(before);
      for (const e of s.born) expect(wordOf(e), what).toBeUndefined();
    }
  });

  it('a helper heads a file only where its march leads toward the knight: abreast of him or past him on its bearing it is left a plain helper on its mark, and the next born is tried', () => {
    // The knight's place along the first body's bearing: abreast of it (nothing), and one spacing behind it.
    for (const past of [gap() - gap(), gap()]) {
      const s = scene();
      const head = s.born[0]!;
      const second = s.born[1]!;
      const way = wayIn(s.ring, s.marks[0]!);
      s.bed.state.rider.pos = { x: way.x === 0 ? s.ring.x : head.pos.x - way.x * past, y: way.y === 0 ? s.ring.y : head.pos.y - way.y * past };
      const rider = s.bed.state.rider.pos;
      expect((rider.x - head.pos.x) * way.x + (rider.y - head.pos.y) * way.y, `past ${past}`).toBeLessThanOrEqual(0);
      call(s);
      expect(wordOf(head), `past ${past}`).toBeUndefined();
      expect(far(head.pos, s.marks[0]!), `past ${past}`).toBeLessThanOrEqual(ROUND);
      // The second born heads the file in its stead, on its own mark, and the third stands behind it.
      const next = wayIn(s.ring, s.marks[1]!);
      expect(far(second.pos, s.marks[1]!), `past ${past}`).toBeLessThanOrEqual(ROUND);
      expect(wordOf(second), `past ${past}`).toEqual({ id: Number.MAX_SAFE_INTEGER - second.id, x: next.x, y: next.y });
      expect(far(s.born[2]!.pos, behind(second, next)), `past ${past}`).toBeLessThanOrEqual(ROUND);
      expect(wordOf(s.born[2]!), `past ${past}`).toEqual(wordOf(second));
    }
  });

  it('a place exactly the clearance from the knight is taken ("at least", ENEMIES-bosses.md l.108), and no place set is a negative zero', () => {
    const s = scene();
    const clear = s.bed.data.number('boss_helper_clearance_L');
    // The scene's need: the knight stands ahead of the first body, the clearance from the place behind it.
    expect(clear).toBeGreaterThan(gap());
    const west = GRID_AXES.find((a) => a.x < 0)!;
    const head = s.born[0]!;
    const second = s.born[1]!;
    // The first body one spacing west of the floor's middle line, on a negative zero; the wall east of the ring's middle there.
    s.ring.x = -gap() - s.ring.r;
    s.ring.y = 0;
    setAt(head, { x: -gap(), y: -0 });
    s.bed.state.rider.pos = { x: -clear, y: 0 };
    const rider = s.bed.state.rider.pos;
    expect(wayIn(s.ring, head.pos)).toEqual(west);
    // The place behind the first body is the floor's middle, and the knight is the clearance from it, to the last bit.
    expect(hypot(rider.x - (head.pos.x - west.x * gap()), rider.y)).toBe(clear);
    call(s);
    expect(wordOf(head)).toEqual({ id: Number.MAX_SAFE_INTEGER - head.id, x: west.x, y: west.y });
    expect(wordOf(second)).toEqual(wordOf(head));
    expect(Object.is(second.pos.x, 0), `x ${second.pos.x}`).toBe(true);
    expect(Object.is(second.pos.y, 0), `y ${second.pos.y}`).toBe(true);
    expect(second.prev).toEqual(second.pos);
  });

  it('where the field gives no free place for a body, the file ends before it, and the helper left over heads the next file on its own mark', () => {
    const shifts: [string, Vec][] = [['pushed along the floor\'s first axis', GRID_AXES[0]!], ['pushed along its second', GRID_AXES[1]!]];
    for (const [what, shift] of shifts) {
      const s = scene();
      const head = s.born[0]!;
      const second = s.born[1]!;
      const way = wayIn(s.ring, s.marks[0]!);
      const denied = behind(head, way);
      // The field of the bed gives every place free; this one answers as the real field does where a solid stands.
      const field: { freePlace?: NonNullable<Bed['ctx']['modules']['field']['freePlace']> } = s.bed.ctx.modules.field;
      field.freePlace = (_state, _ctx, pos, radius) => (far(pos, denied) <= ROUND ? { x: pos.x + shift.x * radius, y: pos.y + shift.y * radius } : pos);
      call(s);
      expect(wordOf(head), what).toEqual({ id: Number.MAX_SAFE_INTEGER - head.id, x: way.x, y: way.y });
      // The second born was not set behind the first, nor further back: it heads the next file on its own mark.
      const next = wayIn(s.ring, s.marks[1]!);
      expect(far(second.pos, s.marks[1]!), what).toBeLessThanOrEqual(ROUND);
      expect(wordOf(second), what).toEqual({ id: Number.MAX_SAFE_INTEGER - second.id, x: next.x, y: next.y });
      expect(far(s.born[2]!.pos, behind(second, next)), what).toBeLessThanOrEqual(ROUND);
      expect(wordOf(s.born[2]!), what).toEqual(wordOf(second));
    }
  });

  it('each body of a file holds a word of its own: no two bodies share one object', () => {
    const s = scene();
    call(s);
    const words = s.born.map((e) => e.ai[FILE_KEY]);
    for (const w of words) expect(w).toBeDefined();
    expect(new Set(words).size).toBe(words.length);
  });
});
