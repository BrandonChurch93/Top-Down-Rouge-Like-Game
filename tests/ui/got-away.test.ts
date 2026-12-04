// The Runner that got away (game-plan/SCREENS-run.md l.975: "If it escapes, `{boss} got away.`
// (`run.boss.escaped`) stands where the boss's name stood on its bar, on the notice plate (skin `plate.notice`),
// as the bar empties, and follows rule PN"; l.89, rule PN: "It stays `found_weapon_banner_s` (4.0 s) and fades
// over 0.4 s ... It never takes focus and never stops the clock ... A boss warning or a boss bar that needs the
// place takes it at once and the notice is not brought back"). Every expectation is read from the data, the
// state or the carried layouts.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { buildData, firstRideStart, levelId, ticksOf, viewOf } from '../../src/sim/contract/index';
import type { LevelFight, LevelId, SimEvent } from '../../src/sim/contract/index';
import { stubBoss } from '../../src/sim/index';
import type { Modules } from '../../src/sim/index';
import { each, named } from '../../src/ui/bind';
import { bind, GOT_AWAY, gotAwayMoment } from '../../src/ui/binders/boss_bar';
import { bossName } from '../../src/ui/binders/boss_warning';
import { FADES, STAYS } from '../../src/ui/binders/found_banner';
import { freshRunUi, runScreen } from '../../src/ui/flow';
import { hudTopShare } from '../../src/ui/hud-top';
import type { LayoutElement } from '../../src/ui/layouts';
import { gotAwayOf } from '../../src/ui/run-moments';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { layoutWindow, textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { composed, makeCore, quietField, SEED, windowOf } from '../app/helpers';
import { FAMILIES, TEXT_SIZES, layout, runState, warn } from './binders/boss_helpers';

/** The time limit of a test here that rides the real loop, in ms (the lead's rule of Dec 4, 2026, 1:22 AM MT). Its own, named. */
const RIDES_LOOP_MS = 240_000;
/** The time limit of a test here that reads the carried layouts, in ms (the same rule). Its own, named. */
const READS_FILES_MS = 60_000;
const PCT = 100; // per cent: a unit
const KEY = 'run.boss.escaped';
const NOTICE = 'boss got away (passing notice)';
const data = buildData();
/** The cards of the data whose role is the Runner's, read from the plan's own boss cards. */
const runnerCards = new Set(Object.values(data.tables.bossCards).flat().filter((c) => c.role === 'Runner').map((c) => c.name));
/** Every Runner's fight of the data, in the data's own order: its level and its place in the level. */
const runners = ((): { id: LevelId; at: number; fight: LevelFight }[] => {
  const out: { id: LevelId; at: number; fight: LevelFight }[] = [];
  for (const land of data.tables.levels) for (const row of land.levels) {
    const id = levelId({ land: land.number, level: row.level });
    data.level(id).fights.forEach((fight, at) => { if (runnerCards.has(fight.card) && fight.row.lord !== true) out.push({ id, at, fight }); });
  }
  return out;
})();
const stays = ticksOf(settingNumber(STAYS));
const fades = ticksOf(settingNumber(FADES));
/** The run's facts with a Runner that got away at `tick`. */
const after = (fight: number, tick: number): RunUiFacts => ({ ...freshRunUi(), gotAway: { fight, tick } });
const wordsOf = (elements: LayoutElement[]): string => {
  const el = [...each(elements)].find((e) => e.text_key === KEY)!;
  return words(el.text_key!, el.vars);
};

describe('the Runner that got away: its notice on the notice plate, by rule PN', () => {
  it('the data holds a Runner whose fight is not its level\'s last, and a stronger form of one; the notice\'s times are the found banner\'s', () => {
    expect(runners.some((r) => !r.fight.last)).toBe(true);
    expect(runners.some((r) => r.fight.row.strongerForm === true)).toBe(true);
    expect(stays).toBeGreaterThan(0);
    expect(fades).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('the escape a step told is kept with its tick; a step that tells none keeps what was known; a boss on hand takes it for good', () => {
    const runner = runners.find((r) => !r.fight.last)!;
    const state = runState(runner.id);
    const told: SimEvent = { type: 'bossEscaped', fight: runner.at, card: runner.fight.card, pos: { ...state.rider.pos }, tick: state.clock.tick };
    const kept = gotAwayOf([told], state, null);
    expect(kept).toEqual({ fight: runner.at, tick: told.tick });
    expect(gotAwayOf([], state, null)).toBeNull();
    state.clock.tick += stays;
    expect(gotAwayOf([], state, kept)).toEqual(kept);
    // The next fight's warning: the place is the boss's, and the notice is not brought back after it.
    warn(state, runner.at + 1);
    expect(gotAwayOf([], state, kept)).toBeNull();
  }, RIDES_LOOP_MS);

  it('it stands over the plain HUD from the tick of the escape through its stay and its fade, and no longer; never with no escape known', () => {
    const runner = runners.find((r) => !r.fight.last)!;
    const state = runState(runner.id);
    const t0 = state.clock.tick;
    const plain = runScreen(state, freshRunUi());
    expect(plain.id).not.toBe('boss_bar');
    expect(gotAwayMoment(state, freshRunUi())).toBeNull();
    const ui = after(runner.at, t0);
    for (const off of [0, stays - 1, stays, stays + fades - 1]) {
      state.clock.tick = t0 + off;
      expect(runScreen(state, ui)).toEqual({ id: 'boss_bar', moment: GOT_AWAY });
    }
    state.clock.tick = t0 + stays + fades;
    expect(runScreen(state, ui)).toEqual(plain);
    expect(gotAwayMoment(state, ui)).toBeNull();
  }, RIDES_LOOP_MS);

  it('a boss\'s warning takes the place at once; a lost controller\'s layer stands over it; the notice takes no focus (no control of its own)', () => {
    const runner = runners.find((r) => !r.fight.last)!;
    const state = runState(runner.id);
    const ui = after(runner.at, state.clock.tick);
    expect(runScreen(state, { ...ui, controllerLost: true }).id).not.toBe('boss_bar');
    // Not one element of the notice is a control: the roles of the file are those of the plain bar's.
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const roles = (moment: string) => [...each(layout('boss_bar', moment, family, size).elements)].flatMap((el) => (el.role === undefined || el.role === 'read' ? [] : [el.role])).sort();
      expect(roles(GOT_AWAY)).toEqual(roles('bar_giant'));
    }
    warn(state, runner.at + 1);
    expect(runScreen(state, ui).moment).not.toBe(GOT_AWAY);
  }, RIDES_LOOP_MS);

  it('in every family at every Text size: the words name the boss that left (`Dread` before a stronger form), the bar is empty, and the plate and the bar go with the fade', () => {
    for (const runner of [runners.find((r) => r.fight.row.strongerForm !== true)!, runners.find((r) => r.fight.row.strongerForm === true)!]) {
      const state = runState(runner.id);
      const t0 = state.clock.tick;
      const ui = after(runner.at, t0);
      const name = bossName(state, runner.fight);
      expect(name).toContain(runner.fight.card);
      for (const family of FAMILIES) for (const size of TEXT_SIZES) {
        const file = layout('boss_bar', GOT_AWAY, family, size);
        const lay = (off: number): LayoutElement[] => {
          state.clock.tick = t0 + off;
          const elements = structuredClone(file.elements);
          bind(elements, { screen: 'boss_bar', state, ui, file });
          return elements;
        };
        const whole = lay(stays - 1);
        expect(wordsOf(whole)).toBe(words(KEY, { boss: name }));
        expect(named(whole, 'boss health bar fill')!.amount).toBe(0);
        const drawn = named(file.elements, NOTICE)!.opacity ?? 1;
        expect(named(whole, NOTICE)!.opacity ?? 1).toBe(drawn);
        expect(named(whole, 'boss health bar')!.opacity ?? 1).toBe(named(file.elements, 'boss health bar')!.opacity ?? 1);
        // Half way through the fade (the tick nearest under it).
        const off = stays + Math.floor(fades / FAMILIES.length);
        const share = (stays + fades - off) / fades;
        const fading = lay(off);
        expect(share).toBeLessThan(1);
        expect(named(fading, NOTICE)!.opacity).toBe(drawn * share);
        expect(named(fading, 'boss health bar')!.opacity).toBe((named(file.elements, 'boss health bar')!.opacity ?? 1) * share);
        // The HUD under it is not the notice's to fade.
        expect(named(fading, 'health bar')!.opacity).toBe(named(file.elements, 'health bar')!.opacity);
      }
    }
  }, RIDES_LOOP_MS);

  it('on the app: a Runner that leaves its fight is told on the page from that step, with its own name, for the stay and the fade, and the clock runs on under it', () => {
    const runner = runners.find((r) => !r.fight.last)!;
    // The contract's stub of the boss, with the one fight of the Runner ended by an escape (the event the real
    // frame sends, src/sim/boss/index.ts `leave`) where the stub ends each by a kill.
    const escaping = (): Modules => ({
      ...quietField(),
      boss: {
        ...stubBoss,
        warning(state, ctx) {
          const fight = state.due.bossWarning;
          if (fight !== runner.at) { stubBoss.warning(state, ctx); return; }
          state.due.bossWarning = null;
          state.fightsDone.push(fight);
          ctx.emit({ type: 'bossWarning', fight, card: runner.fight.card });
          ctx.emit({ type: 'bossEscaped', fight, card: runner.fight.card, pos: { ...state.rider.pos } });
        },
      },
    });
    const core = makeCore('wide', SEED, escaping);
    const win = windowOf('wide');
    const base = textScales()[0]! * PCT;
    core.startRun({ ...firstRideStart(core.data), level: runner.id, view: viewOf(win.width / win.height, core.data, hudTopShare(layoutWindow(win), base, 'bar')) }, SEED, core.capRow());
    expect(core.ui().gotAway ?? null).toBeNull();
    // The tick the rules give the event, heard as the scene hears a step's events.
    let leftAt: number | null = null;
    core.onStep = (_state, events) => { for (const event of events) if (event.type === 'bossEscaped') leftAt = event.tick; };
    while (!core.state()!.fightsDone.includes(runner.at)) {
      expect(core.screen().moment).not.toBe(GOT_AWAY);
      expect(core.step()).toBe(true);
    }
    expect(leftAt).not.toBeNull();
    const t0 = core.state()!.clock.tick;
    expect(core.ui().gotAway).toEqual({ fight: runner.at, tick: leftAt });
    expect(core.screen()).toEqual({ id: 'boss_bar', moment: GOT_AWAY });
    // The page composes it: the words drawn are the Runner's.
    const drawn = composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
    expect(drawn.join(' ').replace(/\s+/g, ' ')).toContain(words(KEY, { boss: bossName(core.state()!, runner.fight) }));
    let stood = 0;
    while (core.screen().moment === GOT_AWAY) { expect(core.step()).toBe(true); stood += 1; }
    // From the event's tick, not from the step after it.
    expect(stood).toBe(stays + fades - (t0 - leftAt!));
    expect(core.state()!.clock.tick).toBe(leftAt! + stays + fades);
    expect(core.screen().id).toBe('hud');
  }, RIDES_LOOP_MS);
});
