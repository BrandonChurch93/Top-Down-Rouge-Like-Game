import { afterEach, expect, it, vi } from 'vitest';
import { exportCodeHand } from '../../src/app/export-code';
import { playerUpdate, updatePhase } from '../../tools/local-play/player-update.mjs';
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
  const state = vi.fn((): { run: { end: { route: string } | null } } | null | undefined => null);
  const saves = {
    status: vi.fn(() => 'saved'), hasRun: vi.fn(() => false), hasPendingWrites: vi.fn(() => false),
  };
  const unsaved = vi.fn((): string | null => null), give = vi.fn();
  const check = playerUpdate('{"first":{"assets/game-old.js":33}}', () => updatePhase(state(), saves), unsaved, give);
  return { fetch, reload, nodes, state, saves, check, unsaved, give };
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
  const { nodes, reload, check, state, unsaved } = setup();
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
  state.mockReturnValue({ run: { end: null } });
  discard.click!();
  expect(discard.hidden).toBe(true);
  expect(backup.hidden).toBe(false);
  expect(message.textContent).toContain('Finish your ride');
  expect(reload).not.toHaveBeenCalled();
  state.mockReturnValue(null);
  unsaved.mockReturnValue(null);
  button.click!();
  expect(reload).toHaveBeenCalledOnce();
});

it('lets a stranded rider leave only after exporting the current campaign and separately confirming', async () => {
  const { nodes, reload, state, saves, check, unsaved, give } = setup();
  state.mockReturnValue({ run: { end: null } });
  saves.status.mockReturnValue('cannotSave');
  unsaved.mockReturnValue('campaign');
  const fail = () => Promise.reject(new Error('old chunk missing'));
  await expect(screenRequests(check)('./leave-old.js', fail)(fail)).rejects.toThrow('old chunk missing');
  await vi.waitFor(() => expect(nodes).toHaveLength(1));
  const [message, button, , backup, discard] = nodes[0].children;
  button.click!();
  expect(discard.hidden).toBe(true);
  await backup.click!(); // A missing hand cannot offer the code.
  button.click!();
  expect(discard.hidden).toBe(true);
  give.mockResolvedValue(true);
  await backup.click!();
  expect(give).toHaveBeenCalledWith('campaign');
  expect(discard.hidden).toBe(true);
  button.click!();
  expect(discard.hidden).toBe(false);
  expect(message.textContent).toContain('lose the active ride');
  button.click!(); // Same position cancels.
  expect(discard.hidden).toBe(true);
  button.click!();
  unsaved.mockReturnValue('changed');
  discard.click!();
  button.click!();
  expect(discard.hidden).toBe(true);
  await backup.click!();
  expect(give).toHaveBeenLastCalledWith('changed');
  button.click!();
  expect(reload).not.toHaveBeenCalled();
  discard.click!();
  expect(reload).toHaveBeenCalledOnce();
});

it('keeps the ride after a dropped clipboard request and accepts a fresh copy', async () => {
  const { nodes, reload, state, check, unsaved, give } = setup();
  state.mockReturnValue({ run: { end: null } });
  unsaved.mockReturnValue('campaign');
  let moment = 'pause';
  const hand = exportCodeHand({
    screen: () => ({ id: 'ride', moment }), banner: () => null, exported: vi.fn(), tipLeaves: vi.fn(),
  });
  give.mockImplementation(hand.give);
  const writeText = vi.fn().mockRejectedValueOnce(new Error('denied')).mockResolvedValueOnce(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  await check();
  const [, button, , backup, discard] = nodes[0].children;
  const pending = backup.click!();
  moment = 'leave'; // No clipboard copy and no manual dialog on the new screen.
  await pending;
  expect(hand.active()).toBe(false);
  button.click!();
  expect(discard.hidden).toBe(true);
  discard.click!();
  expect(reload).not.toHaveBeenCalled();
  await backup.click!();
  expect(writeText).toHaveBeenLastCalledWith('campaign');
  button.click!();
  expect(discard.hidden).toBe(false);
  expect(reload).not.toHaveBeenCalled();
  discard.click!();
  expect(reload).toHaveBeenCalledOnce();
});

it('offers a same-page reload after an old Ride import fails, never automatically or over a live ride', async () => {
  const { fetch, nodes, reload, state, check } = setup();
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
  state.mockReturnValue({ run: { end: null } });
  button.click!();
  expect(message.textContent).toContain('Save and Leave');
  expect(reload).not.toHaveBeenCalled();
  state.mockReturnValue(null);
  button.click!();
  expect(reload).toHaveBeenCalledTimes(1);
});

it.each(['clear', 'death'])('offers a manual reload only after the %s result is saved', async route => {
  const { nodes, reload, state, saves, check } = setup();
  state.mockReturnValue({ run: { end: { route } } });
  saves.hasRun.mockReturnValue(true);
  await check();
  const [message, button] = nodes[0].children;
  button.click!();
  saves.hasRun.mockReturnValue(false);
  saves.hasPendingWrites.mockReturnValue(true);
  button.click!();
  expect(message.textContent).toContain('Saving');
  expect(reload).not.toHaveBeenCalled();
  saves.hasPendingWrites.mockReturnValue(false);
  button.click!();
  expect(message.textContent).toContain('ride has ended');
  expect(message.textContent).not.toMatch(/Save and Leave|Resume/);
  expect(reload).toHaveBeenCalledOnce();
});

it('guards startup, the pre-result fly-in and every exit other than Victory or Defeat', async () => {
  const { nodes, reload, state, saves, check } = setup();
  state.mockReturnValue(undefined);
  await check();
  const [, button] = nodes[0].children;
  button.click!();
  for (const route of [null, 'restart', 'leave', 'endRun']) {
    state.mockReturnValue({ run: { end: route === null ? null : { route } } });
    button.click!();
  }
  state.mockReturnValue(null);
  saves.hasPendingWrites.mockReturnValue(true);
  button.click!();
  expect(reload).not.toHaveBeenCalled();
  saves.hasPendingWrites.mockReturnValue(false);
  saves.hasRun.mockReturnValue(true); // A saved ride on Title is not live.
  button.click!();
  expect(reload).toHaveBeenCalledOnce();
});

it('keeps export available on a refused result and binds consent to the same code and phase', async () => {
  const { nodes, reload, state, saves, unsaved, give, check } = setup();
  saves.status.mockReturnValue('cannotSave');
  saves.hasPendingWrites.mockReturnValue(true);
  state.mockReturnValue({ run: { end: { route: 'clear' } } });
  unsaved.mockReturnValue('unbanked');
  await check();
  const [message, button, , backup, discard] = nodes[0].children;
  expect(message.textContent).toContain('lose unsaved progress');
  backup.click!();
  expect(give).toHaveBeenCalledWith('unbanked');
  button.click!();
  expect(discard.hidden).toBe(false);
  state.mockReturnValue(null);
  discard.click!();
  expect(reload).not.toHaveBeenCalled();
  button.click!();
  discard.click!();
  expect(reload).toHaveBeenCalledOnce();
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
