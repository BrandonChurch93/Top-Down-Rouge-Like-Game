// The kinds of the boss's bar (the lead's order of Dec 4, 2026, 3:35 AM MT, point 2, and yes of 4:50 AM MT:
// "the living lord's bar (notches, phase badge, Guarded), the Dread band and the Runner's second bar carried
// with the Twins' line as ONE rev, each a kind with its own number"; game-plan/SCREENS-run.md l.972 to l.976,
// l.989, l.990). Every expectation is read from the data, the state or the carried layouts.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { buildData, firstRideStart, levelId, ticksOf, viewOf } from '../../src/sim/contract/index';
import type { LevelFight, LevelId, State } from '../../src/sim/contract/index';
import { each, named, share } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/boss_bar';
import { bossName, fightsOf } from '../../src/ui/binders/boss_warning';
import { freshRunUi, runScreen } from '../../src/ui/flow';
import {
  BAR_KINDS, barKindAhead, barKindOf, barMemoAtStart, barMomentFile, barMomentsOf, barOwedNow, bossBarFile, hudTopShare, runnerCard,
  stripBottomPx, twinCard, viewInputOf,
} from '../../src/ui/hud-top';
import type { BarKind } from '../../src/ui/hud-top';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement } from '../../src/ui/layouts';
import { chipPx, rowFootPx } from '../../src/ui/status-row'; // O2008: the growth of the strip, read by name
import { layoutWindow, textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { makeCore, quietField, SEED, WINDOW_NAMES, windowOf } from '../app/helpers';
import { FAMILIES, TEXT_SIZES, layout, runState, stand } from './binders/boss_helpers';

/** The time limit of a test here that rides the real loop, in ms (the lead's rule of Dec 4, 2026, 1:22 AM MT). Its own, named. */
const RIDES_LOOP_MS = 240_000;
/** The time limit of a test here that reads the carried layouts, in ms (the same rule). Its own, named. */
const READS_FILES_MS = 60_000;
const PCT = 100; // per cent: a unit
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const BASE = textScales()[0]! * PCT;
const data = buildData();
/** The moment of the clear: the one layout of the boss's bar the flow lays when no boss lives. */
const CLEAR = 'bar_level_clear';

/** The cards of the data whose role is the Runner's, read from the plan's own boss cards. */
const runnerCards = new Set(Object.values(data.tables.bossCards).flat().filter((c) => c.role === 'Runner').map((c) => c.name));
/** The kind of a fight by this test's own reading of the data. */
const kindByData = (fight: LevelFight): BarKind =>
  fight.row.lord === true ? 'captioned'
    : fight.card === twinCard() ? 'twin'
      : runnerCards.has(fight.card) ? 'runner'
        : fight.row.strongerForm === true ? 'dread' : 'bar';
/** Every fight of the data, in the data's own order: its level, its place in the level and its kind. */
const allFights = ((): { id: LevelId; at: number; fight: LevelFight; kind: BarKind }[] => {
  const out: { id: LevelId; at: number; fight: LevelFight; kind: BarKind }[] = [];
  for (const land of data.tables.levels) for (const row of land.levels) {
    const id = levelId({ land: land.number, level: row.level });
    data.level(id).fights.forEach((fight, at) => out.push({ id, at, fight, kind: kindByData(fight) }));
  }
  return out;
})();
const firstOf = (kind: BarKind, test: (f: LevelFight) => boolean = () => true) => allFights.find((f) => f.kind === kind && test(f.fight))!;
const stronger = (f: LevelFight): boolean => f.row.strongerForm === true;
const shown = (el: LayoutElement | null): boolean => el !== null && el.hidden !== true;
const startsWith = (elements: LayoutElement[], name: string): LayoutElement | null => [...each(elements)].find((el) => el.name.startsWith(name)) ?? null;

/** The screen now, bound in every family at every Text size; `see` reads each. */
function bound(state: State, moment: string, see: (elements: LayoutElement[], composed: LayoutElement[]) => void): void {
  const now = runScreen(state, freshRunUi());
  expect(now).toEqual({ id: 'boss_bar', moment });
  for (const family of FAMILIES) {
    for (const size of TEXT_SIZES) {
      const file = layout(now.id, now.moment!, family, size);
      const elements = structuredClone(file.elements);
      bind(elements, { screen: now.id, state, ui: freshRunUi(), file });
      see(elements, file.elements);
    }
  }
}
const nameOf = (elements: LayoutElement[]): string => {
  const name = named(elements, 'boss name')!;
  return words(name.text_key!, name.vars);
};

describe('the kinds of the boss\'s bar', () => {
  it('the Twins\' card is the one every composed layout of their bar names; a Runner\'s card is the plan\'s role of it', () => {
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      expect(named(layout('boss_bar', barMomentsOf('twin')[0], family, size).elements, 'boss name')!.vars!.boss).toBe(twinCard());
    }
    expect(runnerCards.size).toBeGreaterThan(0);
    for (const land of Object.values(data.tables.bossCards)) for (const card of land) expect(runnerCard(card.name)).toBe(runnerCards.has(card.name));
    expect(runnerCard(twinCard())).toBe(false);
  }, READS_FILES_MS);

  it('every fight of the data has its kind; every kind is in the data; no lord is a Runner, the Twins or a stronger form', () => {
    for (const { fight, kind } of allFights) expect(barKindOf(fight)).toBe(kind);
    for (const kind of BAR_KINDS) expect(allFights.some((f) => f.kind === kind)).toBe(true);
    for (const { fight } of allFights.filter((f) => f.fight.row.lord === true)) {
      expect(fight.card === twinCard() || runnerCards.has(fight.card) || stronger(fight)).toBe(false);
    }
    // The bar ahead in a level is its next fight's.
    for (const { id, at, kind } of allFights) {
      const fights = data.level(id).fights;
      expect(barKindAhead(fights, at, [])).toBe(kind);
      expect(barKindAhead(fights, null, fights.map((_, i) => i).filter((i) => i < at))).toBe(kind);
    }
    // For the report: the fights of each kind, and the levels whose strips are told otherwise than before this
    // rev (before it: a lord's captioned, every other fight the plain bar).
    const before = (f: LevelFight): string => (f.row.lord === true ? 'captioned' : 'bar');
    const moved: string[] = [];
    const levels = [...new Set(allFights.map((f) => f.id))];
    for (const id of levels) {
      const own = allFights.filter((f) => f.id === id);
      if (own.some((f) => f.kind !== before(f.fight))) moved.push(`${id} (${own.map((f) => f.kind).join(', ')})`);
    }
    console.log([
      'THE KINDS IN THE DATA, MEASURED',
      ...BAR_KINDS.map((kind) => `${kind}: ${allFights.filter((f) => f.kind === kind).length} fights of ${allFights.length}`),
      `a stronger form that is a Runner's: ${allFights.filter((f) => f.kind === 'runner' && stronger(f.fight)).length} fights; that is the Twins': ${allFights.filter((f) => f.kind === 'twin' && stronger(f.fight)).length}`,
      `levels with a fight of a kind new in this rev: ${moved.length} of ${levels.length}`,
      ...moved,
    ].join('\n'));
  }, READS_FILES_MS);

  it('a kind\'s number is the foot of the deepest block its fight shows while its boss lives, one per window, the same at the three Text sizes; no kind is shallower than the plain bar', () => {
    const lines: string[] = [];
    for (const name of WINDOWS) {
      const lay = layoutWindow(windowOf(name));
      const feet: string[] = [];
      for (const kind of BAR_KINDS) {
        const each = barMomentsOf(kind).map((moment) => stripBottomPx(barMomentFile(lay, BASE, moment), lay, ['row', 'boss']));
        const foot = Math.max(...each);
        expect(stripBottomPx(bossBarFile(lay, BASE, kind), lay, ['row', 'boss'])).toBe(foot);
        expect(hudTopShare(lay, BASE, kind)).toBe(rowFootPx(foot, chipPx(lay)) / lay.heightPx); // O2008 (the lead, Dec 8, 2026, 3:31 AM and 5:48 AM MT): the strip grows by the row of status marks under the foot of the block.
        if (kind !== 'bar') expect(hudTopShare(lay, BASE, kind)).toBeGreaterThan(hudTopShare(lay, BASE, 'bar'));
        for (const scale of textScales()) expect(hudTopShare(lay, scale * PCT, kind)).toBe(hudTopShare(lay, BASE, kind));
        feet.push(`${kind} ${foot} px${each.some((f) => f !== foot) ? ` (its moments ${each.join(', ')})` : ''}`);
      }
      // The clear's caption stands in a lord's strip: its block ends no lower than his living bar's.
      const clear = stripBottomPx(barMomentFile(lay, BASE, CLEAR), lay, ['row', 'boss']);
      expect(clear).toBeLessThanOrEqual(hudTopShare(lay, BASE, 'captioned') * lay.heightPx);
      lines.push(`${name} (${lay.family}, ${lay.heightPx} px high): ${feet.join('; ')}; the clear's caption ${clear} px`);
    }
    console.log(['THE BLOCK\'S FOOT BY KIND, MEASURED', ...lines].join('\n'));
  }, READS_FILES_MS);

  it('a plain boss keeps the plain bar; a stronger form\'s stands in its band, `Dread` before its name', () => {
    const plain = firstOf('bar');
    const whole = runState().rider.maxHp; // the test's body: any health, read back below
    const a = runState(plain.id);
    const bodyA = stand(a, plain.at, whole / FAMILIES.length, whole);
    bound(a, barMomentsOf('bar')[0], (elements) => {
      expect(nameOf(elements)).toBe(plain.fight.card);
      expect(named(elements, 'boss health bar fill')!.amount).toBe(share(bodyA.hp, bodyA.maxHp));
    });
    const dread = firstOf('dread');
    const b = runState(dread.id);
    const bodyB = stand(b, dread.at, whole / FAMILIES.length, whole);
    const name = words('run.boss.dread_name', { base_boss: dread.fight.card });
    // The band (game-plan/SCREENS-run.md l.973: "a second outer iron band framing the health bar"): the flow lays
    // its own layout, which sets `Dread` before the card's name itself, and the fill is the body's health.
    bound(b, barMomentsOf('dread')[0], (elements) => {
      expect(nameOf(elements)).toBe(name);
      expect(named(elements, 'boss health bar fill')!.amount).toBe(share(bodyB.hp, bodyB.maxHp));
      expect(elements.some((el) => el.part === 'bar.boss.dread' && el.hidden !== true)).toBe(true);
    });
  }, RIDES_LOOP_MS);

  it('the pack holds a picture of every part and of every icon a carried layout of the boss\'s bar names', () => {
    // The band was held back while the pack held no picture of it (rev M); none of the bar's kinds is laid as a stand-in now.
    const asked = new Set<string>();
    for (const moment of new Set(BAR_KINDS.flatMap((kind) => [...barMomentsOf(kind)])).add(CLEAR)) {
      for (const family of FAMILIES) for (const size of TEXT_SIZES) {
        for (const el of each(layout('boss_bar', moment, family, size).elements)) {
          if (el.part !== undefined) asked.add(el.part);
          if (el.icon !== undefined) asked.add(el.icon);
        }
      }
    }
    for (const part of ['bar.boss.dread', 'bar.boss.dread.floor', 'bar.escape.track', 'bar.fill.steel', 'bar.boss.twin', 'icon.gate', 'icon.chevrons']) {
      expect(asked, part).toContain(part);
    }
    // A part is a picture of the register or a row it draws by code (a fill's ramp).
    expect([...asked].filter((part) => COMMITTED.parts[part] === undefined && COMMITTED.by_code?.[part] === undefined)).toEqual([]);
  }, READS_FILES_MS);

  it('a lord: the notches and his phase of his phases; in his break `Guarded` and the hatch to the end of the held fill; in his death the clear\'s caption', () => {
    const lord = firstOf('captioned');
    const [living, guarded] = barMomentsOf('captioned');
    const phases = data.number('lord_phases');
    const state = runState(lord.id);
    const whole = state.rider.maxHp;
    // The health a lord holds at his first break: what is left after one phase of his phases.
    const body = stand(state, lord.at, (whole * (phases - 1)) / phases, whole);
    state.boss!.phases = phases;
    for (let phase = 1; phase <= phases; phase++) {
      state.boss!.phase = phase;
      bound(state, living, (elements) => {
        const tag = named(elements, 'phase tag')!;
        expect(shown(tag)).toBe(true);
        expect(words(tag.text_key!, tag.vars)).toBe(words('run.boss.phase', { phase, phases }));
        expect([...each(elements)].filter((el) => el.name.startsWith('phase notch') && el.hidden !== true).length).toBe(phases - 1);
        expect(startsWith(elements, 'Guarded')).toBeNull();
        expect(nameOf(elements)).toBe(bossName(state, fightsOf(state)[lord.at]!));
      });
    }
    state.boss!.stage = 'break';
    bound(state, guarded!, (elements, composed) => {
      expect(shown(named(elements, 'Guarded'))).toBe(true);
      expect(words(named(elements, 'Guarded')!.text_key!)).toBe(words('run.boss.phase_break'));
      const fill = named(elements, 'boss health bar fill')!;
      expect(fill.amount).toBe(share(body.hp, body.maxHp));
      // The hatch ends where the fill ends: its composed length by the health now over the sample's.
      const hatch = startsWith(elements, 'Guarded hatch')!;
      const drawn = startsWith(composed, 'Guarded hatch')!;
      expect(shown(hatch)).toBe(true);
      expect(hatch.box![2]).toBe((drawn.box![2]! * fill.amount!) / named(composed, 'boss health bar fill')!.amount!);
      expect(hatch.box![0]).toBe(drawn.box![0]);
    });
    // With no health held the hatch has nothing to lie on.
    body.hp = 0;
    bound(state, guarded!, (elements) => expect(shown(startsWith(elements, 'Guarded hatch'))).toBe(false));
    state.boss!.stage = 'dying';
    bound(state, CLEAR, (elements) => {
      expect(words(named(elements, 'Level clear')!.text_key!)).toBe(words('run.boss.stage_clear'));
      expect(named(elements, 'phase tag')).toBeNull();
      expect(named(elements, 'boss health bar fill')!.amount).toBe(0);
    });
  }, RIDES_LOOP_MS);

  // FOUND by riding a lord's fight on the built page (tests/app/page-check.mjs, only=fights): the lords' frame
  // writes the stages `break` and `dying` behind a switch that is off (src/sim/boss/lords/seam.ts,
  // LORD_WRITES_BREAK_AND_DYING_STAGES: "Off, the stage stays 'fight' through both and a reader tells the break
  // and the dying by `BossFight.pose` ('break', 'dying'), which is written either way"), so a bar that read the
  // stage alone never showed `Guarded` and never the clear's caption over his death.
  it('a lord: his break and his death are told by his pose where the stage stays `fight`, as the lords\' frame writes them today', () => {
    const lord = firstOf('captioned');
    const [living, guarded] = barMomentsOf('captioned');
    const state = runState(lord.id);
    const whole = state.rider.maxHp;
    stand(state, lord.at, whole / FAMILIES.length, whole);
    expect(state.boss!.stage).toBe('fight');
    bound(state, living, () => undefined);
    state.boss!.pose = 'break';
    bound(state, guarded!, (elements) => expect(shown(named(elements, 'Guarded'))).toBe(true));
    state.boss!.pose = 'dying';
    bound(state, CLEAR, (elements) => expect(words(named(elements, 'Level clear')!.text_key!)).toBe(words('run.boss.stage_clear')));
    // Any other word of his poses is the living bar's.
    state.boss!.pose = 'rest';
    bound(state, living, () => undefined);
    // A pose of these words on a fight that is no lord's is not read: the kind's own bar stands.
    const plain = firstOf('bar');
    const other = runState(plain.id);
    stand(other, plain.at, whole / FAMILIES.length, whole);
    for (const pose of ['break', 'dying']) {
      other.boss!.pose = pose;
      bound(other, barMomentsOf('bar')[0], () => undefined);
    }
  }, RIDES_LOOP_MS);

  it('a Runner: the gate clock holds what is left of its escape time; paused while it cannot be hit; `Escaping` between its chevrons once it has run out; before its record says a clock (its entry) the whole clock', () => {
    const runner = firstOf('runner', (f) => !stronger(f));
    const [running, paused, escaping] = barMomentsOf('runner');
    const state = runState(runner.id);
    const whole = state.rider.maxHp;
    const body = stand(state, runner.at, whole / FAMILIES.length, whole);
    // FOUND by riding a Runner's fight on the built page (only=fights): the Runner's role says `escapeLeft`
    // from its first step after its entry (src/sim/boss/runner.ts, sayFight), so through the entry the record
    // holds no clock, and a bar that showed the plain bar there grew its second bar a moment into the fight.
    expect(state.boss!.escapeLeft).toBeUndefined();
    bound(state, running, (elements) => expect(named(elements, 'gate clock fill')!.amount).toBe(1));
    const time = ticksOf(data.number('runner.escape_s'));
    state.boss!.escapeLeft = time;
    bound(state, running, (elements) => expect(named(elements, 'gate clock fill')!.amount).toBe(1));
    state.boss!.escapeLeft = Math.floor(time / FAMILIES.length);
    const left = share(state.boss!.escapeLeft, time);
    bound(state, running, (elements) => {
      expect(named(elements, 'gate clock fill')!.amount).toBe(left);
      expect(named(elements, 'boss health bar fill')!.amount).toBe(share(body.hp, body.maxHp));
      expect(nameOf(elements)).toBe(runner.fight.card);
      expect(elements.some((el) => el.part === 'icon.gate' && el.hidden !== true)).toBe(true);
    });
    body.targetable = false;
    bound(state, paused!, (elements, composed) => {
      const clock = named(elements, 'gate clock (paused) fill')!;
      expect(clock.amount).toBe(left);
      const hatch = startsWith(elements, 'gate clock hatch')!;
      const drawn = startsWith(composed, 'gate clock hatch')!;
      expect(shown(hatch)).toBe(true);
      expect(hatch.box![2]).toBe((drawn.box![2]! * left) / named(composed, 'gate clock (paused) fill')!.amount!);
    });
    // Run out: `Escaping` between its chevrons in the clock's place (game-plan/SCREENS-run.md l.975: "the second
    // bar's text switches to `Escaping`"), in reach or out of it (nothing is left to pause).
    state.boss!.escapeLeft = 0;
    for (const reach of [true, false]) {
      body.targetable = reach;
      bound(state, escaping!, (elements) => {
        const word = named(elements, 'Escaping')!;
        expect(shown(word)).toBe(true);
        expect(words(word.text_key!, word.vars)).toBe(words('run.boss.escape'));
        expect([...each(elements)].filter((el) => el.icon === 'icon.chevrons' && el.hidden !== true).length).toBe(2);
        expect(startsWith(elements, 'gate clock fill')).toBeNull();
        expect(elements.some((el) => el.part === 'icon.gate' && el.hidden !== true)).toBe(true);
        expect(named(elements, 'boss health bar fill')!.amount).toBe(share(body.hp, body.maxHp));
        expect(nameOf(elements)).toBe(runner.fight.card);
      });
    }
  }, RIDES_LOOP_MS);

  it('the Twins: the divider, the line `One health for both`, the name and the one health of both in the fill', () => {
    const twin = firstOf('twin', (f) => !stronger(f));
    const state = runState(twin.id);
    const whole = state.rider.maxHp;
    const body = stand(state, twin.at, whole / FAMILIES.length, whole);
    bound(state, barMomentsOf('twin')[0], (elements) => {
      expect(nameOf(elements)).toBe(twin.fight.card);
      expect(named(elements, 'boss health bar fill')!.amount).toBe(share(body.hp, body.maxHp));
      const line = named(elements, 'One health for both')!;
      expect(shown(line)).toBe(true);
      expect(words(line.text_key!, line.vars)).toBe(words('run.boss.twin_label'));
      expect(elements.some((el) => el.part === 'bar.boss.twin' && el.hidden !== true)).toBe(true);
    });
  }, RIDES_LOOP_MS);

  it('a stronger form that is a Runner\'s or the Twins\' shows that bar, `Dread` before its name', () => {
    for (const kind of ['runner', 'twin'] as const) {
      const it = allFights.find((f) => f.kind === kind && stronger(f.fight));
      if (it === undefined) continue;
      const state = runState(it.id);
      const whole = state.rider.maxHp;
      stand(state, it.at, whole, whole);
      if (kind === 'runner') state.boss!.escapeLeft = ticksOf(data.number('runner.escape_s'));
      bound(state, barMomentsOf(kind)[0], (elements) => expect(nameOf(elements)).toBe(words('run.boss.dread_name', { base_boss: it.fight.card })));
    }
    expect(allFights.some((f) => (f.kind === 'runner' || f.kind === 'twin') && stronger(f.fight))).toBe(true);
  }, RIDES_LOOP_MS);

  for (const name of WINDOWS) {
    it(`${name}: a level with the Twins: the app tells each kind's number before its fight and at no step of a fight, by the rule's own steps`, () => {
      // A level where the Twins are not the first fight: the bar ahead changes its kind on the way.
      const { id } = allFights.find((f) => f.kind === 'twin' && f.at > 0)!;
      const core = makeCore(name, SEED, quietField);
      const win = windowOf(name);
      const lay = layoutWindow(win);
      const own = core.data.level(id).fights;
      const first = barMemoAtStart(own).told;
      core.startRun({ ...firstRideStart(core.data), level: id, view: viewOf(win.width / win.height, core.data, hudTopShare(lay, BASE, first)) }, SEED, core.capRow());
      core.step();
      const mirror = barMemoAtStart(own);
      const views = () => core.replay()!.inputs.flatMap((e) => (e.type === 'view' ? [e] : []));
      const told: BarKind[] = [];
      for (let after = 0; after < core.data.stepHz; ) {
        const state = core.state()!;
        if (state.run.end !== null) break;
        if (state.fightsDone.length === own.length) after++;
        const kind = barOwedNow(mirror, state, core.data);
        const before = views().length;
        if (!core.step()) break;
        if (kind === null) { expect(views().length).toBe(before); continue; }
        // Never with a fight on hand.
        expect(state.boss).toBeNull();
        told.push(kind);
        expect(views().length).toBe(before + 1);
        const { tick: _tick, ...body } = views().at(-1)!;
        expect(body.hudTop).toBe(viewInputOf(viewOf(win.width / win.height, core.data, hudTopShare(lay, BASE, kind))).hudTop);
      }
      expect(core.state()!.fightsDone.length).toBe(own.length);
      expect(told).toContain('twin');
      // One telling a change of the bar ahead, in the level's own order.
      const want = own.map((f) => kindByData(f)).filter((k, i, all) => i === 0 || k !== all[i - 1]);
      expect([first, ...told]).toEqual(want);
    }, RIDES_LOOP_MS);
  }
});
