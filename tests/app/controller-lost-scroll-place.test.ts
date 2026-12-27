// I5 (GAME-PLAN-exact-rules, 193), SCREENS-run, 1178. A dimmed Pause is the same picture,
// including a list the rider moved. Exercise the page's actual scroll/refresh and focus paths,
// not a copy of the screen-transition rule. No renderer, browser, timers or game changes.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { transformSync } from 'rolldown/utils';
import { describe, expect, it } from 'vitest';
import { BACK, type Core } from '../../src/app/core';
import { clerestoryRoute } from '../../src/app/hand-clerestory-route';
import { handPointer } from '../../src/app/hand-pointer';
import { cancelDeparture } from '../../src/app/hand-porch';
import { handSconce } from '../../src/app/hand-sconce';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { openedAt, placesFor, pressedAt } from '../../src/app/inputs/lists';
import { tipOverPage } from '../../src/app/paused-reason';
import { placesAs, pressedPlaces } from '../../src/app/places-under';
import { screens as BUY_SCREENS } from '../../src/ui/binders/buy_confirm';
import { bound } from '../../src/ui/bound';
import { compose } from '../../src/ui/compose';
import type { Composed, Scroll } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD, runScreen } from '../../src/ui/flow';
import { loadLayout } from '../../src/ui/layouts';
import type { LayoutFile } from '../../src/ui/layouts';
import { nameOf, words } from '../../src/ui/words';
import { makeCore, stepTo, toHand } from './helpers';

// The same seam as controller-lost-free-mouse.test.ts. Bring across uninterrupted blocks;
// the host supplies a bound form and decides only when its pictures are available.
const path = 'src/app/game.ts';
const source = readFileSync(path, 'utf8');
function between(begin: string, end: string): string {
  const a = source.indexOf('\n' + begin);
  const b = source.indexOf('\n' + end, a + 1);
  if (a < 0 || b < 0) throw new Error(`Missing page code: ${begin} … ${end}`);
  return source.slice(a, b);
}
const host = {
  placesAs, pressedPlaces, BUY_SCREENS, openedAt, placesFor, pressedAt, tipOverPage,
  HAND_STANDARD, runScreen, compose, words, nameOf, BACK, clerestoryRoute, handPointer, cancelDeparture, handSconce,
};
type Device = 'pointer' | 'keys' | 'pad';
interface Frame { view: Composed; id: string | null; laidAs: string; stale: boolean }
interface Page {
  paint(file: LayoutFile, laid: LayoutFile, device: Device, ready: boolean): Frame;
  scrollBy(list: Scroll, by: number): void;
}
const program = transformSync(path, `
  function page() {
    ${between('  let composed:', '  const soundDoor =')}
    let laidNow = null, fromPortrait = null, stale = false, calmFrame = null;
    const driven = true, followsPage = false, lackingKey = null, soundSession = { app() {} };
    ${between('  const HAND_SCREEN =', '  const focus =')}
    ${between('  const controlsNow =', '  const lifts =')}
    ${between('  const porch =', '  let answer:')}
    // Keep the real installation and reuse state across paints. This driven
    // reader never dispatches pointer events or requests a fitted hand.
    const galleryPad = null;
    const noContact = () => { throw new Error('Unexpected live input in driven paint'); };
    const upright = clerestoryRoute(core, noContact);
    const handInput = handPointer(core, driven, HAND_SCREEN, upright, noContact, controlsNow,
      noContact, BACK, { taken: null, get composed() { return composed; }, get stale() { return stale; }, busy: noContact });
    ${between('  function keptUnder(', '  function scrollBy(')}
    ${between('  function scrollBy(', '  }')}
    }
    function paint(file, laid, lastDevice, ready) {
      const screen = core.screen(), moment = screen.moment ?? screen.id;
      const state = core.state(), facts = core.ui(), lay = core.layout(), pct = core.store.textSizePct();
      const plated = false, framed = false, fades = false, kitHolds = () => ready;
      const cut = undefined, well = undefined, iconWide = undefined;
      function refresh() {
        stale = false;
        ${between('    const stands =', '    // A results screen composed')}
      }
      refresh();
      ${between('    focus.sees(core.screen());', '    // The ring stands the style')}
      return { view: composed, id, laidAs, stale };
    }
    return { paint, scrollBy };
  }
`);
if (program.errors.length) throw program.errors[0];
const create = new Function(...Object.keys(host), 'core', 'focus', `"use strict";\n${program.code}\nreturn page();`) as (...args: unknown[]) => Page;

function reader(core: Core) {
  const focus = new Focus();
  const page = create(...Object.values(host), core, focus);
  async function paint(device: Device = 'keys', ready = true) {
    const { id, moment } = core.screen();
    const { family } = core.layout(), pct = core.store.textSizePct();
    const file = await loadLayout(id, formMoment(id, moment ?? id, family, pct), family, pct);
    const laid = bound(id, file, core.state(), core.ui(), true, undefined, core.view(), core.flashing());
    return page.paint(file, laid, device, ready);
  }
  return { focus, paint, scrollBy: page.scrollBy };
}
const resume = 'run.ctrl.lost_resume';
const listOf = (frame: Frame): Scroll => frame.view.scrolls.find(s => s.name === 'stats list')!;
async function stats() {
  const core = makeCore('phoneSideways');
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  stepTo(core, 'pause');
  core.act('run.pause.tab_stats');
  expect(core.screen().moment).toBe('pause_stats');
  const page = reader(core);
  const top = await page.paint();
  const list = listOf(top);
  expect(list.over).toBeGreaterThan(0);
  page.focus.move(core.screen(), top.view.controls, 1);
  page.scrollBy(list, list.over / 2);
  const before = await page.paint('pad');
  expect(before.id).not.toBeNull();
  expect(before.id).not.toBe(top.id);
  expect(listOf(before).at).toBeGreaterThan(0);
  // Clipping drops whole rows. Follow the same label, not its slot in the painter's array.
  // The prompt has no live lists: measure its underlay against the original list window.
  const clip = list.rect;
  const y = (frame: Frame) => {
    const rows = frame.view.items.filter(item => item.kind === 'text' &&
      item.text === words('run.pause.stat_attack_rate') &&
      item.rect.x >= clip.x && item.rect.x + item.rect.width <= clip.x + clip.width &&
      item.rect.y >= clip.y && item.rect.y + item.rect.height <= clip.y + clip.height);
    expect(rows).toHaveLength(1);
    return rows[0]!.rect.y;
  };
  expect(list.at).toBe(0);
  expect(y(top) - y(before)).toBeCloseTo(listOf(before).at);
  return { ...page, core, before, top, y };
}

describe('Controller lost keeps the scrolled picture, not its inputs', () => {
  for (const device of ['keys', 'pad', 'pointer'] as const) {
    it(`a sideways phone at Stats: the same row under the warning and on return by ${device}`, async () => {
      const { core, before, paint, y, focus } = await stats();
      const tick = core.state()!.clock.tick;
      core.setControllerLost(true);
      const during = await paint('pad');
      expect(during.laidAs).toBe('controller_lost/ctrl_lost_over_overlay');
      expect(during.view.scrolls).toEqual([]);
      expect(during.view.controls.filter(c => c.enabled).map(c => c.id)).toEqual([resume]);
      expect(core.step()).toBe(false);
      const again = await paint(device);
      if (device === 'pointer') core.act(resume);
      else takeIntent(core, focus, again.view.controls, { kind: 'confirm' });
      const back = await paint(device);
      expect(back.laidAs).toBe('pause/pause_stats');
      expect(back.id).toBe(device === 'pointer' ? null : before.id);
      expect(core.state()!.clock.tick).toBe(tick);
      expect([y(during), y(again), y(back), listOf(back).at]).toEqual([y(before), y(before), y(before), listOf(before).at]);
    });
  }

  it('keeps the position through picture waits on both sides of the interruption', async () => {
    const { core, before, paint, y } = await stats();
    core.setControllerLost(true);
    const waiting = await paint('keys', false);
    expect(waiting.stale).toBe(true);
    expect(waiting.view).toBe(before.view);
    const dim = await paint();
    core.act(resume);
    const returning = await paint('keys', false);
    expect(returning.stale).toBe(true);
    expect(returning.view).toBe(dim.view);
    const back = await paint();
    expect(back.id).toBe(before.id);
    expect([y(dim), y(back), listOf(back).at]).toEqual([y(before), y(before), listOf(before).at]);
  });

  it('a genuinely different tab still starts fresh; the old place cannot leak back', async () => {
    const { core, paint, top, y } = await stats();
    core.setControllerLost(true);
    await paint();
    core.act(resume);
    core.act('run.pause.tab_build');
    expect((await paint()).laidAs).toBe('pause/pause_build');
    core.act('run.pause.tab_stats');
    const next = await paint();
    expect(listOf(next).at).toBe(0);
    expect(y(next)).toBe(y(top));
  });

  it('the hand gets its chosen focus back, without a card being taken', async () => {
    const core = makeCore();
    toHand(core);
    const { focus, paint } = reader(core);
    const first = await paint();
    focus.move(core.screen(), first.view.controls, 1);
    const before = await paint();
    expect(before.id).not.toBe(first.id);
    const hand = core.state()!.run.overlay;
    core.setControllerLost(true);
    const prompt = await paint();
    expect(prompt.id).toBe(resume);
    takeIntent(core, focus, prompt.view.controls, { kind: 'confirm' });
    expect((await paint()).id).toBe(before.id);
    expect(core.state()!.run.overlay).toBe(hand);
  });

  it('no interruption over a menu, and no Pause underneath live play', async () => {
    const core = makeCore();
    const screen = core.screen();
    expect(core.state()).toBeNull();
    core.setControllerLost(true);
    expect(core.screen()).toEqual(screen);
    core.act('menu.title.ride');
    core.step();
    const page = reader(core);
    core.setControllerLost(true);
    const prompt = await page.paint();
    expect(prompt.laidAs).toBe('controller_lost/ctrl_lost_live');
    expect(prompt.view.scrolls).toEqual([]);
    expect(prompt.view.items.some(i => i.kind === 'text' && i.text === words('run.pause.title'))).toBe(false);
  });

  it('Buy still has its own lists and restores the opener only when it returns', () => {
    const prompt = `${BUY_SCREENS[0]}/confirm`, opener = 'loadout/save_a';
    const buy = (id: string) => (BUY_SCREENS as readonly string[]).includes(id);
    const at = { starters: 42 };
    const opened = placesAs(prompt, opener, at, {}, null, buy);
    expect(opened.at).toEqual({});
    expect(placesAs(opener, prompt, {}, {}, opened.under, buy)).toEqual({ at, under: null });
  });
});
