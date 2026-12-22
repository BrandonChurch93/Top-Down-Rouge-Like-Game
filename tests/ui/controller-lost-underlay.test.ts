// I5, SCREENS-run screen 24, LR370 and LR498 (6). Compare the items the painter receives, not just
// the screen id the core remembers. The carried example under the prompt is not the player's Pause.
// This exercises the core, Focus, layout loader, binders and composer, not the page's wheel or Pixi.
import './fit/limit-loop';
import { isDeepStrictEqual } from 'node:util';
import { describe, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { settingNumber } from '../../src/data/index';
import { clockText, coins, count, named } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Item } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import { itemAddress } from '../../src/ui/item-art';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, layoutFile, makeCore, SEED, stepTo, toHand, windowOf } from '../app/helpers';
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
async function interrupt(core: Core, move = false, route?: 'presenter', device?: 'keys' | 'controller'): Promise<string[]> {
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
  const handFile = () => {
    const { id } = core.screen();
    const sibling = (from: string) => loadedLayout(id, from, layout.family, pct);
    return bound(id, id === LOST ? prompt : own, core.state(), core.ui(), true,
      sibling, core.view(), core.flashing(), route, false);
  };
  const picture = () => screen.id === 'level_up' ? compose(handFile(), layout, options) : composed(core);
  const focus = new Focus();
  let before = picture();
  const targets = (page: typeof before) => page.controls.map(({ id, name, enabled, hit, drawn }) => ({ id, name, enabled, hit, drawn }));
  const fresh = (i: Item) => i.kind === 'text' && i.text === words('run.card.badge_new') && i.alpha > 0 && i.color.alpha > 0;
  // 037:6. The twelve homes must stay lit above the hand's dim, in the wave's
  // own places, even when the prompt owns focus and the hand has none.
  function checkGear(page: typeof before) {
    const wave = loadedLayout('hud', 'hud_wave', layout.family, pct)!;
    const homes = wave.elements.filter(e => !e.hidden && e.part === 'slot.hud');
    expect(homes).toHaveLength(12);
    expect(homes.filter(e => e.name === 'weapon slot 1')).toHaveLength(1);
    const shade = page.items.findIndex(i => i.kind === 'rect' && i.fill?.alpha === 1 - settingNumber('level_up_field_light')
      && i.rect.width === layout.widthPx && i.rect.height === layout.heightPx);
    expect(shade).toBeGreaterThanOrEqual(0);
    const lit = page.items.slice(shade + 1).filter((i): i is Exclude<Item, { kind: 'text' }> =>
      i.kind === 'rect' && i.alpha > 0 && !i.clip);
    const slots = lit.filter(i => i.piece?.part === 'slot.hud').map(i => i.rect);
    expect(slots).toHaveLength(12);
    for (const home of homes) {
      const [x, y, width, height] = home.box!;
      const r = pinnedRect(layout, { x, y, width, height }, 'top_left');
      expect(slots).toContainEqual(r);
      if (home.name !== 'weapon slot 1') continue;
      const local = lit.filter(({ rect: b }) => b.x >= r.x && b.y >= r.y
        && b.x + b.width <= r.x + r.width && b.y + b.height <= r.y + r.height);
      expect(local.flatMap(i => i.art ? [i.art.address] : [])).toEqual([itemAddress('greatsword')]);
      expect(local.filter(i => i.piece?.part === 'pips' && i.piece.state?.includes('filled'))).toHaveLength(1);
    }
    expect(page.items.filter(fresh)).toHaveLength(3);
  }
  if (screen.id === 'level_up') {
    const hand = core.state()!.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('Expected a live hand');
    const cards = before.controls.filter(c => c.enabled && c.id.startsWith('card:'));
    expect(cards.map(c => c.name)).toEqual(hand.cards.map(c => `card ${c.item}`));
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
  const frozen = () => JSON.stringify([state.clock, state.run.gateTick, state.run.pause, state.run.overlay, state.gold, state.build, state.charges, state.stats.cards]);
  const previous = frozen();
  if (device) {
    expect(state.build.weapons).toMatchObject([{ item: 'greatsword', rank: 1 }]);
    expect(state.build.relics).toEqual([]);
    checkGear(before);
    const initial = targets(before);
    expect(core.ui().lesson?.device).toBe('keys');
    expect(core.ui().handFocus ?? null).toBeNull();
    expect(place).toBe('card:1');
    expect(before.controls.find(c => c.id === place)?.name).toBe('card blight_curse');
    core.setRideDevice(device);
    core.handFocus(before.controls.find(c => c.id === place)!);
    expect(core.ui().lesson?.device).toBe(device);
    expect(core.ui().handFocus).toEqual({ card: 1 });
    const file = handFile();
    before = compose(file, layout, options);
    expect(targets(before)).toEqual(initial);
    checkGear(before);
    const cards = before.controls.filter(c => c.enabled && c.id.startsWith('card:'));
    expect(cards).toHaveLength(3);
    expect(cards.map(c => c.over.filter(fresh).length)).toEqual([1, 1, 1]);
    for (const card of cards) {
      const face = named(file.elements, card.name)!.children!;
      const tags = face.filter(k => k.text_key === 'run.card.badge_new' && !k.hidden);
      expect(tags).toHaveLength(1);
      const tag = tags[0]!;
      expect(tag.box![1]).toBeLessThan(0);
      const width = wordWidth(tag, file);
      expect(width).toBeGreaterThan(0);
      expect(width).toBeLessThanOrEqual(tag.box![2]!);
      expect(face.filter(k => k.text_key === 'run.card.rank_new').map(k => k.hidden)).toEqual([true]);
    }
    expect(frozen()).toBe(previous);
  }
  core.setControllerLost(true);
  expect(core.screen()).toEqual({ id: LOST, moment: OVER });
  const during = picture();
  if (device) checkGear(during);
  expect(focus.on(core.screen(), during.controls)).toBe(RESUME);
  expect(during.controls.filter((c) => c.enabled).map((c) => c.id)).toEqual([RESUME]);
  expect(core.act(place!)).toBe('none');
  core.step();
  expect(core.screen().id).toBe(LOST);
  if (device) {
    expect(core.ui().handFocus).toBeNull();
    const waiting = picture();
    expect(waiting.controls.filter(c => c.enabled).map(c => c.id)).toEqual([RESUME]);
    checkGear(waiting);
  }
  expect(frozen()).toBe(previous);
  takeIntent(core, focus, during.controls, { kind: 'confirm' });
  expect(core.screen()).toEqual(screen);
  if (device) {
    // As on the page, tell the core the returned focus after the prompt's step cleared it.
    const resumed = picture();
    checkGear(resumed);
    const controls = resumed.controls;
    const returned = focus.on(screen, controls);
    expect(returned).toBe(place);
    core.handFocus(controls.find(c => c.id === returned)!);
    expect(core.ui().handFocus).toEqual({ card: 1 });
  }
  const restored = picture();
  if (device) checkGear(restored);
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

  for (const device of ['keys', 'controller'] as const) for (const handMoment of [true, false]) {
    it(`wave gear and one New per first card across ${device} focus, loss and resume (${handMoment ? 'rest' : 'no frame'})`, async () => {
      await widths();
      const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment });
      core.setAttached({ controller: true });
      expect(core.layout()).toMatchObject({ family: 'computer', widthPx: 1920, heightPx: 1080 });
      expect(core.store.textSizePct()).toBe(100);
      await loadLayout('hud', 'hud_wave', core.layout().family, core.store.textSizePct());
      toHand(core);
      if (handMoment) {
        for (let n = 0; n < handLimit() && core.ui().handMoment?.name !== 'rest'; n++) core.step();
        expect(core.ui().handMoment?.name).toBe('rest');
      } else expect(core.ui().handMoment).toBeUndefined();
      expect(core.state()!.meta.start.level).toBe('LA1.1');
      expect(core.state()!.run.overlay).toMatchObject({ kind: 'hand', handNo: 1, op: 1 });
      expect(await interrupt(core, true, 'presenter', device)).toEqual([]);
    });
  }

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
