// The entry of the page: reads the mode from the address. `live` runs the game from the Title by the
// page's own clock. `capture` and `probe` show Phase 0's test scene through the frame interface, as before,
// or make the game in the driven drive when the address asks for it (`scene=game`, src/app/mode.ts).
// `autopilot` plays a replay file in the page when the address names one; else it is Phase 0's.
import config from 'virtual:showcase-config';
import { installFrameInterface } from '../capture/frame-interface';
import type { ReplayFile } from '../sim/contract/index';
import type { AppGame } from './game';
import { parseAddress, parseGameAsk } from './mode';
import type { Address, GameAsk } from './mode';

/**
 * STAND-IN (app.page-icon): the page names no icon, so a browser asks the server for one of its own accord
 * and is refused (the 404 of the console). Until index.html names the game's icon, the page names an empty
 * one: nothing is asked for, and nothing outside the page is named.
 */
function noIconAsked(): void {
  if (document.querySelector('link[rel~="icon"]')) return;
  const link = document.createElement('link');
  link.rel = 'icon';
  link.href = 'data:,';
  document.head.appendChild(link);
}
noIconAsked();

function fault(error: unknown): void {
  const text = error instanceof Error ? error.message : String(error);
  const box = document.createElement('pre');
  box.id = 'fault';
  box.textContent = `${config.name} could not start.\n\n${text}`;
  document.body.appendChild(box);
  console.error(error);
}

/** The game's page. `window.game` is the Game of src/contracts/game.ts; `window.showcase` keeps `ready` and `info()`. */
async function startGame(canvas: HTMLCanvasElement, address: Address, ask: GameAsk): Promise<void> {
  const { createGame } = await import('./game');
  const game = createGame({ canvas, drive: ask.drive, ...(address.window !== null ? { window: address.window } : {}) }) as AppGame;
  const page = window as unknown as { game: AppGame; showcase: unknown };
  page.game = game;
  let drawn = 0;
  const count = (): void => { drawn += 1; if (ask.drive === 'clock') requestAnimationFrame(count); };
  if (ask.drive === 'clock') requestAnimationFrame(count);
  // The capture's calls beside the page's own two (`ready`, `info()`), on window.showcase (src/capture/game-interface.ts).
  const { installGameInterface } = await import('../capture/game-interface');
  installGameInterface(game, {
    canvas,
    base: {
      ready: game.ready,
      info: () => ({ mode: address.mode, window: address.window, game: true, drive: ask.drive, screen: game.screen(), layout: game.layout(), drawn, standIns: game.standIns() }),
    },
  });
  await game.ready;
  if (ask.replay !== null) {
    const answer = await fetch(ask.replay);
    if (!answer.ok) throw new Error(`The replay file "${ask.replay}" could not be read (${answer.status}).`);
    const file = (await answer.json()) as ReplayFile;
    const { refuseReplay } = await import('./rules');
    refuseReplay(file);
    // The autopilot: the file's inputs are the only ones the rules get.
    game.playback(true);
    game.startRun(file.start, file.seed, file.capRow);
    game.queueInputs(file.inputs);
  }
}

try {
  const canvas = document.getElementById('stage');
  if (!(canvas instanceof HTMLCanvasElement)) throw new Error('The page has no canvas.');
  const address = parseAddress(window.location.search, config.modes);
  const ask = parseGameAsk(window.location.search, address.mode);
  document.documentElement.dataset.mode = address.mode;
  if (ask.game) {
    const ready = startGame(canvas, address, ask);
    ready.catch(fault);
    // Until the game is made, a helper that waits for `ready` waits for this.
    (window as unknown as { showcase: { ready: Promise<void> } }).showcase = { ready };
  } else installFrameInterface(canvas, address).ready.catch(fault);
} catch (error) {
  fault(error);
  // A helper command that waits for `ready` gets the fault, not a silent hang.
  const failed = Promise.reject(error instanceof Error ? error : new Error(String(error)));
  failed.catch(() => undefined);
  (window as unknown as { showcase: { ready: Promise<void> } }).showcase = { ready: failed };
}
