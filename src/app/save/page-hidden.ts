// The page hidden pauses and saves (game-plan/GAME-PLAN-settings.md l.56: "backgrounding always saves and
// pauses"; game-plan/STORES.md section 4: "a test that hides the page in a run, ends it and opens it
// again"). The rules make the pause and its checkpoint when they are given the input `background`; this
// file sees the page go and hands the checkpoint through the doorway. The save is durable state, not a
// call at the page's end (exact-rules l.121, H2): what is kept is the rules' last checkpoint.
import type { State } from '../../sim/contract/index';
import type { Saved } from './saves';

/** The part of the page this file listens to (a document, a window). */
export interface PageLike {
  addEventListener(type: string, listener: () => void): void;
  removeEventListener(type: string, listener: () => void): void;
}

/** The events on which a page goes out of sight: the document's, and the window's when the page is put away whole. */
const HIDDEN_EVENT = 'visibilitychange';
const AWAY_EVENT = 'pagehide';

export interface HiddenWatch {
  /** The page as the document sees it; true means hidden. */
  hidden(): boolean;
  document: PageLike;
  /** The window, where there is one: a page put away whole may tell only the window. */
  window?: PageLike;
  /**
   * The page went out of sight: press the rules' `background`, step once, and give back the rules' saved
   * state and the checkpoint's reason; null when no ride is under way.
   */
  pause(): { state: State; why: string } | null;
  /** Keep it: the save's `leave`, which writes in the task that asks (a page that ends runs no later task). */
  save(state: State, why: string): Promise<Saved>;
}

/** Listen for the page going out of sight; on it, pause and save. The call returned stops listening. */
export function watchPageHidden(watch: HiddenWatch): () => void {
  const away = (): void => {
    const paused = watch.pause();
    if (paused !== null) void watch.save(paused.state, paused.why);
  };
  const onHidden = (): void => { if (watch.hidden()) away(); };
  watch.document.addEventListener(HIDDEN_EVENT, onHidden);
  watch.window?.addEventListener(AWAY_EVENT, away);
  return () => {
    watch.document.removeEventListener(HIDDEN_EVENT, onHidden);
    watch.window?.removeEventListener(AWAY_EVENT, away);
  };
}
