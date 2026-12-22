// H1–H4: leave at the tool checkpoint itself, without Pause, Save and leave or a background write.
import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { createSaves, keysOf, memoryDoor, type Saves } from '../../src/app/save/index';
import { legalPicks, slotOf } from '../../src/sim/cards/hand';
import { kindOf } from '../../src/sim/cards/pool';
import { toolTold } from '../../src/sim/cards/told';
import { xpNeed } from '../../src/sim/cards/xp';
import type { State } from '../../src/sim/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { handLimit, SEED, windowOf } from './helpers';
import { faultyDoor } from './save/kit';

const reroll = 'run.card.tool_reroll';
const page = (saves: Saves, seed: number = SEED) => createCore({ saves, window: windowOf('wide'), seed, handMoment: true });

function hand(s: State) {
  const h = s.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Expected an unresolved hand');
  return h;
}

function until(c: Core, done: () => boolean) {
  const limit = handLimit();
  for (let n = 0; n < limit && !done(); n++) {
    if (c.state()!.run.end || !c.step()) throw new Error('Ride stopped on ' + c.screen().id);
  }
  expect(done(), c.screen().id).toBe(true);
}

function ready(c: Core) {
  const s = c.state()!;
  until(c, () => s.run.overlay?.kind === 'hand' && c.ui().handMoment?.name === 'rest'
    && s.run.gateTick >= s.run.overlay.inputFrom);
}

// No tabs configured: takeOver queues the as-is read behind outstanding writes (saves.ts).
// No retry, new checkpoint, or change of owner. Check the stored record, not the live sim.
async function committed(saves: Saves, why: string) {
  const { status, run } = await saves.takeOver();
  expect(status).toBe('saved');
  if (run.kind !== 'ready') throw new Error('Missing ' + why + ': ' + run.kind);
  expect(run.why).toBe(why);
  return run;
}

const remaining = (s: State) => hand(s).inputFrom - s.run.gateTick;
function slots(s: State) {
  // Compare ordered build entries, not weapon timers that can move when play continues.
  const row = (entries: State['build']['weapons']) => entries.map(({ item, rank, form, since }) => ({ item, rank, form, since }));
  return { weapons: row(s.build.weapons), relics: row(s.build.relics) };
}
function decision(s: State) {
  const h = hand(s);
  return structuredClone({
    seed: s.meta.seed, tick: s.clock.tick, wave: s.clock.wave, xp: s.xp, charges: s.charges,
    slots: slots(s), picks: s.stats.cards, draws: s.draws, handNo: h.handNo, op: h.op,
    level: h.level, cost: h.cost, cards: h.cards, landedAt: h.landedAt, banishAsk: h.banishAsk,
  });
}

type Decision = ReturnType<typeof decision>;
function offers(d: Decision) {
  const items = d.cards.map(c => c.item);
  expect(items).toHaveLength(3);
  expect(items).not.toContain(null);
  expect(new Set(items).size).toBe(3);
  return items;
}

// C2, hand.ts: a pin stays. Otherwise only a shortage in the eligible pool keeps
// the old item in place. On this first hand the guarantee is a new weapon.
function replacement(s: State, first: Decision, paid: Decision) {
  const old = offers(first);
  const outside = new Set(legalPicks(s).filter(item => !old.includes(item)));
  for (const [i, card] of paid.cards.entries()) {
    const was = first.cards[i]!;
    const eligible = [...outside].filter(item => !was.guaranteed || (kindOf(item) === 'weapon' && !slotOf(s, item)));
    if (was.held || was.item === s.meta.start.loan || !eligible.length) {
      expect(card).toEqual(was);
    } else {
      expect(eligible).toContain(card.item);
      expect(card.guaranteed).toBe(was.guaranteed);
      expect(card.held).toBe(false);
      outside.delete(card.item!);
    }
  }
  const changed = paid.cards.findIndex(card => !old.includes(card.item));
  expect(changed).toBeGreaterThanOrEqual(0);
  return changed;
}

function afterPick(paid: Decision, index: number) {
  const choice = paid.cards[index]!;
  const item = choice.item!;
  const kind = kindOf(item);
  expect(choice.kind).toBe(kind);
  const key = kind === 'weapon' ? 'weapons' : 'relics';
  const row = paid.slots[key];
  const prior = row.find(slot => slot.item === item);
  const rank = (prior?.rank ?? 0) + 1;
  expect(choice).toMatchObject({ rank, isNew: !prior });
  const expected = prior
    ? row.map(slot => slot === prior ? { ...slot, rank } : slot)
    : [...row, { item, rank, form: 'base', since: paid.tick }];
  return { ...paid.slots, [key]: expected };
}

it('keeps the earned first Reroll and its single spend through a new page, Resume and one pick', async () => {
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect(saves.rides()).toBe(0);
  const c = page(saves);
  expect(c.act(RIDE)).toBe('screen');
  const live = c.state()!;
  expect(live.xp).toMatchObject({ level: 1, handsShown: 0, handQueue: [] });
  expect(live.run.overlay).toBeNull();
  ready(c);
  const first = decision(live);
  expect(first).toMatchObject({
    seed: SEED, handNo: 1, op: 1, level: 2, cost: xpNeed(1), picks: 0,
    xp: { level: 2, handsShown: 1, handQueue: [] }, charges: { reroll: 1 },
  });
  expect(live.meta.start.loan).toBeNull();
  expect(first.landedAt).toBeNull();
  expect(first.xp.held).toBeNull();
  expect(first.cards.map(card => card.held)).toEqual([false, false, false]);
  expect(first.cards[0]).toMatchObject({ kind: 'weapon', isNew: true });
  const guaranteed = [true, false, false];
  expect(first.cards.map(card => card.guaranteed)).toEqual(guaranteed);
  expect(first.draws.levelUp).toMatchObject([{
    object: 1, op: 0, outcome: { items: offers(first), guaranteed, arrived: null },
  }]);
  const dealt = await committed(saves, 'beforeHand');
  expect(decision(dealt.state)).toEqual(first);

  expect(toolTold(live, hand(live)).reroll).toBe('ready');
  expect(c.act(reroll)).toBe('input');
  expect(c.step()).toBe(true);
  const paid = decision(live);
  const items = offers(paid);
  const index = replacement(dealt.state, first, paid);
  const pick = 'card:' + index;
  const expectedSlots = afterPick(paid, index);
  // This checkpoint is already guarded. Compare the time left, not a stale-guard renewal.
  const guard = remaining(live);
  expect(guard).toBeGreaterThan(0);
  expect(paid).toEqual({
    ...first, op: 2, cards: paid.cards, charges: { ...first.charges, reroll: 0 },
    draws: { ...first.draws, levelUp: [...first.draws.levelUp, { object: 1, op: 1, outcome: items }] },
  });
  const saved = await committed(saves, 'afterTool');
  expect(saved.runId).toBe(dealt.runId);
  expect(decision(saved.state)).toEqual(paid);
  expect(remaining(saved.state)).toBe(guard);

  const secondStore = new Map(store);
  const reopened = createSaves({ door: memoryDoor(secondStore) });
  expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
  expect(reopened.run()).toEqual(saved);
  const next = page(reopened, SEED + 1); // Resume must load the ride seed, not use this new page default.
  expect(next.act(MAIN_MENU)).toBe('screen');
  expect(next.act(RESUME_CARD)).toBe('screen');
  expect(next.screen().id).toBe('resume_panel');
  expect(next.act(RESUME)).toBe('screen');
  expect(reopened.rides()).toBe(1);
  const resumed = next.state()!;
  expect(resumed.run.pause).toBeNull();
  expect(decision(resumed)).toEqual(paid);
  expect(remaining(resumed)).toBe(guard);
  expect(next.act(pick)).toBe('none');
  ready(next);
  expect(toolTold(resumed, hand(resumed)).reroll).toBe('used');
  expect(next.act(reroll)).toBe('none');
  expect(next.step()).toBe(true);
  expect(decision(resumed)).toEqual(paid);

  expect(next.act(pick)).toBe('input');
  until(next, () => resumed.run.overlay === null);
  const picked = await committed(reopened, 'afterPick');
  expect(picked.runId).toBe(saved.runId);
  const fresh = createSaves({ door: memoryDoor(new Map(secondStore)) });
  expect(await fresh.open()).toMatchObject({ status: 'saved', local: 'loaded' });
  expect(fresh.run()).toEqual(picked);
  for (const state of [resumed, picked.state]) {
    expect(state.run.overlay).toBeNull();
    expect(state.stats.cards).toBe(1);
    expect(slots(state)).toEqual(expectedSlots);
    expect(state.charges).toEqual(paid.charges);
    expect(state.draws.levelUp).toEqual(paid.draws.levelUp);
  }
});

it('keeps the dealt hand across a torn Reroll write and resumes the paid hand after Retry save', async () => {
  const store = new Map<string, string>();
  const memory = memoryDoor(store);
  const fault = faultyDoor(memory);
  const rideKeys = keysOf('run');
  const attempts: { key: string; text: string }[] = [];
  let armed = false;
  const saves = createSaves({ door: {
    ...memory,
    write(key, text) {
      if (armed && rideKeys.includes(key) && text.includes('"why":"afterTool"')) {
        attempts.push({ key, text });
        if (attempts.length === 1) return fault.write(key, text);
      }
      return memory.write(key, text);
    },
  } });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const c = page(saves);
  expect(c.act(RIDE)).toBe('screen');
  ready(c);
  const live = c.state()!;
  const first = decision(live);
  const dealt = await committed(saves, 'beforeHand');
  expect(decision(dealt.state)).toEqual(first);
  expect(first).toMatchObject({ handNo: 1, op: 1, charges: { reroll: 1 }, picks: 0 });
  expect(first.draws.levelUp).toHaveLength(1);
  const before = new Map(store);

  // Only the first afterTool write reaches the cutting door. No Pause or later step can rescue it.
  fault.cutWrites = true;
  armed = true;
  expect(c.act(reroll)).toBe('input');
  expect(c.step()).toBe(true);
  const paid = decision(live);
  const pick = 'card:' + replacement(dealt.state, first, paid);
  const guard = remaining(live);
  expect(guard).toBeGreaterThan(0);
  expect(paid).toEqual({
    ...first, op: 2, cards: paid.cards, charges: { ...first.charges, reroll: 0 },
    draws: { ...first.draws, levelUp: [...first.draws.levelUp, { object: 1, op: 1, outcome: offers(paid) }] },
  });
  // Drain the queue without retrying. This answer alone could be the writer's cached record.
  const interrupted = await saves.takeOver();
  expect(interrupted.status).toBe('cannotSave');
  expect(c.saveStands()).toBe('cannotSave');
  expect(interrupted.run).toEqual(dealt);
  expect(decision(live)).toEqual(paid);
  expect(attempts).toHaveLength(1);
  const { key, text } = attempts[0]!;
  const half = text.slice(0, Math.floor(text.length / 2));
  expect(before.get(key)).not.toBe(half);
  expect(store).toEqual(new Map(before).set(key, half));

  // A separate page with only the damaged bytes must get the whole unspent decision.
  const cold = createSaves({ door: memoryDoor(new Map(store)) });
  expect(await cold.open()).toMatchObject({ status: 'saved', local: 'loaded' });
  expect(cold.run()).toEqual(dealt);

  fault.cutWrites = false;
  expect(await saves.retry()).toEqual({ saved: true });
  expect(c.saveStands()).toBe('saved');
  expect(attempts).toEqual([{ key, text }, { key, text }]);
  expect(store.get(key)).toBe(text);
  const saved = await committed(saves, 'afterTool');
  expect(saved.runId).toBe(dealt.runId);
  expect(decision(saved.state)).toEqual(paid);
  expect(remaining(saved.state)).toBe(guard);

  const reopened = createSaves({ door: memoryDoor(new Map(store)) });
  expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
  expect(reopened.run()).toEqual(saved);
  const next = page(reopened, SEED + 1);
  expect(next.act(MAIN_MENU)).toBe('screen');
  expect(next.act(RESUME_CARD)).toBe('screen');
  expect(next.screen().id).toBe('resume_panel');
  expect(next.act(RESUME)).toBe('screen');
  expect(reopened.rides()).toBe(1);
  const resumed = next.state()!;
  expect(resumed.run.pause).toBeNull();
  expect(decision(resumed)).toEqual(paid);
  expect(remaining(resumed)).toBe(guard);
  expect(next.act(pick)).toBe('none');
  ready(next);
  expect(toolTold(resumed, hand(resumed)).reroll).toBe('used');
  expect(next.act(reroll)).toBe('none');
  expect(next.step()).toBe(true);
  expect(decision(resumed)).toEqual(paid);
});
