import { expect, it } from 'vitest';
import { createSaves, exportCode, keysOf, newAccount, readSaveRules, slot, webDoor, type WebStore } from '../../../src/app/save/index';
import { newRide } from './kit';

function browser(readable = false) {
  const kept = new Map<string, string>();
  let fail: string | undefined;
  const web: WebStore = {
    getItem(k) {
      if (k === fail) throw new Error('Lost storage access');
      return kept.get(k) ?? null;
    },
    setItem: (k, v) => { kept.set(k, v); },
    removeItem: k => { kept.delete(k); },
  };
  let blocked = true;
  const deny = () => { throw new Error('Storage is read-only'); };
  const readOnly: WebStore = { getItem: web.getItem, setItem: deny, removeItem: deny };
  const door = webDoor(() => !blocked ? web : readable ? readOnly : null, 'test.');
  return {
    kept, store: webDoor(web, 'test.'), saves: createSaves({ door }),
    failRead: (key: string) => { fail = 'test.' + key; },
    allow: () => { blocked = false; fail = undefined; },
  };
}

const rules = readSaveRules();
const wallet = (gold: number) => ({ ...newAccount(rules), gold });
const imported = exportCode(wallet(77), rules);

it.each(['device', keysOf('run')[1]!])('keeps a temporary ride if Load saved fails reading %s', async key => {
  const { kept, store, saves, allow, failRead } = browser(true);
  await saves.open();
  await saves.confirmImport(imported);
  expect((await saves.beginRun(newRide().saved())).saved).toBe(false);
  const temporary = saves.exportCode();
  await slot(store, 'account').write(JSON.stringify({ account: wallet(123), active_run: null }), null);
  const untouched = new Map(kept);
  allow();
  expect(await saves.retry()).toEqual({ saved: false, why: 'moved' });

  failRead(key);
  expect(await saves.open()).toMatchObject({ local: 'unreachable', status: 'cannotSave' });
  expect(saves.changed()).toBe(true);
  expect(saves.exportCode()).toBe(temporary);
  expect(saves.hasRun()).toBe(true);
  expect(saves.hasPendingWrites()).toBe(true);
  expect(await saves.retry()).toEqual({ saved: false, why: 'moved' });
  expect(kept).toEqual(untouched);

  allow();
  expect(await saves.open()).toMatchObject({ local: 'loaded', status: 'saved' });
  expect(saves.changed()).toBe(false);
  expect(saves.account().gold).toBe(123);
  expect(saves.hasRun()).toBe(false);
  expect(saves.hasPendingWrites()).toBe(false);
  expect(kept).toEqual(untouched);
});

it.each(['new', 'damaged', 'named', 'same count', 'before next autosave'])(
  'keeps both wallets when readable storage changes while writes are blocked: %s',
  async scenario => {
    const { kept, store, saves, allow } = browser(true);
    const record = (gold: number) => JSON.stringify({ account: wallet(gold), active_run: null });
    if (scenario === 'same count') await slot(store, 'account').write(record(12), null);
    expect(await saves.open()).toMatchObject({ status: 'cannotSave', local: scenario === 'same count' ? 'loaded' : 'new' });
    expect(await saves.confirmImport(imported)).toEqual({ ok: true, saved: false });

    if (scenario === 'named') await store.write('claim', '1-other');
    if (scenario === 'damaged') await store.write(keysOf('account')[0]!, 'damaged');
    else await slot(store, scenario === 'named' ? 'account.1-other' : 'account').write(record(123), null);
    const untouched = new Map(kept);
    allow();
    if (scenario === 'before next autosave') {
      expect((await saves.changeAccount(draft => { draft.gold++; })).saved).toBe(false);
    }
    expect(await saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(saves.changed()).toBe(true);
    expect(saves.status()).toBe('cannotSave');
    expect(saves.exportCode()).toBe(scenario === 'before next autosave' ? exportCode(wallet(78), rules) : imported);
    expect(kept).toEqual(untouched);
    await saves.open();
    if (scenario === 'damaged') expect(saves.local()).toBe('invalid');
    else expect(saves.account().gold).toBe(123);
  },
);

it('saves temporary earnings if the readable wallet has not changed', async () => {
  const { store, saves, allow } = browser(true);
  await store.write('claim', '1-stale');
  await slot(store, 'account').write(JSON.stringify({ account: wallet(12), active_run: null }), null);
  await saves.open();
  expect((await saves.changeAccount(draft => { draft.gold += 5; })).saved).toBe(false);
  allow();
  expect(await saves.retry()).toEqual({ saved: true });
  await saves.open();
  expect(saves.account().gold).toBe(17);
});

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
