import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { chromium } from 'playwright-core';
import { launch, launchProfile } from '../../tools/browser.mjs';
import { at } from '../../tools/lib.mjs';

// Exercise findBrowser on a real file, but stop at the Playwright boundary. No installed browser needed.
vi.mock('playwright-core', () => ({
  chromium: {
    launch: vi.fn(async () => ({ version: () => 'test' })),
    launchPersistentContext: vi.fn(async () => ({})),
  },
}));
const executablePath = at('package.json');
beforeEach(() => { vi.stubEnv('SHOWCASE_BROWSER', executablePath); });
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

const fixed = [
  '--force-device-scale-factor=1', '--force-color-profile=srgb', '--hide-scrollbars',
  '--disable-lcd-text', '--font-render-hinting=none', '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
];
const software = [...fixed, '--use-gl=angle', '--use-angle=swiftshader'];
const guarded = {
  executablePath, headless: true, chromiumSandbox: true,
  ignoreDefaultArgs: expect.arrayContaining([
    '--enable-unsafe-swiftshader', '--unsafely-disable-devtools-self-xss-warnings',
    '--disable-ipc-flooding-protection',
  ]),
};

it('keeps the Chromium sandbox and chooses SwiftShader without overriding GPU safety checks', async () => {
  const { drawing } = await launch();
  expect(vi.mocked(chromium.launch).mock.calls).toEqual([[expect.objectContaining({ ...guarded, args: software })]]);
  expect(drawing).toBe('software (SwiftShader)');
});

it('keeps the same protections but leaves the driver to the local machine with --gpu', async () => {
  const { drawing } = await launch({ gpu: true });
  expect(vi.mocked(chromium.launch).mock.calls).toEqual([[expect.objectContaining({ ...guarded, args: fixed })]]);
  expect(drawing).toBe('the graphics card (--gpu)');
});

it('accepts profile window settings but not replacements for the guarded software launch', async () => {
  const window = { viewport: { width: 800, height: 600 }, deviceScaleFactor: 2, hasTouch: true };
  await launchProfile('profile', {
    ...window, executablePath: 'other', headless: false, args: ['--no-sandbox'],
    chromiumSandbox: false, ignoreDefaultArgs: true, env: { EXTRA: 'not a context option' },
  });
  expect(vi.mocked(chromium.launchPersistentContext).mock.calls).toEqual([
    ['profile', expect.objectContaining({ ...window, ...guarded, args: software })],
  ]);
  expect(vi.mocked(chromium.launchPersistentContext).mock.calls[0][1]?.env).toBeUndefined();
});

// Both checks need a genuinely hidden tab, so they spawn Chromium without Playwright.
for (const [page, profile, load] of [
  ['save', 'save-hidden-profile', () => import('../app/save/hidden-page-check.mjs')],
  ['game', 'hidden-page-profile', () => import('../app/hidden-page-check.mjs')],
] as const) {
  it(`starts the ${page} hidden page with protected Chromium and does not retry a failed launch`, async () => {
    const failure = new Error('Chromium refused to start');
    const spawn = vi.fn(() => { throw failure; });
    const { readFileSync } = await import('node:fs');
    // Stop at the process boundary, with no profile, build, listener or Node 20 re-exec.
    vi.stubGlobal('WebSocket', class {});
    vi.doMock('node:child_process', () => ({ spawn, spawnSync: spawn }));
    vi.doMock('node:fs', () => ({ readFileSync, existsSync: () => true, mkdirSync: vi.fn(), rmSync: vi.fn() }));
    vi.doMock('vite', () => ({ build: vi.fn() }));
    vi.doMock('../../tools/browser.mjs', () => ({ findBrowser: () => ({ path: executablePath }), serveDist: vi.fn() }));
    try {
      await expect(load()).rejects.toBe(failure);
      expect(spawn.mock.calls).toEqual([[executablePath, [
        '--headless', `--user-data-dir=${at('out', 'work', profile)}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check',
        '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions', '--mute-audio',
        ...(page === 'game' ? ['--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,720'] : []),
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', 'about:blank',
      ], { stdio: ['ignore', 'ignore', 'pipe'] }]]);
    } finally {
      vi.doUnmock('../../tools/browser.mjs');
      vi.doUnmock('vite');
      vi.doUnmock('node:fs');
      vi.doUnmock('node:child_process');
      vi.unstubAllGlobals();
    }
  });
}
