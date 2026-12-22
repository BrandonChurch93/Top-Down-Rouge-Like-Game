// I5, SCREENS-run screen 24, LR370 and LR498 (6). Compare the items the painter receives, not just
// the screen id the core remembers. The carried example under the prompt is not the player's Pause.
// This exercises the core, Focus, layout loader, binders and composer, not the page's wheel or Pixi.
import './fit/limit-loop';
import { isDeepStrictEqual } from 'node:util';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { clockText, coins, count, named } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Item } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, layoutFile, makeCore, stepTo, toHand } from '../app/helpers';
import { WINDOWS } from '../app/pause-page';

const LOST = 'controller_lost';
const OVER = 'ctrl_lost_over_overlay';
const RESUME = 'run.ctrl.lost_resume';
const RIDE = 'menu.title.ride';
// The observed early interruption, not a game setting.
const EARLY_TICK = 37;

function pause(core: Core): void {
  core.act('pause');
  stepTo(core, 'pause');
}

function early(window: string, pct: number): Core {
  const core = makeCore(window);
  core.store.setSetting('text_size_pct', pct);
  expect(core.store.textSizePct()).toBe(pct);
  core.act(RIDE);
  for (let i = 1; i < EARLY_TICK; i++) core.step();
  pause(core);
  return core;
}

/** Check the reference picture itself against the ride, separately from the comparison with the dimmed one. */
function checkBuild(core: Core): void {
  const state = core.state()!;
  const file = layoutFile('pause', 'pause_build', core.layout().family);
  const { elements } = bound('pause', file, state, core.ui(), true);
  expect(named(elements, 'stat Time value')?.text).toBe(clockText(state.clock.wave));
  expect(named(elements, 'stat Gold so far value')?.text).toBe(coins(state.gold.collected));
  expect(named(elements, 'stat Kills value')?.text).toBe(count(state.stats.kills));
  const rows = named(elements, 'build list')!.children!.filter((el) => el.name.startsWith('row '));
  const slots = [...state.build.weapons, ...state.build.relics];
  expect(rows.map((el) => el.name)).toEqual(slots.map((slot) => `row ${slot.item}`));
  for (const [i, row] of rows.entries()) {
    const slot = slots[i]!;
    expect(row.children!.find((el) => el.name.endsWith(' name'))?.text).toBe(nameOf(slot.item));
    expect(row.children!.find((el) => el.text_key === 'run.pause.item_rank')?.vars?.['rank']).toBe(slot.rank);
  }
}

/** Return compact picture faults only after the dismissal has also been checked. Never snapshot a sample
 * as the expected underlay. The prompt itself is the last full dim and everything after it in its own file. */
async function interrupt(core: Core, move = false, route?: 'presenter'): Promise<string[]> {
  const screen = core.screen();
  const layout = core.layout(), pct = core.store.textSizePct();
  const moment = screen.moment ?? screen.id;
  const own = await loadLayout(screen.id, formMoment(screen.id, moment, layout.family, pct), layout.family, pct);
  const prompt = await loadLayout(LOST, OVER, layout.family, pct);
  const original = JSON.stringify([own, prompt]);
  const dim = prompt.elements.map((el) => el.dim === 'play').lastIndexOf(true);
  expect(dim).toBeGreaterThan(0);
  const options = { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut };
  const top = compose({ ...prompt, elements: prompt.elements.slice(dim) }, layout, options);
  // The page binds the held hand, not a fresh JSON parse. Only the held form earns the
  // single New caption (firstComputerCaption) and the presenter's wave slots (037:6).
  const picture = () => {
    if (screen.id !== 'level_up') return composed(core);
    const { id } = core.screen();
    const sibling = (from: string) => loadedLayout(id, from, layout.family, pct);
    return compose(bound(id, id === LOST ? prompt : own, core.state(), core.ui(), true,
      sibling, core.view(), core.flashing(), route, false), layout, options);
  };
  const focus = new Focus();
  const before = picture();
  if (screen.id === 'level_up') {
    const hand = core.state()!.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('Expected a live hand');
    const cards = before.controls.filter(c => c.enabled && c.id.startsWith('card:'));
    expect(cards.map(c => c.name)).toEqual(hand.cards.map(c => `card ${c.item}`));
    const fresh = (i: Item) => i.kind === 'text' && i.text === words('run.card.badge_new') && i.alpha > 0 && i.color.alpha > 0;
    expect(before.items.filter(fresh)).toHaveLength(cards.length);
    for (const card of cards) expect(card.over.filter(fresh)).toHaveLength(1);
    if (route === 'presenter') {
      const slots = loadedLayout('hud', 'hud_wave', layout.family, pct)!.elements.filter(el => el.part === 'slot.hud');
      expect(slots.length).toBeGreaterThan(0);
      expect(before.items.filter(i => i.kind === 'rect' && i.piece?.part === 'slot.hud' && i.alpha > 0)).toHaveLength(slots.length);
    }
  }
  const first = focus.on(screen, before.controls);
  if (move) focus.move(screen, before.controls, 1);
  const place = focus.on(screen, before.controls);
  expect(place).not.toBeNull();
  if (move) expect(place).not.toBe(first);
  const state = core.state()!;
  const frozen = () => JSON.stringify([state.clock, state.run.pause, state.run.overlay, state.gold, state.build]);
  const previous = frozen();
  core.setControllerLost(true);
  expect(core.screen()).toEqual({ id: LOST, moment: OVER });
  const during = picture();
  expect(focus.on(core.screen(), during.controls)).toBe(RESUME);
  expect(during.controls.filter((c) => c.enabled).map((c) => c.id)).toEqual([RESUME]);
  expect(core.act(place!)).toBe('none');
  core.step();
  expect(core.screen().id).toBe(LOST);
  expect(frozen()).toBe(previous);
  takeIntent(core, focus, during.controls, { kind: 'confirm' });
  expect(core.screen()).toEqual(screen);
  const restored = picture();
  if (screen.id === 'level_up') expect(restored.controls).toEqual(before.controls);
  expect(focus.on(core.screen(), restored.controls)).toBe(place);
  expect(frozen()).toBe(previous);
  expect(isDeepStrictEqual(restored.items, before.items), 'dismissal restores the same view').toBe(true);
  expect(JSON.stringify([own, prompt]) === original, 'carried forms unchanged').toBe(true);
  const faults: string[] = [];
  const cut = during.items.length - top.items.length;
  if (!isDeepStrictEqual(during.items.slice(0, cut), before.items)) faults.push(`${moment}: different items under dim`);
  if (!isDeepStrictEqual(during.items.slice(cut), top.items)) faults.push(`${moment}: prompt changed`);
  if (during.scrolls.length) faults.push(`${moment}: scroll still active`);
  return faults;
}

describe('Controller lost over a ride', () => {
  for (const window of WINDOWS) for (const pct of textScales().map(pctOf)) {
    it(`${window} at ${pct}%: the actual Build and Stats under the same prompt`, async () => {
      const core = early(window, pct);
      expect(core.screen().moment).toBe('pause_build');
      const build = await interrupt(core);
      core.act('run.pause.tab_stats');
      expect(core.screen().moment).toBe('pause_stats');
      expect([...build, ...await interrupt(core)]).toEqual([]);
    });
  }

  it('two real rides at different times show their own counts, slots and ranks, never the other ride', async () => {
    const first = early('wide', pctOf(textScales()[0]!));
    const start = first.state()!;
    expect([start.gold.collected, start.stats.kills]).toEqual([0, 0]);
    expect(start.build.weapons.length + start.build.relics.length).toBe(1);
    checkBuild(first);
    const earlyFaults = await interrupt(first);
    const later = makeCore();
    toHand(later);
    pause(later);
    expect(clockText(later.state()!.clock.wave)).not.toBe(clockText(start.clock.wave));
    checkBuild(later);
    expect([...earlyFaults, ...await interrupt(later), ...await interrupt(first)]).toEqual([]);
  });

  const title = 'retains the offered Level Up choices and a moved focus; Confirm does not pick';
  for (const route of [undefined, 'presenter'] as const) it(route ? title + ' (presenter with wave slots)' : title, async () => {
    await widths();
    const core = makeCore();
    await loadLayout('hud', 'hud_wave', core.layout().family, core.store.textSizePct());
    toHand(core);
    expect(core.screen().id).toBe('level_up');
    expect(await interrupt(core, true, route)).toEqual([]);
  });

  it('keeps the Restart confirmation over Pause and consumes Confirm', async () => {
    const core = early('wide', pctOf(textScales()[0]!));
    core.act('run.pause.restart');
    stepTo(core, 'restart_confirm');
    expect(await interrupt(core, true)).toEqual([]);
  });

  it('over live play the dim stays local, not a full veil or an invented Pause', () => {
    const core = makeCore();
    core.act(RIDE);
    core.step();
    core.setControllerLost(true);
    expect(core.screen()).toEqual({ id: LOST, moment: 'ctrl_lost_live' });
    const live = composed(core);
    expect(live.items.some((item) => item.kind !== 'text' && item.glow !== undefined)).toBe(true);
    expect(live.items.some((item) => item.kind === 'text' && item.text === words('run.pause.title'))).toBe(false);
    expect(live.items.some((item) => item.kind === 'rect' && item.rect.width === core.layout().widthPx && item.rect.height === core.layout().heightPx)).toBe(false);
    expect(live.controls.filter((c) => c.enabled).map((c) => c.id)).toEqual([RESUME]);
  });

  it('neither a menu nor a fixed or state-less sample gets a live underlay', () => {
    const core = makeCore();
    const menu = core.screen();
    const before = composed(core);
    core.setControllerLost(true);
    expect(core.screen()).toEqual(menu);
    expect(isDeepStrictEqual(composed(core), before)).toBe(true);
    const file = layoutFile(LOST, OVER, core.layout().family);
    const sample = structuredClone(file);
    expect(bound(LOST, file, null, core.ui(), true)).toEqual(sample);
    core.act(RIDE);
    core.step();
    pause(core);
    core.setControllerLost(true);
    expect(bound(LOST, file, core.state(), core.ui(), false)).toEqual(sample);
  });
});
