// THE RIDE'S RECORD CARRIES WHAT THE PAGE COUNTED OF IT (OWED O354, the save's half; game-plan/
// GAME-PLAN-exact-rules.md l.99, G4: "Enemy types recorded in the Bestiary add one slain count per true
// kill"; l.125, H4: a ride resumed is the ride that was saved; l.127, H5). The rules' state holds no kill by
// body (src/sim/contract/types.ts, `Stats`), so a ride closed and taken up again would settle without the
// kills of before; the page's count is kept beside the state, in the record's wrapper (src/app/save/
// run-save.ts), and read back with it.
// No number of the game is typed here: the bodies are the first the data's Bestiary names, the counts a
// test's own.
import '../../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createSaves, knownIds, readRun, runBody } from '../../../src/app/save/index';
import type { RideTallies, RunRead, Saves } from '../../../src/app/save/index';
import { lastingStore, newRide, planRules } from './kit';

const rules = planRules();
const [BODY, OTHER] = [...knownIds().bestiary] as [string, string];
/** A count of this file's own. */
const tallies = (): RideTallies => ({ slain: { [BODY]: 3, [OTHER]: 1 } });
const NONE: RideTallies = { slain: {} };

function ready(read: RunRead): Extract<RunRead, { kind: 'ready' }> {
  if (read.kind !== 'ready') throw new Error(`The store offers no ride to take up: ${read.kind}.`);
  return read;
}
async function begun(door: ReturnType<ReturnType<typeof lastingStore>['door']>): Promise<{ saves: Saves; sim: ReturnType<typeof newRide> }> {
  const saves = createSaves({ door, rules });
  await saves.open();
  const sim = newRide();
  await saves.beginRun(sim.saved());
  return { saves, sim };
}
async function again(store: ReturnType<typeof lastingStore>): Promise<Saves> {
  const saves = createSaves({ door: store.door(), rules });
  await saves.open();
  return saves;
}

describe('the ride\'s record carries the page\'s count of the ride', () => {
  it('the bodies of this file are two of the Bestiary', () => {
    expect(typeof BODY).toBe('string');
    expect(typeof OTHER).toBe('string');
    expect(BODY).not.toBe(OTHER);
  });

  it('a ride begun holds no count, and its record names none', async () => {
    const store = lastingStore();
    const { saves } = await begun(store.door());
    expect(ready(saves.run()).tallies).toEqual(NONE);
    expect([...store.kept.values()].some((text) => text.includes('"tallies"')), 'no key where nothing is counted').toBe(false);
    expect(ready((await again(store)).run()).tallies).toEqual(NONE);
  });

  it('a count told with nothing in it writes no key either', async () => {
    const store = lastingStore();
    const { saves, sim } = await begun(store.door());
    saves.counted(NONE);
    await saves.checkpoint(sim.saved(), 'pause');
    expect([...store.kept.values()].some((text) => text.includes('"tallies"'))).toBe(false);
    expect(ready(saves.run()).tallies).toEqual(NONE);
  });

  it('a count told is written by the next checkpoint, and a page opened again on the store reads it', async () => {
    const store = lastingStore();
    const { saves, sim } = await begun(store.door());
    saves.counted(tallies());
    expect(ready(saves.run()).tallies, 'told, not yet written: the store holds the record as it stood').toEqual(NONE);
    await saves.checkpoint(sim.saved(), 'pause');
    expect(ready(saves.run()).tallies).toEqual(tallies());
    expect(ready((await again(store)).run()).tallies).toEqual(tallies());
  });

  it('the hiding\'s write carries it too', async () => {
    const store = lastingStore();
    const { saves, sim } = await begun(store.door());
    saves.counted(tallies());
    await saves.leave(sim.saved(), 'background');
    expect(ready((await again(store)).run()).tallies).toEqual(tallies());
  });

  it('the count handed is the save\'s own: what the page counts on after does not move the record', async () => {
    const store = lastingStore();
    const { saves, sim } = await begun(store.door());
    const told = tallies();
    saves.counted(told);
    told.slain[BODY]! += 1;
    await saves.checkpoint(sim.saved(), 'pause');
    expect(ready(saves.run()).tallies).toEqual(tallies());
    const read = ready(saves.run());
    read.tallies.slain[BODY]! += 1;
    expect(ready(saves.run()).tallies, 'and what is read is the reader\'s own').toEqual(tallies());
  });

  it('a page opened again on the store keeps the record\'s count through its own writes until it tells another', async () => {
    const store = lastingStore();
    const { saves, sim } = await begun(store.door());
    saves.counted(tallies());
    await saves.checkpoint(sim.saved(), 'pause');
    const next = await again(store);
    await next.checkpoint(ready(next.run()).state, 'background');
    expect(ready(next.run()).why).toBe('background');
    expect(ready(next.run()).tallies).toEqual(tallies());
    next.counted(NONE);
    await next.checkpoint(ready(next.run()).state, 'pause');
    expect(ready((await again(store)).run()).tallies).toEqual(NONE);
  });

  it('the next ride begins with no count, discarded first or begun over the ride under way', async () => {
    const store = lastingStore();
    const { saves, sim } = await begun(store.door());
    saves.counted(tallies());
    await saves.checkpoint(sim.saved(), 'pause');
    const over = newRide();
    await saves.beginRun(over.saved());
    await saves.checkpoint(over.saved(), 'pause');
    expect(ready(saves.run()).tallies, 'begun over the ride under way').toEqual(NONE);
    saves.counted(tallies());
    await saves.checkpoint(over.saved(), 'pause');
    await saves.discardRun();
    const next = newRide();
    await saves.beginRun(next.saved());
    await saves.checkpoint(next.saved(), 'pause');
    expect(ready(saves.run()).tallies).toEqual(NONE);
  });

  it('a record of before this key reads as a ride with no count', () => {
    const body = runBody('ride', 'pause', newRide().saved(), rules);
    expect(body.includes('"tallies"')).toBe(false);
    expect(ready(readRun(body, rules)).tallies).toEqual(NONE);
  });

  it('H9 l.135: a count that is no table of whole counts is a record that does not read whole: refused and kept', () => {
    const state = newRide().saved();
    const whole = JSON.parse(runBody('ride', 'pause', state, rules, tallies())) as Record<string, unknown>;
    expect(ready(readRun(JSON.stringify(whole), rules)).tallies).toEqual(tallies());
    for (const bad of [null, [], 'many', { slain: null }, { slain: [] }, { slain: { [BODY]: -1 } }, { slain: { [BODY]: 1 / 2 } }, { slain: { [BODY]: 'one' } }, { slain: { [BODY]: 0 } }, {}]) {
      const read = readRun(JSON.stringify({ ...whole, tallies: bad }), rules);
      expect(read.kind, JSON.stringify(bad)).toBe('corrupt');
    }
  });
});

// OWED O2722 (game-plan/GAME-PLAN-exact-rules.md l.99, G4: "Count rider kills committed through the terminal
// tick for the run and lifetime tallies"; the achievements' table, Slayer of Hosts: "Lifetime true rider kills
// under G4"). The kills by body are those of the Bestiary's bodies alone; the ride's every true kill is a
// count of its own (`kills`), kept beside them so that a ride taken up again settles with the kills of before.
describe('OWED O2722, G4 l.99: every true kill of the ride rides in its record beside the kills by body', () => {
  /** A count of this file's own: more true kills than kills of the Bestiary's bodies. */
  const more = (): RideTallies => { const t = tallies(); return { ...t, kills: Object.values(t.slain).reduce((sum, n) => sum + n, 0) + 1 }; };
  /** True kills of no body of the Bestiary alone. */
  const alone = (): RideTallies => ({ slain: {}, kills: more().kills! });

  it('told, it is written by the next checkpoint and by the hiding, and a page opened again on the store reads it', async () => {
    const store = lastingStore();
    const { saves, sim } = await begun(store.door());
    saves.counted(more());
    await saves.checkpoint(sim.saved(), 'pause');
    expect(ready(saves.run()).tallies.kills).toBe(more().kills);
    expect(ready((await again(store)).run()).tallies).toEqual(more());
    const other = lastingStore();
    const hidden = await begun(other.door());
    hidden.saves.counted(more());
    await hidden.saves.leave(hidden.sim.saved(), 'background');
    expect(ready((await again(other)).run()).tallies).toEqual(more());
  });

  it('true kills of no body of the Bestiary are a count too: the key is written for them alone', async () => {
    const store = lastingStore();
    const { saves, sim } = await begun(store.door());
    saves.counted(alone());
    await saves.checkpoint(sim.saved(), 'pause');
    expect(ready((await again(store)).run()).tallies).toEqual(alone());
  });

  it('a record with the kills by body and no count of every kill (a record of before) reads without one', () => {
    const read = ready(readRun(runBody('ride', 'pause', newRide().saved(), rules, tallies()), rules)).tallies;
    expect(read).toEqual(tallies());
    expect('kills' in read, 'no count is made up for it').toBe(false);
  });

  it('H9 l.135: a count of every kill that is no whole count of one or more is a record that does not read whole', () => {
    const whole = JSON.parse(runBody('ride', 'pause', newRide().saved(), rules, more())) as Record<string, unknown>;
    expect(ready(readRun(JSON.stringify(whole), rules)).tallies).toEqual(more());
    for (const bad of [null, [], 'many', -1, 1 / 2, 0, {}]) {
      const read = readRun(JSON.stringify({ ...whole, tallies: { ...tallies(), kills: bad } }), rules);
      expect(read.kind, JSON.stringify(bad)).toBe('corrupt');
    }
  });
});

describe('OWED O2722, the achievements\' table (Forge Master, Bound in Union): the weapons evolved and the fusions made in the ride ride in its record', () => {
  const [A, B] = [...knownIds().weapons] as [string, string];
  /** A name of this file's own: the record keeps what the page tells; who counts a deed reads the data. */
  const FUSION = 'a fusion of a test';
  const forms = (): RideTallies => ({ slain: {}, evolved: [A, B], fused: [FUSION] });

  it('the weapons of this file are two of the data\'s', () => {
    expect(typeof A).toBe('string');
    expect(typeof B).toBe('string');
    expect(A).not.toBe(B);
  });

  it('told, they are written by the next checkpoint and by the hiding, and a page opened again on the store reads them', async () => {
    const store = lastingStore();
    const { saves, sim } = await begun(store.door());
    saves.counted(forms());
    await saves.checkpoint(sim.saved(), 'pause');
    expect(ready(saves.run()).tallies).toEqual(forms());
    expect(ready((await again(store)).run()).tallies).toEqual(forms());
    const other = lastingStore();
    const hidden = await begun(other.door());
    hidden.saves.counted(forms());
    await hidden.saves.leave(hidden.sim.saved(), 'background');
    expect(ready((await again(other)).run()).tallies).toEqual(forms());
  });

  it('lists told with nothing in them write no key', async () => {
    const store = lastingStore();
    const { saves, sim } = await begun(store.door());
    saves.counted({ slain: {}, evolved: [], fused: [] });
    await saves.checkpoint(sim.saved(), 'pause');
    expect([...store.kept.values()].some((text) => text.includes('"tallies"'))).toBe(false);
    expect(ready(saves.run()).tallies).toEqual(NONE);
  });

  it('the lists handed are the save\'s own: what the page adds after does not move the record', async () => {
    const store = lastingStore();
    const { saves, sim } = await begun(store.door());
    const told = forms();
    saves.counted(told);
    told.evolved!.push('a weapon told after');
    told.fused!.push('a fusion told after');
    await saves.checkpoint(sim.saved(), 'pause');
    expect(ready((await again(store)).run()).tallies).toEqual(forms());
  });

  it('a record with no list (a record of before) reads without one', () => {
    const read = ready(readRun(runBody('ride', 'pause', newRide().saved(), rules, tallies()), rules)).tallies;
    expect('evolved' in read || 'fused' in read, 'no list is made up for it').toBe(false);
  });

  it('H9 l.135: a list that is no list of different names is a record that does not read whole', () => {
    const whole = JSON.parse(runBody('ride', 'pause', newRide().saved(), rules, forms())) as Record<string, unknown>;
    expect(ready(readRun(JSON.stringify(whole), rules)).tallies).toEqual(forms());
    for (const key of ['evolved', 'fused']) {
      for (const bad of [null, {}, 'many', 1, [], [''], [1], [A, A]]) {
        const read = readRun(JSON.stringify({ ...whole, tallies: { ...forms(), [key]: bad } }), rules);
        expect(read.kind, `${key}: ${JSON.stringify(bad)}`).toBe('corrupt');
      }
    }
  });
});
