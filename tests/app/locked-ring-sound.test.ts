import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { HeardSession } from '../../src/app/sound-door';
import { LocalTracks } from '../../src/app/supplied-cues';
import { buildModules } from '../../src/sim/index';
import { isLoop } from '../../src/sound/loops';
import { isTrack } from '../../src/sound/tracks';
import { handLimit, SEED, windowOf } from './helpers';

async function archon(dying = false) {
  const disk = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(disk) });
  await saves.open();
  const options = { window: windowOf('wide'), seed: SEED };
  // Accelerate the blows, not the lock, lethal-hit checkpoint or payout.
  const live = createCore({ ...options, saves, modules: () => {
    const m = buildModules();
    return { ...m, boss: { ...m.boss, move(s, ctx) {
      m.boss.move(s, ctx);
      if (!dying || s.boss?.stage !== 'fight') return;
      const body = s.enemies.find(e => e.id === s.boss!.enemyId && e.targetable);
      if (body) m.boss.damage(s, ctx, body, { enemyId: body.id, amount: body.maxHp, weapon: s.meta.start.loadout.starter, crit: false });
    } } };
  } });
  live.rideAt('LA8.10');
  live.step();
  const state = live.state()!;
  const fights = live.data.level(state.meta.start.level).fights;
  const fight = fights.findIndex(f => f.row.lord);
  state.fightsDone = fights.slice(0, fight).map((_, i) => i);
  state.due.bossWarning = fight;
  for (let i = 0; i < handLimit() && !state.boss?.ring?.locked; i++) live.step();
  expect(state.boss?.ring?.locked).toBe(true);
  const locked = structuredClone(state.boss!);
  if (dying) {
    for (let i = 0; i < handLimit() && state.boss?.stage !== 'dying'; i++) live.step();
    expect(state.boss?.stage).toBe('dying');
    await saves.retry();
  } else {
    const away = live.away()!;
    expect((await saves.leave(away.state, away.why)).saved).toBe(true);
  }

  const fresh = createSaves({ door: memoryDoor(disk) });
  await fresh.open();
  const fired: string[] = [];
  const sounds = new HeardSession(m => fired.push(...m.fire), new Set(['S008', 'S020', 'S021']));
  const page = createCore({ ...options, saves: fresh, sounds });
  for (const id of ['menu.title.main_menu', 'resume_card', 'menu.resume.resume']) expect(page.act(id)).toBe('screen');
  const back = page.state()!;
  return { page, back, sounds, fired, locked };
}

it('lets a replayed warning reach its actual lock once', async () => {
  const { page, back, sounds } = await archon();
  expect(back.boss?.stage).toBe('warning');
  if (back.run.pause) page.act('run.pause.resume');
  for (let i = 0; i < handLimit() && !back.boss?.ring?.locked; i++) page.step();
  expect(sounds.loops().filter(isTrack)).toEqual(['S021']);
  expect(sounds.counts().S021).toBe(1);
});

it('retains the Archon request without replaying effects if the ring stays locked', async () => {
  const { locked, back } = await archon();
  const tracks = new LocalTracks(['S008', 'S020']);
  const fired: string[] = [];
  const sounds = new HeardSession(m => fired.push(...m.fire), tracks);
  sounds.runBegins(back.meta.start, locked);
  expect(sounds.loops().filter(isTrack)).toEqual(['S020']);
  expect(tracks.pending?.id).toBe('S021');
  tracks.pending!.switchTo('S021');
  expect(sounds.loops().filter(isTrack)).toEqual(['S021']);
  expect(fired.filter(isTrack)).toEqual(['S020', 'S021']);
  expect(fired.every(isLoop)).toBe(true);
});

it('resumes the lethal hit without land music or another kill stinger', async () => {
  const { page, back, sounds, fired } = await archon(true);
  expect(back.boss?.stage).toBe('dying');
  expect(sounds.loops().filter(isTrack)).toEqual([]);
  for (let i = 0; i < handLimit() && !back.run.end; i++) page.step();
  expect(back.run.end?.route).toBe('clear');
  expect(fired).toContain('S024');
  for (const cue of ['S008', 'S019', 'S020', 'S021', 'S022', 'S023']) expect(fired).not.toContain(cue);
});
