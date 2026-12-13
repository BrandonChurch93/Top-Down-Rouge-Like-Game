// The row of status marks under the boss's bar, from a run's state and a bar's file (src/ui/status-row-bar.ts, the
// two lines of src/ui/binders/boss_bar.ts; the keeper's row O2008; the lead's ruling of Dec 8, 2026, 3:31 AM MT:
// "(1) ONE PLACE FOR EVERY KIND ...: flush at the left end of the bar under the foot of the block of the kind; the
// room of five marks one unseen element.", and his of 3:46 PM MT in place of its (2): the strip does not grow by
// the row). Every expectation is read from the data, the state or the carried layouts.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SimCtx, addEnemy, buildData, levelId } from '../../src/sim/contract/index';
import type { Enemy, LevelFight, LevelId, Modules, ShownStatus, State } from '../../src/sim/contract/index';
import { SHOWN_STATUSES } from '../../src/sim/contract/index';
import { addChill, statusRow } from '../../src/sim/weapons/frame';
import type { Fire } from '../../src/sim/weapons/frame';
import { named } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/boss_bar';
import { clearOfHud } from '../../src/ui/edge-marker';
import { freshRunUi, runScreen } from '../../src/ui/flow';
import { BAR_KINDS, barKindOf, barMomentFile, barMomentsOf, bossBarFile, hudTopShare, stripBottomPx } from '../../src/ui/hud-top';
import type { BarKind } from '../../src/ui/hud-top';
import type { LayoutElement } from '../../src/ui/layouts';
import { boxAt, chipPx, markName, PIP_KIND, pipMost, pipName, ROOM_NAME, ROW_KINDS, ROW_LOOK, rowFootPx, rowTopPx } from '../../src/ui/status-row';
import { BAR, barStatuses, bindStatusRow, referenceLayout, stacksOf } from '../../src/ui/status-row-bar';
import { layoutWindow, pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Family, Pin, Rect, WindowLayout } from '../../src/ui/window-rule';
import { WINDOW_NAMES, windowOf } from '../app/helpers';
import { TEXT_SIZES, layout, runState, stand, warn } from './binders/boss_helpers';
import { METER_LOOK, meterName, pipForm } from './status-row-meter-names';

const PCT = 100; // per cent: a unit
/** The limits of the two clauses of the strip's foot, in ms: one reads the carried files of the bar, the other rides the loop to a standing boss. */
const READS_FILES_MS = 60_000;
const RIDES_LOOP_MS = 240_000;
const TWO = 2; // a half; every other one
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const lays = (): [string, WindowLayout][] => WINDOWS.map((name) => [name, layoutWindow(windowOf(name))]);
const data = buildData();
/** The first fight of the data of each kind of bar: its level and its place in the level. */
const fightOfKind = ((): Record<BarKind, { id: LevelId; at: number; fight: LevelFight }> => {
  const out: Partial<Record<BarKind, { id: LevelId; at: number; fight: LevelFight }>> = {};
  for (const land of data.tables.levels) for (const row of land.levels) {
    const id = levelId({ land: land.number, level: row.level });
    data.level(id).fights.forEach((fight, at) => { out[barKindOf(fight)] ??= { id, at, fight }; });
  }
  return out as Record<BarKind, { id: LevelId; at: number; fight: LevelFight }>;
})();
/** A run on the level of the first fight of a kind, its boss standing whole. */
function standing(kind: BarKind): { state: State; body: Enemy } {
  const { id, at } = fightOfKind[kind];
  const state = runState(id);
  return { state, body: stand(state, at, 1, 1) };
}
/** The screen now, bound by the bar's own binder in each window at every Text size. */
function bound(state: State, see: (elements: LayoutElement[], lay: WindowLayout, name: string) => void): void {
  const now = runScreen(state, freshRunUi());
  expect(now.id).toBe('boss_bar');
  for (const [name, lay] of lays()) for (const size of TEXT_SIZES) {
    const file = layout(now.id, now.moment!, lay.family, size);
    const elements = structuredClone(file.elements);
    bind(elements, { screen: now.id, state, ui: freshRunUi(), file });
    see(elements, lay, name);
  }
}
/**
 * What a bound row shows of Chill's stacks (the lead's sh3bo of Dec 13, 2026, 9:31 AM MT: on the computer a meter
 * of parts, in every touch family the rounds of today): the names of its rounds, and the fills of its meter's parts.
 */
const chillOf = (elements: LayoutElement[]): { rounds: string[]; parts: (string | undefined)[] } => ({
  rounds: elements.filter((el) => el.shape === 'ellipse' && el.name.startsWith(markName(PIP_KIND))).map((el) => el.name),
  parts: elements.filter((el) => el.name.startsWith(`${meterName(PIP_KIND)} `)).map((el) => el.fill),
});
/** What a row of a family owes for a count of stacks: by the family's form, so many rounds, or the most parts with so many lit. */
const chillOwed = (family: Family, stacks: number): { rounds: string[]; parts: (string | undefined)[] } => (pipForm(family) === 'meter'
  ? { rounds: [], parts: Array.from({ length: pipMost() }, (_, i) => (i < stacks ? ROW_LOOK.blue : METER_LOOK.unlit)) }
  : { rounds: Array.from({ length: stacks }, (_, i) => [pipName(PIP_KIND, i + 1, false), pipName(PIP_KIND, i + 1, true)]).flat(), parts: [] });
const ofRow = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => el.name === ROOM_NAME || ROW_KINDS.some((kind) => el.name.startsWith(markName(kind))));
const rectOf = (el: LayoutElement, lay: WindowLayout): Rect => {
  const [x, y, width, height] = el.box as [number, number, number, number];
  return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
};
const others = SHOWN_STATUSES.filter((word) => !(ROW_KINDS as readonly string[]).includes(word));

// THE STRIP DOES NOT GROW BY THE ROW (the lead's ruling of Dec 8, 2026, 3:46 PM MT, changing his of 3:31 AM: "hudTopShare gives what it gave on main c367cc51 (the foot
// of the kind's block) for every kind, a mark or none. The row stays drawn where it is, flush at the bar's left end under the foot of the block, and hangs in the band
// under the strip"). MEASURED by the readers on the trial head 5264aa07: with the growth the wide window's block stood 20.8 per cent of the height and the camera's lock
// at its cap (tests/sim/rider/camera-knight-clear.test.ts, tests/sim/integration/run-wide-block.test.ts).
describe('the top strip does not grow by the row of status marks', () => {
  it('the number of every kind of bar, in every window at every Text size, is the foot of the kind\'s block without the row', () => {
    const lines: string[] = [];
    for (const [name, lay] of lays()) for (const kind of BAR_KINDS) for (const scale of textScales()) {
      const foot = stripBottomPx(bossBarFile(lay, scale * PCT, kind), lay, ['row', 'boss']);
      expect(hudTopShare(lay, scale * PCT, kind)).toBe(foot / lay.heightPx);
      if (scale === textScales()[0]) lines.push(`${name} ${kind}: the block's foot and the strip's ${foot} px of ${lay.heightPx} (${((foot / lay.heightPx) * PCT).toFixed(1)}%); the row hangs to ${rowFootPx(foot, chipPx(lay))} px`);
    }
    console.log(['THE STRIP WITHOUT THE ROW, MEASURED', ...lines].join('\n'));
  }, READS_FILES_MS);
});

describe('the row of status marks under the boss\'s bar, bound', () => {
  for (const kind of BAR_KINDS) {
    it(`${kind}: while the boss stands and shows no status the room of five is there alone, flush at the bar's left end under the foot of the kind's block`, () => {
      const { state } = standing(kind);
      expect(barKindOf(fightOfKind[kind].fight)).toBe(kind);
      bound(state, (elements, lay) => {
        const row = ofRow(elements);
        expect(row.map((el) => el.name)).toEqual([ROOM_NAME]);
        const room = rectOf(row[0]!, lay);
        const bar = named(elements, BAR)!;
        expect(row[0]!.pin).toBe(bar.pin);
        expect(room.x).toBeCloseTo(Math.round(rectOf(bar, lay).x));
        const foot = stripBottomPx(bossBarFile(lay, textScales()[0]! * PCT, kind), lay, ['row', 'boss']);
        expect(room.y).toBeCloseTo(rowTopPx(foot, chipPx(lay)));
        expect(room.height).toBeCloseTo(chipPx(lay));
      });
    });

    it(`${kind}: the room hangs in the band under the strip the camera is told: its top at the strip's foot or under it, its foot the row's own under that foot`, () => {
      const { state } = standing(kind);
      bound(state, (elements, lay) => {
        const room = rectOf(named(elements, ROOM_NAME)!, lay);
        const strip = hudTopShare(lay, textScales()[0]! * PCT, kind) * lay.heightPx;
        expect(room.y).toBeGreaterThanOrEqual(strip);
        expect(room.y + room.height).toBeCloseTo(rowFootPx(strip, chipPx(lay)));
      });
    }, RIDES_LOOP_MS);

    it(`${kind}: the row stands in one place through the fight, whichever moment of the kind shows`, () => {
      const { state } = standing(kind);
      const { fight } = fightOfKind[kind];
      for (const [, lay] of lays()) for (const scale of textScales()) {
        const rooms = barMomentsOf(kind).map((moment) => {
          const file = barMomentFile(lay, scale * PCT, moment);
          const elements = structuredClone(file.elements);
          bindStatusRow(elements, file, state, fight);
          return Object.values(rectOf(named(elements, ROOM_NAME)!, lay)).map((n) => Math.round(n));
        });
        for (const room of rooms) expect(room).toEqual(rooms[0]);
      }
    });
  }

  it('the marks are those of the five the body shows, in the contract\'s order, each a part of the kit; a status that has no mark is passed over', () => {
    const { state, body } = standing('bar');
    for (const set of [[ROW_KINDS[0]], ROW_KINDS.filter((_kind, i) => i % TWO === 0), [...ROW_KINDS]] as ShownStatus[][]) {
      body.shown = SHOWN_STATUSES.filter((word) => set.includes(word) || others.includes(word));
      bound(state, (elements, lay) => {
        const marks = ofRow(elements).filter((el) => el.part !== undefined);
        expect(marks.map((el) => el.name)).toEqual(set.map((kind) => markName(kind as (typeof ROW_KINDS)[number])));
        const room = rectOf(named(elements, ROOM_NAME)!, lay);
        expect(rectOf(marks[0]!, lay).x).toBeCloseTo(room.x);
        for (const el of marks) expect(rectOf(el, lay).y).toBeCloseTo(room.y);
      });
    }
  });

  it('no row is laid while no boss stands: in the warning, and when the level is cleared', () => {
    const { id, at } = fightOfKind.bar;
    const state = runState(id);
    warn(state, at);
    const file = layout('boss_bar', barMomentsOf('bar')[0]);
    for (const boss of [state.boss, null]) {
      state.boss = boss;
      const elements = structuredClone(file.elements);
      bindStatusRow(elements, file, state, fightOfKind.bar.fight);
      expect(ofRow(elements)).toEqual([]);
      // The same file with the boss standing holds the room: it is the standing that lays it.
      if (boss !== null) {
        const stood = structuredClone(file.elements);
        bindStatusRow(stood, file, { ...state, boss: { ...boss, stage: 'fight' } }, fightOfKind.bar.fight);
        expect(ofRow(stood).map((el) => el.name)).toEqual([ROOM_NAME]);
      }
      expect(barStatuses(state)).toEqual({ shown: [], stacks: {} });
    }
  });

  it('a body that is gone shows nothing', () => {
    const { state, body } = standing('bar');
    body.shown = [...ROW_KINDS];
    expect(barStatuses(state).shown).toEqual(ROW_KINDS);
    body.gone = true;
    expect(barStatuses(state).shown).toEqual([]);
  });

  it('bodies that share one bar: a mark shows while any of them bears the status, and its pips are the most stacks any of them bears', () => {
    const { state, body } = standing('twin');
    const other = addEnemy(state, { ...structuredClone(body), id: undefined } as unknown as Omit<Enemy, 'id'>);
    state.boss!.enemyIds = [body.id, other.id];
    const [first, second] = [ROW_KINDS[0], PIP_KIND];
    body.shown = [first];
    other.shown = [second];
    expect(barStatuses(state).shown).toEqual(ROW_KINDS.filter((kind) => kind === first || kind === second));
    body.shown = [first, second].sort((a, b) => SHOWN_STATUSES.indexOf(a) - SHOWN_STATUSES.indexOf(b));
    const reader = (_state: State, enemyId: number) => ({ [PIP_KIND]: enemyId === other.id ? pipMost() : 1 });
    expect(barStatuses(state, reader).stacks).toEqual({ [PIP_KIND]: pipMost() });
  });

  it('Chill shows as many stacks as the reader tells, and one where no stack is told, in the form of the file\'s family', () => {
    const { state, body } = standing('bar');
    body.shown = [PIP_KIND];
    const file = layout('boss_bar', barMomentsOf('bar')[0]);
    const pips = (reader?: typeof stacksOf): ReturnType<typeof chillOf> => {
      const elements = structuredClone(file.elements);
      bindStatusRow(elements, file, state, fightOfKind.bar.fight, referenceLayout(file.shape), reader);
      return chillOf(elements);
    };
    expect(statusRow(body, state.clock.tick).chill).toBe(0);
    expect(pips()).toEqual(chillOwed(file.shape, 1));
    for (let stacks = 1; stacks <= pipMost(); stacks++) expect(pips(() => ({ [PIP_KIND]: stacks }))).toEqual(chillOwed(file.shape, stacks));
  });

  // THE STAND-IN IS GONE (the keeper's row O2020; the weapons builder's reader `statusRow` of src/sim/weapons/frame, on main since round T60): where no
  // reader is handed, the stacks are the ones that stand on the body by his reader. The Chill is laid by the frame's own hand, as a weapon lays it.
  it('where no reader is handed the stacks of Chill are the weapons\' reader\'s: the bar bound by its own binder shows as many stacks as stand on the body, in the form of the window\'s family, in every window at every Text size', () => {
    const { state, body } = standing('bar');
    const fire = { state, ctx: new SimCtx(state, data, {} as Modules), now: state.clock.tick } as unknown as Fire;
    expect(pipMost()).toBeGreaterThan(1);
    for (let stacks = 1; stacks <= pipMost(); stacks++) {
      addChill(fire, body);
      body.shown = [PIP_KIND];
      expect(statusRow(body, state.clock.tick).chill).toBe(stacks);
      expect(stacksOf(state, body.id)).toEqual({ [PIP_KIND]: stacks });
      expect(barStatuses(state).stacks).toEqual({ [PIP_KIND]: stacks });
      let seen = 0;
      bound(state, (elements, lay, name) => {
        expect(chillOf(elements), `${name}, ${stacks} stacks`).toEqual(chillOwed(lay.family, stacks));
        seen += 1;
      });
      expect(seen).toBe(WINDOWS.length * TEXT_SIZES.length);
    }
  }, READS_FILES_MS);

  it('the reader tells nothing of a body that is not there', () => {
    const { state, body } = standing('bar');
    expect(stacksOf(state, body.id)).toEqual({ [PIP_KIND]: 0 });
    expect(stacksOf(state, state.nextId.enemy)).toEqual({});
  });

  it('a marker of the border that would lie over the room of five goes under it, marks or none', () => {
    const { state } = standing('bar');
    bound(state, (elements, lay) => {
      const roomEl = named(elements, ROOM_NAME)!;
      const room = rectOf(roomEl, lay);
      const pin = roomEl.pin as Pin;
      // A marker a chip each way, on the middle of the room: under every other part of the bar's block.
      const marker: LayoutElement = { name: 'marker', box: boxAt(lay, { x: room.x + room.width / TWO, y: room.y, w: room.height, h: room.height }, pin), pin };
      const [clear] = clearOfHud([marker], elements, lay, state.view);
      expect(rectOf(clear!, lay).y).toBeGreaterThanOrEqual(room.y + room.height);
      // Without the room it would stand where it was laid: it is the room that it goes under.
      const [stays] = clearOfHud([marker], elements.filter((el) => el !== roomEl), lay, state.view);
      expect(rectOf(stays!, lay).y).toBeCloseTo(room.y);
    });
  });
});
