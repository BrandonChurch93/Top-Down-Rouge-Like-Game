import { expect, it } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { fusions, settingNumber } from '../../../src/data/index';
import { ALWAYS_OPEN } from '../../../src/sim/cards/pool';
import { buildModules, createSim, firstRideStart, resumeRide, type InputBody, type SimEvent } from '../../../src/sim/index';

it('restores a Fusion waiting ahead of a boss and commits the chest exactly once', async () => {
  const door = memoryDoor();
  let saves = createSaves({ door });
  await saves.open();
  const start = firstRideStart();
  let sim = createSim(start, 1, 'computer', buildModules());
  await saves.beginRun(sim.saved());
  const events: SimEvent[] = [];
  function step(...inputs: InputBody[]) {
    const report = sim.step(inputs);
    events.push(...report.events);
    return report.checkpoints.map(c => c.why);
  }
  function press(input: InputBody) {
    const run = sim.state.run;
    while (run.overlay && run.gateTick < run.overlay.inputFrom) step();
    return step(input);
  }
  async function reopen(why: string) {
    expect((await saves.checkpoint(sim.saved(), why)).saved).toBe(true);
    saves = createSaves({ door });
    const { run } = await saves.open();
    if (run.kind !== 'ready') throw new Error(run.kind);
    expect(run.why).toBe(why);
    sim = resumeRide(run.state, buildModules());
    if (sim.state.run.pause) step({ type: 'resume' });
  }

  // Use an always-available pair. Only the ranks, chest and clock are staged;
  // the loop queues the warning and opens the touched chest on the same tick.
  const id = Object.keys(fusions).find(key => fusions[key]!.parents.every(p => ALWAYS_OPEN.includes(p)))!;
  const parents = fusions[id]!.parents;
  const { state, ctx } = sim;
  for (const p of parents) {
    const rank = state.build.weapons.find(w => w.item === p)?.rank ?? 0;
    for (let i = rank; i < settingNumber('rank_cap'); i++) ctx.modules.cards.grant(state, ctx, p);
  }
  const chest = ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  state.clock.wave = ctx.ticks(ctx.data.level(start.level).fights[0]!.atS) - 1;
  step();
  if (state.run.overlay?.kind === 'chest' && state.run.overlay.stage === 'reveal') press({ type: 'skip' });
  const pending = structuredClone(state.run.overlay);
  expect(pending).toMatchObject({ kind: 'chest', stage: 'choice', choices: [id], chestId: chest.id });
  expect(state.due.bossWarning).toBe(0);
  expect(step({ type: 'background' })).toEqual(['background']);
  await reopen('background');
  expect(sim.state.run.overlay).toEqual({ ...pending, inputFrom: expect.any(Number) });
  const choose = { type: 'prompt', prompt: 'chestChoice', choice: id } as const;
  step(choose);
  expect(sim.state.run.overlay).toMatchObject({ stage: 'choice' });
  expect(press(choose)).toEqual(['afterRecipe']);
  const summary = structuredClone(sim.state.run.overlay);
  await reopen('afterRecipe');
  expect(sim.state.run.overlay).toEqual({ ...summary, inputFrom: expect.any(Number) });
  expect(sim.state.build.weapons.map(w => w.item)).not.toContain(id);
  expect(sim.state.due.bossWarning).toBe(0);
  expect(sim.state.boss).toBeNull();
  const collect = { type: 'prompt', prompt: 'chestCollect' } as const;
  expect(press(collect)).toEqual(['afterCollect', 'bossWarning']);
  expect(events.filter(e => e.type === 'bossWarning')).toHaveLength(1);
  const gold = sim.state.gold.collected;
  expect(gold).toBeGreaterThan(0);
  // H4 replays the saved fight's warning, not the reward that preceded it.
  await reopen('bossWarning');
  step(collect);
  step();
  expect(sim.state.run.overlay).toBeNull();
  expect(sim.state.gold.collected).toBe(gold);
  expect(sim.state.build.weapons.filter(w => w.item === id && w.form === 'fusion')).toHaveLength(1);
  for (const p of parents) expect(sim.state.build.closed).toContain(p);
  expect(events.filter(e => ['chestChoice', 'fused', 'chestCollected'].includes(e.type))
    .map(e => e.type)).toEqual(['chestChoice', 'fused', 'chestCollected']);
  expect(sim.state.boss).toMatchObject({ fight: 0, stage: 'warning' });
});
