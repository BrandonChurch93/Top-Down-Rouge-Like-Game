import { afterEach, expect, it, vi } from 'vitest';
import { playerUpdate } from '../../tools/local-play/player-update.mjs';
import { screenRequests } from '../../tools/local-play/screen-requests.mjs';

function setup() {
  type Box = { children: Box[]; click?: () => void; textContent: string; hidden: boolean };
  const nodes: Box[] = [];
  const reload = vi.fn();
  const fetch = vi.fn(async () => new Response(`<div data-list='{"first":{"assets/game-new.js":42}}'></div>`));
  vi.stubGlobal('fetch', fetch);
  // No native confirmation dialogs inside the hosted game.
  vi.stubGlobal('window', { location: { reload } });
  vi.stubGlobal('document', {
    body: { append: (node: Box) => nodes.push(node) },
    createElement: () => ({
      style: {}, setAttribute() {}, children: [] as Box[],
      append(...kids: Box[]) { this.children.push(...kids); },
      addEventListener(type: string, click: () => void) { Object.assign(this, { [type]: click }); },
    }),
  });
  const idle = vi.fn(() => true);
  const unsaved = vi.fn((): string | null => null), give = vi.fn();
  const check = playerUpdate('{"first":{"assets/game-old.js":33}}', idle, unsaved, give);
  return { fetch, reload, nodes, idle, check, unsaved, give };
}

afterEach(() => vi.unstubAllGlobals());

it('warns a cleared player at title and offers the latest campaign export before discard', async () => {
  const { nodes, reload, check, unsaved, give } = setup();
  unsaved.mockReturnValue('cleared');
  await check();
  const [message, button, dismiss, backup, discard] = nodes[0].children;
  expect(message.textContent).toContain('lose unsaved progress');
  expect(backup.hidden).toBe(false);
  expect(discard.hidden).toBe(true);
  button.click!();
  expect(button.textContent).toBe('Cancel');
  expect(discard.hidden).toBe(false);
  expect(discard.textContent).toBe('Discard and reload');
  expect(dismiss.hidden).toBe(true);
  expect(backup.hidden).toBe(false);
  button.click!();
  expect(discard.hidden).toBe(true);
  expect(dismiss.hidden).toBe(false);
  expect(reload).not.toHaveBeenCalled();
  button.click!();
  unsaved.mockReturnValue('latest');
  backup.click!();
  expect(give).toHaveBeenCalledWith('latest');
  expect(discard.hidden).toBe(true);
  expect(reload).not.toHaveBeenCalled();
  button.click!();
  expect(reload).not.toHaveBeenCalled();
  discard.click!();
  expect(reload).toHaveBeenCalledOnce();
});

it('never applies a discard decision to a different campaign or an active ride', async () => {
  const { nodes, reload, check, idle, unsaved } = setup();
  await check();
  const [message, button, , backup, discard] = nodes[0].children;
  unsaved.mockReturnValue('first');
  button.click!();
  expect(discard.hidden).toBe(false);
  unsaved.mockReturnValue('newer');
  discard.click!();
  expect(discard.hidden).toBe(true);
  expect(reload).not.toHaveBeenCalled();
  button.click!();
  idle.mockReturnValue(false);
  discard.click!();
  expect(discard.hidden).toBe(true);
  expect(backup.hidden).toBe(false);
  expect(message.textContent).toContain('Finish your ride');
  expect(reload).not.toHaveBeenCalled();
  idle.mockReturnValue(true);
  unsaved.mockReturnValue(null);
  button.click!();
  expect(reload).toHaveBeenCalledOnce();
});

it('offers a same-page reload after an old Ride import fails, never automatically or over a live ride', async () => {
  const { fetch, nodes, reload, idle, check } = setup();
  const fail = () => Promise.reject(new Error('old chunk missing'));
  const request = screenRequests(check)('./map_ride-old.js', fail);
  await expect(request(fail)).rejects.toThrow('old chunk missing');
  await vi.waitFor(() => expect(nodes).toHaveLength(1));
  await check();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledWith('./index.html', { cache: 'no-store', redirect: 'error' });
  expect(reload).not.toHaveBeenCalled();
  const [message, button] = nodes[0].children;
  expect(button.textContent).toBe('Reload game');
  idle.mockReturnValue(false);
  button.click!();
  expect(message.textContent).toContain('Save and Leave');
  expect(reload).not.toHaveBeenCalled();
  idle.mockReturnValue(true);
  button.click!();
  expect(reload).toHaveBeenCalledTimes(1);
});

it('leaves normal retry alone when offline, unrecognised, or still on the same game', async () => {
  const { fetch, nodes, reload, check } = setup();
  fetch.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(new Response('not a game'))
    .mockResolvedValueOnce(new Response('{"first":{"assets/game-old.js":33}}'));
  await check();
  await check();
  await check();
  expect(nodes).toHaveLength(0);
  expect(reload).not.toHaveBeenCalled();
});
