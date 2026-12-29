import { afterEach, expect, it, vi } from 'vitest';
import { playerUpdate } from '../../tools/local-play/player-update.mjs';
import { screenRequests } from '../../tools/local-play/screen-requests.mjs';

function setup() {
  type Box = { children: Box[]; click?: () => void; textContent: string };
  const nodes: Box[] = [];
  const reload = vi.fn();
  const fetch = vi.fn(async () => new Response(`<div data-list='{"first":{"assets/game-new.js":42}}'></div>`));
  vi.stubGlobal('fetch', fetch);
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
  const check = playerUpdate('{"first":{"assets/game-old.js":33}}', idle);
  return { fetch, reload, nodes, idle, check };
}

afterEach(() => vi.unstubAllGlobals());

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
