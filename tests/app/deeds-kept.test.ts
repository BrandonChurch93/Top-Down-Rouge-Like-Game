// OWED O2722, THE DEEDS' PROGRESS AND THEIR GRANTS: what tests/app/deeds-settled.test.ts (floor reader 4's red)
// leaves to the builder, each clause its own test, red before its line.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.99 (G4: "Count rider kills committed through the terminal tick
// for the run and lifetime tallies"; "Boss helper deaths count for on-kill effects and raw run kills, not
// lifetime kills"); l.101 (G5: "Record actual kills, Bestiary, Longest survived, triggered deed progress and
// completed achievement grants ... on every terminal route"; "Rider of Every Beast uses the distinct
// `mount_used_id` values in the committed lord-level Clear receipts. Winning again on the same mount adds no
// progress"; "Award achievements from committed events only, grant once"); l.103 (G6, a saved ride abandoned
// is settled); l.125 (H4). The count test of each deed is its row's own in the achievements' table
// (game-plan/GAME-PLAN-catalogue.md l.158 to l.168); game-plan/BALANCE-build.md l.212: All Six Ablaze has "No
// clear requirement unless the task explicitly says Win".
// THE GRANT: LEAD-RULINGS.md LR430 (1) as LR511 (17)(ae) amends it: "a thing is NEW from the moment it is
// revealed, won or granted".
//
// The ids of the deeds are the data's own (the compiler holds each against src/data/tables.ts); the lines of
// the mutations, the mounts, the lords' levels and the targets are read from the data. No number of the game
// is typed here; the counts of the made records are a test's own.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { dataTableIds, dataTableRow, fusions } from '../../src/data/index';
import type { DataTableId } from '../../src/data/index';
import { accountFault, createSaves, knownIds, memoryDoor } from '../../src/app/save/index';
import type { Evidence, Receipt, RideTallies, Saves } from '../../src/app/save/index';
import { CLEAR, settlementOf } from '../../src/app/settle';
import { levelId } from '../../src/sim/contract/data';
import { killKind } from '../../src/sim/contract/state';
import type { RunEnd, State } from '../../src/sim/contract/index';
import type { Modules } from '../../src/sim/index';
import { ACTION } from '../../src/ui/binders/abandon_confirm';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { ABANDON, RESUME } from '../../src/ui/binders/resume_panel';
import { ITEMS, deedTarget } from '../../src/ui/binders/store';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { LANDS } from '../../src/ui/binders/world_map';
import { handLimit, quietField, SEED, toDefeat, windowOf } from './helpers';
import { planRules } from './save/kit';

type Deed = DataTableId<'achievements'>;
const SLAYER: Deed = 'achievement_slayer_of_hosts';
const KEEPER: Deed = 'achievement_keeper_of_the_bestiary';
const DAWN: Deed = 'achievement_dawnbringer';
const UNSCATHED: Deed = 'achievement_unscathed';
const ABLAZE: Deed = 'achievement_all_six_ablaze';
const RIDER: Deed = 'achievement_rider_of_every_beast';
const FORGE: Deed = 'achievement_forge_master';
const UNION: Deed = 'achievement_bound_in_union';
const OATH: Deed = 'achievement_unbroken_oath';

const PAUSE = 'pause';
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const END = 'run.pause.leave_end_btn';

interface Page { saves: Saves; core: Core; map: Map<string, string>; kills: number; slain: Record<string, number> }
/** A page on a store, and this file's own count of what the rules tell it: every true kill, and those of the Bestiary's bodies by body. */
async function page(map: Map<string, string> = new Map(), modules?: () => Modules): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, ...(modules === undefined ? {} : { modules }) });
  const at: Page = { saves, core, map, kills: 0, slain: {} };
  const entries = knownIds().bestiary;
  core.onStep = (_state, events) => {
    for (const event of events) {
      if (event.type !== 'enemyKilled' || killKind(event) !== 'kill') continue;
      at.kills += 1;
      if (entries.has(event.body)) at.slain[event.body] = (at.slain[event.body] ?? 0) + 1;
    }
  };
  return at;
}
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const deeds = (saves: Saves): Record<string, number> => saves.account().records.achievements;
const countOf = (saves: Saves, deed: Deed): number => deeds(saves)[deed] ?? 0;

/** The first ride from the Title, stepped until the rules have told a true kill. */
function rideToAKill(at: Page): void {
  expect(at.core.act(RIDE)).toBe('screen');
  for (let n = 0; at.kills === 0 && at.core.state()!.run.end === null && n < handLimit(); n += 1) at.core.step();
  expect(at.kills, 'the rules told a true kill').toBeGreaterThan(0);
  expect(at.core.state()!.stats.bossStartTicks, 'no boss\'s fight began: no helper stood').toEqual([]);
}
function pause(core: Core): void {
  if (core.screen().id === PAUSE) return;
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
}
async function saveAndLeave(at: Page): Promise<void> {
  pause(at.core);
  expect(at.core.act(LEAVE)).toBe('input');
  at.core.step();
  expect(at.core.act(SAVE_AND_LEAVE)).not.toBe('none');
  await settled(at.saves);
  at.core.step();
  expect(at.core.screen().id).toBe('main_menu');
  expect(Object.keys(at.saves.account().receipts), 'nothing is settled by leaving').toHaveLength(0);
}
async function endToMain(at: Page): Promise<void> {
  pause(at.core);
  for (const id of [LEAVE, END, END]) { expect(at.core.act(id), id).toBe('input'); at.core.step(); }
  expect(at.core.screen().id).toBe('main_menu');
  await settled(at.saves);
}
/** A page loaded again on a copy of the store, at the Resume panel; with `modules`, a page of those rules (as `page`). */
async function loadedAgain(from: Page, modules?: () => Modules): Promise<Page> {
  const at = await page(new Map(from.map), modules);
  expect(at.core.act(TO_MAIN)).toBe('screen');
  expect(at.core.act(RESUME_CARD)).toBe('screen');
  expect(at.core.screen().id).toBe('resume_panel');
  return at;
}

describe('OWED O2722, G4 l.99, H4 l.125: the ride\'s true kills outlive the page that counted them', () => {
  it('a ride saved and left, taken up by a page loaded again and ended there, adds the kills of both pages to the lifetime kills', async () => {
    const first = await page();
    rideToAKill(first);
    await saveAndLeave(first);
    expect(countOf(first.saves, SLAYER), 'nothing is counted before the ride is settled').toBe(0);
    const again = await loadedAgain(first);
    expect(again.core.act(RESUME)).toBe('screen');
    again.core.step();
    await endToMain(again);
    expect(countOf(again.saves, SLAYER)).toBe(first.kills + again.kills);
  });

  it('G6 l.103: a saved ride abandoned from the panel adds the kills its record holds', async () => {
    const first = await page();
    rideToAKill(first);
    await saveAndLeave(first);
    const abandoned = await loadedAgain(first);
    expect(abandoned.core.act(ABANDON)).toBe('screen');
    expect(abandoned.core.act(ACTION)).toBe('screen');
    await settled(abandoned.saves);
    expect(Object.keys(abandoned.saves.account().receipts), 'the ride is settled, once').toHaveLength(1);
    expect(countOf(abandoned.saves, SLAYER)).toBe(first.kills);
  });
});

describe('OWED O2722, G4 l.99: what is a lifetime kill and what is none', () => {
  const BODY = [...knownIds().bestiary][0]!;
  const UNRECORDED = `${BODY} (a body of no entry)`;
  /** A quiet field whose enemies tell, once, four leavings (tests/app/tallies-kept.test.ts): a true kill of a body of the Bestiary, its removal, a boss helper's death, a true kill of a body of no entry. */
  const told = (): Modules => {
    const quiet = quietField();
    let done = false;
    return {
      ...quiet,
      enemies: {
        ...quiet.enemies,
        move(state, ctx) {
          quiet.enemies.move(state, ctx);
          if (done) return;
          done = true;
          const pos = { x: state.rider.pos.x, y: state.rider.pos.y };
          ctx.emit({ type: 'enemyKilled', id: 0, body: BODY, form: 'regular', weapon: null, credit: true, pos });
          ctx.emit({ type: 'enemyKilled', id: 0, body: BODY, form: 'regular', weapon: null, credit: false, pos });
          ctx.emit({ type: 'enemyKilled', id: 0, body: BODY, form: 'helper', weapon: null, credit: true, helper: true, pos });
          ctx.emit({ type: 'enemyKilled', id: 0, body: UNRECORDED, form: 'regular', weapon: null, credit: true, pos });
        },
      },
    };
  };

  it('a true kill of a body the Bestiary does not record is a lifetime kill; a removal and a boss helper\'s death are none', async () => {
    const at = await page(new Map(), told);
    expect(at.core.act(RIDE)).toBe('screen');
    let heard = 0;
    const count = at.core.onStep;
    at.core.onStep = (state, events) => { count?.(state, events); heard += events.filter((event) => event.type === 'enemyKilled').length; };
    for (let n = 0; heard === 0 && n < handLimit(); n += 1) at.core.step();
    expect(heard, 'the four leavings were told').toBe(4);
    await endToMain(at);
    expect(at.saves.account().records.bestiary).toEqual({ [BODY]: 1 });
    expect(countOf(at.saves, SLAYER)).toBe(at.kills);
    expect(at.kills, 'the two true kills').toBe(Object.keys({ [BODY]: 0, [UNRECORDED]: 0 }).length);
    expect(countOf(at.saves, KEEPER), 'one body of the Bestiary').toBe(1);
  });
});

describe('OWED O2722, G5 l.101: the deeds as the settlement of one ended ride lays them on an account', () => {
  type Draft = Parameters<NonNullable<ReturnType<typeof settlementOf>['also']>>[0];
  let saves: Saves;
  let state: State;
  let receipt: Receipt;
  /** The ride's own end (a death: no Clear), and the same end as a Clear. */
  let lost: RunEnd;
  let won: RunEnd;
  beforeAll(async () => {
    const at = await page();
    rideToAKill(at);
    toDefeat(at.core);
    state = at.core.state()!;
    lost = state.run.end!;
    expect(lost.route).not.toBe(CLEAR);
    won = { ...lost, route: CLEAR };
    await settled(at.saves);
    saves = at.saves;
    receipt = Object.values(saves.account().receipts)[0]!;
  });
  /** The account as it stands, changed by the test, with the end settled on it by the settlement's own hand. */
  function laid(end: RunEnd, change: (draft: Draft) => void = () => {}, tallies?: RideTallies): Draft {
    const draft = structuredClone(saves.account()) as Draft;
    change(draft);
    settlementOf(state, end, tallies).also!(draft, receipt);
    return draft;
  }
  const of = (draft: Draft, deed: Deed): number => draft.records.achievements[deed] ?? 0;
  const rewardOf = (deed: Deed): string => ITEMS.find((item) => item.lock.kind === 'deed' && item.lock.deed === deed)!.id;

  /** The lines of the mutations, each with its last stage, by the data's own table. */
  const LINES = dataTableIds('mutations').map((line) => ({ line, last: Math.max(...(dataTableRow('mutations', line).stages ?? []).map((s) => s.stage)) }));
  /** The build's stages laid for a test, and put back. */
  function withStages<T>(stages: Record<string, number>, read: () => T): T {
    const before = state.build.mutation;
    state.build.mutation = stages;
    try { return read(); } finally { state.build.mutation = before; }
  }
  const whole = (short = 0): Record<string, number> => Object.fromEntries(LINES.map(({ line, last }, i) => [line, i < short ? last - 1 : last]));

  it('the ride\'s own stages are named as the data names its lines', () => {
    expect(LINES.length).toBeGreaterThan(1);
    for (const { last } of LINES) expect(last).toBeGreaterThan(1);
    for (const element of Object.keys(state.build.mutation)) expect(LINES.map((l) => l.line), element).toContain(element.toLowerCase());
  });

  it('All Six Ablaze: the lines at their last stage in the ride are counted, on a route that is no Clear too; a line a stage short is none', () => {
    expect(withStages(whole(), () => of(laid(lost), ABLAZE))).toBe(LINES.length);
    expect(withStages(whole(1), () => of(laid(lost), ABLAZE))).toBe(LINES.length - 1);
    expect(withStages({}, () => of(laid(lost, (draft) => { delete draft.records.achievements[ABLAZE]; }), ABLAZE))).toBe(0);
  });

  it('All Six Ablaze keeps the highest of the rides: a lesser ride does not lower the count held', () => {
    const held = LINES.length - 1;
    expect(withStages(whole(LINES.length), () => of(laid(lost, (draft) => { draft.records.achievements[ABLAZE] = held; }), ABLAZE))).toBe(held);
    expect(withStages(whole(), () => of(laid(lost, (draft) => { draft.records.achievements[ABLAZE] = held; }), ABLAZE))).toBe(LINES.length);
  });

  it('Unscathed: a Clear with a hit taken is none, and a ride lost with no hit taken is none', () => {
    const hits = state.stats.hitsTaken;
    try {
      state.stats.hitsTaken = 1;
      expect(of(laid(won), UNSCATHED), 'a Clear with a hit').toBe(0);
      state.stats.hitsTaken = 0;
      expect(of(laid(lost), UNSCATHED), 'no Clear').toBe(0);
      expect(of(laid(won), UNSCATHED), 'a Clear with none').toBe(deedTarget(UNSCATHED));
    } finally { state.stats.hitsTaken = hits; }
  });

  it('Rider of Every Beast: the different mounts of the roster ridden on the Clear receipts of lords\' levels; the same mount twice is one', () => {
    const data = createCore({ window: windowOf('wide'), seed: SEED }).data;
    const ids = LANDS.flatMap((land) => land.levels.map((l) => levelId({ land: land.number, level: l.level })));
    const lords = ids.filter((id) => data.level(id).fights.some((f) => f.row.lord === true));
    const plain = ids.find((id) => !lords.includes(id))!;
    expect(lords.length).toBeGreaterThan(1);
    const [a, b, c] = [...knownIds().mounts] as [string, string, string];
    const made = (n: number, level: string, route: string, mount: string): Receipt => ({ run_id: `a ride of a test ${n}`, level, route, gold: 0, mount_used_id: mount, mount_awarded_id: '', end: null });
    const draft = laid(lost, (d) => {
      for (const [n, r] of [
        made(0, lords[0]!, CLEAR, a), made(1, lords[1]!, CLEAR, a), made(2, lords[0]!, CLEAR, b),
        made(3, lords[0]!, lost.route, c), made(4, plain, CLEAR, c), made(5, lords[0]!, CLEAR, 'a mount of no stall'),
      ].entries()) d.receipts[`a ride of a test ${n}`] = r;
    });
    expect(of(draft, RIDER)).toBe([a, b].length);
    // The awarded mount is no ridden one (G5: "a mount awarded that ride never counts unless it is actually ridden").
    const awarded = laid(lost, (d) => { d.receipts['a ride of a test'] = { ...made(0, lords[0]!, CLEAR, a), mount_awarded_id: b }; });
    expect(of(awarded, RIDER)).toBe([a].length);
  });

  it('a count held is never lowered by a settlement that finds less', () => {
    const held = deedTarget(KEEPER)!;
    const draft = laid(lost, (d) => { for (const deed of [KEEPER, DAWN, RIDER]) d.records.achievements[deed] = held; });
    for (const deed of [KEEPER, DAWN, RIDER]) expect(of(draft, deed), deed).toBe(held);
  });

  it('a ride\'s record of before the count of every kill settles with its kills by body', () => {
    const slain = { [[...knownIds().bestiary][0]!]: 2, [[...knownIds().bestiary][1]!]: 1 };
    const total = Object.values(slain).reduce((sum, n) => sum + n, 0);
    const zero = (d: Draft): void => { delete d.records.achievements[SLAYER]; };
    expect(of(laid(lost, zero, { slain }), SLAYER)).toBe(total);
    expect(of(laid(lost, zero, { slain, kills: total + 1 }), SLAYER)).toBe(total + 1);
    expect(of(laid(lost, zero), SLAYER), 'a ride that counted nothing').toBe(0);
  });

  it('"completed achievement grants": the deed completed at this settlement gives its thing to the account once and marks the thing NEW, not the deed', () => {
    const target = deedTarget(ABLAZE)!;
    expect(target).toBeLessThanOrEqual(LINES.length);
    const reward = rewardOf(ABLAZE);
    const bare = (d: Draft): void => { delete d.records.achievements[ABLAZE]; d.fresh = []; d.unlocks.cosmetics = d.unlocks.cosmetics.filter((id) => id !== reward); };
    const granted = withStages(whole(), () => laid(lost, bare));
    expect(of(granted, ABLAZE)).toBeGreaterThanOrEqual(target);
    expect(granted.unlocks.cosmetics.filter((id) => id === reward)).toEqual([reward]);
    expect(granted.fresh).toEqual([reward]);
    // Settled on that account again: nothing is given or marked twice; its mark once seen stays out ("grant once").
    const again = withStages(whole(), () => { const d = structuredClone(granted); d.fresh = []; settlementOf(state, lost).also!(d, receipt); return d; });
    expect(again.unlocks.cosmetics.filter((id) => id === reward)).toEqual([reward]);
    expect(again.fresh).toEqual([]);
    // A ride short of the target gives nothing.
    const short = withStages(whole(LINES.length - target + 1), () => laid(lost, bare));
    expect(of(short, ABLAZE)).toBe(target - 1);
    expect(short.unlocks.cosmetics).not.toContain(reward);
    expect(short.fresh).toEqual([]);
  });

  it('the account with a grant laid is one the save keeps and its code carries whole', async () => {
    const reward = rewardOf(ABLAZE);
    const fresh = createSaves({ door: memoryDoor(new Map()) });
    await fresh.open();
    const granted = withStages(whole(), () => laid(lost));
    await fresh.changeAccount((draft) => { draft.records.achievements = { ...granted.records.achievements }; draft.unlocks.cosmetics = [...granted.unlocks.cosmetics]; draft.fresh = [...granted.fresh]; });
    expect(fresh.account().unlocks.cosmetics).toContain(reward);
    expect(fresh.previewCode(fresh.exportCode())).toMatchObject({ ok: true });
  });

  // THE THREE DEEDS THAT COUNT DIFFERENT IDS OVER ALL RIDES (game-plan/GAME-PLAN-catalogue.md l.156: "Treat an ID
  // set as a distinct count, not the number of events. Add committed run evidence at settlement, once per run
  // receipt. Evidence from committed chest or stage events survives a lost or ended run where the deed has no
  // Clear requirement. Clear-required deeds use only a Clear receipt").
  /** The lords' levels, one a land (the data names a lord's fight by no name of his own: his level tells him), and a level of no lord. */
  const levels = (): { lords: string[]; plain: string } => {
    const data = createCore({ window: windowOf('wide'), seed: SEED }).data;
    const lords = LANDS.flatMap((land) => land.levels.map((l) => levelId({ land: land.number, level: l.level })).filter((id) => data.level(id).fights.some((f) => f.row.lord === true)).map(String));
    const plain = LANDS.flatMap((land) => land.levels.map((l) => String(levelId({ land: land.number, level: l.level })))).find((id) => !lords.includes(id))!;
    return { lords, plain };
  };
  const ride = (n: number, evidence: Evidence | undefined, route: string = lost.route, level: string = receipt.level): Receipt =>
    ({ run_id: `a ride of evidence ${n}`, level, route, gold: 0, mount_used_id: receipt.mount_used_id, mount_awarded_id: '', end: null, ...(evidence === undefined ? {} : { evidence }) });
  const withRides = (rides: Receipt[]) => (d: Draft): void => {
    for (const deed of [FORGE, UNION, OATH]) delete d.records.achievements[deed];
    for (const r of rides) d.receipts[r.run_id] = r;
  };
  const NO_FORMS = { evolved: [], fused: [] };

  it('the rosters of the three are the data\'s own: the weapons, the fusions and the lords\' levels (one a land) are as many as the deeds\' targets', () => {
    expect(knownIds().weapons.size).toBe(deedTarget(FORGE));
    expect(Object.keys(fusions).length).toBe(deedTarget(UNION));
    const { lords } = levels();
    expect(lords.length).toBe(deedTarget(OATH));
    expect(lords.length).toBe(LANDS.length);
    for (const land of LANDS) expect(land.levels.filter((l) => lords.includes(String(levelId({ land: land.number, level: l.level })))), land.name).toHaveLength(1);
  });

  it('the settlement hands the ride\'s evidence to its receipt: the weapons evolved, the fusions made and the rises, on every route', () => {
    const [a, b] = [...knownIds().weapons] as [string, string];
    const [f] = Object.keys(fusions) as [string];
    const rises = state.stats.rises;
    try {
      state.stats.rises = 2;
      expect(settlementOf(state, lost, { slain: {}, evolved: [a, b], fused: [f] }).evidence).toEqual({ evolved: [a, b], fused: [f], rises: 2 });
      expect(settlementOf(state, won, { slain: {}, evolved: [a] }).evidence).toEqual({ evolved: [a], fused: [], rises: 2 });
      state.stats.rises = 0;
      expect(settlementOf(state, lost).evidence, 'a ride with none says so: no rise is evidence too').toEqual({ evolved: [], fused: [], rises: 0 });
    } finally { state.stats.rises = rises; }
  });

  it('Forge Master: the different weapons evolved over all settled rides, of a ride lost too; the same weapon twice is one, a fusion is none, a name of no weapon is none', () => {
    const [a, b, c] = [...knownIds().weapons] as [string, string, string];
    const [f] = Object.keys(fusions) as [string];
    const draft = laid(lost, withRides([
      ride(0, { evolved: [a, b], fused: [], rises: 0 }), ride(1, { evolved: [b, c], fused: [f], rises: 3 }, CLEAR),
      ride(2, { evolved: ['a weapon of no rack', f], fused: [], rises: 0 }), ride(3, undefined),
    ]));
    expect(of(draft, FORGE)).toBe([a, b, c].length);
    expect(of(laid(lost, withRides([ride(0, { ...NO_FORMS, fused: [f], rises: 0 })])), FORGE), 'a fusion alone is not an evolution').toBe(0);
  });

  it('Bound in Union: the different fusions made over all settled rides; the same fusion twice is one, a name of no fusion is none', () => {
    const [f, g] = Object.keys(fusions) as [string, string];
    const [a] = [...knownIds().weapons] as [string];
    const draft = laid(lost, withRides([
      ride(0, { evolved: [], fused: [f], rises: 0 }), ride(1, { evolved: [a], fused: [f, g], rises: 1 }, CLEAR),
      ride(2, { evolved: [], fused: ['a fusion of no recipe', a], rises: 0 }), ride(3, undefined),
    ]));
    expect(of(draft, UNION)).toBe([f, g].length);
  });

  it('Unbroken Oath: the different lords of the lords\' levels cleared with no rise; a rise, a ride lost, a level of no lord and a receipt of no evidence are none', () => {
    const { lords, plain } = levels();
    const [first, second] = lords as [string, string];
    const none = { ...NO_FORMS, rises: 0 };
    const draft = laid(lost, withRides([
      ride(0, none, CLEAR, first), ride(1, none, CLEAR, first),
      ride(2, { ...NO_FORMS, rises: 1 }, CLEAR, second),
      ride(3, none, lost.route, second),
      ride(4, none, CLEAR, plain),
      ride(5, undefined, CLEAR, second),
    ]));
    expect(of(draft, OATH)).toBe([first].length);
    const more = laid(lost, withRides([ride(0, none, CLEAR, first), ride(1, none, CLEAR, second)]));
    expect(of(more, OATH)).toBe([first, second].length);
  });

  it('a count of the three held is never lowered by a settlement whose receipts tell less', () => {
    const held = 2;
    const draft = laid(lost, (d) => { for (const deed of [FORGE, UNION, OATH]) d.records.achievements[deed] = held; });
    for (const deed of [FORGE, UNION, OATH]) expect(of(draft, deed), deed).toBe(held);
  });

  it('an account whose receipts hold evidence is one the save keeps and its code carries whole; evidence that is none is refused', async () => {
    const [a] = [...knownIds().weapons] as [string];
    const [f] = Object.keys(fusions) as [string];
    const fresh = createSaves({ door: memoryDoor(new Map()) });
    await fresh.open();
    const kept = ride(0, { evolved: [a], fused: [f], rises: 1 });
    await fresh.changeAccount((draft) => { draft.receipts[kept.run_id] = kept; });
    expect(fresh.account().receipts[kept.run_id]).toEqual(kept);
    expect(fresh.previewCode(fresh.exportCode())).toMatchObject({ ok: true });
    for (const bad of [{ evolved: [a, a], fused: [], rises: 0 }, { evolved: [''], fused: [], rises: 0 }, { evolved: [], fused: 'many', rises: 0 }, { evolved: [], fused: [], rises: -1 }, { evolved: [], fused: [] }, { evolved: [], fused: [], rises: 0, more: 1 }, null]) {
      const draft = structuredClone(fresh.account()) as unknown as { receipts: Record<string, unknown> };
      draft.receipts[kept.run_id] = { ...kept, evidence: bad };
      expect(accountFault(draft, planRules()), JSON.stringify(bad)).not.toBeNull();
    }
  });
});

describe('OWED O2722: the forms made in a ride reach its receipt through the page that rode it', () => {
  const [WEAPON] = [...knownIds().weapons] as [string];
  const [FUSION] = Object.keys(fusions) as [string];
  /**
   * A quiet field whose enemies tell, once, an evolution and a fusion as the rules tell them
   * (src/sim/contract/events.ts). `said` is who remembers the telling: the page makes its rules anew at each
   * ride begun, so one `said` over a page tells in its first ride alone.
   */
  const telling = (said: { done: boolean }) => (): Modules => {
    const quiet = quietField();
    return {
      ...quiet,
      enemies: {
        ...quiet.enemies,
        move(state, ctx) {
          quiet.enemies.move(state, ctx);
          if (said.done) return;
          said.done = true;
          ctx.emit({ type: 'evolved', item: WEAPON, into: `${WEAPON} (evolved, of a test)` });
          ctx.emit({ type: 'evolved', item: WEAPON, into: `${WEAPON} (evolved, of a test)` });
          ctx.emit({ type: 'fused', parents: [], into: FUSION });
        },
      },
    };
  };
  /** Each ride begun tells anew. */
  const told = (): Modules => telling({ done: false })();
  const heardForms = (at: Page): void => {
    let heard = 0;
    const count = at.core.onStep;
    at.core.onStep = (state, events) => { count?.(state, events); heard += events.filter((event) => event.type === 'evolved' || event.type === 'fused').length; };
    for (let n = 0; heard === 0 && n < handLimit(); n += 1) at.core.step();
    expect(heard, 'the three were told').toBe(3);
  };

  it('a ride ended on the page that heard them: its receipt names each once, and the two deeds count them', async () => {
    const at = await page(new Map(), told);
    expect(at.core.act(RIDE)).toBe('screen');
    heardForms(at);
    await endToMain(at);
    const [receipt] = Object.values(at.saves.account().receipts) as [Receipt];
    expect(receipt.evidence).toEqual({ evolved: [WEAPON], fused: [FUSION], rises: 0 });
    expect(countOf(at.saves, FORGE)).toBe(1);
    expect(countOf(at.saves, UNION)).toBe(1);
  });

  it('a second ride begun on the same page holds none of the first\'s: its receipt names no form, and the deeds count no more', async () => {
    const at = await page(new Map(), telling({ done: false }));
    expect(at.core.act(RIDE)).toBe('screen');
    heardForms(at);
    await endToMain(at);
    const [first] = Object.values(at.saves.account().receipts) as [Receipt];
    at.core.rideAt(first.level);
    at.core.step();
    expect(at.core.state()!.run.end, 'a new ride stands').toBeNull();
    await endToMain(at);
    const receipts = Object.values(at.saves.account().receipts);
    expect(receipts).toHaveLength(2);
    const second = receipts.find((receipt) => receipt.run_id !== first.run_id)!;
    expect(second.evidence).toEqual({ evolved: [], fused: [], rises: 0 });
    expect(countOf(at.saves, FORGE)).toBe(1);
    expect(countOf(at.saves, UNION)).toBe(1);
  });

  it('H4 l.125: a ride saved and left, taken up by a page loaded again and ended there, settles with the forms of before', async () => {
    const first = await page(new Map(), told);
    expect(first.core.act(RIDE)).toBe('screen');
    heardForms(first);
    await saveAndLeave(first);
    // The page loaded again rides the quiet field the ride was made on, and tells nothing more: no road of a
    // player takes a ride up with other rules than made it (row O158, measured Dec 14, 2026: the real director's
    // clause of a take-up throws on a state the stubs made). The forms of before come from the record alone.
    const again = await loadedAgain(first, quietField);
    expect(again.core.act(RESUME)).toBe('screen');
    again.core.step();
    await endToMain(again);
    const [receipt] = Object.values(again.saves.account().receipts) as [Receipt];
    expect(receipt.evidence).toEqual({ evolved: [WEAPON], fused: [FUSION], rises: 0 });
    expect(countOf(again.saves, FORGE)).toBe(1);
  });
});
