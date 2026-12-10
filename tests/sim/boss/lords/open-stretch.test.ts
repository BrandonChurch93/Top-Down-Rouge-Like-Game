// The lords' frame says `bossOpen` once at each end of a stretch of open, and never shuts and opens on one tick.
//
// The lead's en20 (Dec 9, 2026, 7:35 PM MT, as the bosses' builder passed it on at 10:21 PM MT): "one bossOpen
// true at the start of a stretch of open and one false at its end, none between while state.boss.open stays
// true". The bosses' builder found his own frame shutting and opening again on ONE tick (cured in his
// src/sim/boss/index.ts; his test tests/sim/boss/open-stretch.test.ts) and had not read the lords' frame.
// Here every lord's fight is run through all its phases on the lords' fixture, and its stretches of open are
// ended each way the frame has: by the window's own clock, by a Rise again while he stands open (a blow to
// the gate on the very tick the window opened in one phase, a few ticks into it in the next), and by his
// death while he stands open.
//
// Every number is read from the data by its name. The numbers of this file are its own: places of a list,
// counts of ticks waited, the file's time limit.
import { describe, expect, it, vi } from 'vitest';
import { enter, lordFixture, own, tick, toGate, until } from './helpers';
import type { LordFixture } from './helpers';

/** The time limit of every test of this file, in the machine's milliseconds: its own named number. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The lands, by their numbers in the data. */
const LANDS = lordFixture().data.tables.levels.map((l) => l.number);
/** The ticks into an open window after which a blow to the gate lands, in the phases that wait. */
const INTO = 3;

interface Said { tick: number; open: boolean; how: string }

/** A fight under watch: every `bossOpen` with the tick it was said on, and the flag checked against the last said. */
function watched(f: LordFixture) {
  const said: Said[] = [];
  let read = f.ctx.events.length;
  const note = (how: string): void => {
    for (; read < f.ctx.events.length; read += 1) {
      const e = f.ctx.events[read]!;
      if (e.type === 'bossOpen') said.push({ tick: f.state.clock.tick, open: e.open, how });
    }
    // The flag is what was last said (none said: shut).
    expect(f.state.boss?.open ?? false, `state.boss.open after ${how} on tick ${f.state.clock.tick}`).toBe(said.at(-1)?.open ?? false);
  };
  return {
    said,
    step: () => { tick(f); note('a tick'); },
    blow: () => { const got = toGate(f); note('a blow to the gate'); return got; },
    note,
  };
}

describe.each(LANDS)('the lord of land %i: bossOpen at the two ends of a stretch of open (the lead\'s en20)', (land) => {
  it('through every phase, with stretches ended by the window\'s clock, by a Rise again and by his death: one true, then one false, none between; never false and then true on one tick', () => {
    const f = lordFixture({ land });
    const w = watched(f);
    enter(f);
    w.note('the entrance');
    const limit = f.ctx.ticks(f.data.number('lord_level_length_s'));
    const run = (holds: () => boolean, what: string): void => {
      for (let i = 0; i < limit; i += 1) {
        if (holds()) return;
        w.step();
      }
      throw new Error(`land ${land}: never reached: ${what}`);
    };
    const ends = { clock: 0, rise: 0, death: 0 };
    let alive = true;
    for (let nth = 0; alive; nth += 1) {
      const phase = own(f).phase;
      // A stretch that ends by its own clock.
      const before = w.said.length;
      run(() => w.said.length >= before + 2, `phase ${phase}: a window that opens and shuts by its clock`);
      expect(w.said.slice(before, before + 2).map((s) => s.open), `phase ${phase}: the window by its clock`).toEqual([true, false]);
      ends.clock += 1;
      // A stretch a blow to the gate ends: on the tick it opened, or a few ticks into it.
      run(() => f.state.boss!.open, `phase ${phase}: the next window`);
      if (nth % 2 === 1) for (let i = 0; i < INTO; i += 1) w.step();
      expect(f.state.boss!.open, `phase ${phase}: he stands open when the blow lands`).toBe(true);
      w.blow();
      expect(f.state.boss?.open ?? false, `phase ${phase}: a blow to the gate shuts the window`).toBe(false);
      expect(w.said.at(-1), `phase ${phase}: the shutting is said on the blow's tick`).toMatchObject({ tick: f.state.clock.tick, open: false });
      if (own(f).step === 'dying') {
        ends.death += 1;
        alive = false;
      } else {
        ends.rise += 1;
        expect(own(f).phase, 'a Rise again: the next phase').toBe(phase + 1);
        run(() => own(f).step !== 'break', `phase ${phase}: the break ends`);
      }
    }
    // To the fight's end: nothing more is said of open.
    const last = w.said.length;
    until(f, () => { w.note('the dying'); return f.state.boss === null || f.state.boss.stage !== 'fight'; }, 'the fight ends');
    w.note('the end');
    expect(w.said.length, 'bossOpen said after his death').toBe(last);

    // The ride showed each end.
    expect(ends.clock, 'windows shut by their clock').toBeGreaterThan(0);
    expect(ends.rise, 'windows shut by a Rise again').toBeGreaterThan(0);
    expect(ends.death, 'windows shut by his death').toBe(1);
    // One true at the start of a stretch, one false at its end, none between: they take turns, true first.
    expect(w.said.map((s) => s.open), 'every bossOpen of the fight, in order').toEqual(w.said.map((_, i) => i % 2 === 0));
    // Never shut and opened again on one tick: where two fall on a tick, the stretch began on it (true, then false).
    for (let i = 1; i < w.said.length; i += 1) {
      const [a, b] = [w.said[i - 1]!, w.said[i]!];
      if (a.tick !== b.tick) continue;
      expect([a.open, b.open], `two bossOpen on tick ${a.tick} (${a.how}, ${b.how})`).toEqual([true, false]);
      expect(w.said[i + 1]?.tick, `a third bossOpen on tick ${a.tick}`).not.toBe(a.tick);
    }
  });
});
