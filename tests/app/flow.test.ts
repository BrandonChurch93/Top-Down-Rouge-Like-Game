// The screens' state machine, driven by the events of the rules on the real registry: a hand opens, a tool
// is used, a pick closes it; a chest; Pause and its prompts; the results from the run's end.
import '../ui/fit/limit-loop';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import type { Modules, SimEvent, State } from '../../src/sim/index';
import { firstRideStart, hashState } from '../../src/sim/index';
import { receiptOf } from '../../src/sim/field/index';
import { momentOf as mainMoment } from '../../src/ui/binders/main_menu';
import type { MainView } from '../../src/ui/binders/main_menu';
import { fightsOf } from '../../src/ui/binders/boss_warning';
import { CONTINUE, NEXT, bind as bindResults, goldLines } from '../../src/ui/binders/results';
import { clockText, count, each, named } from '../../src/ui/bind';
import { redrawDim } from '../../src/ui/binders/chest';
import { freshRunUi, runScreen } from '../../src/ui/flow';
import { words } from '../../src/ui/words';
import { nameOf } from '../../src/ui/words';
import { fusions, settingNumbers, weapons } from '../../src/data/index';
import { FAMILIES } from '../../src/ui/window-rule';
import { composed, layoutFile, makeCore, pastDeathMoment, quietField, toHand, toDefeat } from './helpers';
/** The screens a ride stands on with nothing over it: the HUD, and the ride's lesson on a page that has not shown it out (src/ui/flow.ts, lessonStands). */
const RIDING = ['hud', 'teach_captions'];


/** The events of every step from now on. */
function listen(core: Core): SimEvent[] {
  const seen: SimEvent[] = [];
  core.onStep = (_state, events) => { seen.push(...events); };
  return seen;
}
const types = (events: SimEvent[]): string[] => events.map((e) => e.type);
const shownWords = (core: Core): string[] => composed(core).items.flatMap((i) => ('text' in i && typeof i.text === 'string' ? [i.text] : []));

describe('a Level up hand', () => {
  it('opens on the event handOpened with the hand\'s cards as controls', () => {
    const core = makeCore();
    const seen = listen(core);
    toHand(core);
    expect(types(seen)).toContain('handOpened');
    const overlay = core.state()!.run.overlay!;
    expect(overlay.kind).toBe('hand');
    expect(core.screen().id).toBe('level_up');
    const controls = composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
    if (overlay.kind !== 'hand') return;
    overlay.cards.forEach((_, i) => expect(controls).toContain(`card:${i}`));
    expect(controls).toContain('run.card.tool_skip');
    expect(controls, 'Pause is dim under a hand (LR28)').not.toContain('pause');
    // The world does not run under a hand.
    const tick = core.state()!.clock.tick;
    core.step();
    expect(core.state()!.clock.tick).toBe(tick);
  });
  it('a pick closes it: handPicked, the build holds the card, the screen is the HUD again', () => {
    const core = makeCore();
    toHand(core);
    const seen = listen(core);
    const overlay = core.state()!.run.overlay!;
    if (overlay.kind !== 'hand') throw new Error('no hand');
    const card = overlay.cards[0]!;
    expect(core.act('card:0')).toBe('input');
    core.step();
    expect(types(seen)).toContain('handPicked');
    expect(core.state()!.run.overlay).toBeNull();
    expect(core.screen().id).toBe('hud');
    if (card.item !== null) expect([...core.state()!.build.weapons, ...core.state()!.build.relics].some((s) => s.item === card.item)).toBe(true);
  });
  it('Reroll: a charge is used, toolUsed is told, the hand stays', () => {
    const core = makeCore();
    toHand(core);
    const state = core.state()!;
    const overlay = state.run.overlay!;
    if (overlay.kind !== 'hand') throw new Error('no hand');
    // A first ride owns no charge; the test gives the run some (as many as the hand has cards) to prove the tool.
    for (const tool of ['reroll', 'hold', 'banish'] as const) state.charges[tool] = Math.max(state.charges[tool], overlay.cards.length);
    const before = state.charges.reroll;
    const seen = listen(core);
    expect(core.act('run.card.tool_reroll')).toBe('input');
    core.step();
    expect(seen.some((e) => e.type === 'toolUsed' && e.tool === 'reroll')).toBe(true);
    expect(core.state()!.charges.reroll).toBe(before - 1);
    expect(core.screen().id).toBe('level_up');
  });
  it('with no charge left the tools show dim and take no press', () => {
    const core = makeCore();
    toHand(core);
    const state = core.state()!;
    for (const tool of ['reroll', 'hold', 'banish'] as const) state.charges[tool] = 0;
    expect(core.screen()).toEqual({ id: 'level_up', moment: 'hand_tools_used_up' });
    const live = composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
    for (const tool of ['run.card.tool_reroll', 'run.card.tool_hold', 'run.card.tool_banish']) {
      expect(live).not.toContain(tool);
      expect(core.act(tool)).toBe('none');
    }
  });
  it('Hold arms the hand, the card pressed is held and the hand stays for the pick', () => {
    const core = makeCore();
    toHand(core);
    const state = core.state()!;
    const overlay = state.run.overlay!;
    if (overlay.kind !== 'hand') throw new Error('no hand');
    state.charges.hold = Math.max(state.charges.hold, overlay.cards.length);
    expect(core.act('run.card.tool_hold')).toBe('screen');
    expect(core.screen()).toEqual({ id: 'level_up', moment: 'hand_pick_hold' });
    const seen = listen(core);
    expect(core.act('card:0')).toBe('input');
    core.step();
    expect(seen.some((e) => e.type === 'toolUsed' && e.tool === 'hold')).toBe(true);
    expect(core.screen().id).toBe('level_up');
    expect(core.ui().handMode).toBe('pick');
  });
  it('Banish arms the hand, asks, and Cancel or the confirm answers', () => {
    const core = makeCore();
    toHand(core);
    const state = core.state()!;
    const overlay = state.run.overlay!;
    if (overlay.kind !== 'hand') throw new Error('no hand');
    state.charges.banish = Math.max(state.charges.banish, overlay.cards.length);
    expect(core.act('run.card.tool_banish')).toBe('screen');
    expect(core.screen()).toEqual({ id: 'level_up', moment: 'hand_pick_banish' });
    expect(core.act('card:0')).toBe('input');
    core.step();
    expect(core.screen().id).toBe('banish_confirm');
    expect(core.act('run.card.cancel')).toBe('input');
    core.step();
    expect(core.screen().id).toBe('level_up');
    core.act('run.card.tool_banish');
    core.act('card:0');
    core.step();
    const seen = listen(core);
    const before = core.state()!.charges.banish;
    expect(core.act('run.card.banish_confirm')).toBe('input');
    core.step();
    expect(seen.some((e) => e.type === 'toolUsed' && e.tool === 'banish')).toBe(true);
    expect(core.state()!.charges.banish).toBe(before - 1);
    expect(core.screen().id).toBe('level_up');
  });
  it('Skip closes it with handSkipped', () => {
    const core = makeCore();
    toHand(core);
    const seen = listen(core);
    expect(core.act('run.card.tool_skip')).toBe('input');
    core.step();
    expect(types(seen)).toContain('handSkipped');
    expect(core.screen().id).toBe('hud');
  });
});

describe('a chest', () => {
  /** The stubs drop no chest (no elite falls): the overlay of a chest is laid on the state by hand, as the chests module lays it. */
  function withChest(core: Core, stage: 'summary' | 'choice'): State {
    core.act('menu.title.ride');
    core.step();
    const state = core.state()!;
    const item = Object.keys(weapons)[0]!;
    state.run.overlay = {
      kind: 'chest', chestId: 0, stage, count: 1, choices: stage === 'choice' ? [item] : [],
      places: [{ kind: 'gold', item: null, rank: 0, gold: state.gold.collected }], redraws: 0, inputFrom: state.run.gateTick,
    };
    return state;
  }
  it('shows by its overlay: one place, the summary; a choice, the choice screen', () => {
    const core = makeCore();
    const state = withChest(core, 'summary');
    expect(core.screen()).toEqual({ id: 'chest', moment: 'chest_summary_one' });
    expect(composed(core).controls.filter((c) => c.enabled).map((c) => c.id)).toContain('run.chest.collect');
    const overlay = state.run.overlay;
    if (overlay === null || overlay.kind !== 'chest') throw new Error('no chest');
    overlay.stage = 'choice';
    overlay.choices = [Object.keys(weapons)[0]!];
    expect(core.screen()).toEqual({ id: 'evolve_fuse_choice', moment: 'choice_one_evolution' });
  });
  it('a single ready fusion shows the fusion\'s file; the reveal shows the chest landing with Skip alone', () => {
    const core = makeCore();
    const state = withChest(core, 'choice');
    const overlay = state.run.overlay;
    if (overlay === null || overlay.kind !== 'chest') throw new Error('no chest');
    overlay.choices = [Object.keys(fusions)[0]!];
    expect(core.screen()).toEqual({ id: 'evolve_fuse_choice', moment: 'choice_one_fusion' });
    overlay.stage = 'reveal';
    expect(core.screen()).toEqual({ id: 'chest', moment: 'chest_lands' });
    expect(composed(core).controls.filter((c) => c.enabled).map((c) => c.id)).toEqual(['run.chest.skip']);
    expect(core.act('run.chest.collect')).toBe('none');
    expect(core.act('run.chest.skip')).toBe('input');
    core.step();
    expect(core.replay()!.inputs.at(-1)).toMatchObject({ type: 'skip' });
  });
  it('Collect and Not now are prompts of the rules; Redraw is taken only with a charge', () => {
    const core = makeCore();
    const state = withChest(core, 'summary');
    state.charges.redraw = 0;
    expect(core.act('run.chest.redraw')).toBe('none');
    expect(core.act('run.chest.collect')).toBe('input');
    const choice = makeCore();
    withChest(choice, 'choice');
    expect(choice.act('run.chest.not_now')).toBe('input');
    expect(choice.act('card:0')).toBe('input');
  });
  it('the moments of the summary follow the Chest redraw purchase and its charge', () => {
    const state = withChest(makeCore(), 'summary');
    const overlay = state.run.overlay;
    if (overlay === null || overlay.kind !== 'chest') throw new Error('no chest');
    overlay.places.push({ ...overlay.places[0]! });
    const ui = freshRunUi();
    state.meta.start.purchases.chestRedraw = false;
    expect(runScreen(state, ui).moment).toBe('chest_summary_no_redraw');
    state.meta.start.purchases.chestRedraw = true;
    state.charges.redraw = overlay.places.length;
    // With a charge, Redraw is bright only when a redraw could give something else (the chest binder's redrawDim holds that rule).
    expect(runScreen(state, ui).moment).toBe(redrawDim(state, overlay) === null ? 'chest_summary_redraw_1' : 'chest_summary_redraw_0');
    state.charges.redraw = 0;
    expect(redrawDim(state, overlay)).not.toBeNull();
    expect(runScreen(state, ui).moment).toBe('chest_summary_redraw_0');
  });
});

describe('Pause and its prompts', () => {
  const paused = (): Core => {
    const core = makeCore();
    core.act('menu.title.ride');
    core.step();
    expect(core.act('pause')).toBe('input');
    core.step();
    return core;
  };
  it('Pause stops the world; the two tabs; Resume goes on', () => {
    const core = paused();
    expect(core.screen()).toEqual({ id: 'pause', moment: 'pause_build' });
    const tick = core.state()!.clock.tick;
    core.step();
    expect(core.state()!.clock.tick).toBe(tick);
    expect(core.act('run.pause.tab_stats')).toBe('screen');
    expect(core.screen().moment).toBe('pause_stats');
    expect(core.act('run.pause.tab_build')).toBe('screen');
    core.act('run.pause.resume');
    core.step();
    expect(RIDING).toContain(core.screen().id);
    core.step();
    expect(core.state()!.clock.tick).toBeGreaterThan(tick);
  });
  it('Settings takes a press; the build list holds the run\'s build', () => {
    const core = makeCore();
    toHand(core);
    core.act('card:0');
    core.step();
    core.act('pause');
    core.step();
    expect(core.screen().id).toBe('pause');
    expect(composed(core).controls.find((k) => k.id === 'run.pause.settings')?.enabled).toBe(true);
    const build = [...core.state()!.build.weapons, ...core.state()!.build.relics];
    expect(build.length).toBeGreaterThan(0);
    const shown = shownWords(core);
    for (const slot of build) {
      expect(shown).toContain(nameOf(slot.item));
      expect(nameOf(slot.item).startsWith('['), `${slot.item} has a shown name in the data`).toBe(false);
    }
  });
  it('Leave asks; Save and leave shows dim and takes no press; Cancel goes back', () => {
    const core = paused();
    core.act('run.pause.leave');
    core.step();
    expect(core.screen()).toEqual({ id: 'leave_prompt', moment: 'leave_prompt' });
    const controls = composed(core).controls;
    const save = controls.find((c) => c.id === 'run.pause.leave_save_btn');
    expect(save, 'Save and leave is shown').toBeDefined();
    expect(save!.enabled, 'and dim (ruling O10)').toBe(false);
    expect(core.act('run.pause.leave_save_btn')).toBe('none');
    expect(shownWords(core)).toContain(words('run.pause.leave_save_btn'));
    core.act('run.pause.leave_cancel');
    core.step();
    expect(core.screen().id).toBe('pause');
  });
  // To the Main menu since the lead's order of Dec 9, 2026, 12:53 AM MT, sa8 (3) (exact-rules l.113, l.224 J18;
  // tests/app/end-run-main.test.ts): the ride is ended by the route endRun and no Defeat stands between.
  it('End the run asks twice and ends the run by the route endRun, on the Main menu', () => {
    const core = paused();
    core.act('run.pause.leave');
    core.step();
    core.act('run.pause.leave_end_btn');
    core.step();
    expect(core.screen()).toEqual({ id: 'end_run_confirm', moment: 'end_run_confirm' });
    const seen = listen(core);
    core.act('run.pause.leave_end_btn');
    core.step();
    expect(seen.some((e) => e.type === 'runEnded' && e.route === 'endRun')).toBe(true);
    expect(core.screen().id).toBe('main_menu');
    expect(core.state()).toBeNull();
    expect(core.step(), 'the loop takes no step after the end').toBe(false);
  });
  // The lead's ruling of Dec 9, 2026, 12:32 AM MT: "a Restart ends a run and begins a later one. Its start is the
  // start of the ride before but for three things: firstRun is false; the view is the view of the window as it
  // stands at the confirm ...; the cap row is the row of the window as it stands." The window is not changed
  // here, so the view is the ride's before; tests/app/restart-begins.test.ts turns the window in the ride.
  it('Restart asks, and on its confirm the start of the ride before begins again as a later run: the same start but for firstRun, which is false', () => {
    const core = paused();
    const before = structuredClone(core.state()!.meta.start);
    expect(before.firstRun, 'the Title\'s Ride on a fresh profile begins a first run').toBe(true);
    core.act('run.pause.restart');
    core.step();
    expect(core.screen()).toEqual({ id: 'restart_confirm', moment: 'restart_confirm' });
    core.act('run.pause.leave_cancel');
    core.step();
    expect(core.screen().id).toBe('pause');
    core.act('run.pause.restart');
    core.step();
    core.act('run.pause.restart_btn');
    core.step();
    // This ride held no gold, so the Restart kept nothing and no notice stands over the restarted ride (the
    // lead's ruling of Dec 9, 2026, 8:56 AM MT; src/ui/kept-notice.ts; tests/app/kept-notice.test.ts).
    expect(RIDING).toContain(core.screen().id);
    expect(core.state()!.meta.start).toEqual({ ...before, firstRun: false });
    expect(core.state()!.clock.tick).toBeLessThanOrEqual(1);
  });
  it('a lost controller is the app\'s own layer over whatever shows', () => {
    const core = makeCore();
    core.act('menu.title.ride');
    core.step();
    core.setControllerLost(true);
    expect(core.screen()).toEqual({ id: 'controller_lost', moment: 'ctrl_lost_live' });
    expect(core.act('run.ctrl.lost_resume')).toBe('screen');
    expect(RIDING).toContain(core.screen().id);
  });
});

describe('the results', () => {
  /** A whole run to its end: the hands are picked as they open, a chest is collected. */
  function ridden(modules?: () => Modules): Core {
    const core = makeCore(undefined, undefined, modules);
    core.act('menu.title.ride');
    const level = core.data.level(firstRideStart().level);
    const limit = (level.lengthS * core.data.stepHz) * 2;
    let n = 0;
    while (core.state()!.run.end === null && n < limit) {
      const id = core.screen().id;
      if (id === 'level_up' && core.act('card:0') === 'none') core.act('run.card.tool_skip');
      if (id === 'evolve_fuse_choice') core.act('card:0');
      // The reveal of a change made (kit/addenda/012 rule 9): Skip to the card at rest, CONTINUE from it.
      if (id === 'evolution' || id === 'fusion') core.act(core.screen().moment?.endsWith('_m4') === true ? 'run.evolve.continue' : 'run.chest.skip');
      if (id === 'chest') core.act(core.screen().moment === 'chest_lands' ? 'run.chest.skip' : 'run.chest.collect');
      if (!core.step()) break;
      n += 1;
    }
    // A ride that ended by a death: the results open when the death moment ends (kit/addenda/012 rule 4).
    pastDeathMoment(core);
    return core;
  }
  /** The Clear: a whole level with no foe on the field (the Victory route). */
  const cleared = (): Core => ridden(quietField);
  it('a whole run on the registry as it stands ends on its results, every line the receipt\'s (the Defeat route by death, or the Clear)', () => {
    const core = ridden();
    const state = core.state()!;
    expect(state.run.end).not.toBeNull();
    const route = state.run.end!.route;
    expect(core.screen().id).toBe(route === 'clear' ? 'victory' : 'defeat');
    const r = receiptOf(state)!;
    const { text, amountOf, elements } = boundLines(core);
    expect(text('stat TIME value')).toBe(clockText(state.run.end!.tick));
    expect(text('stat KILLS value')).toBe(count(r.kills));
    expect(text('stat LEVEL value')).toBe(count(r.runLevel));
    expect(text('total gold amount')).toBe(words('run.chest.gold', { amount: count(r.total) }));
    expect(r.total).toBe(state.run.end!.bankedGold);
    if (route !== 'clear') {
      expect(amountOf('run.result.gold_kept')).toBe(count(r.kept));
      expect(amountOf('run.result.gold_lost')).toBe(count(r.notKept));
    }
    // Damage per weapon: a row for each weapon of the build, its name from the catalogue.
    const places = [...each(elements)].filter((el) => /^damage row [^,]*$/.test(el.name));
    const rows = places.filter((el) => el.hidden !== true);
    const dealt = Object.keys(state.stats.damageByWeapon);
    expect(dealt.length).toBeGreaterThan(0);
    expect(rows.length).toBe(Math.min(dealt.length, places.length));
    const shown = rows.map((row) => (row.children ?? []).find((k) => /^damage name /.test(k.name))?.text);
    const names = dealt.map((item) => nameOf(item));
    for (const name of shown) expect(names, String(name)).toContain(name);
    // Every source of damage has a name to show: none falls back to its id in brackets.
    for (const name of names) expect(name.startsWith('[')).toBe(false);
    const again = ridden();
    expect(again.stateHash()).toBe(core.stateHash());
  }, RIDES_LOOP_MS);
  function boundLines(core: Core, family = 'computer') {
    const screen = core.screen();
    const file = layoutFile(screen.id, screen.moment!, family);
    const elements = structuredClone(file.elements);
    bindResults(elements, { screen: screen.id, state: core.state()!, ui: core.ui(), file });
    const text = (name: string): string => { const el = named(elements, name); return el === null ? '' : el.text ?? words(el.text_key!, el.vars); };
    const amountOf = (key: string): string | null => {
      for (const parent of each(elements)) {
        const list = parent.children ?? [];
        const i = list.findIndex((el) => el.text_key === key && el.name.startsWith('line '));
        if (i >= 0) return list[i + 1]!.text ?? null;
      }
      return null;
    };
    return { elements, text, amountOf };
  }
  it('Victory from a whole level with no foe on the field: time, kills, run level, every gold line apart, the total', () => {
    const core = cleared();
    const state = core.state()!;
    expect(state.run.end?.route).toBe('clear');
    expect(core.screen().id).toBe('victory');
    const r = receiptOf(state)!;
    const { text, amountOf, elements } = boundLines(core);
    expect(text('stat TIME value')).toBe(clockText(state.run.end!.tick));
    expect(text('stat KILLS value')).toBe(count(r.kills));
    expect(text('stat LEVEL value')).toBe(count(r.runLevel));
    // No chest was left: Collected is the receipt's whole figure.
    expect(r.chestGoldAtEnd).toBe(0);
    expect(amountOf('run.result.collected')).toBe(count(r.collected));
    expect(amountOf('run.result.survival_bonus')).toBe(count(r.quarterGold));
    expect(amountOf('run.result.clear_bonus')).toBe(count(r.clearBonus));
    expect(amountOf('run.result.first_clear_bonus')).toBe(count(r.firstClearBonus));
    expect(text('total gold amount')).toBe(words('run.chest.gold', { amount: count(r.total) }));
    expect(r.total).toBe(state.run.end!.bankedGold);
    const quarters = [...each(elements)].find((el) => el.text_key === 'run.result.survival_bonus')!;
    expect(quarters.vars).toEqual({ n: r.quarters });
    // The buttons of map 1.9: all four show and all four are live (game-plan/SCREENS-run.md l.823).
    const controls = composed(core).controls;
    for (const id of ['run.victory.next', 'run.result.upgrades', 'run.result.retry', 'run.result.main_menu']) expect(controls.some((c) => c.id === id && c.enabled), id).toBe(true);
    expect(goldLines(state)!['run.result.ground_chests']).toBe(r.chestGoldAtEnd);
    // A lord's level (contract 3, B4): with the lord whose victory locked held in the state, the main button
    // reads CONTINUE in place of NEXT LEVEL (exact-rules F6), live as NEXT LEVEL is, and NEXT LEVEL takes no
    // press; where it leads is walked in tests/app/mount-road.test.ts.
    state.stats.lordKilled = { card: fightsOf(state).at(-1)!.card, mount: null, opensLand: null };
    const lord = composed(core).controls;
    expect(lord.map((c) => c.id)).toEqual(controls.map((c) => (c.id === NEXT ? CONTINUE : c.id)));
    expect(lord.filter((c) => c.enabled).map((c) => c.id).sort()).toEqual([CONTINUE, 'run.result.main_menu', 'run.result.retry', 'run.result.upgrades'].sort());
    expect(core.act(NEXT)).toBe('none');
    const word = [...each(boundLines(core).elements)].find((el) => el.text_key === CONTINUE)!;
    expect(words(word.text_key!, word.vars)).toBe(words(CONTINUE));
    delete state.stats.lordKilled;
    expect(composed(core).controls.map((c) => c.id)).toEqual(controls.map((c) => c.id));
    // With no save there is no first win to tell: CONTINUE leaves the run for the World Map, as a lord's replay does (F6).
    state.stats.lordKilled = { card: fightsOf(state).at(-1)!.card, mount: null, opensLand: null };
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.state()).toBeNull();
    expect(core.screen().id).toBe('world_map');
  }, RIDES_LOOP_MS);
  it('Victory with a chest left unopened: its gold has its own line, Collected is the rest, and the lines add to the total', () => {
    // The chests' module as it stands, with one one-item chest's stored gold left to pay at the Clear (exact-rules D9).
    const left = (): Modules => {
      const quiet = quietField();
      const [one, two] = settingNumbers('chest_gold');
      return {
        ...quiet,
        chests: {
          ...quiet.chests,
          payUnopened: (state, ctx) => {
            // Gold of another line, credited before the chests are paid: the field is quiet, so nothing else was collected.
            ctx.modules.field.addGold(state, ctx, two!, 'coin');
            return quiet.chests.payUnopened(state, ctx) + one!;
          },
        },
      };
    };
    const core = ridden(left);
    const state = core.state()!;
    expect(core.screen()).toEqual({ id: 'victory', moment: 'victory_unopened_chests' });
    const r = receiptOf(state)!;
    expect(r.chestGoldAtEnd).toBeGreaterThan(0);
    expect(r.collected).toBeGreaterThan(r.chestGoldAtEnd);
    const lines = goldLines(state)!;
    const shownChests = lines['run.result.ground_chests']!;
    expect(shownChests).toBe(Math.floor(r.chestGoldAtEnd));
    expect(lines['run.result.collected']).toBe(r.collected - shownChests);
    const added = ['run.result.collected', 'run.result.ground_chests', 'run.result.survival_bonus', 'run.result.clear_bonus', 'run.result.first_clear_bonus'].reduce((sum, key) => sum + lines[key]!, 0);
    expect(added).toBe(r.total);
    for (const family of FAMILIES) {
      const { text, amountOf } = boundLines(core, family);
      expect(amountOf('run.result.collected'), family).toBe(count(r.collected - shownChests));
      expect(amountOf('run.result.ground_chests'), family).toBe(count(shownChests));
      expect(text('total gold amount'), family).toBe(words('run.chest.gold', { amount: count(r.total) }));
    }
  }, RIDES_LOOP_MS);
  it('the same whole run twice ends on the same hash', () => {
    const a = cleared();
    const b = cleared();
    expect(a.stateHash()).toBe(b.stateHash());
    expect(a.stateHash()).toBe(hashState(a.state()!));
  }, RIDES_LOOP_MS);
  it('Defeat by a death: kept and lost apart, no bonus; Retry opens the Loadout, Main Menu leaves', () => {
    const core = makeCore();
    core.act('menu.title.ride');
    core.step();
    toDefeat(core);
    expect(core.screen()).toEqual({ id: 'defeat', moment: 'defeat_standard' });
    const r = receiptOf(core.state()!)!;
    const { amountOf, text } = boundLines(core);
    expect(amountOf('run.result.gold_kept')).toBe(count(r.kept));
    expect(amountOf('run.result.gold_lost')).toBe(count(r.notKept));
    expect(amountOf('run.result.base_pay')).toBe(count(r.defeatFloor));
    expect(text('total gold amount')).toBe(words('run.chest.gold', { amount: count(r.total) }));
    const controls = composed(core).controls.filter((c) => c.enabled).map((c) => c.id).sort();
    expect(controls).toEqual(['run.result.main_menu', 'run.result.retry', 'run.result.upgrades']);
    const again = makeCore();
    again.act('menu.title.ride');
    again.step();
    toDefeat(again);
    expect(again.act('run.result.retry')).toBe('screen');
    expect(again.screen().id).toBe('loadout');
    expect(again.act('menu.loadout.ride_out')).toBe('screen');
    expect(RIDING).toContain(again.screen().id);
    expect(again.state()!.run.end).toBeNull();
    expect(core.act('run.result.main_menu')).toBe('screen');
    // Main as its own reducer shows the account (src/ui/binders/main_menu.ts): the run has ended, so none is saved to resume.
    const main = core.view() as MainView;
    expect(main.run).toBe(false);
    expect(core.screen()).toEqual({ id: 'main_menu', moment: mainMoment(main) });
    expect(core.state()).toBeNull();
  });
  it('a defeat inside a boss\'s ring heads the results with the boss\'s name and its health left', () => {
    const core = makeCore();
    core.act('menu.title.ride');
    core.step();
    const state = core.state()!;
    state.boss = { stage: 'fight', ring: { x: 0, y: 0, r: 1, locked: true }, last: false } as unknown as State['boss'];
    state.run.end = { route: 'death', tick: state.clock.tick, bankedGold: 0, runLevel: state.xp.level, kills: state.stats.kills };
    expect(runScreen(state, freshRunUi())).toEqual({ id: 'defeat', moment: 'defeat_boss_ring' });
    // A lord's break is the fight still (contract 3, B2): a fall in it is a fall inside his ring.
    state.boss!.stage = 'break';
    expect(runScreen(state, freshRunUi())).toEqual({ id: 'defeat', moment: 'defeat_boss_ring' });
    state.boss!.stage = 'warning';
    expect(runScreen(state, freshRunUi())).toEqual({ id: 'defeat', moment: 'defeat_standard' });
    state.boss = null;
    expect(runScreen(state, freshRunUi())).toEqual({ id: 'defeat', moment: 'defeat_standard' });
  });
});

describe('the two routes of the menus (ruling O2)', () => {
  it('a first launch: Title, Ride, the level', () => {
    const core = makeCore();
    expect(core.screen()).toEqual({ id: 'title', moment: 'first_ride' });
    core.act('menu.title.ride');
    expect(RIDING).toContain(core.screen().id);
    expect(core.state()!.meta.start.firstRun).toBe(true);
  });
  it('a returning player: Title, Main menu, Level Select, Loadout, Ride out; the model\'s way is never on (O10)', () => {
    const core = makeCore();
    core.openScreen('title', 'returning_main');
    // SCREENS-menus.md l.576: "Level Select opens World Map"; l.569: the Land view's parent is the World Map, the Loadout's the chosen level.
    const road: [string, string][] = [['menu.title.main_menu', 'main_menu'], ['level_select', 'world_map'], ['menu.map.enter', 'land_view'], ['menu.land.start', 'loadout']];
    for (const [control, screen] of road) {
      expect(composed(core).controls.some((c) => c.id === control && c.enabled), `${control} is a live control`).toBe(true);
      expect(core.act(control)).toBe('screen');
      expect(core.screen().id).toBe(screen);
    }
    expect(core.act('menu.loadout.ride_out')).toBe('screen');
    expect(RIDING).toContain(core.screen().id);
    expect(core.state()!.meta.start.modelWay).toBe(false);
    expect(core.state()!.meta.start.firstRun).toBe(false);
  });
});
