// THE SENDERS OF THE CHEST SHOW THAT NEED NO LENGTH (F1, the lead's ruling of Dec 5, 2026, 7:12 to 7:19 AM MT:
// "T48 holds at most the senders that need no length (R004, R005, R021, R024, R025, R003)"). Each cue is said by
// the app (src/app/core.ts) through the sound's own door (SoundSession.app), with the trigger and key the
// pairing gives it (src/data/sound-triggers.json), where src/data/sound.json says it plays (`plays_when`):
//   R004 "The player presses Skip, or Quick Chests is on: the show jumps to the summary"
//   R005 "The chest opens while an evolution or fusion is ready: each is shown as a choice, with Not now"
//   R021 "As the summary panel with names, ranks and stat tags appears"
//   R024 "On the flash and through the beam" (Evolution moment 2)
//   R025 "As the larger card springs out and settles, before CONTINUE. It plays also when Skip on Moments 1 to 3
//         lands on the card at rest"
//   R003 "A level opens that lends a found weapon not yet bought: the banner shows the weapon's name and fades"
// The cue's id is read from the pairing by its trigger and key; the chest is dropped under the rider of a real
// ride and pressed through the app's own controls, as tests/app/reveal.test.ts makes its chest. Nothing is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { fusions, settingNumber, weapons } from '../../src/data/index';
import pairing from '../../src/data/sound-triggers.json';
import { ALWAYS_OPEN, partnerRelic } from '../../src/sim/cards/pool';
import { buildModules, firstRideStart, ticksOf } from '../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../src/sim/index';
import { chestOf } from '../../src/ui/binders/chest';
import { CONTINUE, SKIP } from '../../src/ui/binders/fusion';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { handLimit, makeCore, SEED } from './helpers';

const FIRST = 1;
const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const EVOLVE: Recipe = { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] };
const FUSE: Recipe = { into: FUSION, kind: 'fuse', from: [PARENT_A, PARENT_B] };
const LENGTHS = ['transformation.moment_1_s', 'transformation.moment_2_s', 'transformation.moment_3_s'] as const;

/** The cue the pairing gives a trigger of the app and its key: one cue, or the test fails here. */
function cueOf(trigger: string, key: string): string {
  const hits = Object.entries(pairing.cues as Record<string, { trigger: string; key: string }[]>).filter(([, lines]) => lines.some((l) => l.trigger === trigger && l.key === key)).map(([id]) => id);
  expect(hits.length, `${trigger} ${key}`).toBe(FIRST);
  return hits[0]!;
}
const SKIPPED = cueOf('app.chestShow', 'skip');
const READY = cueOf('app.chestShow', 'ready');
const SUMMARY = cueOf('app.chestShow', 'summary');
const BEAM = cueOf('app.evolveShow', 'beam');
const CARD = cueOf('app.evolveShow', 'card');
const BANNER = cueOf('app.weaponRevealed', '');
const ALL = [SKIPPED, READY, SUMMARY, BEAM, CARD, BANNER];
/** How often each of the six has been said, in the order of ALL. */
const said = (core: Core): number[] => ALL.map((id) => core.soundCounts()[id] ?? 0);
const tally = (skipped: number, ready: number, summary: number, beam: number, card: number, banner = 0): number[] => [skipped, ready, summary, beam, card, banner];

/** The rules of the game, with the ready recipes given and an elite's chest dropped under the rider at the first tick. */
function modulesOf(recipes: Recipe[]): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      weapons: { ...base.weapons, readyRecipes: () => structuredClone(recipes) },
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          if (state.clock.tick !== FIRST) return;
          for (const parent of [PARENT_A, PARENT_B]) {
            for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < CAP; r++) ctx.modules.cards.grant(state, ctx, parent);
            ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
          }
          ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
        },
      },
    };
  };
}
/** Steps until the open overlay takes a press (card_input_delay_s). */
function armed(core: Core): void {
  for (let n = 0; n < handLimit(); n++) {
    const overlay = core.state()!.run.overlay;
    if (overlay === null || core.state()!.run.gateTick >= overlay.inputFrom) return;
    core.step();
  }
}
/** A ride to the step its chest opens in. */
function opened(recipes: Recipe[], quick: boolean): Core {
  const core = makeCore(undefined, undefined, modulesOf(recipes));
  if (core.options().quickChests !== quick) core.setQuickChests(quick);
  core.act('menu.title.ride');
  for (let n = 0; n < handLimit() && chestOf(core.state()!) === null; n++) core.step();
  expect(chestOf(core.state()!)).not.toBeNull();
  return core;
}
/** The show's Skip pressed and taken by the rules. */
function skipped(core: Core): void {
  armed(core);
  expect(core.act(SKIP)).toBe('input');
  core.step();
  expect(chestOf(core.state()!)!.stage).not.toBe('reveal');
}
/** The first change chosen: the step that takes the choice is taken. */
function chosen(core: Core): void {
  armed(core);
  expect(core.act('card:0')).toBe('input');
  core.step();
  expect(chestOf(core.state()!)!.stage).toBe('summary');
}
const lengths = (core: Core): number[] => LENGTHS.map((name) => ticksOf(core.data.number(name)));

describe('the cues of the chest show that need no length: said where the sound\'s list says each plays', () => {
  it('the six cues are six cues of the pairing', () => {
    expect(new Set(ALL).size).toBe(ALL.length);
  });

  it('a chest with no change ready, Quick Chests off: nothing at the opening; Skip says the skip and the summary, once each, and neither again while the summary stands', () => {
    const core = opened([], false);
    expect(chestOf(core.state()!)!.stage).toBe('reveal');
    armed(core);
    expect(said(core)).toEqual(tally(0, 0, 0, 0, 0));
    skipped(core);
    expect(chestOf(core.state()!)!.stage).toBe('summary');
    expect(said(core)).toEqual(tally(FIRST, 0, FIRST, 0, 0));
    armed(core);
    for (let n = 0; n < lengths(core)[0]!; n++) core.step();
    expect(said(core)).toEqual(tally(FIRST, 0, FIRST, 0, 0));
    expect(core.act('run.chest.collect')).toBe('input');
    core.step();
    expect(core.state()!.run.overlay).toBeNull();
    expect(said(core)).toEqual(tally(FIRST, 0, FIRST, 0, 0));
  }, RIDES_LOOP_MS);

  it('a chest with no change ready, Quick Chests on: the skip and the summary are said in the step the chest opens in', () => {
    const core = opened([], true);
    expect(chestOf(core.state()!)!.stage).toBe('summary');
    expect(said(core)).toEqual(tally(FIRST, 0, FIRST, 0, 0));
  }, RIDES_LOOP_MS);

  it('a change ready, Quick Chests on: the skip and the offer at the opening; the choice says the summary and no moment of a reveal', () => {
    const core = opened([EVOLVE], true);
    expect(chestOf(core.state()!)!.stage).toBe('choice');
    expect(said(core)).toEqual(tally(FIRST, FIRST, 0, 0, 0));
    chosen(core);
    expect(core.ui().reveal ?? null).toBeNull();
    expect(said(core)).toEqual(tally(FIRST, FIRST, FIRST, 0, 0));
  }, RIDES_LOOP_MS);

  it('a change ready, Not now: the offer once, then the summary; no card', () => {
    const core = opened([EVOLVE], false);
    expect(said(core)).toEqual(tally(0, 0, 0, 0, 0));
    skipped(core);
    expect(said(core)).toEqual(tally(FIRST, FIRST, 0, 0, 0));
    armed(core);
    expect(said(core)).toEqual(tally(FIRST, FIRST, 0, 0, 0));
    expect(core.act('run.chest.not_now')).toBe('input');
    core.step();
    expect(chestOf(core.state()!)!.stage).toBe('summary');
    expect(said(core)).toEqual(tally(FIRST, FIRST, FIRST, 0, 0));
  }, RIDES_LOOP_MS);

  it('an evolution watched whole: the beam as Moment 2 begins, the card as it comes to rest, the summary at CONTINUE and not before', () => {
    const core = opened([EVOLVE], false);
    skipped(core);
    chosen(core);
    expect(core.screen().id).toBe('evolution');
    const [first, second, third] = lengths(core) as [number, number, number];
    expect(said(core)).toEqual(tally(FIRST, FIRST, 0, 0, 0));
    // The first moment began in the step of the choice.
    for (let n = FIRST; n < first - FIRST; n++) core.step();
    expect(said(core)).toEqual(tally(FIRST, FIRST, 0, 0, 0));
    core.step();
    expect(said(core), 'Moment 2 begins').toEqual(tally(FIRST, FIRST, 0, FIRST, 0));
    for (let n = 0; n < second + third - FIRST; n++) core.step();
    expect(said(core), 'the last step of Moment 3').toEqual(tally(FIRST, FIRST, 0, FIRST, 0));
    core.step();
    expect(said(core), 'the card at rest').toEqual(tally(FIRST, FIRST, 0, FIRST, FIRST));
    for (let n = 0; n < first; n++) core.step();
    expect(said(core)).toEqual(tally(FIRST, FIRST, 0, FIRST, FIRST));
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.screen().id).toBe('chest');
    expect(said(core), 'the summary appears').toEqual(tally(FIRST, FIRST, FIRST, FIRST, FIRST));
    core.step();
    expect(said(core)).toEqual(tally(FIRST, FIRST, FIRST, FIRST, FIRST));
  }, RIDES_LOOP_MS);

  it('a fusion watched whole: no beam (it is the evolution\'s), the card as it comes to rest', () => {
    const core = opened([FUSE], false);
    skipped(core);
    chosen(core);
    expect(core.screen().id).toBe('fusion');
    for (let n = 0; n < lengths(core).reduce((a, b) => a + b, 0); n++) core.step();
    expect(said(core)).toEqual(tally(FIRST, FIRST, 0, 0, FIRST));
  }, RIDES_LOOP_MS);

  it('Skip on the first moment of an evolution: the card is said at the press, the beam never', () => {
    const core = opened([EVOLVE], false);
    skipped(core);
    chosen(core);
    armed(core);
    expect(said(core)).toEqual(tally(FIRST, FIRST, 0, 0, 0));
    expect(core.act(SKIP)).toBe('screen');
    expect(said(core)).toEqual(tally(FIRST, FIRST, 0, 0, FIRST));
    for (let n = 0; n < lengths(core).reduce((a, b) => a + b, 0); n++) core.step();
    expect(said(core)).toEqual(tally(FIRST, FIRST, 0, 0, FIRST));
  }, RIDES_LOOP_MS);

  it('the banner of a found weapon: said once as a level that lends a weapon opens, and not on a level that lends none', () => {
    const start = firstRideStart();
    const lends = makeCore();
    lends.startRun({ ...start, loan: start.loadout.starter }, SEED, lends.capRow());
    expect(lends.screen().id).toBe('found_banner');
    lends.step();
    expect(lends.soundCounts()[BANNER]).toBe(FIRST);
    for (let n = 0; n < lengths(lends)[0]!; n++) lends.step();
    expect(lends.soundCounts()[BANNER]).toBe(FIRST);
    const plain = makeCore();
    plain.startRun(start, SEED, plain.capRow());
    for (let n = 0; n < lengths(plain)[0]!; n++) plain.step();
    expect(plain.soundCounts()[BANNER] ?? 0).toBe(0);
  }, RIDES_LOOP_MS);
});
