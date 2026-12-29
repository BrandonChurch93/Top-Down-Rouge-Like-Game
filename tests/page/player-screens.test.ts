import { afterEach, expect, it, vi } from 'vitest';
import { build, parseSync } from 'vite';
import { screenRequests } from '../../tools/local-play/screen-requests.mjs';
import { playerScreens } from '../../tools/local-play/player-screens.mjs';

function stalled() {
  let finish!: (value: string) => void, fail!: (error: Error) => void;
  const pending = new Promise<string>((yes, no) => { finish = yes; fail = no; });
  return { load: vi.fn(() => pending), finish, fail };
}

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it('shares the Level Up request across poses and repeated lookups without a Back', async () => {
  vi.useFakeTimers();
  const screen = screenRequests();
  const first = stalled(), retry = stalled();
  const load = screen('./layouts-computer-level_up-hash.js', retry.load);
  const a = load(first.load);
  await vi.advanceTimersByTimeAsync(11_999);
  const b = screen('./layouts-computer-level_up-hash.js', retry.load)(first.load);
  expect(b).toBe(a);
  expect(first.load).toHaveBeenCalledOnce();
  expect(retry.load).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(retry.load.mock.calls).toEqual([[1]]);
  retry.finish('ready');
  expect(await Promise.all([a, b])).toEqual(['ready', 'ready']);
  first.finish('old');
  expect(await load(first.load)).toBe('ready');
  expect(vi.getTimerCount()).toBe(0);
});

it('retries a silent Level Up import on Ride after Back, not on Back or a passive lookup', async () => {
  vi.useFakeTimers();
  const failure = vi.fn(), screen = screenRequests(failure);
  const first = stalled(), retry = stalled(), bars = stalled(), other = stalled();
  const load = screen('./layouts-computer-level_up-hash.js', retry.load);
  const original = load(first.load);
  const ready = screen('./layouts-ride-bars-hash.js', retry.load)(bars.load);
  screen.ride('start');
  await vi.advanceTimersByTimeAsync(700);
  screen.ride('back');
  bars.finish('bars');
  expect(await ready).toBe('bars');
  const menu = screen('./map_settings-hash.js', retry.load)(other.load);
  await vi.advanceTimersByTimeAsync(450);
  expect(load(first.load)).toBe(original);
  expect(retry.load).not.toHaveBeenCalled();
  screen.ride('start');
  expect(retry.load.mock.calls).toEqual([[1]]);
  expect(load(first.load)).toBe(original);
  other.finish('settings');
  expect(await menu).toBe('settings');
  screen.ride('back');
  screen.ride('start');
  first.fail(new Error('late original'));
  await vi.advanceTimersByTimeAsync(12_000);
  expect(retry.load).toHaveBeenCalledOnce();
  retry.finish('hand');
  expect(await original).toBe('hand');
  expect(await load(first.load)).toBe('hand');
  expect(failure).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

it('keeps the single retry deadline if Back and the next Ride straddle the timeout', async () => {
  vi.useFakeTimers();
  const screen = screenRequests(), first = stalled(), retry = stalled();
  const load = screen('./map_level_up.js', retry.load);
  const failed = expect(load(first.load)).rejects.toThrow('map_level_up');
  screen.ride('back');
  await vi.advanceTimersByTimeAsync(12_001);
  screen.ride('start');
  await vi.advanceTimersByTimeAsync(17_999);
  await failed;
  expect(retry.load.mock.calls).toEqual([[1]]);
  expect(vi.getTimerCount()).toBe(0);
});

it('ignores an old error while its replacement arrives and does not retry a healthy screen', async () => {
  vi.useFakeTimers();
  const screen = screenRequests();
  const first = stalled(), retry = stalled();
  const slow = screen('./map_level_up.js', retry.load)(first.load);
  const fast = screen('./face-table-ok.js', retry.load)(async () => 'words');
  expect(await fast).toBe('words');
  await vi.advanceTimersByTimeAsync(12_000);
  first.fail(new Error('late disconnect'));
  await vi.advanceTimersByTimeAsync(1);
  retry.finish('new');
  expect(await slow).toBe('new');
  expect(retry.load.mock.calls).toEqual([[1]]);
  expect(vi.getTimerCount()).toBe(0);
});

it('releases two stalled requests to Try Again, then skips both old URLs', async () => {
  vi.useFakeTimers();
  const first = stalled(), second = stalled();
  const fresh = vi.fn((n: number) => n === 1 ? second.load() : Promise.resolve('ride'));
  const get = screenRequests()('./map_bar.js', fresh);
  const failed = expect(get(first.load)).rejects.toThrow('map_bar');
  await vi.advanceTimersByTimeAsync(30_000);
  await failed;
  expect(await get(first.load)).toBe('ride');
  second.finish('stale');
  expect(await get(first.load)).toBe('ride');
  expect(fresh.mock.calls).toEqual([[1], [2]]);
  expect(vi.getTimerCount()).toBe(0);
});

it('unblocks on disconnect, forgets a failed retry and keeps the next success', async () => {
  vi.useFakeTimers();
  const events = new EventTarget();
  vi.stubGlobal('addEventListener', events.addEventListener.bind(events));
  const off = vi.fn(events.removeEventListener.bind(events));
  vi.stubGlobal('removeEventListener', off);
  const first = stalled();
  const retry = vi.fn().mockRejectedValueOnce(new Error('503')).mockResolvedValue('ready');
  const get = screenRequests()('./face-table-hash.js', retry);
  const loading = get(first.load);
  events.dispatchEvent(new Event('offline'));
  await expect(loading).rejects.toThrow('face-table');
  await expect(get(first.load)).rejects.toThrow('503');
  expect(await get(first.load)).toBe('ready');
  expect(retry.mock.calls).toEqual([[1], [2]]);
  expect(off).toHaveBeenCalledTimes(3);
  expect(vi.getTimerCount()).toBe(0);
});

it('wraps only emitted screen imports, keeping Vite dependencies, hashes and each pose selection', async () => {
  const files: Record<string, string> = {
    '/entry.js': `window.label = 'Épée'; window.looks = [
      () => import('/map_level_up.js').then(m => m.default),
      () => import('/map_level_up.js').then(m => m.wide),
      () => import('/battle.js'), () => import('/face-table.js')
    ]`,
    '/map_level_up.js': `import x from '/shared.js';export default x+'tall';export const wide = () => import('/layouts-computer-level_up.js')`,
    '/layouts-computer-level_up.js': 'export default 2',
    '/face-table.js': 'export const faces = 3',
    '/battle.js': `import x from '/shared.js';export default x+'rider'`,
    '/shared.js': 'export default Math.random()',
  };
  const built = await build({
    base: './', configFile: false, logLevel: 'error',
    plugins: [{
      name: 'test-screens',
      resolveId: id => Object.hasOwn(files, id) ? id : null,
      load: id => files[id] ?? null,
    }, playerScreens()],
    build: { write: false, copyPublicDir: false, rolldownOptions: { input: '/entry.js' } },
  });
  if (!('output' in built)) throw Error('Expected one in-memory build');
  const chunks = built.output.filter(c => c.type === 'chunk');
  const code = chunks.map(c => c.code).join('\n');
  for (const js of chunks) {
    expect(parseSync(js.fileName, js.code).errors).toEqual([]);
    if (/^assets\/(?:map_|layouts-|face-table-)/.test(js.fileName)) {
      expect(code).toContain('./' + js.fileName.slice('assets/'.length) + '?retry=');
    }
  }
  expect(code.match(/window\.__duskScreen\(/g)).toHaveLength(3);
  expect(code).not.toMatch(/battle-[\w-]+\.js\?retry=/);
  expect(code).not.toContain('!~{');
  const entry = chunks.find(c => c.isEntry)!.code;
  expect(entry).toMatch(/__vite__mapDeps\(\[\d+,\d+\]\)/);
  expect(entry).toContain('.wide');
  expect(entry).toContain('.default');
});
