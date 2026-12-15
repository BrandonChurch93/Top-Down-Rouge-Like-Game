// The Settings' rows on the road (game-plan/GAME-PLAN-settings.md l.26, the master table; l.297, the presses):
// a press on a row sets the one value in the store, the screen stays and shows it. Every press here is a press
// of a control the composed screen holds; every value is one of the plan's table (src/ui/settings-rows.ts).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, listsFor, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { createStore } from '../../src/app/store';
import { lessControl, moreControl, settingControl, SHAKE } from '../../src/ui/binders/settings';
import { pctOf } from '../../src/ui/chest-extras';
import { atShare, choiceAt, choiceValue, flagWords, settingRow, settingRows } from '../../src/ui/settings-rows';
import type { ChoiceRow, RangeRow } from '../../src/ui/settings-rows';
import { textScales } from '../../src/ui/window-rule';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const GEAR = 'settings';
const TAB = 'menu.settings.group_';
const [ON, OFF] = flagWords();
const range = (name: string): RangeRow => { const row = settingRow(name); if (row?.kind !== 'range') throw new Error(`${name} is no range`); return row; };
const choice = (name: string): ChoiceRow => { const row = settingRow(name); if (row?.kind !== 'choice') throw new Error(`${name} is no choice`); return row; };

/** The Settings, opened by the gear of the Title. */
function toSettings(window: string): Core {
  const core = makeCore(window);
  core.openScreen('title', 'returning_main');
  expect(core.act(GEAR)).toBe('screen');
  expect(core.screen().id).toBe('settings');
  return core;
}
const tabsOf = (core: Core): string[] => composed(core).controls.filter((c) => c.id.startsWith(TAB)).map((c) => c.id);
/** The group whose list holds a control of the id asked: its tab is pressed. False where no group of this window holds it. */
function show(core: Core, id: string): boolean {
  for (const tab of tabsOf(core)) {
    core.act(tab);
    if (composed(core).controls.some((c) => c.id === id)) return true;
  }
  return false;
}

describe('the store holds every setting of the plan\'s table', () => {
  it('each stands at the data\'s default; a value set is a choice of its row or a step of its range; anything else is refused', () => {
    const store = createStore();
    for (const row of settingRows()) expect(store.setting(row.setting), row.setting).toBe(row.default);
    for (const row of settingRows()) {
      if (row.kind === 'range') {
        store.setSetting(row.setting, row.most + row.step);
        expect(store.setting(row.setting), `${row.setting}: past its end it stands at its end`).toBe(row.most);
        store.setSetting(row.setting, row.least + row.step / 2 + row.step);
        expect([row.least + row.step, row.least + row.step + row.step].map((v) => Number(v.toFixed(row.decimals))), `${row.setting}: between two steps it stands on one`).toContain(store.setting(row.setting));
        expect(() => store.setSetting(row.setting, ON)).toThrow();
      } else if (row.kind === 'choice') {
        for (const c of row.choices) { store.setSetting(row.setting, choiceValue(c)); expect(store.setting(row.setting)).toBe(choiceValue(c)); }
        expect(() => store.setSetting(row.setting, row.choices.join(''))).toThrow();
      } else expect(() => store.setSetting(row.setting, row.default)).toThrow();
    }
    expect(() => store.setSetting(settingRows().map((r) => r.setting).join(''), ON)).toThrow();
  });
  it('the app\'s own readers read the same values', () => {
    const store = createStore();
    store.setSetting('quick_chests', ON);
    expect(store.quickChests()).toBe(true);
    store.setSetting('offscreen_arrows', OFF);
    expect(store.guideArrows()).toBe(false);
    const quality = choice('graphics_quality').choices[0]!;
    store.setSetting('graphics_quality', quality);
    expect(store.graphicsQuality()).toBe(quality);
    store.setGraphicsQuality(choice('graphics_quality').choices[1]!);
    expect(store.settings()['graphics_quality']).toBe(choice('graphics_quality').choices[1]);
    const size = pctOf(textScales()[1]!);
    store.setSetting('text_size_pct', size);
    expect(store.textSizePct()).toBe(size);
  });
});

describe('a press on a row of the Settings sets its value', () => {
  for (const window of WINDOWS) {
    it(`${window}: every row a group shows takes its press, the store holds the new value, and the screen stays`, () => {
      const core = toSettings(window);
      const pressed = new Set<string>();
      for (const tab of tabsOf(core)) {
        expect(core.act(tab)).toBe('screen');
        const at = core.screen();
        const ids = composed(core).controls.filter((c) => c.enabled && c.id.startsWith(settingControl(''))).map((c) => c.id);
        for (const id of ids) {
          // The row may have gone dim, or its stepper come to its end, by a press before it.
          const live = composed(core).controls.find((c) => c.id === id);
          if (live === undefined || !live.enabled) continue;
          const name = id.slice(settingControl('').length).split(':')[0]!;
          const row = settingRow(name)!;
          const was = core.store.setting(name);
          if (row.kind === 'range') {
            const to = atShare(row, was === row.least ? 1 : 0);
            expect(core.act(id, was === row.least ? 1 : 0), `${id}: a press at its end`).toBe('screen');
            expect(core.store.setting(name), id).toBe(to);
            expect(core.act(id), `${id}: a press that names no place sets nothing`).toBe('none');
          } else {
            expect(core.act(id), `${id}: taken`).toBe('screen');
            expect(core.store.setting(name), `${id}: the value moved`).not.toBe(was);
            if (row.kind === 'choice') expect(choiceAt(row, core.store.setting(name)), `${id}: a choice of the plan's row`).toBeGreaterThanOrEqual(0);
          }
          pressed.add(name);
          expect(core.screen(), `${id}: the screen stays`).toEqual(at);
        }
      }
      expect(pressed.size, 'rows pressed').toBeGreaterThan(tabsOf(core).length);
      // What a row of the plan's table shows is what the store holds: the composed screen is made from the store's view.
      expect((core.view() as { values: Record<string, unknown> }).values).toEqual(core.store.settings());
    });
  }

  it('a toggle turns and turns back; a stepper steps by its two arrows and stops at its ends; a slider is set where the press lands', () => {
    const core = toSettings(WINDOWS[0]!);
    // A toggle: Quick Chests, which reaches the rules (PlayerOptions).
    expect(show(core, settingControl('quick_chests'))).toBe(true);
    const before = core.options().quickChests;
    expect(core.act(settingControl('quick_chests'))).toBe('screen');
    expect(core.options().quickChests).toBe(!before);
    expect(core.act(settingControl('quick_chests'))).toBe('screen');
    expect(core.options().quickChests).toBe(before);
    // A stepper: Graphics quality, from its first choice to its last.
    const quality = choice('graphics_quality');
    expect(show(core, moreControl('graphics_quality'))).toBe(true);
    core.store.setSetting('graphics_quality', quality.choices[0]!);
    expect(composed(core).controls.find((c) => c.id === lessControl('graphics_quality'))!.enabled, 'at its first choice the arrow to less takes no press').toBe(false);
    expect(core.act(lessControl('graphics_quality'))).toBe('none');
    for (const next of quality.choices.slice(1)) {
      expect(core.act(moreControl('graphics_quality'))).toBe('screen');
      expect(core.store.graphicsQuality()).toBe(next);
    }
    expect(composed(core).controls.find((c) => c.id === moreControl('graphics_quality'))!.enabled, 'at its last choice the arrow to more takes no press').toBe(false);
    expect(core.act(moreControl('graphics_quality'))).toBe('none');
    // A slider: the music, at its two ends and at its middle.
    const music = range('audio_music_pct');
    expect(show(core, settingControl('audio_music_pct'))).toBe(true);
    for (const along of [0, 1, 1 / 2]) {
      expect(core.act(settingControl('audio_music_pct'), along)).toBe('screen');
      expect(core.store.setting('audio_music_pct')).toBe(atShare(music, along));
    }
  });

  it('the Text size steps by its row, and the screen is laid from the file of that size', () => {
    const core = toSettings(WINDOWS[0]!);
    expect(show(core, moreControl('text_size_pct'))).toBe(true);
    for (const scale of textScales().slice(1)) {
      expect(core.act(moreControl('text_size_pct'))).toBe('screen');
      expect(core.store.textSizePct()).toBe(pctOf(scale));
      // The row is laid from the file of that size and is live there: a larger size may put it under the list's
      // window, where it waits for the list to be moved to it (`unseen`, with the `reach` the page moves the list to).
      const less = composed(core).controls.find((c) => c.id === lessControl('text_size_pct'))!;
      expect(less.enabled, `${pctOf(scale)}%: the row is live`).toBe(true);
      if (less.unseen) expect(composed(core).scrolls.find((sc) => sc.name === less.list)!.over, `${pctOf(scale)}%: its list can move so far`).toBeGreaterThanOrEqual(less.reach!);
    }
  });

  // TURNED Dec 12, 2026 by the screens' app builder with the cure of row O2936 (the lead's ruling fr7q of Dec 10,
  // 2026, 8:51 PM MT: "the saved choice returns when Reduce Motion ends"). Before, this clause held the old pick:
  // the reduced choice written into the store once as Reduce Motion began and never set back. Now the store keeps
  // the player's own choice throughout, and the scene is told the reduced while Reduce Motion stands
  // (`Core.flashing`). What the row shows meanwhile is tests/app/flashing-row-under-reduce-motion.test.ts's.
  it('Reduce Motion set on forces the shake row and holds Flashing at its reduced choice for the scene while it stands; the saved choice returns when it ends (GAME-PLAN-settings.md l.93, l.94; row O2936)', () => {
    const core = toSettings(WINDOWS[0]!);
    const flashing = choice('flashing'), motion = choice(SHAKE.by);
    expect(core.store.setting('flashing')).toBe(flashing.choices[0]);
    expect(show(core, moreControl(SHAKE.by))).toBe(true);
    core.store.setSetting(SHAKE.by, motion.choices[0]!);
    expect(composed(core).controls.find((c) => c.id === settingControl(SHAKE.setting))!.enabled).toBe(true);
    expect(core.act(moreControl(SHAKE.by))).toBe('screen');
    expect(core.options().reduceMotion).toBe(true);
    expect(core.store.setting('flashing'), 'the store keeps the saved choice').toBe(flashing.choices[0]);
    expect(core.flashing(), 'the scene is told the reduced choice').toBe(flashing.choices[1]);
    expect(composed(core).controls.find((c) => c.id === settingControl(SHAKE.setting))?.enabled ?? false, 'the shake slider takes no press').toBe(false);
    expect(core.act(settingControl(SHAKE.setting), 1)).toBe('none');
    // Reduce Motion ends: the saved choice returns, in the store and for the scene.
    expect(core.act(moreControl(SHAKE.by))).toBe('screen');
    expect(core.options().reduceMotion).toBe(false);
    expect(core.store.setting('flashing')).toBe(flashing.choices[0]);
    expect(core.flashing(), 'the scene is told the saved choice again').toBe(flashing.choices[0]);
    // The device's ask, where the player's word is the first choice (auto): the same.
    const calm = makeCore(WINDOWS[0]!);
    calm.setDeviceReduceMotion(true);
    expect(calm.store.setting('flashing'), 'the store keeps the saved choice under the device\'s ask').toBe(flashing.choices[0]);
    expect(calm.flashing(), 'the scene is told the reduced choice under the device\'s ask').toBe(flashing.choices[1]);
  });
});

describe('the keys on the Settings (GAME-PLAN-settings.md l.297)', () => {
  for (const window of WINDOWS) {
    it(`${window}: Down comes to every live row of the group that holds the Text size, at each size, and the list moved for the focus shows the row whole`, () => {
      const core = toSettings(window);
      let waited = 0;
      for (const scale of textScales()) {
        core.store.setSetting('text_size_pct', pctOf(scale));
        expect(show(core, moreControl('text_size_pct')) || show(core, lessControl('text_size_pct'))).toBe(true);
        const focus = new Focus();
        let lists: Record<string, number> = {};
        const live = composed(core).controls.filter((c) => c.enabled && c.id !== 'pause');
        const seen = new Set<string>();
        for (const _ of live) {
          const on = focus.on(core.screen(), composed(core, lists).controls)!;
          const before = composed(core, lists).controls.find((c) => c.id === on)!;
          if (before.unseen) waited += 1;
          lists = listsFor(before, lists) ?? lists;
          const shown = composed(core, lists).controls.find((c) => c.id === on)!;
          expect(shown.enabled && !shown.unseen, `${pctOf(scale)}%: ${on} is in sight once the list is moved for it`).toBe(true);
          expect(shown.reach, `${pctOf(scale)}%: ${on} stands whole`).toBeUndefined();
          seen.add(on);
          expect(focus.move(core.screen(), composed(core, lists).controls, 1)).toBe(true);
        }
        // The focus went round every live control, those under the window too.
        expect([...seen].sort()).toEqual(live.map((c) => c.id).sort());
      }
      core.store.setSetting('text_size_pct', pctOf(textScales()[0]!));
      // The count is printed, not asserted: which windows' lists are longer than their boxes is the layouts' matter.
      console.log(`settings-rows: ${window}: ${waited} rows waited out of sight and were brought in by the focus`);
    });
  }
  it('Left and Right step a slider in focus by one step of its row; Up and Down move the focus', () => {
    const core = toSettings(WINDOWS[0]!);
    const music = range('audio_music_pct'), id = settingControl('audio_music_pct');
    expect(show(core, id)).toBe(true);
    const focus = new Focus();
    const key = (code: string) => takeIntent(core, focus, composed(core).controls, keyIntent(code, 'page')!);
    const live = composed(core).controls.filter((c) => c.enabled);
    for (const _ of live) { if (focus.on(core.screen(), composed(core).controls) === id) break; key('ArrowDown'); }
    expect(focus.on(core.screen(), composed(core).controls)).toBe(id);
    core.store.setSetting('audio_music_pct', music.least);
    expect(key('ArrowLeft'), 'at its least, Left sets nothing').toBe('none');
    expect(focus.on(core.screen(), composed(core).controls), 'and the focus stays on the slider').toBe(id);
    expect(key('ArrowRight')).toBe('screen');
    expect(core.store.setting('audio_music_pct')).toBe(music.least + music.step);
    expect(key('ArrowLeft')).toBe('screen');
    expect(core.store.setting('audio_music_pct')).toBe(music.least);
    expect(key('ArrowDown')).toBe('screen');
    expect(focus.on(core.screen(), composed(core).controls)).not.toBe(id);
  });
  it('Q and E switch to the group beside the one shown, and stop at the rail\'s ends', () => {
    const core = toSettings(WINDOWS[0]!);
    const focus = new Focus();
    const key = (code: string) => takeIntent(core, focus, composed(core).controls, keyIntent(code, 'page')!);
    const tabs = tabsOf(core);
    core.act(tabs[0]!);
    const first = core.screen().moment;
    expect(key('KeyQ')).toBe('none');
    const seen = [first];
    for (const _ of tabs.slice(1)) { expect(key('KeyE')).toBe('screen'); seen.push(core.screen().moment); }
    expect(new Set(seen).size).toBe(tabs.length);
    expect(key('KeyE')).toBe('none');
    for (const _ of tabs.slice(1)) expect(key('KeyQ')).toBe('screen');
    expect(core.screen().moment).toBe(first);
  });
});
