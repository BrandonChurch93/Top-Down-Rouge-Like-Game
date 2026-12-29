// R119. wait-back tests the press, world-ask tests one caller, and 12004
// finishes the refusal before asking again. Here two presses share a live list.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { BACK } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { WorldBoot } from '../../src/app/world';
import { firstRideStart } from '../../src/sim/index';
import { RIDE } from '../../src/ui/binders/title';
import { LAND_REFUSED, TRY_AGAIN } from '../../src/ui/land-refused';
import { install, leave, packOf, SHARED } from '../../src/world/index';
import { holdSide } from '../../src/world/sheets/load';
import { composed, makeCore } from './helpers';

// The external decoder and list responses only, as in 11986.
vi.mock('pixi.js', () => ({
  Assets: { load: async () => ({ source: { autoGarbageCollect: true } }), unload: async () => {} },
  Texture: class { destroy(): void {} },
  Rectangle: class {},
}));

const list = (pack: string) => Response.json({
  packer: 1, pack, frames: {}, parts: {}, looks: [], memoryBytes: 256,
  sheets: [{ file: pack + '.webp', width: 8, height: 8, bytes: 100, sha256: '' }],
});
const unavailable = () => new Response(null, { status: 503 });
const turn = () => new Promise<void>((done) => setImmediate(done));

// A missing reply is a harness error, not evidence of a bad landing.
async function bounded<T>(what: string, work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const limit = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('No answer: ' + what)), 3000);
    });
    return await Promise.race([work, limit]);
  } finally { clearTimeout(timer); }
}

type Reply = (good: boolean | Response) => void;
function player() {
  const core = makeCore();
  const level = firstRideStart(core.data).level;
  const pack = packOf(level);
  const title = core.screen();
  const runs = core.store.runsStarted();
  const base = '/land-12243/';
  const pending: Reply[] = [];
  const answers: Promise<boolean>[] = [];
  const delivered: number[] = [];
  let lists = 0;
  let closed = false;
  vi.stubGlobal('document', {});
  holdSide(8);
  vi.stubGlobal('fetch', async (url: string) => {
    if (url === base + SHARED + '/pack.json') return list(SHARED);
    if (url !== base + pack + '/pack.json') throw new Error('Unexpected URL: ' + url);
    // At most first + two competing retries + the fresh press can be held.
    // Further requests, including any made during cleanup, fail immediately.
    if (++lists > 4 || closed) return unavailable();
    return new Promise<Response>((resolve) => {
      pending.push((good) => resolve(typeof good !== 'boolean' ? good : good ? list(pack) : unavailable()));
    });
  });
  const door = install(base, [SHARED, pack]);
  const world = new WorldBoot(() => door);
  // As in two-rides-one-land, at the point each press's load has started.
  // Layouts and other pictures ready; game.ts gates delivery, not the loader.
  core.onLandAsk = (asked) => {
    expect(asked).toBe(level);
    const ordinal = answers.length + 1;
    answers.push(world.ask(asked, Promise.resolve()).then((stood) => {
      if (ordinal === answers.length) {
        delivered.push(ordinal);
        core.landAnswer(stood);
      }
      return stood;
    }));
  };
  function press(id: string) {
    expect(composed(core).controls.some((c) => c.id === id && c.enabled && !c.unseen), id).toBe(true);
    expect(core.act(id)).toBe('screen');
    if (core.state() === null) world.end();
  }
  function unstarted() {
    expect(core.state()).toBeNull();
    expect(core.store.runsStarted()).toBe(runs);
    expect(core.store.hasSave()).toBe(false);
  }
  function escape() {
    expect(core.asking()).toBe(true);
    const back = keyIntent('Escape', 'page');
    expect(back).toEqual({ kind: 'back' });
    expect(takeIntent(core, new Focus(), composed(core).controls, back!)).toBe('screen');
    world.end();
    expect(core.screen()).toEqual(title);
    expect(core.asking()).toBe(false);
    unstarted();
  }
  function join() {
    escape();
    press(RIDE);
    expect(answers).toHaveLength(2);
    expect(pending).toHaveLength(1);
    expect(core.asking()).toBe(true);
    unstarted();
  }
  function reply(good: boolean, newest = false) {
    expect(pending.length, 'a real land list is on the wire').toBeGreaterThan(0);
    const send = newest ? pending.pop()! : pending.shift()!;
    send(good);
  }
  async function firstFailure() {
    reply(false);
    await turn();
    expect(core.asking()).toBe(true);
    expect(core.refused()).toBeNull();
    unstarted();
    expect(pending.length).toBeGreaterThan(0);
  }
  async function refused() {
    reply(false, true);
    expect(await bounded('active refusal', answers[answers.length - 1]!)).toBe(false);
    expect(core.screen().id).toBe(LAND_REFUSED);
    expect(core.refused()).toBe(level);
    unstarted();
  }
  async function riding(expected: number[]) {
    expect(pending).toHaveLength(0);
    await bounded('all presses answered', Promise.all(answers));
    expect(delivered).toEqual(expected);
    expect(core.refused(), 'a successful list must not leave a refusal').toBeNull();
    expect(core.state()?.meta.start.level).toBe(level);
    expect(core.store.runsStarted()).toBe(runs + 1);
    expect(world.at()).toBe(level);
    expect(door.missing!(level)).toEqual([]);
  }
  async function close() {
    closed = true;
    for (const send of pending.splice(0)) send(false);
    try { await bounded('cleanup', Promise.allSettled(answers)); }
    finally { leave(pack); leave(SHARED); }
  }
  return { core, world, level, pending, answers, delivered, press, join, escape, unstarted,
    firstFailure, refused, reply, riding, close, ready: door.ready, count: () => lists };
}

async function fromTitle(play: (p: ReturnType<typeof player>) => Promise<void>) {
  try {
    const p = player();
    try {
      expect(await bounded('shared list', p.ready)).toBe(true);
      p.press(RIDE);
      expect(p.answers).toHaveLength(1);
      expect(p.pending).toHaveLength(1);
      await play(p);
    } finally { await p.close(); }
  } finally { holdSide(null); vi.unstubAllGlobals(); }
}

it('direct: one failed list retries silently and starts the ride', () => fromTitle(async (p) => {
  await p.firstFailure();
  p.reply(true);
  await p.riding([1]);
  expect(p.count()).toBe(2);
}));

it('two silent land requests expose Try Again; late answers cannot start another ride', async () => {
  vi.useFakeTimers();
  try {
    await fromTitle(async (p) => {
      await vi.advanceTimersByTimeAsync(30_000);
      expect(p.count()).toBe(2);
      expect(p.core.asking()).toBe(true);
      await vi.advanceTimersByTimeAsync(30_000);
      expect(p.core.screen().id).toBe(LAND_REFUSED);
      p.unstarted();
      p.press(TRY_AGAIN);
      p.reply(true, true);
      p.reply(true);
      p.reply(true);
      await p.riding([1, 2]);
    });
  } finally { vi.useRealTimers(); }
});

it('a land list still arriving in pieces can take over two minutes without a retry', async () => {
  vi.useFakeTimers();
  try {
    await fromTitle(async (p) => {
      const bytes = new Uint8Array(await list(packOf(p.level)).arrayBuffer());
      let stream!: ReadableStreamDefaultController<Uint8Array>;
      p.pending.shift()!(new Response(new ReadableStream({ start(c) { stream = c; } })));
      for (let i = 0; i < 5; ++i) {
        await vi.advanceTimersByTimeAsync(25_000);
        stream.enqueue(bytes.subarray(i, i + 1));
      }
      stream.enqueue(bytes.subarray(5));
      stream.close();
      expect(p.count()).toBe(1);
      await p.riding([1]);
    });
  } finally { vi.useRealTimers(); }
});

it('direct: two failures refuse, then TRY AGAIN gets a fresh list', () => fromTitle(async (p) => {
  await p.firstFailure();
  await p.refused();
  p.press(TRY_AGAIN);
  p.reply(true);
  await p.riding([1, 2]);
  expect(p.count()).toBe(3);
}));

it('Escape alone: late success starts nothing', () => fromTitle(async (p) => {
  p.escape();
  p.reply(true);
  await bounded('canceled press', p.answers[0]!);
  p.unstarted();
  expect(p.core.refused()).toBeNull();
  expect(p.core.asking()).toBe(false);
}));

it('RIDE Escape RIDE: first list success starts only B', () => fromTitle(async (p) => {
  p.join();
  p.reply(true);
  await p.riding([2]);
  expect(p.count()).toBe(1);
}));

it('one shared failure issues exactly one silent retry', () => fromTitle(async (p) => {
  p.join();
  await p.firstFailure();
  expect(p.count(), 'initial list plus one retry').toBe(2);
}));

it('oldest retry succeeds first: even all good replies must start B', () => fromTitle(async (p) => {
  p.join();
  await p.firstFailure();
  p.reply(true);
  await bounded('oldest retry', p.answers[0]!);
  while (p.pending.length) p.reply(true);
  await p.riding([2]);
}));

it('active success first: a late failure cannot revoke B', () => fromTitle(async (p) => {
  p.join();
  await p.firstFailure();
  p.reply(true, true);
  expect(await bounded('B starts', p.answers[1]!)).toBe(true);
  expect(p.core.state()?.meta.start.level).toBe(p.level);
  while (p.pending.length) p.reply(false);
  await p.riding([2]);
}));

it.each([TRY_AGAIN, BACK])('active refusal first: stale failure cannot evict C via %s', (button) => fromTitle(async (p) => {
  p.join();
  await p.firstFailure();
  await p.refused();
  p.press(button);
  if (button === BACK) {
    expect(p.core.screen().id).toBe('title');
    p.press(RIDE);
  }
  expect(p.answers).toHaveLength(3);
  expect(p.core.asking()).toBe(true);
  expect(p.world.at()).toBe(p.level);
  // Keep the newest list on the wire for cleanup even if the ownership check fails.
  expect(p.pending.length).toBeGreaterThan(0);
  while (p.pending.length > 1) p.reply(false);
  await bounded('stale refusal', p.answers[0]!);
  p.unstarted();
  expect(p.delivered).toEqual([2]);
  expect(p.world.at(), 'C still owns its outstanding list after A settles').toBe(p.level);
  p.reply(true);
  await p.riding([2, 3]);
  expect(p.count()).toBe(3);
}));
