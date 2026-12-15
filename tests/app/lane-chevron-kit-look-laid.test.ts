// WHAT THE PAGE LAYS OF A LANE'S ENTRY CHEVRON, ONCE THE KIT'S REGISTER IS HANDED: THE KIT'S PICTURE, NOT THE
// STAND-IN (the keeper's row O1371, lent to the scene's builder by the app's builder, the lead's sa110).
//
// THE PLAN. game-plan/BALANCE-feel.md l.127: "pulsing danger-coloured attack-entry chevrons at the HUD-safe
// edge where any off-screen telegraphed lane enters the screen".
// WHAT STANDS ON MAIN c8fa7029. The look's reader is built and held (src/ui/lane-entry.ts `chevronsInKitLook`,
// tests/ui/chevron-at-marker.test.ts) and nothing calls it: src/ui/border-danger.ts `dangerOnBorder`, the one
// place the page's chevrons are laid (src/app/game.ts, its one call), lays the stand-in, a dark plate with a
// pale arrow. Floor reader 8's tests/app/lane-chevron-kit-look-on-page.test.ts holds that a file calls the
// reader, by reading the source; this file holds WHAT IS LAID.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. Where a lord's lane comes into the window from off the screen the
// chevron at the border is a dark plate with a pale arrow, which reads as a button, on the boss's screen and
// in the field alike.
//
// WHAT IS HELD.
//   1. CONTROL, which holds today: with no register handed, and with a register that has no such row, the
//      chevrons are the stand-in, as they stood.
//   2. The row's name is said by src/ui/lane-entry.ts and the page's register holds a row of that name.
//   3. With the page's register handed, every chevron `dangerOnBorder` lays is the kit's picture alone, the
//      one the look's reader makes of the stand-in, where the stand-in stood; the lord's marker is as it was.
//      On the boss's screen and in the field.
//   4. The page's one call hands the kit's register (src/app/game.ts, read as tests/app/small-bar-ride.test.ts
//      reads it: the page runs in a browser alone).
// NOT HELD HERE, said: THE PULSE. The plan says "pulsing" and names no rate, no depth and no curve; no setting
// holds one: the lead's to give. The picture is "not approved" in the register: a working look under the
// guard, the look sample's to judge; this file calls no look finished.
// No number of the game is typed: each is read from its source.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { cos, sin, TAU } from '../../src/core/math';
import { laneBox, laneTold } from '../../src/sim/boss/lane';
import type { Lane } from '../../src/sim/boss/lane';
import { addHazard } from '../../src/sim/contract/index';
import type { Enemy, State } from '../../src/sim/contract/index';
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

/** The page's register of the kit, as the page reads it. */
const { register: kit } = readRegister(JSON.parse(readFileSync(REGISTER_FILE, 'utf8')));
type Row = { size: readonly [number, number] };
type Rows = Readonly<Record<string, Row | undefined>>;

/** The cure's hand: the kit's rows as the seventh thing handed, after the page's settling (read through a wider type, so that a head without it fails by an assertion). */
type Lays = (form: LayoutElement, state: State, lay: WindowLayout, barShown: boolean, row: number, settle?: (marker: LayoutElement) => LayoutElement, rows?: Rows) => LayoutElement[];
const lays = dangerOnBorder as unknown as Lays;
/** The row's name, as src/ui/lane-entry.ts is to say it. */
const rowName = (laneEntry as unknown as { CHEVRON_KIT_ROW?: string }).CHEVRON_KIT_ROW;

const isChevron = (el: LayoutElement): boolean => el.name.startsWith(`${CHEVRON}, `);
const isStandIn = (el: LayoutElement): boolean => (el.children ?? []).some((child) => child.icon !== undefined) && (el.children ?? []).every((child) => child.name !== laneEntry.CHEVRON_PICTURE);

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

describe('what the page lays of a lane\'s entry chevron with the kit\'s register handed (BALANCE-feel.md l.127; row O1371)', () => {
  it('the row\'s name is said by src/ui/lane-entry.ts, and the page\'s register holds a row of that name', () => {
    expect(typeof rowName, 'src/ui/lane-entry.ts exports CHEVRON_KIT_ROW').toBe('string');
    expect(kit.parts[rowName!], `the register's row ${rowName}`).toBeDefined();
  }, READS_FILES_MS);

  it('the page\'s one call of dangerOnBorder hands the kit\'s register', () => {
    const page = readFileSync(join('src', 'app', 'game.ts'), 'utf8');
    const calls = page.split('\n').filter((line) => /\bdangerOnBorder\s*\(/.test(line) && !/^\s*(\/\/|\*|import)/.test(line));
    expect(calls.length, 'the calls of dangerOnBorder in src/app/game.ts').toBeGreaterThan(0);
    for (const line of calls) expect(line.includes('kit.register.parts'), `the call hands the kit's rows: ${line.trim()}`).toBe(true);
  }, READS_FILES_MS);

  for (const window of WINDOWS) {
    for (const barShown of [true, false]) {
      const where = barShown ? 'the boss\'s screen' : 'the field';

      it(`${window}, ${where}: CONTROL: nothing handed, or a register without the row: the stand-in, as it stood`, () => {
        let seen = 0;
        for (let way = 0; way < WAYS; way += 1) {
          const { state, lay, form, row } = bed(window, way);
          const bare = dangerOnBorder(form, state, lay, barShown, row);
          const chevrons = bare.filter(isChevron);
          seen += chevrons.length;
          for (const el of chevrons) expect(isStandIn(el), `way ${way}: ${el.name} is the stand-in`).toBe(true);
          expect(lays(form, state, lay, barShown, row, undefined, {}), `way ${way}: a register without the row`).toEqual(bare);
        }
        expect(seen, 'the chevrons laid over the bearings').toBeGreaterThanOrEqual(WAYS);
      }, READS_FILES_MS);

      it(`${window}, ${where}: the kit's register handed: every chevron laid is the kit's picture alone, where the stand-in stood; the marker as it was`, () => {
        expect(typeof rowName, 'src/ui/lane-entry.ts exports CHEVRON_KIT_ROW').toBe('string');
        const piece = kit.parts[rowName!];
        expect(piece, `the register's row ${rowName}`).toBeDefined();
        let seen = 0;
        for (let way = 0; way < WAYS; way += 1) {
          const { state, lay, form, row } = bed(window, way);
          const bare = dangerOnBorder(form, state, lay, barShown, row);
          const laid = lays(form, state, lay, barShown, row, undefined, kit.parts);
          expect(laid, `way ${way}: the look's reader over the stand-ins`).toEqual(laneEntry.chevronsInKitLook(bare, rowName!, piece));
          const chevrons = laid.filter(isChevron);
          seen += chevrons.length;
          for (const el of chevrons) {
            expect((el.children ?? []).map((child) => child.name), `way ${way}: ${el.name}: one part, the picture`).toEqual([laneEntry.CHEVRON_PICTURE]);
            expect(el.children![0]!.part, `way ${way}: ${el.name}: the kit's row`).toBe(rowName);
          }
          if (barShown) {
            expect(isChevron(bare.at(-1)!), `way ${way}: the lord's marker is laid last`).toBe(false);
            expect(laid.at(-1), `way ${way}: the lord's marker last, as it was`).toEqual(bare.at(-1));
          }
        }
        expect(seen, 'the chevrons laid over the bearings').toBeGreaterThanOrEqual(WAYS);
      }, READS_FILES_MS);
    }
  }
});
