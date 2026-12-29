import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor, pageTabs } from '../../../src/app/save/index';
import { newRide } from './kit';

afterEach(() => { vi.unstubAllGlobals(); });

it('request-only locks still exclude a second writer; a rejected query is not an absent query', async () => {
  const held = new Set<string>();
  const request = async (name: string, _options: unknown, grant: (lock: object | null) => Promise<void>) => {
    if (held.has(name)) return grant(null);
    held.add(name);
    try { await grant({}); } finally { held.delete(name); }
  };
  vi.stubGlobal('navigator', { locks: { request } });
  const door = memoryDoor();
  const open = async () => {
    const tabs = pageTabs('test-optional-query')!;
    const saves = createSaves({ door, tabs });
    await saves.open();
    return { saves, tabs };
  };
  const first = await open();
  const second = await open();
  try {
    expect(first.saves.status()).toBe('saved');
    expect(second.saves.status()).toBe('elsewhere');
  } finally {
    second.tabs.close();
    first.tabs.close();
  }
  vi.stubGlobal('navigator', { locks: { request, query: async () => { throw new Error('Denied'); } } });
  const refused = await open();
  try { expect(refused.saves.status()).toBe('cannotSave'); } finally { refused.tabs.close(); }
});

it.each(['reject', 'throw'])('a lock request that fails before the callback (%s) permits temporary play, not a false second tab', async failure => {
  const kept = new Map<string, string>();
  const door = memoryDoor(kept);
  const original = createSaves({ door });
  await original.open();
  await original.changeAccount(draft => { draft.gold = 30; });
  const before = new Map(kept);
  let blocked = true;
  const request = (_name: string, _options: unknown, grant: (lock: object) => Promise<void>) => {
    if (!blocked) return grant({});
    const denied = new DOMException('Not allowed', 'SecurityError');
    if (failure === 'throw') throw denied;
    return Promise.reject(denied);
  };
  vi.stubGlobal('navigator', { locks: { request } });
  const tabs = pageTabs('test-denied-request')!;
  const saves = createSaves({ door, tabs });
  try {
    expect(await saves.open()).toMatchObject({ status: 'cannotSave', local: 'loaded' });
    expect(saves.account().gold).toBe(30);
    expect((await saves.beginRun(newRide().saved())).saved).toBe(false);
    expect(await saves.retry()).toEqual({ saved: false, why: 'shut' });
    expect(saves.hasRun()).toBe(true);
    expect(saves.hasPendingWrites()).toBe(true);
    expect(kept).toEqual(before);

    blocked = false;
    expect(await saves.retry()).toEqual({ saved: true });
    expect(saves.canResume()).toBe(true);
    expect(saves.account().gold).toBe(30);
  } finally { tabs.close(); }
});
