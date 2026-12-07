// THE CHEST'S SHOW, WIRED (kit/addenda/030; the lead's ruling of Dec 6, 2026, 10:14 AM MT, RED FIRST: "the app
// gives ui.chestShow from your show's schedule in place of revealStep, and flow.ts lays the show's files by
// it"; its bounds: "the rules' three stages stay as built, no step of the game's clock is added, no stored
// ride's hash moves; the Treasure stills the readers measure (the peaks, the summary) stay the same pictures at
// the show's end").
//
// HOW IT IS HELD. A chest is dropped under the rider of a real ride of the app's core, as tests/app/
// reveal.test.ts drops its own, and the ride is stepped as the page steps it. Beside the core the test rides
// the show's own player (src/app/chest-show/player.ts) from the step of the rules' event, one asking a step,
// and holds the core to it on every step: what `ui().chestShow` says, the file the flow lays, the cues the
// sounds counted, the inputs the rules were sent. No length, no count and no cue is typed: the lengths are the
// schedule's, the files the binder's (`showMoment`, `summaryMoment`), the cues the pairing's.
import { describe, expect, it, vi } from 'vitest';
import type { Core } from '../../../src/app/core';
import { showData } from '../../../src/app/chest-show/data';
import { asked, begin, moved, skipped } from '../../../src/app/chest-show/player';
import type { Now, Opening, Player } from '../../../src/app/chest-show/player';
import { chestShow } from '../../../src/app/chest-show/index';
import type { Cue } from '../../../src/app/chest-show/index';
import { fusions, settingNumber } from '../../../src/data/index';
import { ALWAYS_OPEN } from '../../../src/sim/cards/pool';
import { buildModules, ticksOf } from '../../../src/sim/index';
import type { ChestOverlay, Ctx, Modules, Recipe, SimEvent, State } from '../../../src/sim/index';
import { movesOf } from '../../../src/sound/count';
import { chestOf, showMoment, spareGold, summaryMoment } from '../../../src/ui/binders/chest';
import { hasLayout } from '../../../src/ui/layouts';
import { choiceAt, settingRow } from '../../../src/ui/settings-rows';
import { FAMILIES, textScales } from '../../../src/ui/window-rule';
import { handLimit, makeCore } from '../helpers';
import { RIDES_REAL_LOOP_MS } from './patience';

vi.setConfig({ testTimeout: RIDES_REAL_LOOP_MS });

const DATA = showData();
const FIRST = 1;
const GUARD = ticksOf(settingNumber('card_input_delay_s'));
/** A fusion whose parents every ride may hold: a recipe to stand ready, as tests/app/reveal.test.ts finds its own. */
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const READY: Recipe = { into: FUSION, kind: 'fuse', from: [...fusions[FUSION]!.parents] as Recipe['from'] };
const SKIP = 'run.chest.skip';
const COLLECT = 'run.chest.collect';
const NOT_NOW = 'run.chest.not_now';

/** The rules of the game with a chest dropped under the rider at the first tick; `ready`: one recipe stands ready. */
function modulesOf(source: 'elite' | 'war', ready: boolean): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      weapons: ready ? { ...base.weapons, readyRecipes: () => [structuredClone(READY)] } : base.weapons,
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, source);
        },
      },
    };
  };
}

/** What the app gives of the show on a step: the part, the places that began to lock, the gold's share. */
interface Given { part: string; locked: number; gold: number | null }
const given = (core: Core): Given | null => {
  const word = (core.ui() as { chestShow?: Given | null }).chestShow ?? null;
  return word === null ? null : { part: word.part, locked: word.locked, gold: word.gold };
};

/** A ride of the core with every step's events kept. */
interface Ride { core: Core; events: SimEvent[][]; step(): SimEvent[] }
function ride(source: 'elite' | 'war', ready: boolean, set?: (core: Core) => void): Ride {
  const core = makeCore(undefined, undefined, modulesOf(source, ready));
  set?.(core);
  const events: SimEvent[][] = [];
  core.onStep = (_state, now) => { events.push([...now]); };
  core.act('menu.title.ride');
  return { core, events, step() { const before = events.length; core.step(); return events.length > before ? events[events.length - 1]! : []; } };
}
/** Steps until the step whose events hold the one asked for; the chest stands open on it. */
function until(r: Ride, type: SimEvent['type']): void {
  for (let n = 0; n < handLimit(); n++) if (r.step().some((e) => e.type === type)) return;
  throw new Error(`No ${type} in ${handLimit()} steps`);
}
const chest = (core: Core): ChestOverlay => chestOf(core.state()!)!;
/** The chest's whole gold as the rules count it (030, rule 3): its base, and what its places pay where no rank is legal. */
const wholeGold = (core: Core): number => core.state()!.field.chests.find((c) => c.id === chest(core).chestId)!.baseGold + spareGold(chest(core));
/** Flashing as it stands: true for the row's first word alone. */
function flashing(core: Core): boolean {
  const row = settingRow('flashing');
  return row !== null && row.kind === 'choice' && choiceAt(row, core.flashing()) === 0;
}
/** The show's own player, begun as the app is told to begin it: on the state of the step of the event. */
function mirror(core: Core, chosen: Opening['chosen']): Player {
  const overlay = chest(core);
  return begin({
    places: overlay.count, ready: overlay.choices.length > 0 || chosen !== 'none', chosen, gold: wholeGold(core),
    quickChests: chosen === 'none' ? overlay.stage !== 'reveal' : core.options().quickChests,
    reduceMotion: core.options().reduceMotion, flashing: flashing(core),
  }, DATA);
}
/** What a step of the player gives the screen (the binder's ShowAt, and the part its `showMoment` takes). */
function shown(now: Now, places: number, whole: number): Given | null {
  if (now.moment === null) return null;
  const { name, place } = now.moment;
  const gold = now.gold.word === 'none' ? null : now.gold.word === 'stops' || whole <= 0 ? FIRST : now.gold.figure! / whole;
  return { part: name, locked: name === 'lock' ? place! + FIRST : name === 'peak' ? places : 0, gold };
}
/** Per cent: a unit, not a number of the game (a Text size is its scale in per cent: src/ui/layouts.ts, `layoutPath`). */
const PER_CENT = 100;
/** The windows' families and Text sizes a screen has no layout in, by name; none where it is carried whole. */
function notCarried(screen: { id: string; moment: string | null }): string[] {
  const out: string[] = [];
  for (const family of FAMILIES) for (const scale of textScales()) if (!hasLayout(screen.id, screen.moment ?? screen.id, family, scale * PER_CENT)) out.push(`${screen.id}/${screen.moment ?? screen.id} for ${family} at ${scale * PER_CENT}%`);
  return out;
}
/**
 * The file a part of the show stands on: its own (the binder's `showMoment`) where that is carried whole; else
 * the file that stood before it (PICK W8, src/ui/flow.ts `showFile`: a lock stands on the burst's file while
 * `chest_lock_in` is out of the carry). The first part's own file is carried, or the page would stop on it.
 */
function fileOf(name: Parameters<typeof showMoment>[0], overlay: ChestOverlay, before: string | null): string {
  const own = showMoment(name, overlay);
  return before === null || notCarried({ id: 'chest', moment: own }).length === 0 ? own : before;
}
const skipsSent = (core: Core): number => core.replay()!.inputs.filter((e) => e.type === 'skip').length;
/** How often each cue the signals fire is fired by them, by the pairing of the sounds. */
function tally(cues: readonly Cue[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const cue of cues) for (const id of movesOf([cue]).fire) out[id] = (out[id] ?? 0) + 1;
  return out;
}
/** The counts that rose between two readings of the core's sounds, of the cues named. */
function rose(before: Record<string, number>, after: Record<string, number>, ids: readonly string[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const id of ids) { const n = (after[id] ?? 0) - (before[id] ?? 0); if (n !== 0) out[id] = n; }
  return out;
}
/** Every cue id the show's senders can fire: the keys of both triggers, read from what a whole ride of the player sends. */
const SHOW_CUES = (() => {
  const ids = new Set<string>();
  for (const key of ['lid', 'rise', 'lock', 'peakThree', 'peakFive', 'summary', 'ready', 'skip']) for (const id of movesOf([{ trigger: 'app.chestShow', key }]).fire) ids.add(id);
  for (const key of ['run', 'end']) for (const id of movesOf([{ trigger: 'app.goldCount', key }]).fire) ids.add(id);
  return [...ids];
})();

/**
 * The part ridden to its end beside the player: each step the core's word and file are held to the player's.
 * `skip`: Skip is pressed before that step and told to the player. `dead`: a press before that step that must
 * be taken by nothing. `on`: the player is in mid part, so the first asking follows a step of its own.
 * Returns the cues the player sent and the step its end was told on.
 */
function along(r: Ride, player: Player, how: { skip?: number; dead?: { at: number; control: string }; on?: boolean } = {}): { cues: Cue[]; end: NonNullable<Now['end']>; steps: number } {
  const { core } = r;
  const places = chest(core).count;
  const whole = wholeGold(core);
  const cues: Cue[] = [];
  let p = player;
  // The file that stood before the part's first asking: the show's own where the part is in mid way.
  let before = given(core) !== null ? core.screen().moment : null;
  for (let n = 0; n < handLimit(); n++) {
    if (n === how.dead?.at) expect(core.act(how.dead.control), `${how.dead.control} pressed before step ${n}`).toBe('none');
    if (n === how.skip) { expect(core.act(SKIP), `Skip pressed before step ${n}`).not.toBe('none'); p = skipped(p); }
    if (n > 0 || how.on === true) r.step();
    const answer = asked(p, DATA);
    p = answer.player;
    cues.push(...answer.now.cues);
    if (answer.now.end !== null) { cues.push(...answer.now.end.cues); return { cues, end: answer.now.end, steps: n }; }
    expect(given(core), `the app's word on step ${n} of the part`).toEqual(shown(answer.now, places, whole));
    before = fileOf(answer.now.moment!.name, chest(core), before);
    expect(core.screen(), `the file laid on step ${n} of the part`).toEqual({ id: 'chest', moment: before });
  }
  throw new Error('The part did not end');
}

describe('the chest\'s show, wired into the app (kit/addenda/030; the lead\'s ruling of Dec 6, 10:14 AM MT)', () => {
  for (const source of ['elite', 'war'] as const) {
    it(`a plain chest (${source}) plays lands, lid, rise, each lock and its peak by the schedule's steps, then the rules' summary stands by one skip of the app's own, with no R004`, () => {
      const r = ride(source, false);
      const before = r.core.soundCounts();
      until(r, 'chestOpened');
      expect(chest(r.core).stage).toBe('reveal');
      const { cues, end, steps } = along(r, mirror(r.core, 'none'));
      expect(end).toMatchObject({ by: 'skip', shows: 'summary' });
      expect(steps).toBeGreaterThan(GUARD);
      // The step the part ends on: the rules stand on their summary, the summary's own file is laid, no show is given.
      expect(chest(r.core).stage).toBe('summary');
      expect(given(r.core)).toBeNull();
      expect(r.core.screen()).toEqual({ id: 'chest', moment: summaryMoment(r.core.state()!, chest(r.core)) });
      expect(skipsSent(r.core)).toBe(FIRST);
      expect(rose(before, r.core.soundCounts(), SHOW_CUES)).toEqual(tally(cues));
      expect(tally(cues)).not.toHaveProperty(movesOf([{ trigger: 'app.chestShow', key: 'skip' }]).fire[0]!);
      // The summary arms by the rules' own guard, and Collect is the player's alone: the show pressed nothing.
      expect(r.core.state()!.run.gateTick).toBeLessThan(chest(r.core).inputFrom);
      for (let n = 0; n <= GUARD; n++) r.step();
      expect(chestOf(r.core.state()!)).not.toBeNull();
      expect(r.core.act(COLLECT)).toBe('input');
      r.step();
      expect(chestOf(r.core.state()!)).toBeNull();
      expect(given(r.core)).toBeNull();
    });
  }

  it('a Skip on a moving moment ends the show on the next step: R004 once, one skip sent, the summary laid', () => {
    const r = ride('elite', false);
    const before = r.core.soundCounts();
    until(r, 'chestOpened');
    const { cues, end, steps } = along(r, mirror(r.core, 'none'), { skip: GUARD + GUARD });
    expect(steps).toBe(GUARD + GUARD);
    expect(end).toMatchObject({ by: 'skip', shows: 'summary' });
    expect(chest(r.core).stage).toBe('summary');
    expect(given(r.core)).toBeNull();
    expect(r.core.screen()).toEqual({ id: 'chest', moment: summaryMoment(r.core.state()!, chest(r.core)) });
    expect(skipsSent(r.core)).toBe(FIRST);
    expect(rose(before, r.core.soundCounts(), SHOW_CUES)).toEqual(tally(cues));
    expect(tally(cues)[movesOf([{ trigger: 'app.chestShow', key: 'skip' }]).fire[0]!]).toBe(FIRST);
  });

  it('with a change ready the show plays lands and lid and the choice stands by itself; after Not now the rest plays over the rules\' summary, takes no press but Skip, sends the rules nothing, and the summary arms after the guard counted from its own step', () => {
    const r = ride('elite', true);
    const before = r.core.soundCounts();
    until(r, 'chestOpened');
    const first = along(r, mirror(r.core, 'none'));
    expect(first.end).toMatchObject({ by: 'skip', shows: 'choice' });
    expect(chest(r.core).stage).toBe('choice');
    expect(r.core.screen().id).toBe('evolve_fuse_choice');
    expect(given(r.core)).toBeNull();
    expect(skipsSent(r.core)).toBe(FIRST);
    for (let n = 0; n <= GUARD; n++) r.step();
    expect(r.core.act(NOT_NOW)).toBe('input');
    until(r, 'chestChoice');
    // The rules stand on their summary; the show stands over it.
    expect(chest(r.core).stage).toBe('summary');
    const sent = r.core.replay()!.inputs.length;
    const player = mirror(r.core, 'notNow');
    // No press on the show reaches the rules, on its first step and past the rules' guard alike.
    expect(r.core.act(COLLECT)).toBe('none');
    const second = along(r, player, { dead: { at: GUARD + GUARD, control: COLLECT } });
    expect(second.end).toMatchObject({ by: 'own', shows: 'summary' });
    expect(second.steps).toBeGreaterThan(GUARD);
    expect(r.core.replay()!.inputs.length).toBe(sent);
    expect(given(r.core)).toBeNull();
    expect(r.core.screen()).toEqual({ id: 'chest', moment: summaryMoment(r.core.state()!, chest(r.core)) });
    expect(rose(before, r.core.soundCounts(), SHOW_CUES)).toEqual(tally([...first.cues, ...second.cues]));
    // The rules' own guard is long over; the app's count from the summary's step is not.
    expect(r.core.state()!.run.gateTick).toBeGreaterThanOrEqual(chest(r.core).inputFrom);
    for (let n = 0; n < second.end.arm!; n++) {
      expect(r.core.act(COLLECT), `Collect ${n} steps after the summary was drawn`).toBe('none');
      r.step();
    }
    expect(r.core.act(COLLECT)).toBe('input');
    r.step();
    expect(chestOf(r.core.state()!)).toBeNull();
  });

  it('a Skip on the part after Not now is the app\'s own: the summary is laid on the next step and the rules are sent nothing', () => {
    const r = ride('elite', true);
    until(r, 'chestOpened');
    along(r, mirror(r.core, 'none'));
    for (let n = 0; n <= GUARD; n++) r.step();
    r.core.act(NOT_NOW);
    until(r, 'chestChoice');
    const sent = r.core.replay()!.inputs.length;
    const { end, steps } = along(r, mirror(r.core, 'notNow'), { skip: GUARD + GUARD });
    expect(steps).toBe(GUARD + GUARD);
    expect(end).toMatchObject({ by: 'own', shows: 'summary' });
    expect(given(r.core)).toBeNull();
    expect(r.core.screen()).toEqual({ id: 'chest', moment: summaryMoment(r.core.state()!, chest(r.core)) });
    expect(r.core.replay()!.inputs.length).toBe(sent);
    expect(chestOf(r.core.state()!)).not.toBeNull();
  });

  it('Pause over the show holds its count, and it goes on from where it stood to its end', () => {
    const r = ride('elite', false);
    until(r, 'chestOpened');
    let player = mirror(r.core, 'none');
    const places = chest(r.core).count;
    const whole = wholeGold(r.core);
    const ask = (): Given | null => { const answer = asked(player, DATA); player = answer.player; return shown(answer.now, places, whole); };
    for (let n = 0; n <= GUARD; n++) {
      if (n > 0) r.step();
      expect(given(r.core)).toEqual(ask());
    }
    // The step that takes the Pause is counted (the count is asked before the rules' step); then it stands.
    expect(r.core.act('pause')).toBe('input');
    r.step();
    expect(r.core.state()!.run.pause).not.toBeNull();
    const stood = ask();
    expect(given(r.core)).toEqual(stood);
    for (let n = 0; n < GUARD; n++) { r.step(); expect(given(r.core)).toEqual(stood); }
    expect(r.core.act('run.pause.resume')).toBe('input');
    r.step();
    expect(r.core.state()!.run.pause).toBeNull();
    expect(given(r.core)).toEqual(stood);
    // On from where it stood: the rest of the part, step for step, and the summary on the step it ends.
    const { end } = along(r, player, { on: true });
    expect(end).toMatchObject({ by: 'skip', shows: 'summary' });
    expect(chest(r.core).stage).toBe('summary');
    expect(skipsSent(r.core)).toBe(FIRST);
  });

  it('under Reduce Motion the calm frame stands for its fade and no longer than the rules\' guard asks; then the summary', () => {
    const r = ride('elite', false, (core) => core.setReduceMotion('on'));
    until(r, 'chestOpened');
    const { end, steps } = along(r, mirror(r.core, 'none'));
    expect(steps).toBe(ticksOf(settingNumber('chest_reduce_motion_fade_s')));
    expect(end).toMatchObject({ by: 'skip', shows: 'summary' });
    // The fade is shorter than the guard (030, rule 10): the calm frame stands, whole, until the rules take the skip.
    for (let n = 0; n < handLimit() && chest(r.core).stage === 'reveal'; n++) {
      expect(given(r.core)).toMatchObject({ part: 'calm' });
      expect(r.core.screen()).toEqual({ id: 'chest', moment: showMoment('calm', chest(r.core)) });
      r.step();
    }
    expect(chest(r.core).stage).toBe('summary');
    expect(given(r.core)).toBeNull();
    expect(skipsSent(r.core)).toBe(FIRST);
    expect(r.core.screen()).toEqual({ id: 'chest', moment: summaryMoment(r.core.state()!, chest(r.core)) });
  });

  it('a chest that stands on its reveal with no event told (a ride restored, 030 rule 1) begins the show at moment 1', () => {
    const core = makeCore();
    core.act('menu.title.ride');
    core.step();
    const state = core.state()!;
    // Laid on the state as the chests module lays it (tests/app/skip.test.ts lays its own so): a chest of the least count.
    const overlay: ChestOverlay = { kind: 'chest', chestId: state.field.chests.length, stage: 'reveal', count: DATA.counts[0]!, choices: [], places: [{ kind: 'gold', item: null, rank: 0, gold: state.gold.collected }], redraws: 0, inputFrom: state.run.gateTick + GUARD };
    state.run.overlay = overlay;
    expect(given(core)).toBeNull();
    const whole = (state.field.chests.find((c) => c.id === overlay.chestId)?.baseGold ?? 0) + spareGold(overlay);
    let player = begin({ places: overlay.count, ready: false, chosen: 'none', gold: whole, quickChests: false, reduceMotion: core.options().reduceMotion, flashing: flashing(core) }, DATA);
    for (let n = 0; n <= GUARD; n++) {
      core.step();
      const answer = asked(player, DATA);
      player = answer.player;
      expect(given(core), `step ${n} of the show begun anew`).toEqual(shown(answer.now, overlay.count, whole));
      expect(core.screen()).toEqual({ id: 'chest', moment: showMoment(answer.now.moment!.name, overlay) });
    }
  });

  it('a press of the ride\'s own that ends the rules\' reveal in mid show is a Skip of the show: R004 once, what follows drawn on that step, no skip of the app\'s', () => {
    const r = ride('elite', false);
    const before = r.core.soundCounts();
    until(r, 'chestOpened');
    let player = mirror(r.core, 'none');
    const cues: Cue[] = [];
    const ask = (): Now => { const answer = asked(player, DATA); player = answer.player; cues.push(...answer.now.cues, ...(answer.now.end?.cues ?? [])); return answer.now; };
    for (let n = 0; n <= GUARD + GUARD; n++) { if (n > 0) r.step(); ask(); }
    // The rules take `confirm` on a reveal as its press (src/sim/chests/index.ts); the app is told of no Skip.
    r.core.press({ type: 'confirm' });
    r.step();
    expect(chest(r.core).stage).toBe('summary');
    // The count had gone one step on before the rules' step; the Skip is the show's on the step after.
    ask();
    player = skipped(player);
    expect(ask().end).toMatchObject({ shows: 'summary' });
    expect(given(r.core)).toBeNull();
    expect(r.core.screen()).toEqual({ id: 'chest', moment: summaryMoment(r.core.state()!, chest(r.core)) });
    expect(skipsSent(r.core)).toBe(0);
    expect(rose(before, r.core.soundCounts(), SHOW_CUES)).toEqual(tally(cues));
    expect(tally(cues)[movesOf([{ trigger: 'app.chestShow', key: 'skip' }]).fire[0]!]).toBe(FIRST);
  });

  it('a ride played back is sent no skip by the show: at its end the peak stands until the ride\'s own press, and the summary\'s cue sounds then', () => {
    const r = ride('war', false);
    r.core.setPlayback(true);
    const before = r.core.soundCounts();
    until(r, 'chestOpened');
    const sent = r.core.replay()!.inputs.length;
    const { cues, end } = along(r, mirror(r.core, 'none'));
    expect(end).toMatchObject({ by: 'skip', shows: 'summary' });
    const ending = tally(end.cues);
    const played = rose(before, r.core.soundCounts(), SHOW_CUES);
    for (let n = 0; n <= GUARD; n++) {
      expect(chest(r.core).stage).toBe('reveal');
      expect(given(r.core)).toMatchObject({ part: 'peak', locked: chest(r.core).count, gold: FIRST });
      expect(r.core.screen()).toEqual({ id: 'chest', moment: showMoment('peak', chest(r.core)) });
      r.step();
    }
    expect(r.core.replay()!.inputs.length).toBe(sent);
    // What sounded so far is the show's less the cue of the summary, which is not drawn yet.
    for (const id of Object.keys(ending)) expect((played[id] ?? 0) + ending[id]!).toBe(tally(cues)[id]);
    r.core.queueInputs([{ type: 'skip', tick: r.core.state()!.run.gateTick }]);
    r.step();
    expect(chest(r.core).stage).toBe('summary');
    expect(given(r.core)).toBeNull();
    expect(rose(before, r.core.soundCounts(), SHOW_CUES)).toEqual(tally(cues));
  });

  it('Reduce Motion turned on in mid show holds from the step after the one that tells the rules (030, rule 11): the moving part ends there and the summary follows', () => {
    const r = ride('war', false);
    until(r, 'chestOpened');
    let player = mirror(r.core, 'none');
    /** The steps the part would hold with nothing moved. */
    const full = chestShow(player.ask, DATA).steps;
    const places = chest(r.core).count;
    const whole = wholeGold(r.core);
    const ask = (): Given | null => { const answer = asked(player, DATA); player = answer.player; return shown(answer.now, places, whole); };
    for (let n = 0; n <= GUARD + GUARD; n++) {
      if (n > 0) r.step();
      expect(given(r.core)).toEqual(ask());
    }
    r.core.setReduceMotion('on');
    // The step that tells the rules: the count was asked before it, on the word as it stood.
    r.step();
    expect(given(r.core)).toEqual(ask());
    const moving = player.step;
    player = moved(player, { quickChests: r.core.options().quickChests, reduceMotion: r.core.options().reduceMotion, flashing: flashing(r.core) });
    const { end, steps } = along(r, player, { on: true });
    expect(end).toMatchObject({ by: 'skip', shows: 'summary' });
    expect(moving + steps).toBeLessThan(full);
    expect(chest(r.core).stage).toBe('summary');
    expect(given(r.core)).toBeNull();
  });

  // The page stops by name on a screen whose file is not carried (src/app/game.ts: "has no layout for ..."), and a
  // core lays no file: so every file the flow answers over a chest, on every step of its show, is held here to
  // the carry in every family at every Text size. A fault of the first wiring (the lead told Dec 6, 11:13 AM MT):
  // `chest_lock_in` is out of the carry (the lead's ruling of Dec 6, 4:21 AM MT) and the part `lock` laid it.
  for (const source of ['elite', 'war'] as const) {
    for (const how of ['plain', 'Reduce Motion', 'Not now'] as const) {
      it(`every file laid over a chest (${source}, ${how}), on every step of its show and after it, is carried in every family at every Text size`, () => {
        const r = ride(source, how === 'Not now', how === 'Reduce Motion' ? (core) => core.setReduceMotion('on') : undefined);
        until(r, 'chestOpened');
        const laid = new Map<string, { id: string; moment: string | null }>();
        const see = (): void => { const now = r.core.screen(); laid.set(`${now.id}/${now.moment}`, now); };
        const parts = new Set<string>();
        const through = (): void => {
          for (let n = 0; n < handLimit() && given(r.core) !== null; n++) { parts.add(given(r.core)!.part); see(); r.step(); }
          expect(given(r.core), 'the show ended').toBeNull();
          see();
        };
        through();
        if (how === 'Not now') {
          expect(chest(r.core).stage).toBe('choice');
          for (let n = 0; n <= GUARD; n++) r.step();
          expect(r.core.act(NOT_NOW)).toBe('input');
          until(r, 'chestChoice');
          through();
        }
        expect(chest(r.core).stage).toBe('summary');
        // The ride played the parts it is named for: the moving ones to the peak, or the calm frame alone.
        if (how === 'Reduce Motion') expect([...parts]).toEqual(['calm']);
        else expect([...parts]).toEqual(['lands', 'lid', 'rise', 'lock', 'peak']);
        expect([...laid.values()].flatMap(notCarried)).toEqual([]);
      });
    }
  }

  it('with Quick Chests on no show is given: the summary stands at once, R004 once beside its own cue', () => {
    const r = ride('elite', false, (core) => { if (!core.options().quickChests) core.setQuickChests(true); });
    const before = r.core.soundCounts();
    until(r, 'chestOpened');
    expect(chest(r.core).stage).toBe('summary');
    expect(given(r.core)).toBeNull();
    const { cues, end, steps } = along(r, mirror(r.core, 'none'));
    expect(steps).toBe(0);
    expect(end.by).toBe('none');
    expect(rose(before, r.core.soundCounts(), SHOW_CUES)).toEqual(tally(cues));
    expect(skipsSent(r.core)).toBe(0);
  });
});
