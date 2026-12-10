// A PIECE OF THE TOP STRIP GOES SEE-THROUGH OVER AN ELITE IN HIS TELL (the lead's ruling of Dec 6, 2026,
// 12:57 AM MT, on a fault of a ride the elites' builder measured: "the Ironclad Captain winds his Heavy Cleave
// with his head behind the clock on the sideways phone at 1:32 of level 1"; "a piece of the top strip goes
// see-through to UNDER_BODY_SHARE while the drawn body of an ELITE IN HIS TELL lies under it, as today for a
// boss, giant, lord or Runner (eased over 6 steps, at once under Reduce motion, live play only, never under a
// panel)"; "The pick that a piece does not thin over a hurting MARK stands").
//
// This file holds the half of src/ui: which pieces the strip has and where they lie in the window, which of
// them an elite in his tell stands under, and what is thinned for a strength. The memory of the strengths (the
// ease, Reduce motion) is the app's (src/app/slots-under.ts; tests/app/slots-under.test.ts holds it for the
// rows of slots). An elite is stood on a quiet field with his feet where the piece lies on the ground the view
// shows; the plan's rows give his radius. Every expectation is asked of the HUD's own files, of the plan's
// table and of the binder's own names. Nothing of the game is typed here.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { planTable } from '../../src/data/index';
import { addEnemy } from '../../src/sim/contract/index';
import type { Enemy, EnemyAct, EnemyForm, HudRect, State } from '../../src/sim/contract/index';
import { drawnHeightL } from '../../src/scenes/level/bodies';
import type { Core } from '../../src/app/core';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { BLOCK_PIECES, HUD_OVER_PARTS, partsUnderBody, stripBottomPx, TOP_PINS, UNDER_BODY_SHARE } from '../../src/ui/hud-top';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import * as thin from '../../src/ui/slots-thin';
import { thinUnder } from '../../src/ui/slots-thin';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { layoutFile, makeCore, quietField, SEED, WINDOW_NAMES } from '../app/helpers';

// The names the cure gives, read so that this file is the same before the cure and after it: before it they are
// not there, and each case below is red by what the page then does (nothing).
type Named = {
  STRIP_PIECES?: Readonly<Record<string, RegExp>>;
  THIN_PARTS?: readonly string[];
  stripShares?: (file: LayoutFile, lay: WindowLayout) => HudRect[];
  piecesUnderTell?: (state: State, strip: readonly HudRect[]) => string[];
  partsUnder?: (state: State, strip?: readonly HudRect[]) => string[];
};
const cure = thin as Named;
const PIECES = cure.STRIP_PIECES ?? {};
const NAMES = Object.keys(PIECES);
const stripShares = cure.stripShares ?? ((): HudRect[] => []);
const piecesUnderTell = cure.piecesUnderTell ?? ((): string[] => []);
const partsUnder = cure.partsUnder ?? ((): string[] => []);

/** The four windows (config/showcase.json names a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The HUD's own layout: the screen and its moment of plain play. */
const HUD = ['hud', 'hud_wave'] as const;
const FULL = 1; // the whole of a share: a unit
const HALF = 2; // the middle of a box: half its side
const PCT = 100; // per cent: a unit
/** A health no weapon of a few steps ends: the body stands through the case (not a value of the game). */
const STANDS = Number.MAX_SAFE_INTEGER;
/** How near two measures of the window are to be the same: a part of a pixel (not a value of the game). */
const NEAR = 6;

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
function stand(state: State, feet: { x: number; y: number }, made: Made = ELITE): Enemy {
  return addEnemy(state, {
    body: '', role: '', hpClass: made.hpClass, form: made.form, owner: 'enemies',
    pos: { ...feet }, prev: { ...feet }, vel: { x: 0, y: 0 }, radius: made.radius, hurtRadius: made.radius,
    hp: STANDS, maxHp: STANDS, spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: false, contact: false, contactClass: 'Graze',
    slowMult: FULL, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}
const away = (state: State, body: Enemy): void => { state.enemies.splice(state.enemies.indexOf(body), FULL); };
/** What a body's card does now (src/sim/contract/types.ts, EnemyAct), in the state told. */
const acts = (state: State, what: EnemyAct['state']): EnemyAct => ({ state: what, since: state.clock.tick, until: state.clock.tick + FULL, card: '', dir: { x: FULL, y: 0 } });

/** The top-pinned pieces of a layout that are of no row of slots: the strip's own. */
const ofStrip = (file: LayoutFile): LayoutElement[] =>
  file.elements.filter((el) => el.pin !== undefined && TOP_PINS.includes(el.pin as Pin) && el.box !== undefined && !Object.values(HUD_OVER_PARTS).some((word) => word.test(el.name)));
/** The pieces a laid piece's name belongs to. */
const piecesOf = (el: LayoutElement): string[] => NAMES.filter((name) => PIECES[name]!.test(el.name));

/** The rule as the lead wrote it, by this file's own hand: each piece the union of its laid pieces, as shares of the window. */
function unions(file: LayoutFile, lay: WindowLayout): Record<string, HudRect> {
  const out: Record<string, HudRect> = {};
  for (const name of NAMES) {
    const rects = ofStrip(file).filter((el) => piecesOf(el).includes(name)).map((el) => {
      const [x, y, width, height] = el.box as [number, number, number, number];
      return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
    });
    if (rects.length === 0) continue;
    const left = Math.min(...rects.map((r) => r.x)), top = Math.min(...rects.map((r) => r.y));
    const right = Math.max(...rects.map((r) => r.x + r.width)), bottom = Math.max(...rects.map((r) => r.y + r.height));
    out[name] = { part: name, x: left / lay.widthPx, y: top / lay.heightPx, w: (right - left) / lay.widthPx, h: (bottom - top) / lay.heightPx };
  }
  return out;
}
/** A share of the window on the ground the view shows now. */
function onGround(state: State, r: HudRect): HudRect {
  const v = state.view;
  return { part: r.part, x: v.x - v.w / HALF + r.x * v.w, y: v.y - v.h / HALF + r.y * v.h, w: r.w * v.w, h: r.h * v.h };
}
/** The pieces whose rectangle on the ground the box of a body of the height `high` meets, its feet at `feet`. */
function met(state: State, strip: readonly HudRect[], feet: { x: number; y: number }, high: number): string[] {
  const [left, up, right, down] = [feet.x - high / HALF, feet.y - high, feet.x + high / HALF, feet.y];
  return strip.map((r) => onGround(state, r)).filter((r) => left < r.x + r.w && right > r.x && up < r.y + r.h && down > r.y).map((r) => r.part).sort();
}

describe('the pieces of the top strip, by the HUD\'s own files', () => {
  it('the binder names them, and the list of every part a strength is kept for holds the rows of slots, them and the pieces of the boss\'s block', () => {
    expect(NAMES.length).toBeGreaterThan(FULL);
    expect(cure.THIN_PARTS).toBeDefined();
    expect([...cure.THIN_PARTS!].sort()).toEqual([...Object.keys(HUD_OVER_PARTS), ...NAMES, ...Object.keys(BLOCK_PIECES)].sort());
  });

  for (const window of WINDOWS) {
    for (const scale of textScales()) {
      it(`${window} at Text ${scale * PCT}: every piece of the strip's row is of one piece; each piece is the union of its own; together they end at the row's foot`, () => {
        const { lay } = ride(window);
        const file = layoutFile(HUD[0], HUD[1], lay.family, scale);
        const laid = ofStrip(file);
        expect(laid.length).toBeGreaterThan(0);
        for (const el of laid) expect(piecesOf(el), `the piece "${el.name}"`).toHaveLength(FULL);
        const want = unions(file, lay);
        const got = stripShares(file, lay);
        expect(got.map((r) => r.part).sort()).toEqual(Object.keys(want).sort());
        expect(got.length).toBe(NAMES.length);
        for (const r of got) {
          const w = want[r.part]!;
          for (const side of ['x', 'y', 'w', 'h'] as const) expect(r[side], `${r.part}, ${side}`).toBeCloseTo(w[side], NEAR);
          expect(r.x).toBeGreaterThanOrEqual(0);
          expect(r.y).toBeGreaterThanOrEqual(0);
          expect(r.x + r.w).toBeLessThanOrEqual(FULL);
          expect(r.w).toBeGreaterThan(0);
          expect(r.h).toBeGreaterThan(0);
        }
        // The strip's row ends where its lowest piece ends (src/ui/hud-top.ts `stripBottomPx`): none is left out.
        expect(Math.max(...got.map((r) => (r.y + r.h) * lay.heightPx))).toBeCloseTo(stripBottomPx(file, lay, ['row']), NEAR);
        // The same file in the same window is not reckoned again.
        expect(stripShares(file, lay)).toBe(got);
      });
    }
  }
});

describe('the pieces an elite in his tell stands under', () => {
  for (const window of WINDOWS) {
    it(`${window}: each piece alone names itself while an elite in his tell has his head in it; not before the tell, not in the strike or the recovery, not when he is gone or away`, () => {
      const { state, lay } = ride(window);
      const strip = stripShares(layoutFile(HUD[0], HUD[1], lay.family), lay);
      expect(strip.length).toBe(NAMES.length);
      expect(strip.length).toBeGreaterThan(0);
      const high = drawnHeightL(ELITE.radius);
      expect(piecesUnderTell(state, strip), 'no body on the field').toEqual([]);
      for (const piece of strip) {
        const on = onGround(state, piece);
        // His feet under the piece, his head in its middle: the fault of the ride (the Captain's head behind the clock).
        const feet = { x: on.x + on.w / HALF, y: on.y + on.h / HALF + high };
        for (const form of ['namedElite', 'elite'] as const) {
          const body = stand(state, feet, { ...ELITE, form });
          const want = met(state, strip, feet, high);
          expect(want, `${piece.part}: the rule`).toContain(piece.part);
          expect(piecesUnderTell(state, strip), `${piece.part}, ${form}: he rides, no card`).toEqual([]);
          body.act = acts(state, 'tell');
          expect(piecesUnderTell(state, strip), `${piece.part}, ${form}: in his tell`).toEqual(want);
          for (const later of ['strike', 'recover', 'move'] as const) {
            body.act = acts(state, later);
            expect(piecesUnderTell(state, strip), `${piece.part}, ${form}: ${later}`).toEqual([]);
          }
          body.act = acts(state, 'tell');
          body.gone = true;
          expect(piecesUnderTell(state, strip), `${piece.part}, ${form}: gone`).toEqual([]);
          body.gone = false;
          // Away from the strip: his feet at the view's foot.
          body.pos = { x: state.view.x, y: state.view.y + state.view.h / HALF };
          expect(met(state, strip, body.pos, high)).toEqual([]);
          expect(piecesUnderTell(state, strip), `${piece.part}, ${form}: away`).toEqual([]);
          away(state, body);
        }
      }
    });

    it(`${window}: a body that is no elite thins no piece in its tell; with no strip handed in the rows of slots alone are named, as before`, () => {
      const { state, lay } = ride(window);
      const strip = stripShares(layoutFile(HUD[0], HUD[1], lay.family), lay);
      expect(strip.length).toBeGreaterThan(0);
      const piece = strip[0]!;
      const on = onGround(state, piece);
      for (const made of [{ form: 'regular', hpClass: 'Heavy', radius: ELITE.radius }, { form: 'giant', hpClass: 'Giant', radius: radiusOf('Giant') }, { form: 'boss', hpClass: 'Boss', radius: radiusOf('Boss') }] as Made[]) {
        const body = stand(state, { x: on.x + on.w / HALF, y: on.y + on.h / HALF + drawnHeightL(made.radius) }, made);
        body.act = acts(state, 'tell');
        expect(piecesUnderTell(state, strip), `a body of the form ${made.form}`).toEqual([]);
        // The one list of the app: the rows a big body is under, then the pieces; no piece here.
        expect(partsUnder(state, strip)).toEqual(partsUnderBody(state));
        away(state, body);
      }
      const elite = stand(state, { x: on.x + on.w / HALF, y: on.y + on.h / HALF + drawnHeightL(ELITE.radius) });
      elite.act = acts(state, 'tell');
      expect(piecesUnderTell(state, strip)).toContain(piece.part);
      expect(partsUnder(state, strip)).toEqual([...partsUnderBody(state), ...piecesUnderTell(state, strip)]);
      expect(partsUnder(state)).toEqual(partsUnderBody(state));
      expect(piecesUnderTell(state, [])).toEqual([]);
    });
  }
});

describe('what is thinned for a strength', () => {
  /** A name that is no screen of live play: all of theirs in one. */
  const PANEL = LIVE_SCREENS.join(' ');
  for (const window of WINDOWS) {
    it(`${window}: the pieces of the one piece stand at the share of their own strength, every other piece the very one; never off live play; a like name off the top is no piece`, () => {
      const { lay } = ride(window);
      const file = layoutFile(HUD[0], HUD[1], lay.family);
      const whole = Object.fromEntries(NAMES.map((name) => [name, FULL]));
      expect(NAMES.length).toBeGreaterThan(0);
      expect(thinUnder(file.elements, whole, LIVE_SCREENS[0]!)).toBe(file.elements);
      for (const name of NAMES) {
        const own = ofStrip(file).filter((el) => piecesOf(el).includes(name));
        expect(own.length, `the pieces of ${name}`).toBeGreaterThan(0);
        const strengths = { ...whole, [name]: UNDER_BODY_SHARE };
        for (const screen of LIVE_SCREENS) {
          const out = thinUnder(file.elements, strengths, screen);
          expect(out).toHaveLength(file.elements.length);
          file.elements.forEach((el, i) => {
            if (own.includes(el)) expect(out[i]!.opacity, `${screen}: "${el.name}"`).toBeCloseTo((el.opacity ?? FULL) * UNDER_BODY_SHARE, NEAR);
            else expect(out[i], `${screen}: "${el.name}"`).toBe(el);
          });
        }
        expect(thinUnder(file.elements, strengths, PANEL), 'under a panel').toBe(file.elements);
        // A piece of the same name that is not pinned to the window's top is no piece of the strip.
        const { pin: _pin, ...loose } = own[0]!;
        const [first] = thinUnder([loose as LayoutElement], strengths, LIVE_SCREENS[0]!);
        expect(first).toBe(loose);
      }
    });
  }
});
