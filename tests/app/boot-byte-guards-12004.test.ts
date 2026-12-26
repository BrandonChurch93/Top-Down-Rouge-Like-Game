import '../ui/fit/limit-files';
import { expect, it } from 'vitest';
import { noWorld, WorldBoot, type WorldDoor } from '../../src/app/world';
import { RIDE } from '../../src/ui/binders/title';
import { pressTaken, TAKEN_BAR, TAKEN_WORD, takenView } from '../../src/ui/press-taken';
import { layoutFile } from './helpers';

const level = 'LA1.1';
const counted = (coming: NonNullable<WorldDoor['coming']>) =>
  new WorldBoot(() => ({ ...noWorld(), coming }));

it('does not turn a warming into an entered file, even at its last byte', () => {
  for (const comeBytes of [0, 35, 100]) {
    const world = counted(() => ({ asked: 0, come: 0, askedBytes: 100, comeBytes }));
    expect(world.landParts(level)).toEqual({ asked: 0, come: 0 });
  }
});

it('keeps the file tally for missing, blind, empty and invalid byte ranges', () => {
  const files = { asked: 3, come: 1 };
  expect(counted(() => files).landParts(level)).toEqual(files);
  for (const [askedBytes, comeBytes] of [
    [null, null], [100, null], [null, 5], [0, 0], [-1, 1], [10, -1], [10, 11],
    [10.5, 4], [10, 4.5], [NaN, 1], [10, NaN], [Infinity, 3], [10, Infinity],
    [Number.MAX_SAFE_INTEGER + 1, 4],
  ] as const) {
    const world = counted(() => ({ ...files, askedBytes, comeBytes }));
    expect(world.landParts(level)).toEqual(files);
  }
});

it('reserves decode weight and shows the real RIDE percentages alongside other waits', () => {
  const title = layoutFile('title', 'first_ride', 'computer');
  const mark = pressTaken(RIDE);
  const tally = { asked: 2, come: 1, askedBytes: 100_000_000, comeBytes: 0 };
  const world = counted(() => tally);
  const read = () => {
    const share = mark.count([{ asked: 1, come: 1 }, world.landParts(level)]);
    const view = takenView(title, RIDE, share);
    expect(view?.elements.find(e => e.name === TAKEN_BAR)?.children?.[0]?.amount).toBe(share);
    return view?.elements.find(e => e.name === TAKEN_WORD)?.vars;
  };
  for (const [bytes, pct] of [[0, 66], [10, 68], [35, 72], [60, 76], [100, 83]] as const) {
    tally.comeBytes = bytes * 1_000_000;
    expect(read()).toEqual({ pct });
  }
  tally.come = 2;
  expect(read()).toEqual({ pct: 100 });
  expect(pressTaken(RIDE).count([world.landParts(level), { asked: 1, come: 0 }])).toBe(2 / 3);
});

it('counts two lists once and advances on each sheet answer even with fixed byte totals', () => {
  const tally = { asked: 5, come: 2, askedBytes: 800, comeBytes: 0 };
  const world = counted(() => tally);
  expect(world.landParts(level)).toEqual({ asked: 5, come: 2 });
  tally.comeBytes = 400;
  // Inspect the raw tally: a mark that never backs up would hide a regression.
  for (const [come, weighted] of [[2, 2.75], [3, 3.5], [4, 4.25], [5, 5]] as const) {
    tally.come = come;
    expect(world.landParts(level)).toEqual({ asked: 5, come: weighted });
  }
});

it('counts failed answers but carries no bytes into a retry or a fresh press', async () => {
  let attempt = 0;
  const tally = { asked: 2, come: 0, askedBytes: 100, comeBytes: 0 };
  const starts: number[] = [];
  const world: WorldBoot = new WorldBoot(() => ({
    ...noWorld(),
    coming: () => tally,
    missing: () => attempt < 3 ? ['la1'] : [],
    async enter() {
      attempt++;
      tally.come = 1;
      tally.comeBytes = 0;
      starts.push(world.landParts(level).come);
      tally.comeBytes = 80;
      expect(world.landParts(level).come).toBeGreaterThan(1);
      tally.come = 2;
      expect(world.landParts(level)).toEqual({ asked: 2, come: 2 });
      return attempt === 3;
    },
  }));
  expect(await world.ask(level)).toBe(false);
  expect(world.at()).toBeNull();
  expect(await world.ask(level)).toBe(true);
  expect(starts).toEqual([1, 1, 1]);
  world.end();
});

it('keeps the single-part fallback until an uncounted door answers', async () => {
  const world = new WorldBoot(noWorld);
  expect(world.counts()).toBe(false);
  const waiting = world.ask(level);
  expect(world.landParts(level)).toEqual({ asked: 1, come: 0 });
  expect(await waiting).toBe(true);
  expect(world.landParts(level)).toEqual({ asked: 1, come: 1 });
  world.end();
  expect(world.landParts(level)).toEqual({ asked: 1, come: 0 });
});
