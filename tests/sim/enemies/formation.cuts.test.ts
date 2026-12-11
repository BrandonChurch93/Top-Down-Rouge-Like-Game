// Geometric Formation, the land rule of LA8 (game-plan/ENEMIES-behaviours.md l.603 to l.609): the lines of
// src/sim/enemies/formation.ts that a probe of cuts of Dec 11, 2026, 12:04 to 12:45 AM MT found held by no
// test of the 23 files of tests/ it ran every cut against (each cut laid in the working tree, the files
// run, the file put back; nothing of src committed; the heavier files that ride the rule were not run
// through, so a test of theirs may hold a line too). Each test here says the line of the plan it holds
// and the line of the module whose cut it turns red. No fault of the module was found: the tests hold
// what is. Every older test of a file marches it down the floor's x, and every older call of a giant
// heads its files where the way in runs along x; a rule that dropped the bearing's y share answered the
// same there. No older test reads the speed of a called file that marched in and then stands its cue, and
// none asks a body twice across a full cap.
// Every number is read from the data by its name: the card's measures, the settings, the view.
import { describe, expect, it, vi } from 'vitest';
import { landRuleAttackNumber, settingNumber } from '../../../src/data/index';
import { addEnemy } from '../../../src/sim/contract/index';
import type { BossFight, DataId, Enemy, Vec } from '../../../src/sim/contract/index';
import { FILE_KEY, FORMATION_CARRIERS, FORMATION_GIANTS, GRID_AXES, fileGait, fileMost, fileRelease, formationInPlay, gridAim, inPattern, marchingIn } from '../../../src/sim/enemies/formation';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own
 * 5,000"). PICK (no line of the plan): the least the rule names, as tests/sim/enemies/formation.test.ts. A
 * limit of the clock only: no rule of the game reads it and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
const LAND = 'LA8';
const CAP = 'LandRule.GeometricFormationCap';
const { bolt: CANTOR, file: ACOLYTE } = FORMATION_CARRIERS;
/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** A whole turn and half a step: geometry, no numbers of the game. */
const TURN = Math.PI + Math.PI;
const HALF = TURN / (TURN + TURN);

/** The card's spacing of a file's bodies and its count, by the data's names. */
const gap = (): number => landRuleAttackNumber(CARD, 'fileGap_L');
const most = (): number => landRuleAttackNumber(CARD, 'fileMost');
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const wordOf = (e: Enemy): { id: number; x: number; y: number } | undefined => e.ai[FILE_KEY] as { id: number; x: number; y: number } | undefined;

/** A bed on LA8 at the first level where the rule's own cap holds (l.523), as formation.test.ts lays it. */
function bedAt(): Bed {
  const bed = makeBed();
  bed.state.meta.level = { ...bed.state.meta.level, land: Number(LAND.replace(/\D/g, '')), level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

describe('Geometric Formation: a file marches down each of the floor\'s four bearings (l.605, l.606, l.608)', () => {
  // formation.ts l.709, `march`: the body's facing on the bearing's y. The older test of the march
  // (formation.test.ts, "marches the file straight down its bearing") rides the one bearing down the
  // floor's x.
  /** The number of the file of these scenes: the test's own, no number of the game. */
  const SENT = ['a file of the waves'].length;

  it.each(GRID_AXES.map((axis) => [axis] as const))('down the bearing %o: every body of the file faces the bearing and goes down it at the card\'s gait, its spacing kept, off it by nothing', (axis) => {
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    // The file begins a quarter of the view short of the rider on its bearing, in a row the rider is
    // never within the release length of.
    const back = Math.min(bed.state.view.w, bed.state.view.h) / 4;
    const row = fileRelease() + gap();
    const aside = { x: -axis.y, y: axis.x };
    const all: Enemy[] = [];
    for (let i = 0; i < fileMost(); i++) {
      const e = bed.put(bodyId(bed.data, LAND, ACOLYTE), 'regular', {
        x: rider.x - axis.x * (back + gap() * i) + aside.x * row,
        y: rider.y - axis.y * (back + gap() * i) + aside.y * row,
      });
      e.ai[FILE_KEY] = { id: SENT, x: axis.x, y: axis.y };
      all.push(e);
    }
    const from = all.map((e) => ({ ...e.pos }));
    const n = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
    const stride = hostOf(bed.state, bed.ctx).stride(all[0]!, fileGait());
    expect(stride).toBeGreaterThan(0);
    bed.step(n, () => {
      for (const e of all) {
        expect(marchingIn(e)).toBe(SENT);
        expect({ x: keysOf(e).fx, y: keysOf(e).fy }).toEqual({ x: axis.x, y: axis.y });
        expect(e.vel.x).toBeCloseTo(axis.x * stride * bed.ctx.data.stepHz, 9);
        expect(e.vel.y).toBeCloseTo(axis.y * stride * bed.ctx.data.stepHz, 9);
      }
    });
    all.forEach((e, i) => {
      expect(e.pos.x).toBeCloseTo(from[i]!.x + axis.x * stride * n, 9);
      expect(e.pos.y).toBeCloseTo(from[i]!.y + axis.y * stride * n, 9);
    });
    for (let i = 1; i < all.length; i++) expect(far(all[i]!.pos, all[i - 1]!.pos)).toBeCloseTo(gap(), 9);
  });

  it.each(GRID_AXES.map((axis) => [axis] as const))('on the bearing %o: a file a fight called stands under its cue turned to its bearing, at no speed, and then goes down it ("its 0.40 s neutral file cue before the file moves", LA8-dawnreach-terrace.md l.117)', (axis) => {
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    const back = Math.min(bed.state.view.w, bed.state.view.h) / 4;
    const row = fileRelease() + gap();
    const aside = { x: -axis.y, y: axis.x };
    const all: Enemy[] = [];
    for (let i = 0; i < fileMost(); i++) {
      const e = bed.put(bodyId(bed.data, LAND, ACOLYTE), 'helper', {
        x: rider.x - axis.x * (back + gap() * i) + aside.x * row,
        y: rider.y - axis.y * (back + gap() * i) + aside.y * row,
      });
      e.ai[FILE_KEY] = { id: SENT, x: axis.x, y: axis.y };
      all.push(e);
    }
    const from = all.map((e) => ({ ...e.pos }));
    // The cue: the arrival grace from the tick the bodies were first in view, the first tick of the bed.
    const cue = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
    bed.step(cue, () => {
      all.forEach((e, i) => {
        expect(marchingIn(e)).toBe(SENT);
        expect(e.pos).toEqual(from[i]);
        expect(e.vel).toEqual({ x: 0, y: 0 });
        expect({ x: keysOf(e).fx, y: keysOf(e).fy }).toEqual({ x: axis.x, y: axis.y });
      });
    });
    const stride = hostOf(bed.state, bed.ctx).stride(all[0]!, fileGait());
    bed.step(cue);
    all.forEach((e, i) => {
      expect(marchingIn(e)).toBe(SENT);
      expect(e.pos.x).toBeCloseTo(from[i]!.x + axis.x * stride * cue, 9);
      expect(e.pos.y).toBeCloseTo(from[i]!.y + axis.y * stride * cue, 9);
    });
  });
});

describe('Geometric Formation: a called file that marched in stands under its cue at no speed (LA8-dawnreach-terrace.md l.117; ENEMIES-behaviours.md l.606)', () => {
  // formation.ts l.709, `march`: the speed of a body that stands under the cue. The older tests of the cue
  // read the place of a file that marched in and the speed of one that never moved.
  const CALLED = ['a file a fight called'].length;

  it.each(GRID_AXES.map((axis) => [axis] as const))('on the bearing %o: out of view it marches at its gait; from the tick its first body is seen every body stands, its speed nothing, for the rest of that body\'s grace', (axis) => {
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    const edge = (Math.abs(axis.x) * bed.state.view.w + Math.abs(axis.y) * bed.state.view.h) / 2;
    const row = fileRelease() + gap();
    const aside = { x: -axis.y, y: axis.x };
    const all: Enemy[] = [];
    for (let i = 0; i < fileMost(); i++) {
      const e = bed.put(bodyId(bed.data, LAND, ACOLYTE), 'helper', {
        x: rider.x - axis.x * (edge + gap() * (i + 1)) + aside.x * row,
        y: rider.y - axis.y * (edge + gap() * (i + 1)) + aside.y * row,
      });
      e.ai[FILE_KEY] = { id: CALLED, x: axis.x, y: axis.y };
      all.push(e);
    }
    const head = all[0]!;
    const along = (e: Enemy): number => (e.pos.x - rider.x) * axis.x + (e.pos.y - rider.y) * axis.y;
    // Out of view, radius and all: it marches, as a file of the waves comes in.
    expect(along(head) + head.radius).toBeLessThan(-edge);
    const hz = bed.ctx.data.stepHz;
    const limit = bed.ctx.ticks(edge / bed.data.number('knight_ride_speed_L_s')) * fileMost() * fileMost();
    let marched = 0;
    while (head.onScreenTick < 0 && marched < limit) {
      const was = along(head);
      bed.step(1);
      if (head.onScreenTick < 0) {
        expect(along(head)).toBeGreaterThan(was);
        expect(head.vel.x * axis.x + head.vel.y * axis.y).toBeCloseTo((along(head) - was) * hz, 9);
      }
      marched += 1;
    }
    expect(marched).toBeGreaterThan(1);
    expect(head.onScreenTick).toBeGreaterThanOrEqual(0);
    expect(marchingIn(head)).toBe(CALLED);
    // Seen: it stands for the rest of its first body's grace.
    const stood = all.map((e) => ({ ...e.pos }));
    const left = head.onScreenTick + bed.ctx.ticks(bed.data.number('arrival_grace_s')) - bed.state.clock.tick;
    expect(left).toBeGreaterThan(1);
    bed.step(left - 1, () => all.forEach((e, i) => {
      expect(e.pos).toEqual(stood[i]);
      expect(e.vel).toEqual({ x: 0, y: 0 });
    }));
  });
});

describe('Geometric Formation: the files a giant calls, headed where the way in runs along the floor\'s y (LA8-dawnreach-terrace.md l.219; ENEMIES-behaviours.md l.605)', () => {
  // formation.ts l.840, `called`: the place of each next body on the bearing's y. The older test of the
  // call (formation.giant-call.test.ts, "the helpers a Giant Marble Acolyte called are sorted ...") heads
  // both of its files on marks where the way in runs along x.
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

  /**
   * A fight's ring round the knight, the giant in it, and a call's helpers born on the marks, evenly round
   * the wall from half a step on, as formation.giant-call.test.ts lays them: two full files' worth.
   */
  function scene(): { bed: Bed; ring: NonNullable<BossFight['ring']>; giant: Enemy; marks: Vec[]; born: Enemy[] } {
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    const tick = bed.state.clock.tick;
    const ring = { x: rider.x, y: rider.y, r: settingNumber('boss_arena_radius_L'), locked: true };
    const at = { x: rider.x + ring.r * HALF, y: rider.y };
    const hp = bed.state.view.w;
    const giant = addEnemy(bed.state, {
      body: giantId(bed, FORMATION_GIANTS.file), role: 'Swarmer', hpClass: 'Boss', form: 'giant', owner: 'boss', pos: at, prev: { ...at }, vel: { x: 0, y: 0 },
      radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: hp,
      spawnTick: tick, onScreenTick: tick, targetable: true, contact: false, contactClass: 'Hit',
      slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
    });
    const fight: BossFight = { fight: 0, last: false, card: '', enemyId: giant.id, stage: 'fight', warningUntil: tick, ring, open: false, openUntil: tick, own: {} };
    bed.state.boss = fight;
    const n = most() + most();
    const marks: Vec[] = [];
    for (let k = 0; k < n; k++) {
      const a = ((k + HALF) * TURN) / n;
      marks.push({ x: ring.x + Math.cos(a) * ring.r, y: ring.y + Math.sin(a) * ring.r });
    }
    const born = marks.map((m) => bed.put(bodyId(bed.data, LAND, ACOLYTE), 'helper', { ...m }));
    return { bed, ring, giant, marks, born };
  }

  it('each next body of a file stands the card\'s spacing behind the one before it against the bearing, on a bearing down the floor\'s y as on one down its x', () => {
    const s = scene();
    expect(most()).toBeGreaterThan(['the head', 'the body behind it'].length);
    // The call's order turned so that each file is headed by the helper born where the way in runs most
    // along y: the order born is the call's to give (the boss tells the rule the bodies it bore).
    const order = s.born.map((_e, i) => i).sort((a, b) => Math.abs(wayIn(s.ring, s.marks[b]!).y) - Math.abs(wayIn(s.ring, s.marks[a]!).y));
    const heads = order.filter((i) => wayIn(s.ring, s.marks[i]!).y !== 0);
    expect(heads.length).toBeGreaterThan(0);
    const rest = order.filter((i) => !heads.includes(i));
    // One file to a head: the head, then bodies of the rest to fill it.
    const told: number[] = [];
    const files: number[][] = [];
    for (const head of heads) {
      if (rest.length < most() - 1) break;
      const one = [head, ...rest.splice(0, most() - 1)];
      files.push(one);
      told.push(...one);
    }
    expect(files.length).toBeGreaterThan(0);
    enemies.landRuleCalled!(s.bed.state, s.bed.ctx, s.giant, told.map((i) => s.born[i]!));
    for (const one of files) {
      const head = s.born[one[0]!]!;
      const way = wayIn(s.ring, s.marks[one[0]!]!);
      expect(Math.abs(way.y)).toBeGreaterThan(0);
      expect(far(head.pos, s.marks[one[0]!]!)).toBeLessThanOrEqual(ROUND);
      expect(wordOf(head)).toEqual({ id: Number.MAX_SAFE_INTEGER - head.id, x: way.x, y: way.y });
      for (let k = 1; k < most(); k++) {
        const e = s.born[one[k]!]!;
        const place = { x: head.pos.x - way.x * gap() * k, y: head.pos.y - way.y * gap() * k };
        expect(far(e.pos, place), `body ${k} of the file headed by ${one[0]}`).toBeLessThanOrEqual(ROUND);
        expect(e.prev, `body ${k} of the file headed by ${one[0]}`).toEqual(e.pos);
        expect(wordOf(e), `body ${k} of the file headed by ${one[0]}`).toEqual(wordOf(head));
      }
    }
  });
});

describe('Geometric Formation: a body the rule denies holds no axis of an older asking (l.605, the cap\'s count; l.609, "a denied formation may fall back to the fully warned plain parent move")', () => {
  // formation.ts l.404, `gridAim`: the note of the axis is struck at each asking, before the cap is read.
  // A rule that left it counted the plain card of a denied body as an axis Bolt in play where the knight
  // stands down the line of the axis it was once given. No older test asks a body twice across a full cap.
  it('a Cantor once given an axis and then denied at a full cap is no pattern in play, though its plain card is told down that same line', () => {
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    const host = hostOf(bed.state, bed.ctx);
    const span = Math.min(bed.state.view.w, bed.state.view.h) / 4;
    /** A Cantor from which the knight stands straight down an axis: its plain bearing is the axis itself. */
    const cantor = (axis: Vec, along: number): Enemy => bed.put(bodyId(bed.data, LAND, CANTOR), 'regular', { x: rider.x - axis.x * along, y: rider.y - axis.y * along });
    const tellDown = (e: Enemy, axis: Vec): void => {
      const k = keysOf(e);
      k.st = 'tell';
      k.dx = axis.x;
      k.dy = axis.y;
    };
    const first = GRID_AXES[0]!;
    const e = cantor(first, span);
    // The first asking: the axis, and its tell down it is a pattern in play.
    expect(gridAim(bed.state, bed.ctx, host, e, { x: first.x, y: first.y })).toEqual(first);
    tellDown(e, first);
    expect(inPattern(bed.state, e)).toBe(true);
    // Its pattern ends: the body moves again.
    keysOf(e).st = 'move';
    expect(inPattern(bed.state, e)).toBe(false);
    expect(formationInPlay(bed.state)).toBe(0);
    // The cap is filled by others, each given its axis and telling down it.
    const cap = ruleCap(bed.state, bed.ctx, CAP);
    expect(cap).toBeGreaterThan(0);
    for (let j = 0; j < cap; j++) {
      const axis = GRID_AXES[(j + 1) % GRID_AXES.length]!;
      const o = cantor(axis, span + (span * j) / (cap + cap));
      expect(gridAim(bed.state, bed.ctx, host, o, { x: axis.x, y: axis.y }), `the Cantor ${j}`).toEqual(axis);
      tellDown(o, axis);
    }
    expect(formationInPlay(bed.state)).toBe(cap);
    // The second asking, the cap full: the plain aim, and that is the line of the old axis.
    bed.state.clock.tick += 1;
    const plain = { x: first.x, y: first.y };
    expect(gridAim(bed.state, bed.ctx, host, e, plain)).toBe(plain);
    tellDown(e, plain);
    expect(inPattern(bed.state, e)).toBe(false);
    expect(formationInPlay(bed.state)).toBe(cap);
  });
});
