// WHAT OF THE TOP OF THE HUD GOES SEE-THROUGH OVER A BODY, AS THE APP DRAWS IT.
//
// THE CURE BEFORE THE PIECE (the screens and app builder's yes of Dec 9, 2026, 4:01 PM MT, to the weapons
// helper's find): the lead's ruling of Dec 6, 2026, 12:57 AM MT ("a piece of the top strip goes see-through to
// UNDER_BODY_SHARE while the drawn body of an ELITE IN HIS TELL lies under it ... eased over 6 steps, at once
// under Reduce motion, live play only, never under a panel") has its rule in src/ui/slots-thin.ts (the pieces,
// the ones he stands under, what is thinned; tests/ui/strip-thin.test.ts) and was never drawn: the app's one
// memory of strengths (src/app/slots-under.ts) kept the two rows of slots alone, and no file of src/app asked
// which pieces of the strip an elite stands under.
//
// Held here through the app's own door (`Core.slotsUnder`, noted a step of the page a step), on a quiet field
// in each of the four windows:
//   W1. THE STRIP'S PIECE OVER AN ELITE IN HIS TELL GOES DOWN TO THE SHARE over the ease's steps, every piece
//       his box does not meet and both rows of slots whole, and comes back up when his tell is over;
//   W2. UNDER REDUCE MOTION at the first step, and whole at the first step after;
//   W3. THE HUD AS LAID is thinned by those strengths: the pieces of that piece at the share of their own
//       strength, every other piece the very one; never under a panel.
//
// THE PIECE (the lead's sa24 of Dec 9, 2026, 3:52 PM MT, R48, as the screens and app builder ordered it at
// 3:57 PM MT: "At the first step of the fight of the lord on LA1.10 ... the lord stands wholly under the clock,
// the name plate and the bar on the sideways phone, and his head and halberd under the bar on the computer";
// game-plan/SCREENS-run.md l.993: the bar never covers the knight or the silhouette of the lord; "THE CURE: the
// plates of the bar drawn at UNDER_BODY_SHARE over a big body, as the slot rows are today ... a drawing alone,
// no rule, no camera, no stored ride"): each piece of THE BOSS'S BLOCK is drawn at the share while the drawn
// box of a big body (the bodies of partsUnderBody, no new list) lies under it, by the same memory, the same
// ease and the same thinning as the rows and the strip's pieces. NOT WIDENED: the clock and Pause stay whole
// over a big body (the ruling of Dec 5).
//   B1. THE PIECES: every piece of every carried file of the boss's bar that is pinned to the window's top is
//       of ONE part: a row of slots, a piece of the strip or a piece of the block;
//   B2. in each window, under each kind of bar and each of its moments, THE FIGHT'S OWN BODY with its head in
//       a piece, and with its feet in it, thins the pieces of the block its box meets (the rule by this file's
//       own hand) and no other, the clock and Pause whole; clear of the block, nothing; an elite in his tell
//       and a common body, nothing of the block; the bar as laid is thinned by those strengths, its fill with
//       it and not hidden, every other word of a piece as it was; under a panel the very list;
//   B3. a giant and a Lord as the fight's own body does; B4. the ease, and back up when the body is gone.
// Every expectation is asked of the carried files, of the plan's table and data and of the binders' own names.
// No number of the game is typed here.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { planTable } from '../../src/data/index';
import { addEnemy, setViewBase } from '../../src/sim/contract/index';
import type { Enemy, EnemyAct, EnemyForm, HudRect, State } from '../../src/sim/contract/index';
import { drawnHeightL } from '../../src/scenes/level/bodies';
import type { Core } from '../../src/app/core';
import { bound } from '../../src/ui/bound';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { buildData, levelId } from '../../src/sim/contract/index';
import type { LevelId } from '../../src/sim/contract/index';
import { screens as BAR_SCREENS } from '../../src/ui/binders/boss_bar';
import * as top from '../../src/ui/hud-top';
import { BAR_KINDS, barKindOf, barMomentsOf, HUD_OVER_PARTS, partsUnderBody, TOP_PINS, UNDER_BODY_EASE_STEPS, UNDER_BODY_SHARE } from '../../src/ui/hud-top';
import type { BarKind } from '../../src/ui/hud-top';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { STRIP_PIECES, stripShares, THIN_PARTS, thinUnder } from '../../src/ui/slots-thin';
import { pinnedRect } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { layoutFile, makeCore, quietField, SEED, WINDOW_NAMES } from '../app/helpers';
import { stand as standFight } from './binders/boss_helpers';
import { RIDES_LOOP_MS } from './fit/patience';

/**
 * This file's own time limit, in ms, for each of its tests: each rides the real loop a few steps in a window
 * (tests/ui/fit/patience.ts: `RIDES_LOOP_MS` for a test that rides the loop). A number of the tests' own
 * patience, none of the game's.
 */
const BAR_UNDER_MS = RIDES_LOOP_MS;
vi.setConfig({ testTimeout: BAR_UNDER_MS, hookTimeout: BAR_UNDER_MS });

/** The four windows (config/showcase.json names a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The HUD's own layout: the screen and its moment of plain play. */
const HUD = ['hud', 'hud_wave'] as const;
const ROWS = Object.keys(HUD_OVER_PARTS);
const STRIP = Object.keys(STRIP_PIECES);
const FULL = 1; // the whole of a share: a unit
const HALF = 2; // the middle of a box: half its side
/** A health no weapon of a few steps ends: the body stands through the case (not a value of the game). */
const STANDS = Number.MAX_SAFE_INTEGER;
const SHARE = UNDER_BODY_SHARE;
const EASE = UNDER_BODY_EASE_STEPS;

type Strengths = Readonly<Record<string, number>>;
/** The strength of a part as the app keeps it: the whole where the app names none. */
const strength = (core: Core, part: string): number => (core.slotsUnder() as Strengths)[part] ?? FULL;
/** The strength of a part `step` steps of the ease down from the whole, and as many up from the share. */
const downAt = (step: number): number => FULL - (step / EASE) * (FULL - SHARE);
const upAt = (step: number): number => SHARE + (step / EASE) * (FULL - SHARE);

/** A class's body radius, the plan's own row (game-plan/BALANCE-feel.md l.233 on). */
function radiusOf(cls: string): number {
  const table = planTable('BALANCE-feel').tables.find((t) => t.header[0] === 'Enemy class' && t.header.includes('Body radius (L)'))!;
  const row = table.rows.find((r) => r[0] === cls)!;
  return Number(row[table.header.indexOf('Body radius (L)')]);
}

/** A ride on a quiet field: no foe but the ones a case stands on it. */
function ride(window: string): { core: Core; state: State; lay: WindowLayout } {
  const core = makeCore(window, SEED, quietField);
  core.act('menu.title.ride');
  core.step();
  return { core, state: core.state()!, lay: core.layout() };
}

interface Made { form: EnemyForm; hpClass: string; radius: number }
const ELITE: Made = { form: 'namedElite', hpClass: 'Elite', radius: radiusOf('Elite') };

/** A body stood with its feet at a place of the ground. */
function stand(state: State, feet: { x: number; y: number }, made: Made): Enemy {
  return addEnemy(state, {
    body: '', role: '', hpClass: made.hpClass, form: made.form, owner: 'enemies',
    pos: { ...feet }, prev: { ...feet }, vel: { x: 0, y: 0 }, radius: made.radius, hurtRadius: made.radius,
    hp: STANDS, maxHp: STANDS, spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: false, contact: false, contactClass: 'Graze',
    slowMult: FULL, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}
/** What a body's card does now (src/sim/contract/types.ts, EnemyAct), in the state told. */
const acts = (state: State, what: EnemyAct['state']): EnemyAct => ({ state: what, since: state.clock.tick, until: state.clock.tick + FULL, card: '', dir: { x: FULL, y: 0 } });

/** A share of the window on the ground the view shows now. */
function onGround(state: State, r: HudRect): HudRect {
  const v = state.view;
  return { part: r.part, x: v.x - v.w / HALF + r.x * v.w, y: v.y - v.h / HALF + r.y * v.h, w: r.w * v.w, h: r.h * v.h };
}
/** The rule by this file's own hand: the pieces whose rectangle on the ground the box of a body of the height `high` meets, its feet at `feet`. */
function met(state: State, pieces: readonly HudRect[], feet: { x: number; y: number }, high: number): string[] {
  const [left, up, right, down] = [feet.x - high / HALF, feet.y - high, feet.x + high / HALF, feet.y];
  return pieces.map((r) => onGround(state, r)).filter((r) => left < r.x + r.w && right > r.x && up < r.y + r.h && down > r.y).map((r) => r.part).sort();
}
/** The feet of a body of the height `high` whose head is in the middle of the piece `r` on the ground now. */
function feetUnder(state: State, r: HudRect, high: number): { x: number; y: number } {
  const on = onGround(state, r);
  return { x: on.x + on.w / HALF, y: on.y + on.h / HALF + high };
}

describe('the strip\'s pieces over an elite in his tell, as the app keeps their strength', () => {
  for (const window of WINDOWS) {
    it(`W1, ${window}: each piece his box meets goes down to the share over the ease's steps, every other piece and both rows of slots whole; back up when his tell is over`, () => {
      const high = drawnHeightL(ELITE.radius);
      let pieces = 0;
      for (const name of STRIP) {
        const { core, state, lay } = ride(window);
        const strip = stripShares(layoutFile(HUD[0], HUD[1], lay.family), lay);
        expect(strip.map((r) => r.part).sort()).toEqual([...STRIP].sort());
        const piece = strip.find((r) => r.part === name)!;
        for (const part of [...ROWS, ...STRIP]) expect(strength(core, part), `${part} with no body`).toBe(FULL);
        const elite = stand(state, feetUnder(state, piece, high), ELITE);
        elite.act = acts(state, 'tell');
        // He keeps his place under the piece as the view stands at each step.
        const keep = (): void => { elite.pos = feetUnder(core.state()!, piece, high); elite.prev = { ...elite.pos }; };
        for (let step = 1; step <= EASE; step += 1) {
          keep(); core.step(); keep();
          const want = met(core.state()!, strip, elite.pos, high);
          expect(want, `${name}: the rule`).toContain(name);
          for (const part of STRIP) expect(strength(core, part), `${name}: ${part} at step ${step}`).toBeCloseTo(want.includes(part) ? downAt(step) : FULL);
          for (const row of ROWS) expect(strength(core, row), `${name}: the row ${row} at step ${step}`).toBe(FULL);
        }
        expect(strength(core, name)).toBeCloseTo(SHARE);
        keep(); core.step(); keep();
        expect(strength(core, name), `${name}: it stays at the share while he winds`).toBeCloseTo(SHARE);
        // The tell is over: back to the whole over the same steps, never a jump.
        elite.act = acts(state, 'strike');
        for (let step = 1; step <= EASE; step += 1) {
          keep(); core.step(); keep();
          expect(strength(core, name), `${name}: step ${step} after the tell`).toBeCloseTo(upAt(step));
        }
        expect(strength(core, name)).toBeCloseTo(FULL);
        pieces += 1;
      }
      expect(pieces).toBe(STRIP.length);
      expect(pieces).toBeGreaterThan(0);
    });
  }

  it('W2. Reduce motion: no ease, the share at the first step, and whole at the first step after', () => {
    const high = drawnHeightL(ELITE.radius);
    const { core, state, lay } = ride(WINDOWS[0]!);
    core.setReduceMotion('on');
    expect(core.options().reduceMotion).toBe(true);
    const strip = stripShares(layoutFile(HUD[0], HUD[1], lay.family), lay);
    const piece = strip[0]!;
    const elite = stand(state, feetUnder(state, piece, high), ELITE);
    elite.act = acts(state, 'tell');
    core.step();
    expect(strength(core, piece.part)).toBeCloseTo(SHARE);
    elite.act = acts(state, 'recover');
    core.step();
    expect(strength(core, piece.part)).toBe(FULL);
  });

  for (const window of WINDOWS) {
    it(`W3, ${window}: the HUD as laid is thinned by the app's strengths: the pieces of the piece he stands under at the share of their own strength, every other piece the very one; never under a panel`, () => {
      const high = drawnHeightL(ELITE.radius);
      const { core, state, lay } = ride(window);
      core.setReduceMotion('on');
      const file = layoutFile(HUD[0], HUD[1], lay.family);
      const strip = stripShares(file, lay);
      const piece = strip[0]!;
      const elite = stand(state, feetUnder(state, piece, high), ELITE);
      elite.act = acts(state, 'tell');
      core.step();
      elite.pos = feetUnder(core.state()!, piece, high);
      const under = met(core.state()!, strip, elite.pos, high);
      expect(under).toContain(piece.part);
      const laid = bound(HUD[0], file, core.state(), core.ui(), true).elements;
      const thin = thinUnder(laid, core.slotsUnder(), HUD[0]);
      expect(thin.length).toBe(laid.length);
      let thinned = 0;
      thin.forEach((el: LayoutElement, i) => {
        const was = laid[i]!;
        const of = STRIP.find((name) => (STRIP_PIECES as Record<string, RegExp>)[name]!.test(was.name) && was.pin !== undefined);
        if (of !== undefined && under.includes(of)) { thinned += 1; expect(el.opacity, was.name).toBeCloseTo((was.opacity ?? FULL) * SHARE); }
        else expect(el, was.name).toBe(was);
      });
      expect(thinned).toBeGreaterThan(0);
      // Never under a panel: on a screen that is not the live field's the list is the very one.
      const panel = LIVE_SCREENS.join(' ');
      expect(LIVE_SCREENS).not.toContain(panel);
      expect(thinUnder(laid, core.slotsUnder(), panel)).toBe(laid);
    });
  }
});

// ---------------------------------------------------------------------------------------------------------
// THE BOSS'S BLOCK OVER A BIG BODY

/** The block's names as src/ui/hud-top.ts gives them; read so that this file is the same before the cure and after. */
const BLOCK_PIECES = (top as unknown as { BLOCK_PIECES?: Readonly<Record<string, RegExp>> }).BLOCK_PIECES ?? {};
const blockShares = (top as unknown as { blockShares?: (file: LayoutFile, lay: WindowLayout) => HudRect[] }).blockShares ?? ((): HudRect[] => []);
const BLOCK = Object.keys(BLOCK_PIECES);
/** The screen of the boss's bar: its binder's own word. */
const BAR = BAR_SCREENS[0];
const GIANT: Made = { form: 'giant', hpClass: 'Giant', radius: radiusOf('Giant') };

const isTop = (el: LayoutElement): boolean => el.pin !== undefined && TOP_PINS.includes(el.pin as Pin);
/** The parts a laid piece is of, by the words of the three lists: the rows, the strip's pieces, the block's. */
function partsOf(el: LayoutElement): string[] {
  const rows = Object.entries(HUD_OVER_PARTS).filter(([, word]) => word.test(el.name)).map(([part]) => part);
  const strip = isTop(el) ? Object.entries(STRIP_PIECES).filter(([, word]) => word.test(el.name)).map(([part]) => part) : [];
  const block = isTop(el) ? Object.entries(BLOCK_PIECES).filter(([, word]) => word.test(el.name)).map(([part]) => part) : [];
  return [...rows, ...strip, ...block];
}
/** The pieces of the block in a file as shares of the window, by this file's own hand: the union of the boxes of each piece's laid pieces, as the window rule pins them. */
function blockOf(file: LayoutFile, lay: WindowLayout): HudRect[] {
  const out: HudRect[] = [];
  for (const part of BLOCK) {
    const rects = file.elements.filter((el) => isTop(el) && el.box !== undefined && BLOCK_PIECES[part]!.test(el.name)).map((el) => {
      const [x, y, width, height] = el.box as [number, number, number, number];
      return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
    });
    if (rects.length === 0) continue;
    const left = Math.min(...rects.map((r) => r.x)), up = Math.min(...rects.map((r) => r.y));
    const right = Math.max(...rects.map((r) => r.x + r.width)), down = Math.max(...rects.map((r) => r.y + r.height));
    out.push({ part, x: left / lay.widthPx, y: up / lay.heightPx, w: (right - left) / lay.widthPx, h: (down - up) / lay.heightPx });
  }
  return out;
}
/** The feet of a body that stands in the middle of the piece `r` on the ground now. */
function feetIn(state: State, r: HudRect): { x: number; y: number } {
  const on = onGround(state, r);
  return { x: on.x + on.w / HALF, y: on.y + on.h / HALF };
}
/** The two ways a body is stood at a piece: its head in the piece's middle, and its feet there. */
const STANCES = [feetUnder, (state: State, r: HudRect): { x: number; y: number } => feetIn(state, r)] as const;

const data = buildData();
/** The first fight of the data of each kind of bar: its level and its place in the level. */
function firstOf(kind: BarKind): { id: LevelId; at: number } {
  for (const land of data.tables.levels) for (const row of land.levels) {
    const id = levelId({ land: land.number, level: row.level });
    const at = data.level(id).fights.findIndex((fight) => barKindOf(fight) === kind);
    if (at >= 0) return { id, at };
  }
  throw new Error(`The data has no fight of the kind ${kind}.`);
}
/**
 * What a fight's record may say that changes the moment of its bar (src/ui/flow.ts, standingBar): nothing; a
 * lord in his break; a Runner out of reach; a Runner's gate clock run out. Each is put on every kind; a kind
 * that does not read it stands on its first moment.
 */
const WAYS: readonly ((state: State, body: Enemy) => void)[] = [
  () => undefined,
  (state) => { state.boss!.pose = 'break'; },
  (_state, body) => { body.targetable = false; },
  (state) => { state.boss!.escapeLeft = 0; },
];

/** A ride on a quiet field with a fight of the kind stood on it by hand, the fight's own body a boss of the plan's radius, under Reduce motion unless the ease is asked. */
function fightOn(window: string, kind: BarKind, way: (state: State, body: Enemy) => void, calm = true): { core: Core; state: State; lay: WindowLayout; body: Enemy; file: LayoutFile; moment: string } {
  const { core, state, lay } = ride(window);
  if (calm) core.setReduceMotion('on');
  const { id, at } = firstOf(kind);
  state.meta.start.level = id;
  const body = standFight(state, at, STANDS, STANDS);
  body.radius = radiusOf('Boss');
  body.hurtRadius = body.radius;
  way(state, body);
  core.step();
  const screen = core.screen();
  expect(screen.id).toBe(BAR);
  return { core, state: core.state()!, lay, body, file: layoutFile(screen.id, screen.moment!, lay.family), moment: screen.moment! };
}
/** A body is put at a place and the page takes a step: the pieces of `block` its box meets when the app notes it. */
function stepAt(core: Core, body: Enemy, feet: { x: number; y: number }, block: readonly HudRect[]): string[] {
  body.pos = { ...feet };
  body.prev = { ...feet };
  core.step();
  return met(core.state()!, block, body.pos, drawnHeightL(body.radius));
}
/** Every part of the HUD stands as the rule says: the block's pieces in `want` at the share, the strip whole, the rows as their own rule says. */
function holds(core: Core, want: readonly string[], what: string): void {
  for (const part of BLOCK) expect(strength(core, part), `${what}: ${part}`).toBeCloseTo(want.includes(part) ? SHARE : FULL);
  // NOT WIDENED: the clock and Pause, and every other piece of the strip, whole over a big body.
  for (const part of STRIP) expect(strength(core, part), `${what}: the strip's ${part}`).toBe(FULL);
  const rows = partsUnderBody(core.state()!);
  for (const row of ROWS) expect(strength(core, row), `${what}: the row ${row}`).toBeCloseTo(rows.includes(row) ? SHARE : FULL);
}

describe('the pieces of the boss\'s block, as the carried files of the boss\'s bar name them', () => {
  it('B1. every piece pinned to the window\'s top in every carried file is of one part: a row of slots, a piece of the strip or a piece of the block; a strength is kept for each', () => {
    expect(BLOCK.length).toBeGreaterThan(0);
    for (const part of BLOCK) {
      expect([...ROWS, ...STRIP], part).not.toContain(part);
      expect(THIN_PARTS, part).toContain(part);
    }
    const folder = new URL(`../../src/ui/layouts/${BAR}/`, import.meta.url);
    const seen = new Set<string>();
    let files = 0;
    for (const name of readdirSync(folder).filter((n) => n.endsWith('.json'))) {
      const file = JSON.parse(readFileSync(new URL(name, folder), 'utf8')) as LayoutFile;
      files += 1;
      for (const el of file.elements.filter(isTop)) {
        const of = partsOf(el);
        expect(of.length, `${name}: "${el.name}" is of ${JSON.stringify(of)}`).toBe(FULL);
        seen.add(of[0]!);
      }
    }
    expect(files).toBeGreaterThan(0);
    for (const part of BLOCK) expect([...seen], `a carried file lays a piece of ${part}`).toContain(part);
  });
});

describe('the boss\'s block over a big body, as the app keeps its strength and the page thins it', () => {
  for (const window of WINDOWS) for (const kind of BAR_KINDS) {
    it(`B2, ${window}, ${kind}: under each moment of the bar, the fight's own body thins the pieces of the block its box meets and no other; clear of it, an elite in his tell and a common body thin nothing of it`, () => {
      const moments = new Set<string>();
      for (const way of WAYS) {
        const { core, lay, body, file, moment } = fightOn(window, kind, way);
        if (moments.has(moment)) continue;
        moments.add(moment);
        const block = blockOf(file, lay);
        expect(block.length, `${moment}: the pieces of the block`).toBeGreaterThan(0);
        // The rule's own rectangles are this file's.
        const told = blockShares(file, lay);
        expect(told.map((r) => r.part)).toEqual(block.map((r) => r.part));
        told.forEach((r, i) => { for (const side of ['x', 'y', 'w', 'h'] as const) expect(r[side], `${moment}: ${r.part}.${side}`).toBeCloseTo(block[i]![side]); });
        const high = drawnHeightL(body.radius);
        const laid = bound(BAR, file, core.state(), core.ui(), true).elements;
        for (const piece of block) for (const stance of STANCES) {
          const want = stepAt(core, body, stance(core.state()!, piece, high), block);
          const what = `${moment}, ${piece.part}, stance ${STANCES.indexOf(stance)}`;
          expect(want, what).toContain(piece.part);
          holds(core, want, what);
          // The bar as laid, thinned by those strengths: each piece of a part under the body at the share of
          // its own strength, every other word of it as it was (its press, its children, its fill and the
          // fill's amount: thinned, not hidden); every other piece the very one.
          const thin = thinUnder(laid, core.slotsUnder(), BAR);
          expect(thin.length).toBe(laid.length);
          const rows = partsUnderBody(core.state()!);
          let thinned = 0;
          thin.forEach((el, i) => {
            const was = laid[i]!;
            const of = partsOf(was)[0];
            if (of !== undefined && (want.includes(of) || rows.includes(of))) {
              if (want.includes(of)) thinned += 1;
              expect(el.opacity, `${what}: "${was.name}"`).toBeCloseTo((was.opacity ?? FULL) * SHARE);
              expect({ ...el, opacity: was.opacity }).toEqual(was);
              expect(el.hidden).toBe(was.hidden);
              expect(el.children).toBe(was.children);
            } else expect(el, `${what}: "${was.name}"`).toBe(was);
          });
          expect(thinned, what).toBeGreaterThan(0);
          // Never under a panel: on a screen that is not the live field's the list is the very one.
          const panel = LIVE_SCREENS.join(' ');
          expect(LIVE_SCREENS).not.toContain(panel);
          expect(thinUnder(laid, core.slotsUnder(), panel)).toBe(laid);
        }
        // One piece alone at the share: its laid pieces and no other, whatever stands beside it.
        for (const piece of block) {
          const thin = thinUnder(laid, { [piece.part]: SHARE }, BAR);
          thin.forEach((el, i) => {
            const was = laid[i]!;
            if (partsOf(was)[0] === piece.part) expect(el.opacity, `${moment}: "${was.name}" of ${piece.part}`).toBeCloseTo((was.opacity ?? FULL) * SHARE);
            else expect(el, `${moment}: "${was.name}" beside ${piece.part}`).toBe(was);
          });
        }
        // Clear of the block: at the knight's place.
        expect(stepAt(core, body, core.state()!.rider.pos, block), `${moment}: clear of the block`).toEqual([]);
        holds(core, [], `${moment}: clear of the block`);
        expect(thinUnder(laid, core.slotsUnder(), BAR)).toBe(laid);
        // An elite in his tell and a common body, as high as the boss, at each piece: nothing of the block.
        for (const made of [{ ...ELITE, radius: body.radius }, { form: 'regular', hpClass: 'Heavy', radius: body.radius }] as Made[]) {
          for (const piece of block) for (const stance of STANCES) {
            const small = stand(core.state()!, stance(core.state()!, piece, high), made);
            small.act = acts(core.state()!, 'tell');
            const under = stepAt(core, small, stance(core.state()!, piece, high), block);
            expect(under, `${moment}: a body of the form ${made.form} at ${piece.part}`).toContain(piece.part);
            for (const part of BLOCK) expect(strength(core, part), `${moment}: ${part} over a body of the form ${made.form}`).toBe(FULL);
            small.gone = true;
          }
        }
      }
      expect([...moments].sort(), `the moments of the kind ${kind}`).toEqual([...barMomentsOf(kind)].sort());
    });
  }

  for (const window of WINDOWS) {
    it(`B3, ${window}: a giant and a body of the class Lord thin the block as the fight's own body does`, () => {
      const { core, lay, body, file } = fightOn(window, BAR_KINDS[0]!, WAYS[0]!);
      const block = blockOf(file, lay);
      expect(block.length).toBeGreaterThan(0);
      // The fight's own body stands clear, at the knight's place.
      expect(stepAt(core, body, core.state()!.rider.pos, block)).toEqual([]);
      for (const made of [GIANT, { form: 'regular', hpClass: 'Lord', radius: radiusOf('Boss') }] as Made[]) {
        const high = drawnHeightL(made.radius);
        for (const piece of block) {
          const big = stand(core.state()!, feetUnder(core.state()!, piece, high), made);
          const want = stepAt(core, big, feetUnder(core.state()!, piece, high), block);
          expect(want, `form ${made.form}, class ${made.hpClass}`).toContain(piece.part);
          holds(core, want, `form ${made.form}, class ${made.hpClass}, ${piece.part}`);
          big.gone = true;
        }
      }
    });

    it(`B4, ${window}: a piece of the block goes down to the share over the ease's steps, stays there while the body stands, and comes back up when the body is gone`, () => {
      const { core, lay, body, file } = fightOn(window, BAR_KINDS[0]!, WAYS[0]!, false);
      const block = blockOf(file, lay);
      expect(block.length).toBeGreaterThan(0);
      const piece = block[0]!;
      const high = drawnHeightL(body.radius);
      expect(stepAt(core, body, core.state()!.rider.pos, block)).toEqual([]);
      for (const part of BLOCK) expect(strength(core, part), `${part} with the body clear`).toBe(FULL);
      for (let step = 1; step <= EASE; step += 1) {
        const want = stepAt(core, body, feetUnder(core.state()!, piece, high), block);
        expect(want).toContain(piece.part);
        for (const part of BLOCK) expect(strength(core, part), `${part} at step ${step}`).toBeCloseTo(want.includes(part) ? downAt(step) : FULL);
      }
      stepAt(core, body, feetUnder(core.state()!, piece, high), block);
      expect(strength(core, piece.part)).toBeCloseTo(SHARE);
      body.gone = true;
      for (let step = 1; step <= EASE; step += 1) {
        core.step();
        expect(strength(core, piece.part), `step ${step} after`).toBeCloseTo(upAt(step));
      }
      expect(strength(core, piece.part)).toBeCloseTo(FULL);
    });
  }
});

/**
 * The ground the scene shows in a window: "The logical view fills the canvas with no bar: where the two shapes
 * differ the larger scale holds" (src/scenes/level/view.ts, `lay`), about the view's middle. In a window's own
 * ride the two shapes are one and this is the view's own rectangle.
 */
function shownOf(state: State, lay: WindowLayout): { x: number; y: number; w: number; h: number } {
  const v = state.view;
  const k = Math.max(lay.widthPx / v.w, lay.heightPx / v.h);
  const [w, h] = [lay.widthPx / k, lay.heightPx / k];
  return { x: v.x - w / HALF, y: v.y - h / HALF, w, h };
}
/** A share of the window on the ground the scene shows under it. */
function onShown(state: State, r: HudRect, lay: WindowLayout): HudRect {
  const on = shownOf(state, lay);
  return { part: r.part, x: on.x + r.x * on.w, y: on.y + r.y * on.h, w: r.w * on.w, h: r.h * on.h };
}
/** The rule by this file's own hand on the ground the scene shows: the pieces the box of a body meets. */
function metShown(state: State, pieces: readonly HudRect[], feet: { x: number; y: number }, high: number, lay: WindowLayout): string[] {
  const [left, up, right, down] = [feet.x - high / HALF, feet.y - high, feet.x + high / HALF, feet.y];
  return pieces.map((r) => onShown(state, r, lay)).filter((r) => left < r.x + r.w && right > r.x && up < r.y + r.h && down > r.y).map((r) => r.part).sort();
}
/** The two ways a body is stood at a piece as the scene shows it: its head in the piece's middle, and its feet there. */
const SHOWN_STANCES = [FULL, 0].map((heads) => (state: State, r: HudRect, high: number, lay: WindowLayout): { x: number; y: number } => {
  const on = onShown(state, r, lay);
  return { x: on.x + on.w / HALF, y: on.y + on.h / HALF + heads * high };
});

describe('the boss\'s block in a view of another window\'s shape, as the scene shows it', () => {
  it('B5. a ride whose view is another window\'s (a replay played in a window it was not recorded in, tools/view.mjs) thins the pieces of the block the body is DRAWN under: the block lies on the ground the scene shows, the larger scale holding', () => {
    // The pairs of windows in which the two layings tell a stance apart: the case is a case.
    const parted: string[] = [];
    for (const window of WINDOWS) for (const from of WINDOWS) {
      if (from === window) continue;
      const { core, lay, body, file } = fightOn(window, BAR_KINDS[0]!, WAYS[0]!);
      // The view of the other window, as its own ride is handed it, laid by the rules' own door.
      const base = ride(from).state.view.base;
      setViewBase(core.state()!, base.w, base.h, base.hudTop, base.hudOver, base.hudTray, base.hudRow);
      // The camera takes its place in the view laid at the next step of the rules.
      core.step();
      const block = blockOf(file, lay);
      expect(block.length).toBeGreaterThan(0);
      const high = drawnHeightL(body.radius);
      for (const piece of block) for (const stance of SHOWN_STANCES) {
        body.pos = stance(core.state()!, piece, high, lay);
        body.prev = { ...body.pos };
        core.step();
        const state = core.state()!;
        const what = `${window} with the view of ${from}, ${piece.part}, stance ${SHOWN_STANCES.indexOf(stance)}`;
        // The view stands as it was laid: the page sent no view of its own over it.
        expect([state.view.base.w, state.view.base.h], what).toEqual([base.w, base.h]);
        const want = metShown(state, block, body.pos, high, lay);
        expect(want, what).toContain(piece.part);
        // The same stance by the other laying (each share of the window a share of the view's rectangle).
        if (want.join() !== met(state, block, body.pos, high).join() && !parted.includes(`${window} ${from}`)) parted.push(`${window} ${from}`);
        holds(core, want, what);
      }
    }
    expect(parted.length, 'pairs of windows the two layings tell apart').toBeGreaterThan(0);
  }, BAR_UNDER_MS);
});
