import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { HeardSession } from '../../src/app/sound-door';
import { LocalTracks } from '../../src/app/supplied-cues';
import { isTrack } from '../../src/sound/tracks';
import { handLimit, SEED, windowOf } from './helpers';

it('silences the ring on Save and Leave without a menu file, then restores it on the next lock', async () => {
  const saves = createSaves({ door: memoryDoor() });
  await saves.open();
  const tracks = new LocalTracks(['S008', 'S021']);
  const playing = new Set<string>();
  const sounds = new HeardSession(({ end, fire }) => {
    for (const cue of end) playing.delete(cue);
    for (const cue of fire) if (tracks.has(cue)) playing.add(cue);
  }, tracks);
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, sounds });
  core.rideAt('LA8.10');
  core.step();
  const state = core.state()!;
  const fights = core.data.level(state.meta.start.level).fights;
  const fight = fights.findIndex(f => f.row.lord);
  state.fightsDone = fights.slice(0, fight).map((_, i) => i);
  state.due.bossWarning = fight;
  function lock() {
    for (let i = 0; i < handLimit() && !core.state()!.boss?.ring?.locked; i++) core.step();
    expect(core.state()!.boss?.ring?.locked).toBe(true);
    expect([...playing]).toEqual(['S021']);
  }
  lock();
  for (const id of ['pause', 'run.pause.leave']) {
    expect(core.act(id)).toBe('input');
    core.step();
  }
  expect([...playing]).toEqual(['S021']);
  core.act('run.pause.leave_save_btn');
  await saves.retry();
  core.step();
  expect(core.screen().id).toBe('main_menu');
  expect([...playing]).toEqual([]);
  expect(sounds.loops().filter(isTrack)).toEqual(['S027']);
  expect(sounds.loops()).not.toContain('A008');
  expect(saves.canResume()).toBe(true);
  for (const id of ['resume_card', 'menu.resume.resume']) expect(core.act(id)).toBe('screen');
  expect([...playing]).toEqual(['S008']);
  if (core.state()!.run.pause) core.act('run.pause.resume');
  lock();
  expect(sounds.counts().S021).toBe(2);
});
