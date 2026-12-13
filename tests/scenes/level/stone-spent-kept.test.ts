// A RUNE STONE THAT IS SPENT IS LISTED ON FOR THE TIME OF ITS OWN CUE (row O2866 of the keeper's list, "A RUNE
// STONE LET GO FADES WHERE IT STANDS WITH NO TRACE"; the effects' painter's ask of the scene of Dec 12, 2026,
// 6:17 PM MT: "a circle of the look `rune_stones` that the rules list no more is listed on, with `endAt` and
// `keptUntil` as now, for the ticks of the plan's own time of a stone spent, read by name from src/data ...,
// in place of the scene's short time SHAPE_KEPT_S"; the plan, game-plan/sound/cues.tsv, the cue of a stone
// spent: "A small stone crumbling to grit: a soft dry crunch and a short sift of sand").
// WHY: the sound of a stone's end lasts the cue's length; its picture was listed the scene's short time (kit/
// FAULTS.md: picture and sound out of step). The painter reads the kept time off the item (`keptUntil` less
// `endAt`, src/contracts/world.ts, at `keptUntil`) and types none.
// THE LENGTH: the ticks of the cue the data lays on the weapon's beat `end` (src/data/sound-triggers.json, read
// by soundTriggerLines; the test finds the cue by that line and types no cue), `length_s` of that cue in the
// data's sound list. No new word on the item.
// RED before the row: a spent stone was kept the scene's short time (kinds.ts, SHAPE_KEPT_S), as every shape.
// RED CONTROLS: the same circle of another weapon, and a shape of the stones' look that is no circle, are kept
// the short time still.
// The state is the scene's demo state with shapes laid by hand as the weapon lays a stone in flight (src/sim/
// weapons/rune_stones.ts: a circle with `flight`, laid anew on every tick it flies). The rule reads no view:
// the bed is laid at no view by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, soundCues, soundTriggerLines, soundTriggers } from '../../../src/data/index';
import type { SoundCueId } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponBeat, WeaponShape } from '../../../src/sim/contract/index';
import { greatsword } from '../../../src/sim/weapons/greatsword';
import { runeStones } from '../../../src/sim/weapons/rune_stones';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import * as kinds from '../../../src/scenes/level/kinds';
import { RUNE_STONES_LOOK, SHAPE_KEPT_S, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

/** The row's four names of the scene's kinds, read by name so that this file loads and its types read before they stand. */
const ROW = kinds as unknown as { RUNE_STONES_END?: string; STONE_SPENT_CUE?: string; stoneSpentTicks?: () => number; isSpentStone?: (look: string, shape: string | undefined) => boolean };
/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
const R = riderRadius();
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The scene's short time, in ticks: what every other shape is kept. */
const SHORT = ticksOf(SHAPE_KEPT_S);
/** The rules' own word of the beat a stone's end sends (src/sim/weapons/rune_stones.ts, beat). */
const END = 'end' satisfies WeaponBeat;
/** The data's key of that beat of the weapon, and the cues the data lays on it: the test finds the cue by the data, and types none. */
const END_KEY = [runeStones.id, END].join(SOUND_KEY_JOIN);
const CUES = (Object.keys(soundTriggers.cues) as SoundCueId[]).filter((c) => soundTriggerLines(c).some((l) => l.trigger === 'weaponFired' && l.key === END_KEY));
/** The ticks of the cue of a stone spent, by the data alone. */
const CUE = CUES.length === 1 ? ticksOf(Number(soundCues[CUES[0]!].length_s)) : Number.NaN;
/** How many ticks the stone flies before it is spent: the test's own, no number of the game. */
const FLOWN = 4;
/** The ids of the shapes laid here, by what each is. */
const ID = { stone: 1, otherDisc: 2, lane: 3 } as const;
/** Two lengths are one where they part by less than this share of a L: the sums' own rounding, no length of the game. */
const SAME = 1e-9;

interface Seen { tick: number; alpha: number; item: DrawItem }
interface Ride { seen: Record<number, Seen[]>; last: { x: number; y: number }; step: { dx: number; dy: number }; until: number; end: number }

/**
 * A stone flown and spent: a circle of the stones' look with `flight`, laid a radius further on every tick
 * for FLOWN ticks, then listed by the rules no more. `early`: it is spent at a hit, before the last tick the
 * rules told for it; else on that tick. What was listed of each shape at every tick and place between two
 * ticks, where the stone last lay, its last step, and the last tick it was in the rules' list.
 */
function ride(early: boolean): Ride {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const state: State = dev.state;
  state.shapes = [];
  const model = new SceneModel();
  model.tick(state, dev.events);
  const from = state.clock.tick + 1;
  const until = from + FLOWN - 1;
  // The last tick the rules tell for it: its own last tick, or a second of the rules' clock later.
  const told = early ? until + ticksOf(1) : until;
  const seen: Record<number, Seen[]> = { [ID.stone]: [], [ID.otherDisc]: [], [ID.lane]: [] };
  const at = { x: state.rider.pos.x, y: state.rider.pos.y };
  const step = { dx: R, dy: 0 };
  // Bound: the flown ticks, the longer of the two kept times, and two ticks more.
  const end = until + Math.max(CUE, SHORT) + 2;
  while (state.clock.tick < end) {
    state.clock.tick++;
    state.run.gateTick++;
    const tick = state.clock.tick;
    state.shapes = [];
    if (tick <= until) {
      at.x += step.dx;
      at.y += step.dy;
      const disc: AnyShape = { kind: 'circle', x: at.x, y: at.y, r: R };
      const shape = (id: number, weapon: string, s: AnyShape): WeaponShape => ({ id, slot: 0, weapon, form: 'base', from, until: told, phase: 'live', flight: true, shape: s });
      state.shapes.push(shape(ID.stone, runeStones.id, disc));
      // RED CONTROLS: the same circle of another weapon; a shape of the stones' look that is no circle.
      state.shapes.push(shape(ID.otherDisc, greatsword.id, { ...disc }));
      state.shapes.push(shape(ID.lane, runeStones.id, { kind: 'capsule', x0: at.x, y0: at.y, x1: at.x + R, y1: at.y, r: R }));
    }
    model.tick(state, []);
    for (const alpha of ALPHAS) {
      for (const it of firsts(copy(model.list(state, alpha)))) if (it.kind === 'shape' && seen[it.id] !== undefined) seen[it.id]!.push({ tick, alpha, item: it });
    }
  }
  return { seen, last: { ...at }, step, until, end };
}

/** The ticks after `until` on which the shape was listed, at every place between two ticks alike. */
function keptTicks(seen: readonly Seen[], until: number): number[] {
  const ticks = [...new Set(seen.filter((s) => s.tick > until).map((s) => s.tick))].sort((a, b) => a - b);
  for (const t of ticks) expect(seen.filter((s) => s.tick === t).length, `tick ${t}: listed at every place between two ticks`).toBe(ALPHAS.length);
  return ticks;
}

const run = (n: number, until: number): number[] => Array.from({ length: n }, (_, k) => until + 1 + k);

describe('a Rune Stone that is spent is listed on for the time of its own cue (row O2866)', () => {
  it('names the look by the rules\' own id, the cue by the data\'s line of the weapon\'s beat `end`, and the bed bites: the cue is longer than the scene\'s short time', () => {
    expect(RUNE_STONES_LOOK).toBe(runeStones.id);
    // One cue alone is laid on the beat `end` of the weapon in the data; the scene names that cue and that beat.
    expect(CUES.length).toBe(1);
    expect(ROW.RUNE_STONES_END).toBe(END);
    expect(ROW.STONE_SPENT_CUE).toBe(CUES[0]);
    expect(ROW.stoneSpentTicks?.()).toBe(CUE);
    expect(ROW.isSpentStone?.(runeStones.id, 'circle')).toBe(true);
    expect(ROW.isSpentStone?.(runeStones.id, 'capsule')).toBe(false);
    expect(ROW.isSpentStone?.(greatsword.id, 'circle')).toBe(false);
    expect(SHORT).toBeGreaterThan(0);
    expect(CUE).toBeGreaterThan(SHORT);
  }, TEST_MS);

  for (const early of [true, false]) {
    const where = early ? 'spent at a hit, before its told last tick' : 'spent on its told last tick';

    it(`${where}: the stone is listed on for the cue's ticks, one after another and none after, with \`endAt\` its last tick in the rules' list and \`keptUntil\` the cue's ticks after; the two controls are kept the short time`, () => {
      const r = ride(early);
      expect(keptTicks(r.seen[ID.stone]!, r.until)).toEqual(run(CUE, r.until));
      expect(r.end, 'the ride goes on past the kept time').toBeGreaterThan(r.until + CUE);
      for (const s of r.seen[ID.stone]!.filter((o) => o.tick > r.until)) {
        const at = `tick ${s.tick}, alpha ${s.alpha}`;
        expect(s.item.endAt, at).toBe(r.until);
        expect(s.item.keptUntil, at).toBe(r.until + CUE);
        expect(s.item.t, at).toBe(1);
      }
      // While it flies no kept word stands on it.
      const flown = r.seen[ID.stone]!.filter((o) => o.tick <= r.until);
      expect(flown.length).toBe(FLOWN * ALPHAS.length);
      for (const s of flown) {
        expect(s.item.endAt, `tick ${s.tick}`).toBeUndefined();
        expect(s.item.keptUntil, `tick ${s.tick}`).toBeUndefined();
      }
      for (const id of [ID.otherDisc, ID.lane]) {
        expect(keptTicks(r.seen[id]!, r.until), `shape ${id}`).toEqual(run(SHORT, r.until));
        for (const s of r.seen[id]!.filter((o) => o.tick > r.until)) {
          expect(s.item.endAt, `shape ${id}, tick ${s.tick}`).toBe(r.until);
          expect(s.item.keptUntil, `shape ${id}, tick ${s.tick}`).toBe(r.until + SHORT);
        }
      }
    }, TEST_MS);

    it(`${where}: the kept stone stays where it last lay, with its look, its size and the way and length of its last step`, () => {
      const r = ride(early);
      const kept = r.seen[ID.stone]!.filter((o) => o.tick > r.until);
      expect(kept.length).toBe(CUE * ALPHAS.length);
      for (const s of kept) {
        const at = `tick ${s.tick}, alpha ${s.alpha}`;
        expect(Math.abs(s.item.x - r.last.x), at).toBeLessThan(SAME);
        expect(Math.abs(s.item.y - r.last.y), at).toBeLessThan(SAME);
        expect(s.item.look, at).toBe(runeStones.id);
        expect(s.item.shape, at).toBe('circle');
        expect(s.item.size, at).toBe(R);
        expect(s.item.angle, at).toBeCloseTo(Math.atan2(r.step.dy, r.step.dx), 9);
        expect(s.item.size2, at).toBeCloseTo(Math.hypot(r.step.dx, r.step.dy), 9);
      }
    }, TEST_MS);
  }
});
