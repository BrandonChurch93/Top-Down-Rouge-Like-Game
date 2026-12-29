import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor, pageTabs } from '../../../src/app/save/index';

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
