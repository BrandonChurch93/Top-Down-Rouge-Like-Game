// THE BEAT OF A LANE'S ENTRY CHEVRON (the keeper's row O1371; the lead's sc80 of Dec 11, 2026, 8:02 PM MT).
//
// THE PLAN. game-plan/BALANCE-feel.md l.127: "pulsing danger-coloured attack-entry chevrons at the HUD-safe
// edge where any off-screen telegraphed lane enters the screen". It names no rate. game-plan/
// GAME-PLAN-settings.md l.36, the setting Flashing: "`reduced` caps luminance pulses ...; `off` removes all
// flashes and uses steady outlines."
// THE LEAD'S WORD (sc80, a working pick): "one beat a second; the strength breathes between full and about
// two thirds by a smooth curve, with no change of size or place; with Flashing reduced half that depth ...;
// with Flashing off it stands steady at full strength ... The beat is read off the games clock, so that a
// stored ride draws the same picture at the same step."
// WHAT STANDS ON THE HEAD 4f7a3ba4. The chevron is laid in the kit's look and stands still: src/ui/
// border-danger.ts `dangerOnBorder` is told no word of Flashing and reads no clock for it.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. The chevron at the border, where a lord's lane comes in from off
// the screen, does not pulse; or it pulses at full depth for a player who set Flashing to reduced or off.
//
// WHAT IS HELD.
//   1. src/ui/lane-entry.ts says the beat's length and the strength at its low, with Flashing on and with
//      Flashing reduced (`chevronPulse`), and the strength at a step under a word of Flashing
//      (`chevronStrength`). THE FIGURES ARE READ THERE, none is typed here (the lead's sc81 of 8:21 PM MT:
//      "Three named values in src/ui/lane-entry.ts ...; the test reads them by name").
//   2. The page's one call hands the player's word of Flashing (src/app/game.ts, read as tests/app/
//      small-bar-ride.test.ts reads it: the page runs in a browser alone).
//   3. CONTROL, which holds today: with no word handed the chevrons stand as they stood, at full strength.
//   4. With the word handed, over one whole beat, step by step, in the kit's look, on the boss's screen and in
//      the field: with Flashing on the strength is full at the beat's start and again at its end, falls to the
//      low and rises again with no leap; with Flashing reduced the same beat down to its own low; with Flashing
//      off the list is the steady one. At every step the list with its strength taken off IS the steady list:
//      no size, no place, no part and no other mark is changed. Every chevron of one step has one strength,
//      and it is the same from whichever way the lane comes: the step of the game's clock alone says it.
//      The stand-in (no kit handed) beats the same.
// NOT HELD HERE, said: the picture a player sees (a browser's); the look is "not approved" in the register, a
// working look under the guard. No number of the game is typed: each is read from its source.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { cos, PI, sin, TAU } from '../../src/core/math';
import { views } from '../../src/data/views';
import { laneBox, laneTold } from '../../src/sim/boss/lane';
import type { Lane } from '../../src/sim/boss/lane';
import { addHazard } from '../../src/sim/contract/index';
import type { Enemy, State } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { stampedeLaneWidthL } from '../../src/sim/director/index';
import { dangerOnBorder } from '../../src/ui/border-danger';
import { bossMarkerForm, CHEVRON, markerSource } from '../../src/ui/edge-marker';
import { hudRowShare } from '../../src/ui/hud-top';
import { REGISTER_FILE, readRegister } from '../../src/ui/kit-register';
import * as laneEntry from '../../src/ui/lane-entry';
import type { LayoutElement } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import type { WindowLayout } from '../../src/ui/window-rule';
import { READS_FILES_MS } from '../ui/fit/patience';
import { layoutFile, makeCore, WINDOW_NAMES } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2; // the middle of a length: half of it
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const QUARTERS = 4; // the four ways of the screen's sides: a count of ways, not a value of the game
const WAYS = QUARTERS * QUARTERS; // the four ways and three between each two: a count of ways
const FULL = 1; // a whole strength: a unit
const NEAR = 1e-9; // the room of a sum of fractions: not a value of the game

/** The words of the setting Flashing in the plan's order (src/data/views.ts): the first is on, the next reduced, the last off. */
const WORDS = views.hitFlashMostPerS.order as readonly string[];
const [ON, REDUCED] = [WORDS[0]!, WORDS[1]!];
const OFF = WORDS.at(-1)!;

/** The page's register of the kit, as the page reads it. */
const { register: kit } = readRegister(JSON.parse(readFileSync(REGISTER_FILE, 'utf8')));
type Rows = Readonly<Record<string, { size: readonly [number, number] } | undefined>>;

/** The cure's hand: the word of Flashing as the eighth thing handed, after the kit's rows (read through a wider type, so that a head without it fails by an assertion). */
type Lays = (form: LayoutElement, state: State, lay: WindowLayout, barShown: boolean, row: number, settle?: (marker: LayoutElement) => LayoutElement, rows?: Rows, flashing?: string) => LayoutElement[];
const lays = dangerOnBorder as unknown as Lays;
/** The cure's two readers, as src/ui/lane-entry.ts is to say them. */
const said = laneEntry as unknown as { chevronPulse?: () => { beatS: number; low: number; lowReduced: number }; chevronStrength?: (tick: number, flashing: string | undefined) => number };

const isChevron = (el: LayoutElement): boolean => el.name.startsWith(`${CHEVRON}, `);
const strengthOf = (el: LayoutElement): number => el.opacity ?? FULL;
/** A list with the chevrons' strength taken off: what must be the steady list. */
const steadied = (list: readonly LayoutElement[]): LayoutElement[] => list.map((el) => {
  if (!isChevron(el)) return el;
  const { opacity: _strength, ...rest } = el;
  return rest as LayoutElement;
});

/** A fight standing in a window, the lord's body out of sight at a bearing (a way of WAYS), and a lane that starts at him and runs to the rider. */
function bed(window: string, way: number) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const v = state.view;
  const dir = (TAU * way) / WAYS;
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
  const at = { x: v.x + cos(dir) * (v.w + v.h), y: v.y + sin(dir) * (v.w + v.h) };
  state.enemies.push({ ...(state.enemies[0] ?? {}), id, pos: at, gone: false } as unknown as Enemy);
  state.boss = { fight: 0, last: false, card: '', enemyId: id, stage: 'fight', warningUntil: state.run.gateTick, ring: null, open: false, openUntil: state.run.gateTick } as unknown as State['boss'];
  const lane: Lane = { x0: at.x, y0: at.y, x1: state.rider.pos.x, y1: state.rider.pos.y, r: stampedeLaneWidthL() / HALF };
  const when = state.clock.tick + core.data.stepHz;
  addHazard(state, { ownerId: id, owner: 'boss', class: 'Graze', phase: 'tell', liveAt: when, endAt: when, once: false, raw: 0, attack: 'A lane', own: {}, shape: laneTold(lane), mark: { kind: 'lane', shape: laneBox(lane), from: state.clock.tick } });
  const lay = core.layout();
  const source = markerSource(state)!;
  const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
  return { state, lay, form, row: hudRowShare(lay, BASE) };
}

describe('the beat of a lane\'s entry chevron (BALANCE-feel.md l.127; GAME-PLAN-settings.md l.36; the lead\'s sc80; row O1371)', () => {
  it('src/ui/lane-entry.ts says the beat\'s length and the strength at its low, and the strength at a step', () => {
    expect(typeof said.chevronPulse, 'src/ui/lane-entry.ts exports chevronPulse').toBe('function');
    expect(typeof said.chevronStrength, 'src/ui/lane-entry.ts exports chevronStrength').toBe('function');
    const { beatS, low, lowReduced } = said.chevronPulse!();
    expect(lowReduced, 'the low with Flashing reduced: under full').toBeLessThan(FULL);
    expect(lowReduced, 'the low with Flashing reduced: less deep than with Flashing on').toBeGreaterThan(low);
    expect(beatS, 'the beat\'s length').toBeGreaterThan(0);
    expect(ticksOf(beatS), 'the beat in steps of the game: more than one').toBeGreaterThan(1);
    expect(low, 'the strength at the low: under full').toBeLessThan(FULL);
    expect(low, 'the strength at the low: over none').toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('the page\'s one call of dangerOnBorder hands the player\'s word of Flashing', () => {
    const page = readFileSync(join('src', 'app', 'game.ts'), 'utf8');
    const calls = page.split('\n').filter((line) => /\bdangerOnBorder\s*\(/.test(line) && !/^\s*(\/\/|\*|import)/.test(line));
    expect(calls.length, 'the calls of dangerOnBorder in src/app/game.ts').toBeGreaterThan(0);
    for (const line of calls) expect(line.includes('core.flashing()'), `the call hands the word of Flashing: ${line.trim()}`).toBe(true);
  }, READS_FILES_MS);

  for (const window of WINDOWS) {
    for (const barShown of [true, false]) {
      const where = barShown ? 'the boss\'s screen' : 'the field';

      it(`${window}, ${where}: CONTROL: no word of Flashing handed: every chevron at full strength, as it stood`, () => {
        let seen = 0;
        for (let way = 0; way < WAYS; way += 1) {
          const { state, lay, form, row } = bed(window, way);
          for (const rows of [undefined, kit.parts]) {
            const chevrons = lays(form, state, lay, barShown, row, undefined, rows).filter(isChevron);
            seen += chevrons.length;
            for (const el of chevrons) expect(strengthOf(el), `way ${way}: ${el.name}`).toBe(FULL);
          }
        }
        expect(seen, 'the chevrons laid over the bearings').toBeGreaterThanOrEqual(WAYS);
      }, READS_FILES_MS);

      it(`${window}, ${where}: one beat, step by step: full, down to the low and up again with no leap; the same beat to its own low with Flashing reduced; steady with Flashing off; no size or place changed`, () => {
        expect(typeof said.chevronPulse, 'src/ui/lane-entry.ts exports chevronPulse').toBe('function');
        expect(typeof said.chevronStrength, 'src/ui/lane-entry.ts exports chevronStrength').toBe('function');
        const { beatS, low, lowReduced } = said.chevronPulse!();
        const beat = ticksOf(beatS);
        const depth = FULL - low;
        /** The most a smooth beat of this depth changes in one step. */
        const mostStep = (depth * PI) / beat + NEAR;
        let first: number[] | null = null;
        let ways = 0;
        for (let way = 0; way < WAYS; way += 1) {
          const { state, lay, form, row } = bed(window, way);
          if (!lays(form, state, lay, barShown, row, undefined, kit.parts).some(isChevron)) continue;
          ways += 1;
          const start = state.clock.tick - (state.clock.tick % beat) + beat;
          const on: number[] = [];
          for (let k = 0; k <= beat; k += 1) {
            state.clock.tick = start + k;
            const steady = lays(form, state, lay, barShown, row, undefined, kit.parts);
            expect(steady.some(isChevron), `way ${way}, step ${k}: a chevron is laid`).toBe(true);
            const strengths: Record<string, number> = {};
            for (const word of [ON, REDUCED, OFF]) {
              const laid = lays(form, state, lay, barShown, row, undefined, kit.parts, word);
              expect(steadied(laid), `way ${way}, step ${k}, ${word}: its strength taken off, the steady list`).toEqual(steady);
              const each = laid.filter(isChevron).map(strengthOf);
              for (const s of each) expect(s, `way ${way}, step ${k}, ${word}: every chevron of the step has one strength`).toBe(each[0]);
              expect(each[0], `way ${way}, step ${k}, ${word}: the strength src/ui/lane-entry.ts says of the step`).toBe(said.chevronStrength!(state.clock.tick, word));
              strengths[word] = each[0]!;
              if (word === OFF) expect(laid, `way ${way}, step ${k}: Flashing off: the steady list`).toEqual(steady);
            }
            on.push(strengths[ON]!);
            expect(strengths[REDUCED], `way ${way}, step ${k}: Flashing reduced: the same beat, down to its own low`).toBeCloseTo(FULL - ((FULL - strengths[ON]!) * (FULL - lowReduced)) / depth);
            if (k === Math.floor(beat / HALF)) {
              const bare = lays(form, state, lay, barShown, row);
              const standIn = lays(form, state, lay, barShown, row, undefined, undefined, ON);
              expect(steadied(standIn), `way ${way}: the stand-in, its strength taken off, as it stood`).toEqual(bare);
              for (const el of standIn.filter(isChevron)) expect(strengthOf(el), `way ${way}: the stand-in beats the same`).toBe(strengths[ON]);
            }
          }
          expect(on[0], `way ${way}: full at the beat's start`).toBe(FULL);
          expect(on[beat], `way ${way}: full again at the beat's end`).toBeCloseTo(FULL);
          const least = Math.min(...on);
          expect(least, `way ${way}: never under the low`).toBeGreaterThanOrEqual(low - NEAR);
          expect(least - low, `way ${way}: the low is reached, within one step`).toBeLessThanOrEqual(mostStep);
          const turn = on.indexOf(least);
          for (let k = 1; k <= beat; k += 1) {
            const change = on[k]! - on[k - 1]!;
            expect(Math.abs(change), `way ${way}, step ${k}: no leap`).toBeLessThanOrEqual(mostStep);
            if (k <= turn) expect(change, `way ${way}, step ${k}: falling to the low`).toBeLessThanOrEqual(NEAR);
            else expect(change, `way ${way}, step ${k}: rising from the low`).toBeGreaterThanOrEqual(-NEAR);
          }
          if (first === null) first = on;
          else expect(on, `way ${way}: the same beat from whichever way the lane comes`).toEqual(first);
        }
        expect(ways, 'the bearings at which a chevron is laid').toBeGreaterThan(0);
      }, READS_FILES_MS);
    }
  }
});
