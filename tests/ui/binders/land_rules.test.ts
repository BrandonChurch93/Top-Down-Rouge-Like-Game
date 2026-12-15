// The binder of the land's rule, told once: the notice of the land the run is on, for the seconds of its
// setting from the first meeting with the rule. Every expectation is read from the data, the state or the file.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { SimEvent } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/index';
import { byKey, count } from '../../../src/ui/bind';
import { FADES, STAYS, bind, hasRule, momentOf, ruleKey, ruleMoment, screens, shareAt } from '../../../src/ui/binders/land_rules';
import { BINDERS } from '../../../src/ui/bound';
import { ruleMetAt } from '../../../src/ui/run-moments';
import { hasWords, words } from '../../../src/ui/words';
import { LANDS, atTick, fallen, fallingModules, rideOn, startOn, uiWith } from './run_screens_helpers';
import { WINDOWS, boundBy, everyFile, inWindow, momentsOf, said, showing, wordFaults } from './screens3_helpers';

const SCREEN = screens[0];
const files = everyFile(SCREEN);
const RULED = LANDS.filter(hasRule);
const PLAIN = LANDS.filter((land) => !hasRule(land));
const stays = ticksOf(settingNumber(STAYS));
const fades = ticksOf(settingNumber(FADES));
const stateOn = (land: number) => rideOn(startOn(land)).state;
const rules = (elements: Parameters<typeof wordFaults>[0]): string[] => [...showing(elements)].filter((el) => el.text_key !== undefined && /land_rule/.test(el.text_key)).map(said);
/** The key of the HUD's gold, as src/ui/bind.ts lays it. */
const GOLD = 'run.hud.gold';

describe('the binder of the land\'s rule', () => {
  it('is found by its file; each land with a rule has its moment and its words, and the folder holds no other moment', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(RULED.length).toBeGreaterThan(0);
    expect(PLAIN.length).toBeGreaterThan(0);
    expect(momentsOf(SCREEN).sort()).toEqual(RULED.map(ruleMoment).sort());
    for (const land of RULED) expect(hasWords(ruleKey(land))).toBe(true);
    expect(new Set(RULED.map((land) => words(ruleKey(land)))).size).toBe(RULED.length);
  });

  it('CONTRACT 3 landRuleMet { land }: the meeting is the tick of the contract\'s event of that land; with none known the notice does not show', () => {
    for (const land of RULED) {
      const state = stateOn(land);
      expect(momentOf(state, uiWith())).toBeNull();
      const tick = state.clock.tick + stays;
      const other = LANDS.find((l) => l !== land)!;
      const met: SimEvent = { type: 'landRuleMet', land, tick };
      const elsewhere: SimEvent = { type: 'landRuleMet', land: other, tick };
      expect(ruleMetAt([], land)).toBeNull();
      expect(ruleMetAt([elsewhere], land)).toBeNull();
      expect(ruleMetAt([elsewhere, met], land)).toBe(tick);
      // What is known already stands: the first meeting is the one that counts.
      expect(ruleMetAt([{ ...met, tick: tick + stays }], land, tick)).toBe(tick);
      expect(momentOf(atTick(state, tick), uiWith({ landRuleMetAt: ruleMetAt([met], land) }))).toBe(ruleMoment(land));
    }
  });

  it('shows the land\'s moment for land_rule_caption_s from the meeting the app gives, once, over the plain HUD alone', () => {
    expect(stays).toBeGreaterThan(0);
    // ROW O4152 (the keeper's; sweep sheet 036, a lack): the title's "over the plain HUD alone". What a ride of the
    // rules holds where the HUD is not plain: a Pause; the prompt over a fall; the end of a fall and its phase.
    const paused = rideOn();
    paused.step([{ type: 'pause' }]);
    expect(paused.state.run.pause).not.toBeNull();
    const prompt = fallen().state.run.overlay;
    const fell = rideOn({}, fallingModules());
    for (let step = 0; step < stays && fell.state.run.end === null; step += 1) fell.step([]);
    for (const land of RULED) {
      const state = stateOn(land);
      const met = state.clock.tick + stays;
      const ui = uiWith({ landRuleMetAt: met });
      expect(momentOf(atTick(state, met - 1), ui)).toBeNull();
      expect(momentOf(atTick(state, met), ui)).toBe(ruleMoment(land));
      expect(momentOf(atTick(state, met + stays - 1), ui)).toBe(ruleMoment(land));
      expect(momentOf(atTick(state, met + stays), ui)).toBeNull();
      // A save that has seen the lesson is not told again; a lost controller stands over it.
      expect(momentOf(atTick(state, met), { ...ui, lessonsSeen: [ruleKey(land)] })).toBeNull();
      expect(momentOf(atTick(state, met), { ...ui, lessonsSeen: RULED.filter((l) => l !== land).map(ruleKey) })).toBe(ruleMoment(land));
      expect(momentOf(atTick(state, met), { ...ui, controllerLost: true })).toBeNull();
      // ROW O4152: the land's own ride at the tick of the meeting, with ONE word of its run turned to that.
      const live = atTick(state, met);
      expect(momentOf({ ...live, run: { ...live.run, pause: paused.state.run.pause } }, ui)).toBeNull();
      expect(momentOf({ ...live, run: { ...live.run, overlay: prompt } }, ui)).toBeNull();
      expect(momentOf({ ...live, run: { ...live.run, end: fell.state.run.end } }, ui)).toBeNull();
      expect(momentOf({ ...live, run: { ...live.run, phase: fell.state.run.phase } }, ui)).toBeNull();
    }
    for (const land of PLAIN) {
      const state = stateOn(land);
      expect(momentOf(state, uiWith({ landRuleMetAt: state.clock.tick }))).toBeNull();
    }
  });

  it('stands whole, then fades evenly over land_rule_caption_fade_s, the last of its stay, and is gone at the stay\'s end', () => {
    expect(fades).toBeGreaterThan(0);
    expect(fades).toBeLessThan(stays);
    for (const land of RULED) {
      const state = stateOn(land);
      const met = state.clock.tick + stays;
      expect(shareAt(met, met)).toBe(1);
      expect(shareAt(met + stays - fades, met)).toBe(1);
      expect(shareAt(met + stays, met)).toBe(0);
      for (let tick = met + stays - fades + 1; tick < met + stays; tick += 1) {
        expect(shareAt(tick, met)).toBeLessThan(shareAt(tick - 1, met));
        expect(shareAt(tick, met)).toBeCloseTo((met + stays - tick) / fades);
      }
      const plateOf = (elements: typeof files[number]['file']['elements']) => [...showing(elements)].find((el) => (el.children ?? []).some((k) => k.text_key === ruleKey(land)))!;
      for (const { file } of files.filter((f) => f.moment === ruleMoment(land))) {
        const composed = plateOf(file.elements).opacity ?? 1;
        const at = (tick: number) => {
          const elements = structuredClone(file.elements);
          bind(elements, { screen: SCREEN, state: atTick(state, tick), ui: uiWith({ landRuleMetAt: met }), file });
          return plateOf(elements).opacity ?? 1;
        };
        expect(at(met)).toBe(composed);
        const tick = met + stays - Math.floor(fades / 2);
        expect(at(tick)).toBeCloseTo(composed * shareAt(tick, met));
        expect(at(tick)).toBeLessThan(composed);
      }
    }
  });

  it('a land\'s file says that land\'s rule on its own runs and no rule on another land\'s, with the run\'s own HUD', () => {
    for (const land of RULED) {
      const own = stateOn(land);
      const other = stateOn(LANDS.find((l) => l !== land)!);
      for (const { file } of files.filter((f) => f.moment === ruleMoment(land))) {
        const before = JSON.stringify(file);
        const elements = boundBy(bind, SCREEN, file, own);
        expect(JSON.stringify(file)).toBe(before);
        expect(rules(elements)).toEqual([words(ruleKey(land))]);
        expect(wordFaults(elements)).toEqual([]);
        // ROW O4152 (a lack): the title's "with the run's own HUD". The file carries a sum of its own in the HUD's
        // gold; bound, the line says the ride's.
        const gold = [words(GOLD, { gold: count(own.gold.collected) })];
        expect(byKey(file.elements, GOLD).map(said)).not.toEqual(gold);
        expect(byKey(elements, GOLD).map(said)).toEqual(gold);
        expect(rules(boundBy(bind, SCREEN, file, other))).toEqual([]);
        expect(boundBy(bind, SCREEN, file)).toEqual(file.elements);
      }
    }
  });

  it('every moment is composed in the four windows with no control of its own', () => {
    for (const land of RULED) {
      const state = stateOn(land);
      for (const window of WINDOWS) {
        const made = inWindow(bind, SCREEN, ruleMoment(land), window, state);
        expect(made).not.toBeNull();
        expect(made!.items.length).toBeGreaterThan(0);
        expect(made!.controls.filter((k) => k.id === ruleKey(land))).toEqual([]);
      }
    }
  });
});
