import { expect, it } from 'vitest';
import { createSaves, exportCode, keysOf, newAccount, readSaveRules, slot, webDoor, type WebStore } from '../../../src/app/save/index';

function browser() {
  const kept = new Map<string, string>();
  const web: WebStore = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, v); }, removeItem: k => { kept.delete(k); } };
  let blocked = true;
  const door = webDoor(() => blocked ? null : web, 'test.');
  return { kept, store: webDoor(web, 'test.'), saves: createSaves({ door }), allow: () => { blocked = false; } };
}

const rules = readSaveRules();
const wallet = (gold: number) => ({ ...newAccount(rules), gold });
const imported = exportCode(wallet(77), rules);

it('Retry save keeps temporary progress when browser storage becomes available after launch', async () => {
  const { saves, allow, store } = browser();
  await saves.open();
  expect(saves.status()).toBe('cannotSave');
  await saves.changeAccount(draft => { draft.gold += 17; });
  expect((await saves.retry()).saved).toBe(false);
  allow();
  expect((await saves.retry()).saved).toBe(true);
  const again = createSaves({ door: store });
  await again.open();
  expect(again.account().gold).toBe(17);
});

it.each(['plain', 'named', 'damaged', 'recovered before confirmation'])(
  'protects an unseen %s profile without losing the imported wallet or inventing a second tab',
  async scenario => {
    const { kept, store, saves, allow } = browser();
    const named = scenario === 'named';
    const key = named ? 'account.1-previous' : 'account';
    if (named) await store.write('claim', '1-previous');
    if (scenario === 'damaged') await store.write(keysOf(key)[0]!, 'torn');
    else await slot(store, key).write(JSON.stringify({ account: wallet(123), active_run: null }), null);
    const untouched = new Map(kept);
    await saves.open();
    expect(saves.local()).toBe('unreachable');
    if (scenario === 'recovered before confirmation') allow();
    expect(await saves.confirmImport(imported)).toEqual({ ok: true, saved: false });
    expect(saves.exportCode()).toBe(imported);
    allow();
    expect(await saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(saves.status()).toBe('cannotSave');
    expect(saves.changed()).toBe(true);
    expect(saves.exportCode()).toBe(imported);
    expect(kept).toEqual(untouched);
    await saves.open();
    if (scenario === 'damaged') expect(saves.local()).toBe('invalid');
    else expect(saves.account().gold).toBe(123);
  },
);

it.each(['reset', 'deleteAll'] as const)('does not apply a temporary %s to an unseen profile', async action => {
  const { kept, store, saves, allow } = browser();
  await store.write(keysOf('account')[0]!, 'unreadable');
  const untouched = new Map(kept);
  await saves.open();
  allow();
  expect((await saves[action]()).saved).toBe(false);
  expect(saves.account().gold).toBe(0);
  expect((await saves.retry()).saved).toBe(false);
  expect(saves.changed()).toBe(true);
  expect(kept).toEqual(untouched);
});

it('keeps an import on an empty recovered store, ignoring a stale claim with no account', async () => {
  const { store, saves, allow } = browser();
  await store.write('claim', '1-stale');
  await saves.open();
  expect(await saves.confirmImport(imported)).toEqual({ ok: true, saved: false });
  allow();
  expect((await saves.retry()).saved).toBe(true);
  expect((await slot(store, 'account').read()).kept).not.toBeNull();
  await saves.open();
  expect(saves.account().gold).toBe(77);
});

it('replaces the profile intentionally once the browser has shown it', async () => {
  const { store, saves, allow } = browser();
  await slot(store, 'account').write(JSON.stringify({ account: wallet(123), active_run: null }), null);
  allow();
  await saves.open();
  expect(saves.account().gold).toBe(123);
  expect(await saves.confirmImport(imported)).toEqual({ ok: true, saved: true });
  await saves.open();
  expect(saves.account().gold).toBe(77);
});
