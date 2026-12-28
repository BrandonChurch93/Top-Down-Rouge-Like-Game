import { expect, it } from 'vitest';
import { createSaves, webDoor, type WebStore } from '../../../src/app/save/index';

it('Retry save keeps temporary progress when browser storage becomes available after launch', async () => {
  const kept = new Map<string, string>();
  const web: WebStore = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, v); }, removeItem: k => { kept.delete(k); } };
  let blocked = true;
  const door = webDoor(() => blocked ? null : web, 'test.');
  const saves = createSaves({ door });
  await saves.open();
  expect(saves.status()).toBe('cannotSave');
  await saves.changeAccount(draft => { draft.gold += 17; });
  expect((await saves.retry()).saved).toBe(false);
  blocked = false;
  expect((await saves.retry()).saved).toBe(true);
  const again = createSaves({ door: webDoor(web, 'test.') });
  await again.open();
  expect(again.account().gold).toBe(17);
});
