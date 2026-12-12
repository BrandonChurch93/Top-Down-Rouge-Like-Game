/// <reference types="vite/client" />
// The entry of the page: reads the mode from the address. `live` runs the game from the Title by the
// page's own clock. `capture` and `probe` show Phase 0's test scene through the frame interface, as before,
// or make the game in the driven drive when the address asks for it (`scene=game`, src/app/mode.ts).
// `autopilot` plays a replay file in the page when the address names one; else it is Phase 0's.
import config from 'virtual:showcase-config';
import { installFrameInterface } from '../capture/frame-interface';
import type { ReplayFile } from '../sim/contract/index';
import { bootPage, watchBoot } from './boot-mark';
import type { AppGame } from './game';
import type { SaveDoor, Saves } from './save/index';
import { parseAddress, parseGameAsk } from './mode';
import type { Address, GameAsk } from './mode';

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
  // The list's scripts have come, a few at a time, before the game's code is asked for (src/app/boot-mark.ts `first`).
  await boot.first();
  const { createAppGame } = await import('./game');
  // The save of the page (game-plan/GAME-PLAN-exact-rules.md l.119, H1: one profile per browser origin and
  // profile, behind the one doorway; l.141, I1: storage is tested and the settings are loaded before the first
  // visible frame). `live` keeps one, and a page that asks for it (src/app/mode.ts); the capture's page keeps
  // none, so a still is the same on every machine.
  let saves: Saves | undefined;
  if (ask.save === true) {
    const { createSaves, pageStore, pageTabs, webDoor } = await import('./save/index');
    const store = pageStore();
    // A page with no storage plays in memory under the banner of H7: the doorway refuses, and the save says so.
    const none = (): Promise<never> => Promise.reject(new Error('This page has no storage.'));
    const refused: SaveDoor = { read: none, write: none, remove: none };
    // PICK (exact-rules l.119, H1, names the profile's place and no key): the keys of the store and the name of
    // the pages' shared claim begin with the project's slug (config/showcase.json).
    const tabs = pageTabs(config.slug);
    saves = createSaves({ door: store !== null ? webDoor(store, `${config.slug}.`) : refused, ...(tabs === null ? {} : { tabs }) });
    await saves.open();
  }
  // THE REVIEW DOOR OF THE PLAY COPY (the lead's order of Dec 5, 2026, 12:07 AM MT; row O1357): "one word given
  // at the BUILD of the play copy (... an env word read by vite and folded to a constant so the plain build
  // holds none of it; no fetch of a file that may be missing, no word in the address)". The word is
  // VITE_REVIEW_COPY=1 in the environment of `npm run build` (src/app/review-door.ts `REVIEW_WORD`). Vite sets
  // the value in this line when it builds; without the word the line is `false`, the branch and the door's
  // file leave the build, and the game is the plain build's (tests/app/page-check.mjs, the case `review`,
  // reads both builds).
  // PICK (the order names "the play copy" and no page of it): every page of that build that makes the game
  // holds the door, the live page and a still's alike. Undone by asking `ask.save` here as well.
  const review = import.meta.env.VITE_REVIEW_COPY === '1' ? (await import('./review-door')).reviewDoor() : undefined;
  const game = createAppGame({ canvas, drive: ask.drive, ...(address.window !== null ? { window: address.window } : {}) }, saves, { standIns: ask.standIns === true, ...(ask.itemsAtHand === true ? { itemsAtHand: true } : {}), ...(ask.cardTold === true ? { cardTold: true } : {}), ...(review === undefined ? {} : { review }) });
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
    // The file's own commit (contract 3, P2): the state carries it and its hash holds it, so the page meets the file's checkpoints.
    game.startRun(file.start, file.seed, file.capRow, file.buildCommit);
    game.queueInputs(file.inputs);
  }
}

// THE BOOT MARK (src/app/boot-mark.ts; the lead's ruling of Dec 5, 2026, 9:09 PM MT): index.html draws it before
// this file comes. From here it fills as the page's files come, and it goes at the step the page stands (the
// Title drawn, or the capture's scene ready) or fails: the fault's own box is then what shows.
const boot = watchBoot(bootPage());

try {
  const canvas = document.getElementById('stage');
  if (!(canvas instanceof HTMLCanvasElement)) throw new Error('The page has no canvas.');
  const address = parseAddress(window.location.search, config.modes);
  const ask = parseGameAsk(window.location.search, address.mode);
  document.documentElement.dataset.mode = address.mode;
  if (ask.game) {
    const ready = startGame(canvas, address, ask);
    void ready.then(boot.stood, boot.stood);
    ready.catch(fault);
    // Until the game is made, a helper that waits for `ready` waits for this.
    (window as unknown as { showcase: { ready: Promise<void> } }).showcase = { ready };
  } else {
    const ready = installFrameInterface(canvas, address).ready;
    void ready.then(boot.stood, boot.stood);
    ready.catch(fault);
  }
} catch (error) {
  boot.stood();
  fault(error);
  // A helper command that waits for `ready` gets the fault, not a silent hang.
  const failed = Promise.reject(error instanceof Error ? error : new Error(String(error)));
  failed.catch(() => undefined);
  (window as unknown as { showcase: { ready: Promise<void> } }).showcase = { ready: failed };
}
